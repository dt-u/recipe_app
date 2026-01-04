export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Helper function to handle API responses
const handleResponse = async (response) => {
  try {
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(data.message || 'An error occurred');
      error.status = response.status;
      error.response = { data };
      throw error;
    }
    return data;
  } catch (err) {
    const error = new Error(err.message || 'Failed to parse response');
    error.status = response.status || 500;
    error.response = { data: { message: err.message || 'Failed to parse response' } };
    throw error;
  }
};

// Register a new user
export const registerUser = async (data) => {
  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error registering user:', err);
    throw new Error(err.message || 'Failed to register user');
  }
};

// Login a user
export const loginUser = async (data) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error logging in:', err);
    throw new Error(err.message || 'Failed to login');
  }
};

// Update user profile (supports file upload)
export const updateProfile = async (formData) => {
  try {
    const response = await fetch(`${API_URL}/auth/update-profile`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error updating profile:', err);
    throw new Error(err.message || 'Failed to update profile');
  }
};

// Get user profile
export const getUserProfile = async () => {
  try {
    const response = await fetch(`${API_URL}/auth/profile`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching user profile:', err);
    throw new Error(err.message || 'Failed to fetch user profile');
  }
};

// Get users (admin only)
export const getUsers = async () => {
  try {
    const response = await fetch(`${API_URL}/auth/users`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching users:', err);
    throw new Error(err.message || 'Failed to fetch users');
  }
};

// Request password reset
export const forgotPassword = async (email) => {
  try {
    const response = await fetch(`${API_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error sending reset email:', err);
    throw new Error(err.message || 'Failed to send reset email');
  }
};

// Reset password
export const resetPassword = async (data) => {
  try {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error resetting password:', err);
    throw new Error(err.message || 'Failed to reset password');
  }
};

// Get user's recipes
export const getRecipes = async () => {
  try {
    const response = await fetch(`${API_URL}/recipes`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching user recipes:', err);
    throw new Error(err.message || 'Failed to fetch recipes');
  }
};

// Get recipe by ID
export const getRecipeById = async (id) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${id}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching recipe by ID:', err);
    throw new Error(err.message || 'Failed to fetch recipe');
  }
};

// Create a new recipe (supports file upload)
export const createRecipe = async (formData) => {
  try {
    const response = await fetch(`${API_URL}/recipes`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error creating recipe:', err);
    throw new Error(err.message || 'Failed to create recipe');
  }
};

// Update a recipe (supports file upload)
export const updateRecipe = async (id, formData) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: formData,
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error updating recipe:', err);
    throw new Error(err.message || 'Failed to update recipe');
  }
};

// Delete a recipe
export const deleteRecipe = async (id) => {
  try {
    const response = await fetch(`${API_URL}/recipes/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error deleting recipe:', err);
    throw new Error(err.message || 'Failed to delete recipe');
  }
};

// Search recipes by keyword
export const searchRecipes = async (keyword) => {
  try {
    const response = await fetch(`${API_URL}/recipes/search?keyword=${encodeURIComponent(keyword)}`, {
      method: 'GET',
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error searching recipes:', err);
    throw new Error(err.message || 'Failed to search recipes');
  }
};

// Get all public recipes
export const getAllRecipes = async () => {
  try {
    const response = await fetch(`${API_URL}/recipes/public`, {
      method: 'GET',
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching public recipes:', err);
    throw new Error(err.message || 'Failed to fetch all recipes');
  }
};

// Get popular recipes
export const getPopularRecipes = async () => {
  try {
    const response = await fetch(`${API_URL}/recipes/popular`, {
      method: 'GET',
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching popular recipes:', err);
    throw new Error(err.message || 'Failed to fetch popular recipes');
  }
};

// Add a favorite recipe
export const addFavorite = async (recipeId) => {
  try {
    const response = await fetch(`${API_URL}/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ recipeId }),
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error adding favorite:', err);
    throw new Error(err.message || 'Failed to add favorite');
  }
};

// Remove a favorite recipe
export const removeFavorite = async (recipeId) => {
  try {
    const response = await fetch(`${API_URL}/favorites/${recipeId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error removing favorite:', err);
    throw new Error(err.message || 'Failed to remove favorite');
  }
};

// Get user's favorite recipes
export const getFavorites = async () => {
  try {
    const response = await fetch(`${API_URL}/favorites`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching favorites:', err);
    throw new Error(err.message || 'Failed to fetch favorite recipes');
  }
};

// Add a comment to a recipe
export const addComment = async (recipeId, content) => {
  try {
    const response = await fetch(`${API_URL}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({ recipeId, content }),
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error adding comment:', err);
    throw new Error(err.message || 'Failed to add comment');
  }
};

// Get comments for a recipe
export const getComments = async (recipeId) => {
  try {
    const response = await fetch(`${API_URL}/comments?recipeId=${encodeURIComponent(recipeId)}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      timeout: 10000,
    });
    return await handleResponse(response);
  } catch (err) {
    console.error('Error fetching comments:', err);
    throw new Error(err.message || 'Failed to fetch comments');
  }
};