import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaHeart } from 'react-icons/fa';
import '../App.css';

function Home() {
  const [popularRecipes, setPopularRecipes] = useState([]);
  const [exploreRecipes, setExploreRecipes] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState('');
  const [loadingPopular, setLoadingPopular] = useState(true);
  const [loadingExplore, setLoadingExplore] = useState(true);
  const [loadingTags, setLoadingTags] = useState(true);
  const [errorPopular, setErrorPopular] = useState('');
  const [errorExplore, setErrorExplore] = useState('');
  const [errorTags, setErrorTags] = useState('');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
  const DEFAULT_IMAGE = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';

  const fetchTags = async () => {
    try {
      setLoadingTags(true);
      console.log('Fetching tags from API:', `${API_URL}/api/tags`);
      const response = await axios.get(`${API_URL}/api/tags`, { timeout: 10000 });
      console.log('Tags response:', response.data);
      if (Array.isArray(response.data)) {
        setTags(response.data);
      } else {
        console.error('Tags data is not an array:', response.data);
        setErrorTags('Invalid tags data format');
      }
    } catch (err) {
      console.error('Error fetching tags:', err.response?.data || err.message);
      setErrorTags('Failed to load tags. Please try again later.');
    } finally {
      setLoadingTags(false);
    }
  };

  const fetchPopularRecipes = async (tag = '') => {
    try {
      setLoadingPopular(true);
      const encodedTag = encodeURIComponent(tag);
      const url = tag ? `${API_URL}/api/recipes/popular?tag=${encodedTag}` : `${API_URL}/api/recipes/popular`;
      console.log('Fetching popular recipes from:', url);
      const response = await axios.get(url, { timeout: 10000 });
      const recipes = response.data.map(r => ({
        ...r,
        image: r.image_url
          ? r.image_url.startsWith('http')
            ? r.image_url
            : `${API_URL}/Uploads/${r.image_url}`
          : DEFAULT_IMAGE,
      }));
      console.log('Fetched popular recipes:', recipes);
      console.log('Popular recipes IDs:', recipes.map(r => r.id));
      setPopularRecipes(recipes);
      return recipes;
    } catch (err) {
      console.error('Error fetching popular recipes:', err.response?.data || err.message);
      setErrorPopular('Failed to load popular recipes. Please try again later.');
      return [];
    } finally {
      setLoadingPopular(false);
    }
  };

  const fetchExploreRecipes = async (tag = '', currentPopularRecipes) => {
    try {
      setLoadingExplore(true);
      const encodedTag = encodeURIComponent(tag);
      const url = tag ? `${API_URL}/api/recipes/public?tag=${encodedTag}` : `${API_URL}/api/recipes/public`;
      console.log('Fetching explore recipes from:', url);
      const response = await axios.get(url, { timeout: 10000 });
      const allRecipes = response.data.map(r => ({
        ...r,
        image: r.image_url
          ? r.image_url.startsWith('http')
            ? r.image_url
            : `${API_URL}/Uploads/${r.image_url}`
          : DEFAULT_IMAGE,
      }));
      console.log('Raw explore recipes IDs:', allRecipes.map(r => r.id));
      const filteredRecipes = allRecipes.filter(
        recipe => !currentPopularRecipes.some(popular => popular.id === recipe.id)
      );
      console.log('Filtered explore recipes:', filteredRecipes);
      console.log('Filtered explore recipes IDs:', filteredRecipes.map(r => r.id));
      setExploreRecipes(filteredRecipes);
    } catch (err) {
      console.error('Error fetching explore recipes:', err.response?.data || err.message);
      setErrorExplore('Failed to load explore recipes. Please try again later.');
    } finally {
      setLoadingExplore(false);
    }
  };

  const handleTagFilterChange = async (e) => {
    const tag = e.target.value;
    console.log('Selected tag:', tag);
    setSelectedTag(tag);
    const newPopularRecipes = await fetchPopularRecipes(tag);
    await fetchExploreRecipes(tag, newPopularRecipes);
  };

  const filteredExploreRecipes = useMemo(() => {
    if (!loadingPopular && !loadingExplore) {
      const filtered = exploreRecipes.filter(
        recipe => !popularRecipes.some(popular => popular.id === recipe.id)
      );
      console.log('Memoized filtered explore recipes:', filtered);
      console.log('Memoized filtered explore recipes IDs:', filtered.map(r => r.id));
      return filtered;
    }
    return exploreRecipes;
  }, [exploreRecipes, popularRecipes, loadingPopular, loadingExplore]);

  useEffect(() => {
    fetchTags();
    fetchPopularRecipes();
    fetchExploreRecipes('', []);
  }, []);

  return (
    <div className="container py-4">
      <div className="filter-container">
        <label htmlFor="filterTag" className="filter-label">Filter by:</label>
        {Array.isArray(tags) && tags.length > 0 ? (
          <select
            id="filterTag"
            value={selectedTag}
            onChange={handleTagFilterChange}
            className="filter-dropdown"
          >
            <option value="">All</option>
            {tags.map((tag) => (
              <option key={tag.id} value={tag.name}>
                {tag.name}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-muted">No tags available to display.</p>
        )}
      </div>

      {/* Weekly Popular Recipes */}
      <div className="mb-5">
        <h2 className="fw-bold text-center mb-4">Weekly Popular Recipes</h2>
        {loadingPopular ? (
          <div className="loading">
            <span className="loading-spinner"></span>
          </div>
        ) : errorPopular ? (
          <p className="error text-center">{errorPopular}</p>
        ) : popularRecipes.length === 0 ? (
          <p className="error text-center">
            {selectedTag
              ? `No popular recipes found for the tag "${selectedTag}".`
              : 'No popular recipes found.'}
          </p>
        ) : (
          <div className="row">
            <div className="col-md-8 mb-3">
              <div className="featured-recipe card h-100 shadow-sm">
                <Link
                  to={`/recipes/${popularRecipes[0].id}`}
                  className="text-dark text-decoration-none"
                  onClick={() => console.log('Recipe link clicked:', popularRecipes[0].id)}
                >
                  <img
                    src={popularRecipes[0].image}
                    alt={popularRecipes[0].title}
                    className="img-fluid rounded mb-2"
                    style={{ height: '400px', objectFit: 'cover' }}
                    onError={(e) => {
                      console.error('Image load error:', popularRecipes[0].image);
                      e.target.src = DEFAULT_IMAGE;
                    }}
                    onLoad={() => console.log('Image loaded:', popularRecipes[0].image)}
                  />
                  <div className="card-body">
                    <p className="text-uppercase text-muted small">
                      {popularRecipes[0].tag || 'Recipe'}
                    </p>
                    <h3 className="fw-bold">{popularRecipes[0].title}</h3>
                    <p className="text-muted small d-flex align-items-center">
                      <FaHeart style={{ color: 'rgb(255, 77, 79)', marginRight: '5px' }} />
                      {popularRecipes[0].favorite_count ? `${popularRecipes[0].favorite_count} favorites` : 'No favorites yet'}
                    </p>
                  </div>
                </Link>
              </div>
            </div>
            <div className="col-md-4">
              {popularRecipes.slice(1, 3).map((recipe) => (
                <div key={recipe.id} className="recipe-card-right mb-3">
                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="text-dark text-decoration-none"
                    onClick={() => console.log('Recipe link clicked:', recipe.id)}
                  >
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="rounded mb-2"
                      style={{ width: '100%', height: '150px', objectFit: 'cover' }}
                      onError={(e) => {
                        console.error('Image load error:', recipe.image);
                        e.target.src = DEFAULT_IMAGE;
                      }}
                      onLoad={() => console.log('Image loaded:', recipe.image)}
                    />
                    <p className="text-uppercase text-muted small">
                      {recipe.tag || 'Recipe'}
                    </p>
                    <h5 className="fw-bold">{recipe.title}</h5>
                    <p className="text-muted small d-flex align-items-center">
                      <FaHeart style={{ color: 'rgb(255, 77, 79)', marginRight: '5px' }} />
                      {recipe.favorite_count ? `${recipe.favorite_count} favorites` : 'No favorites yet'}
                    </p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Explore Recipes */}
      <div className="mt-5">
        <h2 className="fw-bold text-center mb-4">Explore Recipes</h2>
        {loadingExplore ? (
          <div className="loading">
            <span className="loading-spinner"></span>
          </div>
        ) : errorExplore ? (
          <p className="error text-center">{errorExplore}</p>
        ) : filteredExploreRecipes.length === 0 ? (
          <p className="error text-center">No explore recipes found.</p>
        ) : (
          <div className="row">
            {filteredExploreRecipes.map((recipe) => (
              <div key={recipe.id} className="col-md-4 mb-4">
                <Link
                  to={`/recipes/${recipe.id}`}
                  className="text-dark text-decoration-none"
                  onClick={() => console.log('Recipe link clicked:', recipe.id)}
                >
                  <div className="card h-100 shadow-sm border-0">
                    <img
                      src={recipe.image}
                      alt={recipe.title}
                      className="card-img-top"
                      style={{ height: '220px', objectFit: 'cover' }}
                      onError={(e) => {
                        console.error('Image load error:', recipe.image);
                        e.target.src = DEFAULT_IMAGE;
                      }}
                    />
                    <div className="card-body">
                      <p className="text-uppercase text-muted small mb-1">
                        {recipe.tag || 'Recipe'}
                      </p>
                      <h5 className="card-title fw-bold">{recipe.title}</h5>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;