import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getUserProfile, updateProfile } from '../api';

const EditProfile = () => {
  const { refreshUser } = useAuth();
  const [formData, setFormData] = useState({
    avatar: null,
    avatarPreview: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isPasswordEditable, setIsPasswordEditable] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const userProfile = await getUserProfile();
        setFormData((prev) => ({
          ...prev,
          username: userProfile.username || '',
          email: userProfile.email || '',
          avatarPreview: userProfile.avatar || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s',
        }));
      } catch (err) {
        console.error('Error fetching user profile:', err);
        setMessage('Failed to load user profile.');
      }
    };
    fetchUserProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'avatar') {
      const file = files[0];
      if (file && file.type.startsWith('image/')) {
        setFormData({
          ...formData,
          avatar: file,
          avatarPreview: URL.createObjectURL(file),
        });
      } else {
        setMessage('Please upload a valid image file (JPG/PNG).');
      }
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handlePasswordEdit = () => {
    setIsPasswordEditable(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
  
    if (isPasswordEditable) {
      if (!formData.currentPassword) {
        setMessage('Please enter your current password.');
        return;
      }
      if (formData.newPassword !== formData.confirmPassword) {
        setMessage('Passwords do not match!');
        return;
      }
      if (formData.newPassword.length < 6) {
        setMessage('Password must be at least 6 characters.');
        return;
      }
    }
  
    try {
      const formDataToSend = new FormData();
      if (formData.email) {
        formDataToSend.append('email', formData.email);
      }
      if (isPasswordEditable) {
        formDataToSend.append('currentPassword', formData.currentPassword);
        formDataToSend.append('password', formData.newPassword);
      }
      if (formData.avatar) {
        formDataToSend.append('avatar', formData.avatar);
      }
  
      const response = await updateProfile(formDataToSend);
      if (response.message === 'Profile updated successfully') {
        setMessage('Profile updated successfully!');
        setFormData((prev) => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
          avatar: null,
          avatarPreview: response.avatar || prev.avatarPreview,
        }));
        setIsPasswordEditable(false);
        await refreshUser();
      } else {
        setMessage(response.message || 'Failed to update profile.');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      const errorMessage = err.response?.data?.message || 'An unexpected error occurred. Please try again.';
      setMessage(errorMessage);
    }
  };

  return (
    <div className="edit-profile-container">
      <div className="edit-profile-card">
        <h2>Edit Profile</h2>
        <form onSubmit={handleSubmit}>
        <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              disabled
              className="disabled-input"
            />
          </div>
          <div className="form-group">
            <label htmlFor="avatar">Avatar</label>
            <input
              type="file"
              id="avatar"
              name="avatar"
              accept="image/*"
              onChange={handleChange}
            />
            
            {formData.avatarPreview && (
              <div className="avatar-preview">
                <img
                  src={formData.avatarPreview}
                  alt="Avatar Preview"
                  onError={(e) => {
                    e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                  }}
                />
              </div>
            )}
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          
          {!isPasswordEditable ? (
            <div className="form-group">
              <button
                type="button"
                className="edit-password-btn"
                onClick={handlePasswordEdit}
              >
                Change Password
              </button>
            </div>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="currentPassword">Current Password</label>
                <input
                  type="password"
                  id="currentPassword"
                  name="currentPassword"
                  placeholder="Enter current password"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </>
          )}
          <button type="submit" className="update-btn">
            Update Profile
          </button>
        </form>
        {message && (
          <div className={message.includes('success') ? 'success-message' : 'error-message'}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default EditProfile;