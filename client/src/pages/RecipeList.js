import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { searchRecipes, getAllRecipes } from '../api';

const RecipeList = () => {
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState('');
  const location = useLocation();

  useEffect(() => {
    const fetchRecipes = async () => {
      const queryParams = new URLSearchParams(location.search);
      const keyword = queryParams.get('search');

      try {
        if (keyword) {
          const data = await searchRecipes(keyword);
          if (data.length === 0) {
            setError('No recipes found matching your search.');
          } else {
            setRecipes(data);
          }
        } else {
          const data = await getAllRecipes();
          setRecipes(data);
        }
      } catch (err) {
        console.error('Error fetching recipes:', err);
        setError('Failed to fetch recipes. Please try again.');
      }
    };

    fetchRecipes();
  }, [location.search]);

  return (
    <div className="container py-4">
      <h2 className="fw-bold text-center mb-4">{error ? 'Error' : 'Recipes'}</h2>
      {error && <p className="error text-center">{error}</p>}
      <div className="row">
        {recipes.map((recipe) => (
          <div key={recipe.id} className="col-md-4 mb-4">
            <Link to={`/recipes/${recipe.id}`} className="text-dark text-decoration-none">
              <div className="card h-100 shadow-sm border-0">
                <img
                  src={recipe.image_url || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s'}
                  alt={recipe.title}
                  className="card-img-top"
                  style={{ height: '220px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                  }}
                />
                <div className="card-body">
                  <h5 className="card-title fw-bold">{recipe.title}</h5>
                  <p className="text-muted small">{recipe.ingredients}</p>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecipeList;