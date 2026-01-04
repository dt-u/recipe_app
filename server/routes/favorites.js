const express = require('express');
const db = require('../db');
const { verifyToken } = require('../utils/auth');

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  const userId = req.userId;
  try {
    const [rows] = await db.query(
      'SELECT r.*, u.username FROM favorites f JOIN recipes r ON f.recipe_id = r.id JOIN users u ON r.user_id = u.id WHERE f.user_id = ?',
      [userId]
    );

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const favorites = rows.map((recipe) => ({
      ...recipe,
      image_url: recipe.image_url
        ? recipe.image_url.startsWith('http')
          ? recipe.image_url
          : recipe.image_url.startsWith('/Uploads/')
            ? `${baseUrl}${recipe.image_url}`
            : `${baseUrl}/Uploads/${recipe.image_url}`
        : null,
    }));

    console.log('Fetched favorites:', favorites);
    res.json(favorites);
  } catch (err) {
    console.error('Error fetching favorites:', err);
    res.status(500).json({ message: 'Error fetching favorites', error: err.message });
  }
});

router.post('/', verifyToken, async (req, res) => {
  const userId = req.userId;
  const { recipe_id } = req.body;

  if (!recipe_id) return res.status(400).json({ message: 'Recipe ID is required' });

  try {
    const [recipeRows] = await db.query('SELECT * FROM recipes WHERE id = ?', [recipe_id]);
    if (!recipeRows[0]) return res.status(404).json({ message: 'Recipe not found' });

    const [existing] = await db.query('SELECT * FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipe_id]);
    if (existing.length > 0) return res.status(400).json({ message: 'Recipe already in favorites' });

    await db.query('INSERT INTO favorites (user_id, recipe_id) VALUES (?, ?)', [userId, recipe_id]);
    res.status(201).json({ message: 'Added to favorites' });
  } catch (err) {
    console.error('Error adding to favorites:', err);
    res.status(500).json({ message: 'Error adding to favorites', error: err.message });
  }
});

router.delete('/:recipe_id', verifyToken, async (req, res) => {
  const userId = req.userId;
  const recipeId = req.params.recipe_id;

  try {
    const [rows] = await db.query('SELECT * FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
    if (!rows[0]) return res.status(404).json({ message: 'Favorite not found' });

    await db.query('DELETE FROM favorites WHERE user_id = ? AND recipe_id = ?', [userId, recipeId]);
    res.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error('Error removing from favorites:', err);
    res.status(500).json({ message: 'Error removing from favorites', error: err.message });
  }
});

module.exports = router;