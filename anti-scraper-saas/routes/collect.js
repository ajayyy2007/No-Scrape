const express = require('express');
const router = express.Router();
const db = require('../database');

router.post('/', (req, res) => {
  const { apiKey, type, userAgent, ip, url, timestamp } = req.body;
  
  if (!apiKey) {
    return res.status(400).json({ error: 'API key is required' });
  }

  const user = db.prepare('SELECT id FROM users WHERE api_key = ?').get(apiKey);
  if (!user) {
    return res.status(401).json({ error: 'Invalid API key' });
  }

  // Get IP from Express proxy or request
  const clientIp = ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
  
  try {
    const stmt = db.prepare('INSERT INTO scraper_events (user_id, type, user_agent, ip, page_url, timestamp) VALUES (?, ?, ?, ?, ?, ?)');
    stmt.run(
      user.id,
      type || 'unknown',
      userAgent || req.headers['user-agent'] || 'unknown',
      clientIp,
      url || '',
      timestamp || new Date().toISOString()
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving event:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
