const express = require('express');
const router = express.Router();

module.exports = (db, PORT) => {
  const baseUrl = `http://localhost:${PORT}`;

  router.get('/', async (req, res) => {
    const tagName = req.query.tag;

    try {
      console.log('Fetching popular recipes...', { tag: tagName });
      let query = `
        SELECT r.id, r.title, r.image_url, r.tag_id, t.name as tag, COUNT(f.id) as favorite_count
        FROM recipes r
        LEFT JOIN favorites f ON r.id = f.recipe_id
        AND f.created_at >= NOW() - INTERVAL 7 DAY
        LEFT JOIN tags t ON r.tag_id = t.id
      `;
      let params = [];

      if (tagName) {
        query += ' WHERE t.name = ?';
        params.push(tagName);
      }

      query += `
        GROUP BY r.id, r.title, r.image_url, r.tag_id, t.name
        ORDER BY favorite_count DESC
        LIMIT 3
      `;

      const [rows] = await db.query(query, params);
      console.log('Popular recipes fetched:', rows);

      const formattedRecipes = rows.map(recipe => ({
        ...recipe,
        image_url: recipe.image_url
          ? recipe.image_url.startsWith('http')
            ? recipe.image_url
            : `${baseUrl}/Uploads/${recipe.image_url}`
          : null,
      }));

      res.json(formattedRecipes);
    } catch (err) {
      console.error('Error fetching popular recipes:', err);
      res.status(500).json({ message: 'Error fetching popular recipes', error: err.message });
    }
  });

  return router;
};