import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FaTrash } from 'react-icons/fa';

const UserRecipes = () => {
  const { userId } = useParams();
  const [recipes, setRecipes] = useState([]);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserRecipes = async () => {
      try { 
        setLoading(true);
        const token = localStorage.getItem('token');

        const recipesResponse = await axios.get(`http://localhost:5000/api/recipes/user/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRecipes(recipesResponse.data);

        const userResponse = await axios.get(`http://localhost:5000/api/auth/users`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const user = userResponse.data.find((u) => u.id === parseInt(userId));
        setUsername(user?.username || 'User');
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Unable to fetch user recipes. Please try again.';
        setError(errorMessage);
        console.error('Error:', err.response || err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRecipes();
  }, [userId]);

  const handleDelete = async (recipeId) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/recipes/${recipeId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRecipes((prev) => prev.filter((recipe) => recipe.id !== recipeId));
        alert('Recipe deleted successfully!');
      } catch (err) {
        console.error('Error deleting recipe:', err.response || err);
        setError('Unable to delete recipe. Please try again.');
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
      <h1>{username}'s Recipes ({recipes.length})</h1>
      {recipes.length === 0 ? (
        <p className="error">No recipes found for this user.</p>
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

export default UserRecipes;