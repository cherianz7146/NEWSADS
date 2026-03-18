const express = require('express');
const axios = require('axios');
const router = express.Router();

// Proxy POST /api/esp32/buzzer -> http://<ip>/buzzer
router.post('/buzzer', async (req, res) => {
  const { ip, confidence, animal } = req.body;
  if (!ip) return res.status(400).json({ message: 'ESP32 IP is required' });

  try {
    const response = await axios.post(
      `http://${ip}/buzzer`,
      { confidence, animal },
      { timeout: 5000, headers: { 'Content-Type': 'application/json' } }
    );
    res.json(response.data);
  } catch (err) {
    res.status(502).json({ message: `ESP32 unreachable: ${err.message}` });
  }
});

// Proxy GET /api/esp32/status -> http://<ip>/status
router.get('/status', async (req, res) => {
  const { ip } = req.query;
  if (!ip) return res.status(400).json({ message: 'ESP32 IP is required' });

  try {
    const response = await axios.get(`http://${ip}/status`, { timeout: 5000 });
    res.json(response.data);
  } catch (err) {
    res.status(502).json({ message: `ESP32 unreachable: ${err.message}` });
  }
});

module.exports = router;
