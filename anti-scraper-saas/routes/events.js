const express = require('express');
const router = express.Router();
const db = require('../database');
const requireAuth = require('../middleware/authMiddleware');
const crypto = require('crypto');

router.get('/events', requireAuth, (req, res) => {
  const events = db.prepare('SELECT * FROM scraper_events WHERE user_id = ? ORDER BY timestamp DESC LIMIT 100').all(req.user.id);
  res.json(events);
});

router.get('/stats', requireAuth, (req, res) => {
  const userId = req.user.id;
  
  // Total events today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const totalToday = db.prepare('SELECT COUNT(*) as count FROM scraper_events WHERE user_id = ? AND timestamp >= ?').get(userId, todayStart.toISOString()).count;
  
  const botsBlocked = db.prepare('SELECT COUNT(*) as count FROM scraper_events WHERE user_id = ? AND type != \'honeypot\'').get(userId).count;
  const honeypotHits = db.prepare('SELECT COUNT(*) as count FROM scraper_events WHERE user_id = ? AND type = \'honeypot\'').get(userId).count;
  
  // Suspicious IPs - distinct count
  const suspiciousIps = db.prepare('SELECT COUNT(DISTINCT ip) as count FROM scraper_events WHERE user_id = ?').get(userId).count;

  // Last 7 days chart data
  const chartData = db.prepare(`
    SELECT date(timestamp) as date, COUNT(*) as count 
    FROM scraper_events 
    WHERE user_id = ? AND timestamp >= date('now', '-7 days')
    GROUP BY date(timestamp)
    ORDER BY date ASC
  `).all(userId);

  res.json({
    totalToday,
    botsBlocked,
    honeypotHits,
    suspiciousIps,
    chartData
  });
});

router.post('/settings/regenerate-key', requireAuth, (req, res) => {
  const newKey = crypto.randomUUID();
  try {
    db.prepare('UPDATE users SET api_key = ? WHERE id = ?').run(newKey, req.user.id);
    res.json({ success: true, newKey });
  } catch(e) {
    res.status(500).json({ error: 'Failed to regenerate key' });
  }
});

module.exports = router;
