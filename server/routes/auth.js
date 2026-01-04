const express = require('express');
const { check, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { hashPassword, comparePassword, generateToken, verifyToken } = require('../utils/auth');
const { sendResetEmail } = require('../utils/email');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const router = express.Router();

// Ensure the uploads directory exists
const uploadDir = path.join(__dirname, '../Uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Created directory:', uploadDir);
}

// Configure Multer for image storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `avatar-${Date.now()}.${file.mimetype.split('/')[1]}`);
  },
});

// File filter (only allow images)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
});

// Serve static files from the uploads directory
router.use('/uploads', express.static(uploadDir));

// Register API
router.post('/register', [
  check('username').notEmpty().withMessage('Username is required'),
  check('email').isEmail().withMessage('Invalid email'),
  check('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { username, email, password } = req.body;
  try {
    // Check if username exists
    const [existingUsername] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (existingUsername.length > 0) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    // Check if email exists
    const [existingEmail] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingEmail.length > 0) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    const hashedPassword = await hashPassword(password);
    const [result] = await db.query('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hashedPassword]);
    res.status(201).json({ message: 'User registered', userId: result.insertId });
  } catch (err) {
    console.error('Error registering user:', err);
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
});

// Login API
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [user] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (user.length === 0) return res.status(400).json({ message: 'Invalid username or password' });

    if (user[0].status === 'inactive') {
      return res.status(403).json({ message: 'Your account is inactive. Please contact admin.' });
    }

    const isMatch = await comparePassword(password, user[0].password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid username or password' });

    const token = generateToken(user[0].id, user[0].role);
    res.status(200).json({ token });
  } catch (err) {
    console.error('Error logging in:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Forgot Password API
router.post('/forgot-password', [
  check('email').isEmail().withMessage('Invalid email'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) return res.status(404).json({ message: 'Email not found' });

    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiryDate = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await db.query(
      'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE email = ?',
      [resetToken, expiryDate, email]
    );

    await sendResetEmail(email, resetToken);
    res.json({ message: 'Reset link sent to your email', username: user.username }); // Trả về username
  } catch (err) {
    console.error('Error sending reset email:', err);
    res.status(500).json({ message: 'Error sending reset email', error: err.message });
  }
});

// Reset Password API
router.post('/reset-password', [
  check('token').notEmpty().withMessage('Token is required'),
  check('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { token, newPassword } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE reset_token = ? AND reset_token_expiry > NOW()', [token]);
    const user = rows[0];
    if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

    const hashedPassword = await hashPassword(newPassword);
    await db.query('UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE reset_token = ?', [hashedPassword, token]);
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    console.error('Error resetting password:', err);
    res.status(500).json({ message: 'Error resetting password', error: err.message });
  }
});

// Get Users API
router.get('/users', verifyToken, async (req, res) => {
  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const [rows] = await db.query('SELECT id, username, email, role, avatar, status FROM users');
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const users = rows.map(user => ({
      ...user,
      avatar: user.avatar ? `${baseUrl}/Uploads/${user.avatar}` : null,
    }));

    res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ message: 'Error fetching users', error: err.message });
  }
});

// Update Profile API
router.put('/update-profile', verifyToken, upload.single('avatar'), async (req, res) => {
  const { email, currentPassword, password } = req.body;
  const userId = req.userId;

  try {
    if (currentPassword && password) {
      const [user] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
      if (!user.length) {
        return res.status(400).json({ message: 'User not found' });
      }
      const isMatch = await comparePassword(currentPassword, user[0].password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }
    }

    if (email) {
      const [existingEmail] = await db.query('SELECT * FROM users WHERE email = ? AND id != ?', [email, userId]);
      if (existingEmail.length > 0) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    await db.query(
      'UPDATE users SET email = IFNULL(?, email), password = IFNULL(?, password), avatar = IFNULL(?, avatar) WHERE id = ?',
      [email || null, password ? await hashPassword(password) : null, req.file?.filename || null, userId]
    );

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const avatarUrl = req.file ? `${baseUrl}/Uploads/${req.file.filename}` : null;

    res.json({ message: 'Profile updated successfully', avatar: avatarUrl });
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ message: 'An error occurred while updating profile', error: err.message });
  }
});

// Get Profile API
router.get('/profile', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, username, email, role, avatar FROM users WHERE id = ?', [req.userId]);
    if (rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const user = rows[0];
    user.avatar = user.avatar
      ? user.avatar.startsWith('http')
        ? user.avatar
        : `${baseUrl}/Uploads/${user.avatar}`
      : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';

    res.json(user);
  } catch (err) {
    console.error('Error fetching user profile:', err);
    res.status(500).json({ message: 'Error fetching user profile', error: err.message });
  }
});

// Check Email API
router.post('/check-email', [
  check('email').isEmail().withMessage('Invalid email'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { email } = req.body;
  try {
    const [rows] = await db.query('SELECT username FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) return res.status(404).json({ message: 'Email not found' });

    res.json({ username: user.username }); // Trả về username
  } catch (err) {
    console.error('Error checking email:', err);
    res.status(500).json({ message: 'Error checking email', error: err.message });
  }
});

router.get('/me', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query('SELECT id, username, role FROM users WHERE id = ?', [req.userId]);
        if (rows.length === 0) return res.status(404).json({ message: 'User not found' });

        res.json(rows[0]);
    } catch (err) {
        console.error('Error fetching user info:', err);
        res.status(500).json({ message: 'Error fetching user info', error: err.message });
    }
});

// Middleware to check role
const checkRole = (requiredRole) => {
  return (req, res, next) => {
    if (req.userRole !== requiredRole) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
};

router.put('/users/:id/status', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    if (req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    res.status(200).json({ message: 'User status updated successfully' });
  } catch (err) {
    console.error('Error updating user status:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;