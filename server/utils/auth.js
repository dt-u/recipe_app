const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();
const db = require('../db');

module.exports = {
  // Hash password
  hashPassword: async (password) => {
    return await bcrypt.hash(password, 10);
  },
  comparePassword: async (password, hash) => {
    return await bcrypt.compare(password, hash);
  },
  // JWT token
  generateToken: (userId, role) => {
    return jwt.sign(
      { id: userId, role },
      process.env.JWT_SECRET || 'your_jwt_secret',
      { expiresIn: '1h' }
    );
  },
  // Middleware
  verifyToken: async (req, res, next) => {
    try {
      const token = req.headers.authorization?.split(' ')[1];
      if (!token) return res.status(401).json({ message: 'No token provided' });

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.userId = decoded.id;
      req.userRole = decoded.role;
      next();
    } catch (err) {
      console.error('Error verifying token:', err);
      res.status(401).json({ message: 'Invalid token' });
    }
  },
};