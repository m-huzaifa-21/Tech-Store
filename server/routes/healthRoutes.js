const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

router.get('/', (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: 'OK',
    service: 'TechStore API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    database: {
      status: DB_STATES[readyState] || 'unknown',
      name: mongoose.connection.name || null,
    },
  });
});

module.exports = router;
