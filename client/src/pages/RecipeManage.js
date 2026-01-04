import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { FaTrash } from 'react-icons/fa';

const RecipeManage = () => {
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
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

        const response = await axios.get('http://localhost:5000/api/recipes/all', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRecipes(response.data);
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Unable to fetch recipes. Please try again.';
        setError(errorMessage);
        console.error('Error:', err.response || err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipes();
  }, [navigate]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      setError('');
      setLoading(true);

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
      } finally {
        setLoading(false);
      }
    }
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
      <h1>Recipe Manage ({recipes.length})</h1>
      {recipes.length === 0 ? (
        <p className="error">No recipes found.</p>
      ) : (
        <div className="recipe-grid">
          {recipes.map((recipe) => (
            <div key={recipe.id} className="recipe-card">
              <img
                src={recipe.image_url || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s'}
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
                <p style={{ margin: 0 }}>By: {recipe.username}</p>
                <div className="recipe-actions">
                  <button
                    className="icon-btn"
                    onClick={() => handleDelete(recipe.id)}
                    title="Delete Recipe"
                  >
                    <FaTrash className="icon-delete" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecipeManage;