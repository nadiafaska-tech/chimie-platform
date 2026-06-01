require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const initDB = require('./db/init');

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// CORS — dev only (in prod the server serves the frontend itself)
if (!isProd) {
  app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3001',
    credentials: true
  }));
}

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/progress',  require('./routes/progress'));
app.use('/api/comments',  require('./routes/comments'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// Serve React frontend in production
if (isProd) {
  const clientDist = path.join(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;

initDB()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Serveur démarré sur le port ${PORT}`));
  })
  .catch((err) => {
    console.error('Impossible de démarrer sans base de données:', err.message);
    process.exit(1);
  });
