const express = require('express');
const { check, validationResult } = require('express-validator');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const db = require('../db');
const { verifyToken } = require('../utils/auth');
const { checkRole } = require('./auth');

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
    cb(null, `recipe-${Date.now()}.${file.mimetype.split('/')[1]}`);
  },
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file && !['image/jpeg', 'image/png'].includes(file.mimetype)) {
      return cb(new Error('Only JPG or PNG files are supported'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
});

// Serve static files from the uploads directory
router.use('/uploads', express.static(uploadDir));

// Get all public recipes
router.get('/public', async (req, res) => {
  let tagName = req.query.tag;

  try {
    // Decode tagName to handle URL-encoded characters (e.g., %26 -> &)
    if (tagName) {
      tagName = decodeURIComponent(tagName);
      console.log('Decoded tagName for public:', tagName);
    }

    let query = `
      SELECT r.*, t.name AS tag, u.username
      FROM recipes r
      JOIN users u ON r.user_id = u.id
      LEFT JOIN tags t ON r.tag_id = t.id
    `;
    let params = [];

    if (tagName) {
      query += ' WHERE t.name = ?';
      params.push(tagName);
    }

    query += ' ORDER BY r.created_at DESC';

    console.log('Public query:', query);
    console.log('Public params:', params);

    const [rows] = await db.query(query, params);

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const recipes = rows.map((recipe) => ({
      ...recipe,
      image_url: recipe.image_url
        ? recipe.image_url.startsWith('http')
          ? recipe.image_url
          : `${baseUrl}/Uploads/${recipe.image_url}`
        : null,
    }));

    console.log('Public recipes fetched:', recipes.length);
    res.json(recipes);
  } catch (err) {
    console.error('Error fetching public recipes:', err);
    res.status(500).json({ message: 'Error fetching public recipes', error: err.message });
  }
});

// Get popular recipes (based on favorites in the last 7 days)
router.get('/popular', async (req, res) => {
  let tagName = req.query.tag;

  try {
    // Decode tagName to handle URL-encoded characters
    if (tagName) {
      tagName = decodeURIComponent(tagName);
      console.log('Decoded tagName for popular:', tagName);
    }

    let query = `
      SELECT r.*, u.username, 
      COUNT(f.id) as favorite_count
      FROM recipes r
      LEFT JOIN favorites f ON r.id = f.recipe_id
      LEFT JOIN tags t ON r.tag_id = t.id
    `;
    let params = [];

    if (tagName) {
      query += ' WHERE t.name = ?';
      params.push(tagName);
    }

    query += `
      GROUP BY r.id, r.title, r.image_url, r.user_id, r.ingredients, r.instructions, r.created_at, r.tag_id, u.username
      ORDER BY favorite_count DESC
      LIMIT 3
    `;

    console.log('Popular query:', query);
    console.log('Popular params:', params);

    const [rows] = await db.query(query, params);

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const recipes = rows.map((recipe) => ({
      ...recipe,
      image_url: recipe.image_url
        ? recipe.image_url.startsWith('http')
          ? recipe.image_url
          : `${baseUrl}/Uploads/${recipe.image_url}`
        : null,
      tag: recipe.tags,
    }));

    console.log('Popular recipes fetched:', recipes.length);
    res.json(recipes);
  } catch (err) {
    console.error('Error fetching popular recipes:', err);
    res.status(500).json({ message: 'Error fetching popular recipes', error: err.message });
  }
});

// Get all recipes
router.get('/all', async (req, res) => {
  let tagName = req.query.tag;

  try {
    // Decode tagName to handle URL-encoded characters
    if (tagName) {
      tagName = decodeURIComponent(tagName);
      console.log('Decoded tagName for all:', tagName);
    }

    let query = `
      SELECT r.*, u.username 
      FROM recipes r 
      JOIN users u ON r.user_id = u.id
    `;
    let params = [];

    if (tagName) {
      query += ' WHERE r.tags = ?';
      params.push(tagName);
    }

    query += ' ORDER BY r.created_at DESC';

    console.log('All query:', query);
    console.log('All params:', params);

    const [rows] = await db.query(query, params);

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const recipes = rows.map((recipe) => ({
      ...recipe,
      image_url: recipe.image_url
        ? recipe.image_url.startsWith('http')
          ? recipe.image_url
          : recipe.image_url.startsWith('/Uploads/')
            ? `${baseUrl}${recipe.image_url}`
            : `${baseUrl}/Uploads/${recipe.image_url}`
        : null,
      tag: recipe.tags,
    }));

    console.log('Fetched all recipes:', recipes.length);
    res.json(recipes);
  } catch (err) {
    console.error('Error fetching all recipes:', err);
    res.status(500).json({ message: 'Error fetching all recipes', error: err.message });
  }
});

// Get list of user's recipes (requires authentication)
router.get('/my-recipes', verifyToken, async (req, res) => {
  const userId = req.userId;
  let tagName = req.query.tag;

  try {
    // Decode tagName to handle URL-encoded characters
    if (tagName) {
      tagName = decodeURIComponent(tagName);
      console.log('Decoded tagName for my-recipes:', tagName);
    }

    let query = `
      SELECT r.*, u.username 
      FROM recipes r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.user_id = ?
    `;
    let params = [userId];

    if (tagName) {
      query += ' AND r.tags = ?';
      params.push(tagName);
    }

    query += ' ORDER BY r.created_at DESC';

    console.log('My-recipes query:', query);
    console.log('My-recipes params:', params);

    const [rows] = await db.query(query, params);

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const recipes = rows.map((recipe) => ({
      ...recipe,
      image_url: recipe.image_url
        ? recipe.image_url.startsWith('http')
          ? recipe.image_url
          : recipe.image_url.startsWith('/Uploads/')
            ? `${baseUrl}${recipe.image_url}`
            : `${baseUrl}/Uploads/${recipe.image_url}`
        : null,
      tag: recipe.tags,
    }));

    console.log('Fetched user recipes:', recipes.length);
    res.json(recipes);
  } catch (err) {
    console.error('Error fetching recipe list:', err);
    res.status(500).json({ message: 'Error fetching recipe list', error: err.message });
  }
});

// Search recipes by keyword
router.get('/search', [
  check('keyword').notEmpty().withMessage('Keyword is required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  let { keyword, tag } = req.query;
  
  try {
    // Decode tag to handle URL-encoded characters
    if (tag) {
      tag = decodeURIComponent(tag);
      console.log('Decoded tag for search:', tag);
    }

    let query = `
      SELECT r.*, u.username 
      FROM recipes r 
      JOIN users u ON r.user_id = u.id 
      WHERE (r.title LIKE ? OR r.ingredients LIKE ?)
    `;
    let params = [`%${keyword}%`, `%${keyword}%`];

    if (tag) {
      query += ' AND r.tags = ?';
      params.push(tag);
    }

    console.log('Search query:', query);
    console.log('Search params:', params);

    const [rows] = await db.query(query, params);

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const recipes = rows.map((recipe) => ({
      ...recipe,
      image_url: recipe.image_url
        ? recipe.image_url.startsWith('http')
          ? recipe.image_url
          : recipe.image_url.startsWith('/Uploads/')
            ? `${baseUrl}${recipe.image_url}`
            : `${baseUrl}/Uploads/${recipe.image_url}`
        : null,
      tag: recipe.tags,
    }));

    console.log('Search results:', recipes.length);
    res.json(recipes);
  } catch (err) {
    console.error('Error searching recipes:', err);
    res.status(500).json({ message: 'Error searching recipes', error: err.message });
  }
});

// Create a new recipe
router.post('/', [
  verifyToken,
  upload.single('image'),
  check('title').notEmpty().withMessage('Title is required'),
  check('ingredients').notEmpty().withMessage('Ingredients are required'),
  check('instructions').notEmpty().withMessage('Instructions are required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, ingredients, instructions, tag_id } = req.body;
  const userId = req.userId;
  const image_url = req.file ? req.file.filename : null;

  try {
    const [result] = await db.query(
      'INSERT INTO recipes (user_id, title, ingredients, instructions, image_url, tag_id) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, title, ingredients, instructions, image_url, tag_id || null]
    );
    res.status(201).json({ message: 'Recipe created successfully', recipeId: result.insertId });
  } catch (err) {
    console.error('Error creating recipe:', err);
    res.status(500).json({ message: 'Error creating recipe', error: err.message });
  }
});

// Report a recipe
router.post('/report', verifyToken, async (req, res) => {
  const { recipe_id, reason } = req.body;
  const userId = req.userId;
  const userRole = req.userRole;

  console.log('Report Request:', { recipe_id, reason, userId, userRole });

  if (!recipe_id || !reason) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  try {
    if (userRole === 'admin') {
      return res.status(403).json({ message: 'Admins cannot report recipes.' });
    }

    const [recipe] = await db.query('SELECT user_id FROM recipes WHERE id = ?', [recipe_id]);
    if (recipe.length === 0) {
      return res.status(404).json({ message: 'Recipe not found.' });
    }

    if (parseInt(recipe[0].user_id) === parseInt(userId)) {
      return res.status(403).json({ message: 'You cannot report your own recipe.' });
    }

    const query = `
      INSERT INTO recipe_reports (recipe_id, user_id, reason)
      VALUES (?, ?, ?)
    `;
    await db.query(query, [recipe_id, userId, reason]);
    res.status(201).json({ message: 'Report submitted successfully' });
  } catch (err) {
    console.error('Error submitting report:', err);
    res.status(500).json({ message: 'Error submitting report', error: err.message });
  }
});

// Get all recipe reports (admin only)
router.get('/reports', verifyToken, async (req, res) => {
  const userRole = req.userRole;

  if (userRole !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Only admins can view reports.' });
  }

  try {
    const query = `
      SELECT r.id, r.recipe_id, r.user_id, r.reason, r.created_at, u.username AS reporter, re.title AS recipe_title
      FROM recipe_reports r
      JOIN users u ON r.user_id = u.id
      JOIN recipes re ON r.recipe_id = re.id
      ORDER BY r.created_at DESC
    `;
    const [rows] = await db.query(query);
    console.log('Fetched reports:', rows);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching reports:', err);
    res.status(500).json({ message: 'Error fetching reports', error: err.message });
  }
});

// Delete a recipe report (admin only)
router.delete('/reports/:id', verifyToken, async (req, res) => {
  const reportId = req.params.id;
  const userRole = req.userRole;

  if (userRole !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Only admins can delete reports.' });
  }

  try {
    const [result] = await db.query('DELETE FROM recipe_reports WHERE id = ?', [reportId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    res.json({ message: 'Report deleted successfully.' });
  } catch (err) {
    console.error('Error deleting report:', err);
    res.status(500).json({ message: 'Error deleting report.', error: err.message });
  }
});

// Get recipes by user ID
router.get('/user/:userId', verifyToken, async (req, res) => {
  const { userId } = req.params;
  let tagName = req.query.tag;

  try {
    // Decode tagName to handle URL-encoded characters
    if (tagName) {
      tagName = decodeURIComponent(tagName);
      console.log('Decoded tagName for user:', tagName);
    }

    let query = `
      SELECT r.*, u.username 
      FROM recipes r 
      JOIN users u ON r.user_id = u.id 
      WHERE r.user_id = ?
    `;
    let params = [userId];

    if (tagName) {
      query += ' AND r.tags = ?';
      params.push(tagName);
    }

    console.log('User query:', query);
    console.log('User params:', params);

    const [rows] = await db.query(query, params);

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const recipes = rows.map((recipe) => ({
      ...recipe,
      image_url: recipe.image_url
        ? recipe.image_url.startsWith('http')
          ? recipe.image_url
          : recipe.image_url.startsWith('/Uploads/')
            ? `${baseUrl}${recipe.image_url}`
            : `${baseUrl}/Uploads/${recipe.image_url}`
        : null,
      tag: recipe.tags,
    }));

    console.log('Fetched user recipes for userId:', userId, recipes.length);
    res.json(recipes);
  } catch (err) {
    console.error('Error fetching user recipes:', err);
    res.status(500).json({ message: 'Error fetching user recipes', error: err.message });
  }
});

// Get recipe details by ID
router.get('/:id', async (req, res) => {
  const recipeId = req.params.id;
  try {
    const [rows] = await db.query(`
      SELECT r.*, t.name AS tag_name, u.username
      FROM recipes r
      LEFT JOIN tags t ON r.tag_id = t.id
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `, [recipeId]);

    if (rows.length === 0) return res.status(404).json({ message: 'Recipe not found' });

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const recipe = rows[0];
    recipe.image_url = recipe.image_url
      ? recipe.image_url.startsWith('http')
        ? recipe.image_url
        : `${baseUrl}/Uploads/${recipe.image_url}`
      : null;

    res.json(recipe);
  } catch (err) {
    console.error('Error fetching recipe:', err);
    res.status(500).json({ message: 'Error fetching recipe', error: err.message });
  }
});

// Update a recipe
router.put('/:id', [
  verifyToken,
  upload.single('image'),
  check('title').notEmpty().withMessage('Title is required'),
  check('ingredients').notEmpty().withMessage('Ingredients are required'),
  check('instructions').notEmpty().withMessage('Instructions are required'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, ingredients, instructions, tag_id } = req.body;
  const userId = req.userId;
  const recipeId = req.params.id;
  const image_url = req.file ? req.file.filename : req.body.image_url || null;

  try {
    const [rows] = await db.query('SELECT user_id FROM recipes WHERE id = ?', [recipeId]);
    if (rows.length === 0) return res.status(404).json({ message: 'Recipe not found.' });

    const recipe = rows[0];
    if (parseInt(userId) !== recipe.user_id) {
      return res.status(403).json({ message: 'Access denied. Only the recipe creator can edit this recipe.' });
    }

    if (tag_id) {
      const [tagRows] = await db.query('SELECT * FROM tags WHERE id = ?', [tag_id]);
      if (tagRows.length === 0) {
        return res.status(400).json({ message: 'Invalid tag selected' });
      }
    }

    const [result] = await db.query(
      'UPDATE recipes SET title = ?, ingredients = ?, instructions = ?, image_url = ?, tag_id = ? WHERE id = ?',
      [title, ingredients, instructions, image_url, tag_id || null, recipeId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Recipe not found.' });
    }

    res.json({ message: 'Recipe updated successfully' });
  } catch (err) {
    console.error('Error updating recipe:', err);
    res.status(500).json({ message: 'Error updating recipe', error: err.message });
  }
});

// Delete a recipe
router.delete('/:id', verifyToken, async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query('SELECT user_id FROM recipes WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Recipe not found.' });

    const recipe = rows[0];

    if (req.userRole !== 'admin' && parseInt(req.userId) !== recipe.user_id) {
      return res.status(403).json({ message: 'Access denied. Only admins or the recipe creator can delete this recipe.' });
    }

    await db.query('DELETE FROM favorites WHERE recipe_id = ?', [id]);
    await db.query('DELETE FROM comments WHERE recipe_id = ?', [id]);

    const [result] = await db.query('DELETE FROM recipes WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Recipe not found.' });
    }

    res.json({ message: 'Recipe deleted successfully.' });
  } catch (err) {
    console.error('Error deleting recipe:', err);
    res.status(500).json({ message: 'Error deleting recipe.', error: err.message });
  }
});

module.exports = router;