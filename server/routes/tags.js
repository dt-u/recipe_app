const express = require('express');
const db = require('../db');
const { verifyToken } = require('../utils/auth');
const { check, validationResult } = require('express-validator');

const router = express.Router();

// GET /api/tags
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM tags');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching tags:', err);
    res.status(500).json({ message: 'Error fetching tags', error: err.message });
  }
});

module.exports = router;