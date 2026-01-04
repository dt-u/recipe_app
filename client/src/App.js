import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import EditProfile from './pages/EditProfile';
import RecipeManager from './components/RecipeManager';
import RecipeList from './pages/RecipeList';
import MyRecipes from './pages/MyRecipes';
import MyFavorites from './pages/MyFavorites';
import RecipeDetail from './pages/RecipeDetail';
import RecipeManage from './pages/RecipeManage';
import UserManage from './pages/UserManage';
import UserRecipes from './pages/UserRecipes';
import RecipeReports from './pages/RecipeReports';
import CommentReports from './pages/CommentReports';
import { FaArrowUp } from 'react-icons/fa';
import './App.css';

const App = () => {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowButton(true);
      } else {
        setShowButton(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <AuthProvider>
      <Router>
        <div className="app-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flex: 1, paddingTop: '60px' }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/edit-profile" element={<EditProfile />} />
              <Route path="/recipes/new" element={<RecipeManager />} />
              <Route path="/my-recipes" element={<MyRecipes />} />
              <Route path="/edit/:id" element={<RecipeManager />} />
              <Route path="/recipes" element={<RecipeList />} />
              <Route path="/my-favorites" element={<MyFavorites />} />
              <Route path="/recipes/:id" element={<RecipeDetail />} />
              <Route path="/recipes/manage" element={<RecipeManage />} />
              <Route path="/user-manage" element={<UserManage />} />
              <Route path="/user/:userId/recipes" element={<UserRecipes />} />
              <Route path="/recipe-reports" element={<RecipeReports />} />
              <Route path="/comment-reports" element={<CommentReports />} />
            </Routes>
          </main>
          <Footer />
          {showButton && (
            <button className="back-to-top" onClick={scrollToTop}>
              <FaArrowUp />
            </button>
          )}
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;