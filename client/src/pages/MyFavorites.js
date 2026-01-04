import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { FaHeart } from 'react-icons/fa';
import '../App.css';

const MyFavorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [visibleDetails, setVisibleDetails] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
          setError('Please log in to view your favorites list.');
          navigate('/login');
          return;
        }

        const response = await axios.get('http://localhost:5000/api/favorites', {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('Favorites data:', response.data);
        setFavorites(response.data);
      } catch (err) {
        const errorMessage = err.response?.data?.message || 'Unable to fetch favorites list. Please try again.';
        setError(errorMessage);
        console.error('Error:', err.response || err);
      } finally {
        setLoading(false);
      }
    };

    fetchFavorites();
  }, [navigate]);

  const handleRemoveFavorite = async (recipeId) => {
    if (window.confirm('Are you sure you want to remove this recipe from your favorites?')) {
        setError('');
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/favorites/${recipeId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setFavorites((prev) => prev.filter((favorite) => favorite.id !== recipeId));
            setVisibleDetails((prev) => {
                const newState = { ...prev };
                delete newState[recipeId];
                return newState;
            });
            alert('Recipe removed from favorites successfully!');
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Unable to remove recipe from favorites. Please try again.';
            setError(errorMessage);
            console.error('Error:', err.response || err);
        } finally {
            setLoading(false);
        }
    }
  };

  const parseInstructions = (instructions) => {
    if (!instructions) return [];
    const steps = instructions.split(/(?=\d+\.\s)/).filter(step => step.trim() !== '');
    return steps.map(step => step.trim());
  };

  const toggleDetails = (recipeId) => {
    setVisibleDetails((prev) => ({
      ...prev,
      [recipeId]: !prev[recipeId],
    }));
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
      <h1>My Favorites ({favorites.length})</h1>
      {favorites.length === 0 ? (
        <p className="error">You have no recipes in your favorites list.</p>
      ) : (
        <div className="recipe-grid">
          {favorites.map((favorite) => {

            const instructionSteps = parseInstructions(favorite.instructions);

            return (
              <div key={favorite.id} className="recipe-card">
                <img
                  src={favorite.image_url || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s'}
                  alt={favorite.title}
                  className="recipe-image"
                  onError={(e) => {
                    e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                  }}
                />
                <div className="recipe-card-content">
                  <h2 className="recipe-title">
                    <Link to={`/recipes/${favorite.id}`} className="text-dark text-decoration-none">
                      {favorite.title}
                    </Link>
                  </h2>
                
                  <div className="btn-group">
                    <FaHeart
                      onClick={() => handleRemoveFavorite(favorite.id)}
                      className="icon-heart"
                      title="Remove from Favorites"
                      style={{ cursor: 'pointer', color: '#ff4d4f' }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyFavorites;