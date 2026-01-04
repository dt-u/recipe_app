import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUtensils, FaSignInAlt, FaUserPlus, FaSignOutAlt, FaSearch } from 'react-icons/fa';


const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();

  console.log('User in Navbar:', user); // Debug avatar

  const handleLogout = () => {
    logout();
    setIsDropdownOpen(false);
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/recipes?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <nav className="navbar navbar-expand bg-white shadow-sm">
      <div className="container-fluid d-flex align-items-center flex-nowrap px-3">
        <Link className="navbar-brand" to="/">
          <FaUtensils className="navbar-icon me-2" />
          <span className="brand-text">Recipe Sharing</span>
        </Link>

        <form className="search-form input-group mx-3" onSubmit={handleSearch}>
          <input
            className="search-input form-control"
            type="search"
            placeholder="Search recipes or ingredients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <button className="navbar-search-btn btn" type="submit">
            <FaSearch />
          </button>
        </form>

        <div className="user-section d-flex align-items-center">
          {isAuthenticated ? (
            <>
              <div className="user-menu position-relative">
                <img
                  src={user?.avatar || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s'}
                  alt="User Avatar"
                  className="avatar-img"
                  onClick={toggleDropdown}
                  aria-expanded={isDropdownOpen}
                  onError={(e) => {
                    console.log('Avatar load error:', user?.avatar);
                    e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                  }}
                />
                <div className={`custom-dropdown ${isDropdownOpen ? 'show' : ''}`}>
                  {user?.role === 'admin' ? (
                    <>
                      <Link to="/recipes/manage" onClick={() => setIsDropdownOpen(false)}>Recipe Manage</Link>
                      <Link to="/user-manage" onClick={() => setIsDropdownOpen(false)}>User Manage</Link>
                      <Link to="/recipe-reports" onClick={() => setIsDropdownOpen(false)}>Recipe Reports</Link>
                      <Link to="/comment-reports" onClick={() => setIsDropdownOpen(false)}>Comment Reports</Link>
                    </>
                  ) : (
                    <>
                      <Link to="/my-recipes" onClick={() => setIsDropdownOpen(false)}>My Recipes</Link>
                      <Link to="/my-favorites" onClick={() => setIsDropdownOpen(false)}>My Favorites</Link>
                      <Link to="/recipes/new" onClick={() => setIsDropdownOpen(false)}>Create Recipe</Link>
                    </>
                  )}
                  <Link to="/edit-profile" onClick={() => setIsDropdownOpen(false)}>Edit Profile</Link>
                </div>
              </div>
              <button className="navbar-logout-btn btn d-flex align-items-center" onClick={handleLogout}>
                <FaSignOutAlt className="me-2" />
                Logout
              </button>
            </>
          ) : (
            <div className="auth-links d-flex align-items-center">
              <Link to="/login" className="navbar-auth-link d-flex align-items-center">
                <FaSignInAlt className="me-2" />
                Login
              </Link>
              <Link to="/register" className="navbar-auth-link d-flex align-items-center">
                <FaUserPlus className="me-2" />
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;