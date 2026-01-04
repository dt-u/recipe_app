import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { FaEdit, FaTrash } from 'react-icons/fa';
import '../App.css';

const formattedImageUrl = (imageUrl) => {
  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  return imageUrl
    ? imageUrl.startsWith('http')
      ? imageUrl
      : `${API_URL}/Uploads/${imageUrl}`
    : 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
};

const MyRecipes = () => {
  const [recipes, setRecipes] = useState([]); 
  const [editRecipe, setEditRecipe] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeRecipeId, setActiveRecipeId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please log in to view recipes.');
          navigate('/login');
          return;
        }

        const response = await axios.get('http://localhost:5000/api/recipes/my-recipes', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRecipes(response.data);
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Unable to fetch recipe list. Please try again.';
        setError(errorMessage);
        console.error('Error:', err.response || err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [navigate]);

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditRecipe((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const data = new FormData();
      data.append('title', editRecipe.title);
      data.append('ingredients', editRecipe.ingredients);
      data.append('instructions', editRecipe.instructions);
      data.append('category', editRecipe.category);
      data.append('image_url', editRecipe.image_url || '');

      await axios.put(`http://localhost:5000/api/recipes/${editRecipe.id}`, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRecipes((prev) =>
        prev.map((recipe) =>
          recipe.id === editRecipe.id ? editRecipe : recipe
        )
      );
      setEditRecipe(null);
      alert('Recipe updated successfully!');
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Unable to update recipe. Please try again.';
      setError(errorMessage);
      console.error('Error:', err.response || err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      setError('');

      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/recipes/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setRecipes((prev) => prev.filter((recipe) => recipe.id !== id));

        alert('Recipe deleted successfully!');
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Unable to delete recipe. Please try again.';
        setError(errorMessage);
        console.error('Error:', err.response || err);
      }
    }
  };

  const parseInstructions = (instructions) => {
    if (!instructions) return [];
    const steps = instructions.split(/(?=\d+\.\s)/).filter(step => step.trim() !== '');
    return steps.map(step => step.trim());
  };

  const toggleDetails = (id) => {
    setActiveRecipeId(activeRecipeId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="loading">
        <span className="loading-spinner"></span>
      </div>
    );
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="container">
      <h1>My Recipes ({recipes.length})</h1>
      {editRecipe ? (
        <div className="form-container">
          <h2>Edit Recipe</h2>
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label htmlFor="title">Title</label>
              <input
                type="text"
                id="title"
                name="title"
                value={editRecipe.title}
                onChange={handleEditChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="ingredients">Ingredients</label>
              <textarea
                id="ingredients"
                name="ingredients"
                value={editRecipe.ingredients}
                onChange={handleEditChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="instructions">Instructions</label>
              <textarea
                id="instructions"
                name="instructions"
                value={editRecipe.instructions}
                onChange={handleEditChange}
                required
                className="large"
              />
            </div>
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <input
                type="text"
                id="category"
                name="category"
                value={editRecipe.category}
                onChange={handleEditChange}
              />
            </div>
            {editRecipe.image_url && (
              <div className="form-group">
                <label>Current Image</label>
                <img
                  src={formattedImageUrl(editRecipe.image_url)}
                  alt="Current Recipe"
                  className="recipe-image-preview"
                  onError={(e) => {
                    e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                  }}
                />
              </div>
            )}
            <div className="btn-group">
              <button type="submit" disabled={loading} className="btn-submit">
                Update
              </button>
              <button
                type="button"
                onClick={() => setEditRecipe(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <>
          {recipes.length === 0 ? (
            <p className="error">No recipes found.</p>
          ) : (
            <div className="recipe-grid">
              {recipes.map((recipe) => {
                const instructionSteps = parseInstructions(recipe.instructions);

                return (
                  <div key={recipe.id} className="recipe-card">
                    <img
                      src={formattedImageUrl(recipe.image_url)}
                      alt={recipe.title}
                      className="recipe-image"
                      onError={(e) => {
                        e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                      }}
                    />
                    <div className="recipe-card-content">
                      <h2 className="recipe-title">
                        <Link to={`/recipes/${recipe.id}`} className="text-dark text-decoration-none">
                          {recipe.title}
                        </Link>
                      </h2>
                      <div className="recipe-actions">
                        <button
                          className="icon-btn"
                          onClick={() => navigate(`/edit/${recipe.id}`)}
                          title="Edit Recipe"
                        >
                          <FaEdit className="icon-primary" />
                        </button>
                        <button
                          className="icon-btn"
                          onClick={() => handleDelete(recipe.id)}
                          title="Delete Recipe"
                        >
                          <FaTrash className="icon-delete" />
                        </button>
                      </div>
                      <div
                        className={`recipe-details ${
                          activeRecipeId === recipe.id ? 'show' : ''
                        }`}
                      >
                        <h3>Ingredients:</h3>
                        <p>{recipe.ingredients}</p>
                        <h3>Instructions:</h3>
                        <div className="instruction-steps">
                          {instructionSteps.length > 0 ? (
                            instructionSteps.map((step, index) => (
                              <p key={index} className="instruction-step">
                                {step}
                              </p>
                            ))
                          ) : (
                            <p>No instructions available.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <button
            onClick={() => navigate('/recipes/new')}
            className="btn-primary"
            style={{ marginTop: '20px' }}
          >
            Create New Recipe
          </button>
        </>
      )}
    </div>
  );
};

export default MyRecipes;