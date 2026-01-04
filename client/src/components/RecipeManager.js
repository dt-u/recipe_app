import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../App.css';

const RecipeManager = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [recipe, setRecipe] = useState({
    title: '',
    ingredients: '',
    instructions: '',
    tag: '',
    image: null,
  });
  const [tags, setTags] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchTags = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/tags', { timeout: 10000 });
      console.log('Tags response:', response.data);
      if (Array.isArray(response.data)) {
        setTags(response.data);
      } else {
        setError('Invalid tags data format');
      }
    } catch (err) {
      console.error('Error fetching tags:', err.response?.data || err.message);
      setError('Failed to load tags. Please try again later.');
    }
  };

  useEffect(() => {
    fetchTags();
  }, []);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please log in to edit the recipe.');
          navigate('/login');
          return;
        }
        const response = await axios.get(`http://localhost:5000/api/recipes/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('Fetched recipe:', response.data);
        setRecipe({
          ...response.data,
          tag: response.data.tag_id || '',
        });
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Unable to fetch recipe details. Please try again.';
        setError(errorMessage);
        console.error('Error fetching recipe:', err.response || err);
      } finally {
        setLoading(false);
      }
    };

    if (isEditing) {
      fetchRecipe();
    }
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      const file = files[0];
      if (file) {
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
          setError('Please select a JPG or PNG file.');
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          setError('Image file size must not exceed 2MB.');
          return;
        }
        setRecipe((prev) => ({ ...prev, image: file }));
      }
    } else {
      console.log(`Field ${name} changed to:`, value);
      setRecipe((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Please log in to save the recipe.');
        navigate('/login');
        return;
      }

      const formattedInstructions = recipe.instructions
        .split('\n')
        .filter((line) => line.trim() !== '')
        .map((line, index) => `${index + 1}. ${line.trim()}`)
        .join('\n');

      const data = new FormData();
      data.append('title', recipe.title);
      data.append('ingredients', recipe.ingredients);
      data.append('instructions', formattedInstructions);
      data.append('tag_id', recipe.tag);
      if (recipe.image) {
        data.append('image', recipe.image);
      } else if (isEditing) {
        data.append('image_url', recipe.image_url || '');
      }

      const url = isEditing
        ? `http://localhost:5000/api/recipes/${id}`
        : 'http://localhost:5000/api/recipes';
      const method = isEditing ? 'put' : 'post';

      const response = await axios[method](url, data, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      alert(isEditing ? 'Recipe updated successfully!' : 'Recipe created successfully!');
      navigate('/my-recipes');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Unable to save the recipe. Please check the data and try again.';
      setError(errorMessage);
      console.error('Error saving recipe:', err.response || err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recipe-manager-container">
      <h1 className="form-title">{isEditing ? 'Edit Recipe' : 'Create New Recipe'}</h1>
      {error && <p className="error-message">{error}</p>}
      {loading && (
        <div className="loading-spinner-container">
          <span className="loading-spinner"></span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="recipe-form">
        <div className="form-group">
          <label htmlFor="title" className="form-label">Title</label>
          <input
            type="text"
            id="title"
            name="title"
            value={recipe.title}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="ingredients" className="form-label">Ingredients</label>
          <textarea
            id="ingredients"
            name="ingredients"
            value={recipe.ingredients}
            onChange={handleChange}
            className="form-textarea"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="instructions" className="form-label">Instructions</label>
          <textarea
            id="instructions"
            name="instructions"
            value={recipe.instructions}
            onChange={handleChange}
            className="form-textarea"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="tag" className="form-label">Tag</label>
          <select
            id="tag"
            name="tag"
            value={recipe.tag || ''}
            onChange={handleChange}
            className="form-select"
          >
            <option value="">Select a tag</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {tag.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="image" className="form-label">Image</label>
          <input
            type="file"
            id="image"
            name="image"
            accept="image/jpeg,image/png"
            onChange={handleChange}
            className="form-input"
          />
          {isEditing && recipe.image_url && (
            <div className="image-preview-container">
              <p className="image-note">Current Image:</p>
              <img
                src={recipe.image_url}
                alt="Current Recipe"
                className="image-preview"
                onError={(e) => {
                  console.error('Image load error:', recipe.image_url);
                  e.target.src = '/default-recipe.jpg';
                }}
              />
              <p className="image-note">Leave blank if you do not want to change the image.</p>
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
        >
          {isEditing ? 'Update Recipe' : 'Create Recipe'}
        </button>
      </form>
      <button
        onClick={() => navigate('/my-recipes')}
        className="btn btn-secondary"
        style={{ marginTop: '15px' }}
      >
        Back to My Recipes
      </button>
    </div>
  );
};

export default RecipeManager;