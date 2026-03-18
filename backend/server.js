const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const { spawn } = require('child_process');
const path = require('path');
const mongoose = require('mongoose');
const { port, corsOrigin, mongoUri } = require('./config/constants');
const { errorHandler } = require('./middleware/errorhandler');

const app = express();

let yoloProcess = null;

const waitForYoloHealth = async (yoloApiUrl, timeoutMs = 30000, intervalMs = 1000) => {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    try {
      await axios.get(`${yoloApiUrl}/health`, { timeout: 2000 });
      return true;
    } catch (_) {
      await new Promise((r) => setTimeout(r, intervalMs));
    }
  }

  return false;
};

const ensureYoloRunning = async () => {
  const autoStart = (process.env.AUTO_START_YOLO || '').toLowerCase() === 'true';
  if (!autoStart) return;

  const yoloApiUrl = process.env.YOLO_API_URL || 'http://localhost:5001';

  try {
    await axios.get(`${yoloApiUrl}/health`, { timeout: 2000 });
    console.log('✅ YOLO API already running');
    return;
  } catch (_) {
    // Continue to spawn
  }

  const pythonCmd = process.env.YOLO_PYTHON_CMD || 'python';
  const repoRoot = path.join(__dirname, '..');
  const mlDir = path.join(repoRoot, 'ml');

  let parsedPort;
  try {
    parsedPort = new URL(yoloApiUrl).port;
  } catch (_) {
    parsedPort = '';
  }

  const childEnv = {
    ...process.env,
    YOLO_PORT: process.env.YOLO_PORT || parsedPort || '5001'
  };

  console.log(`⏳ Starting YOLO API (${pythonCmd} yolo_api.py) ...`);

  yoloProcess = spawn(pythonCmd, ['yolo_api.py'], {
    cwd: mlDir,
    env: childEnv,
    stdio: 'inherit',
    windowsHide: true
  });

  yoloProcess.on('exit', (code, signal) => {
    console.warn(`⚠️  YOLO API process exited (code=${code}, signal=${signal})`);
    yoloProcess = null;
  });

  const healthy = await waitForYoloHealth(yoloApiUrl);
  if (healthy) {
    console.log('✅ YOLO API started and healthy');
  } else {
    console.warn('⚠️  YOLO API did not become healthy in time (backend will continue)');
  }
};

const stopYoloProcess = () => {
  if (!yoloProcess) return;
  try {
    yoloProcess.kill();
  } catch (_) {
    // ignore
  }
};

process.on('SIGINT', () => {
  stopYoloProcess();
  process.exit(0);
});

process.on('SIGTERM', () => {
  stopYoloProcess();
  process.exit(0);
});

// Trust proxy for accurate IP detection (important for device heartbeat)
// Use number of proxies or specific proxy IPs to avoid ERR_ERL_PERMISSIVE_TRUST_PROXY
app.set('trust proxy', 1); // Trust first proxy only

// Basic security headers
app.use(helmet());

// Enable CORS
app.use(cors({ origin: corsOrigin, credentials: true }));

// JSON parsing with increased limit for base64 image uploads
// Base64 encoding increases file size by ~33%, so 5MB image becomes ~6.7MB
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(morgan('dev'));

// ------------------------------
// Fix Cross-Origin-Opener-Policy
// ------------------------------
app.use((req, res, next) => {
  // Allows Google One Tap / popup OAuth to communicate via postMessage
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

  // Optional: only set COEP if needed
  // res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');

  next();
});

// Determine if we're in development mode
const isDev = process.env.NODE_ENV !== 'production';

// Rate limiting - Stricter for auth routes to prevent brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDev ? 100 : 20, // More lenient in development (100 vs 20)
  message: { message: 'Too many login attempts, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false }, // Disable trust proxy validation
  skip: (req) => {
    // Skip rate limiting for health checks and google-client-id (public endpoint)
    return req.path === '/api/health' || req.path.includes('google-client-id');
  }
});

// General API rate limiting - More lenient for regular API usage
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: isDev ? 1000 : 200, // More lenient in development
  message: { message: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { trustProxy: false }, // Disable trust proxy validation
  skip: (req) => {
    // Skip rate limiting for health checks and auth routes (they have their own limiter)
    return req.path === '/api/health' || req.path.startsWith('/api/auth');
  }
});

// Apply rate limiting - auth routes first, then general API routes
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/google', authLimiter);
app.use('/api/', apiLimiter);

// Connect to MongoDB with proper options
// Enable buffering so operations queue while connecting
mongoose.set('bufferCommands', true);

mongoose.connect(mongoUri, {
  serverSelectionTimeoutMS: 30000, // Increased to 30s for initial connection
  socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
  connectTimeoutMS: 30000, // Increased to 30s for connection
  maxPoolSize: 10, // Maintain up to 10 socket connections
  minPoolSize: 1, // Reduced to 1 (don't require 5 connections)
  retryWrites: true,
  w: 'majority',
  bufferCommands: true // Explicitly enable buffering
})
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas');
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Host: ${mongoose.connection.host}`);
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error.message);
    console.error('   Please check:');
    console.error('   1. MongoDB URI is correct in .env file');
    console.error('   2. Internet connection is active');
    console.error('   3. MongoDB Atlas IP whitelist includes your IP');
    console.error('   4. MongoDB credentials are correct');
    console.warn('⚠️  Server will continue, but database operations may fail until connection is established');
    // Don't exit - let the server start but operations will fail gracefully
  });

// Handle connection events
mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  console.log('✅ MongoDB reconnected');
  });

// ------------------------------
// Routes
// ------------------------------
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/user'));
app.use('/api/detections', require('./routes/detection'));
app.use('/api/notifications', require('./routes/notification'));
app.use('/api/alerts', require('./routes/alerts'));
app.use('/api/properties', require('./routes/property'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/plantations', require('./routes/plantation'));
app.use('/api/password', require('./routes/password'));
app.use('/api/yolo', require('./routes/yolo'));
app.use('/api/devices', require('./routes/deviceRoutes'));
app.use('/api/manager-profiles', require('./routes/managerProfile'));
app.use('/api/esp32', require('./routes/esp32'));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

// Error handler
app.use(errorHandler);

// Export app for testing
if (require.main !== module) {
  module.exports = app;
} else {
  // Start server only if run directly
  (async () => {
    await ensureYoloRunning();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  })();
}
