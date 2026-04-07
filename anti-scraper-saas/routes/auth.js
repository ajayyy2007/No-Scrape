const express = require('express');
const router = express.Router();
const db = require('../database');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const requireAuth = require('../middleware/authMiddleware');

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function generateApiKey() {
  return crypto.randomUUID();
}

router.post('/register', (req, res) => {
  const { name, email, password, website_url } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const hashedPassword = hashPassword(password);
  const apiKey = generateApiKey();

  try {
    const stmt = db.prepare('INSERT INTO users (name, email, password_hash, website_url, api_key) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(name, email, hashedPassword, website_url, apiKey);
    
    // Auto-login
    const token = jwt.sign({ id: info.lastInsertRowid, email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.cookie('jwt', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
    
    res.json({ message: 'Registered successfully', success: true });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(400).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

  const hashedPassword = hashPassword(password);
  
  const user = db.prepare('SELECT * FROM users WHERE email = ? AND password_hash = ?').get(email, hashedPassword);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('jwt', token, { httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 });
  
  res.json({ message: 'Logged in successfully', success: true });
});

router.post('/logout', (req, res) => {
  res.clearCookie('jwt');
  res.json({ message: 'Logged out successfully' });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, name, email, website_url, api_key, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

module.exports = router;
