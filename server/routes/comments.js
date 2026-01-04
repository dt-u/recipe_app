const express = require('express');
const db = require('../db');
const { verifyToken } = require('../utils/auth');
const { check, validationResult } = require('express-validator');

const router = express.Router();

// Report a comment
router.post('/report', verifyToken, async (req, res) => {
  const { comment_id, reason } = req.body;
  const userId = req.userId;
  const userRole = req.userRole;

  console.log('Report Comment Request:', { comment_id, reason, userId, userRole });

  if (!comment_id || !reason) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    if (userRole === 'admin') {
      return res.status(403).json({ message: 'Admins cannot report comments.' });
    }

    const [comment] = await db.query('SELECT user_id FROM comments WHERE id = ?', [comment_id]);
    if (comment.length === 0) {
      return res.status(404).json({ message: 'Comment not found.' });
    }

    if (parseInt(comment[0].user_id) === parseInt(userId)) {
      return res.status(403).json({ message: 'You cannot report your own comment.' });
    }

    const query = `
      INSERT INTO comment_reports (comment_id, user_id, reason)
      VALUES (?, ?, ?)
    `;
    await db.query(query, [comment_id, userId, reason]);
    res.status(201).json({ message: 'Comment report submitted successfully' });
  } catch (err) {
    console.error('Error reporting comment:', err);
    res.status(500).json({ message: 'Error reporting comment', error: err.message });
  }
});

// Get reported comments
router.get('/reports', verifyToken, async (req, res) => {
  const userRole = req.userRole;

  if (userRole !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Only admins can view comment reports.' });
  }

  try {
    const query = `
      SELECT cr.id, cr.comment_id, cr.user_id, cr.reason, cr.created_at, 
          u.username AS reporter, c.comment AS comment_text, r.id AS recipe_id
      FROM comment_reports cr
      JOIN users u ON cr.user_id = u.id
      JOIN comments c ON cr.comment_id = c.id
      JOIN recipes r ON c.recipe_id = r.id
      ORDER BY cr.created_at DESC
    `;
    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching comment reports:', err);
    res.status(500).json({ message: 'Error fetching comment reports', error: err.message });
  }
});

router.delete('/reports/:id', verifyToken, async (req, res) => {
  const reportId = req.params.id;
  const userRole = req.userRole;

  if (userRole !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Only admins can delete reports.' });
  }

  try {
    const [result] = await db.query('DELETE FROM comment_reports WHERE id = ?', [reportId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    res.json({ message: 'Report deleted successfully.' });
  } catch (err) {
    console.error('Error deleting report:', err);
    res.status(500).json({ message: 'Error deleting report.', error: err.message });
  }
});

router.get('/:recipe_id', async (req, res) => {
  const recipeId = req.params.recipe_id;
  try {
    const [rows] = await db.query(
      'SELECT c.*, u.username FROM comments c JOIN users u ON c.user_id = u.id WHERE c.recipe_id = ? ORDER BY c.created_at DESC',
      [recipeId]
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching comments:', err);
    res.status(500).json({ message: 'Error fetching comments', error: err.message });
  }
});

// Post a new comment
router.post('/:recipe_id', [
  verifyToken,
  check('comment').notEmpty().withMessage('Comment cannot be empty'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const recipeId = req.params.recipe_id;
  const userId = req.userId;
  const { comment } = req.body;

  try {
    // Check if recipe exists
    const [recipeRows] = await db.query('SELECT * FROM recipes WHERE id = ?', [recipeId]);
    if (!recipeRows[0]) return res.status(404).json({ message: 'Recipe not found' });

    await db.query(
      'INSERT INTO comments (user_id, recipe_id, comment) VALUES (?, ?, ?)',
      [userId, recipeId, comment]
    );
    res.status(201).json({ message: 'Comment added successfully' });
  } catch (err) {
    console.error('Error adding comment:', err);
    res.status(500).json({ message: 'Error adding comment', error: err.message });
  }
});

// Delete a comment
router.delete('/:id', verifyToken, async (req, res) => {
  const commentId = req.params.id;
  const userRole = req.userRole;

  try {
    if (userRole !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete comments' });
    }

    const [rows] = await db.query('SELECT * FROM comments WHERE id = ?', [commentId]);
    if (!rows[0]) return res.status(404).json({ message: 'Comment not found' });

    await db.query('DELETE FROM comments WHERE id = ?', [commentId]);
    res.json({ message: 'Comment deleted successfully' });
  } catch (err) {
    console.error('Error deleting comment:', err);
    res.status(500).json({ message: 'Error deleting comment', error: err.message });
  }
});



module.exports = router;