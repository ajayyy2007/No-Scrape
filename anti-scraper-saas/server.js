require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const db = require('./database'); // ensure DB connects on start

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({ origin: '*' })); // collect needs open CORS
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const authRoutes = require('./routes/auth');
const collectRoutes = require('./routes/collect');
const eventsRoutes = require('./routes/events');

app.use('/api/auth', authRoutes);
app.use('/api/collect', collectRoutes);
app.use('/api', eventsRoutes); // for events and stats and settings

// HTML route fallback
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(__dirname, 'public', 'dashboard.html')));
app.get('/incidents', (req, res) => res.sendFile(path.join(__dirname, 'public', 'incidents.html')));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
