const express = require('express');
const router = express.Router();

const { verifyGoogleIdToken, getGoogleClientId, register, login, me } = require('../controllers/authcontroller');
const { authRequired } = require('../middleware/auth');

router.post('/google', verifyGoogleIdToken);
router.get('/google-client-id', getGoogleClientId);

router.post('/register', register);
router.post('/login', login);
router.get('/me', authRequired, me);

// Test email endpoint - only in development
router.post('/test-email', authRequired, async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ message: 'Not available in production' });
  }
  try {
    const { sendEmail } = require('../services/emailservices');
    const result = await sendEmail({
      to: req.body.to || req.user.email,
      subject: '✅ SADS Email Test',
      html: `<p>Email notifications are working correctly for SADS.</p><p>Sent at: ${new Date().toLocaleString()}</p>`
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;



