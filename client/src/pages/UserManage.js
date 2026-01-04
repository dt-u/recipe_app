import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const UserManage = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('No token found');
        }
        const response = await axios.get('http://localhost:5000/api/auth/users', {
          headers: { Authorization: `Bearer ${token}` },
        });
        console.log('Fetched users:', response.data);
        setUsers(response.data);
      } catch (err) {
        const status = err.response?.status;
        let errorMessage = 'Unable to fetch users. Please try again.';
        if (status === 403) {
          errorMessage = 'Access denied. Admin role required.';
        } else if (status === 404) {
          errorMessage = 'API endpoint not found. Check server configuration.';
        } else if (status === 401) {
          errorMessage = 'Invalid or expired token. Please log in again.';
        }
        setError(errorMessage);
        console.error('Error details:', err.response || err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleStatusChange = async (userId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/auth/users/${userId}/status`, 
        { status: newStatus }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const response = await axios.get('http://localhost:5000/api/auth/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(response.data);

      alert('User status updated successfully!');
    } catch (err) {
      console.error('Error updating user status:', err.response || err);
      setError('Failed to update user status. Please try again.');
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
      <h1>User Manage ({users.length})</h1>
      {users.length === 0 ? (
        <p className="error">No users found.</p>
      ) : (
        <div className="user-grid">
          {users.map((user) => (
            <div key={user.id} className="user-card">
              <img
                src={user.avatar || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s'}
                alt={user.username}
                className="user-avatar"
                onError={(e) => {
                  e.target.src = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRJeWSqaxitMtyw3caSRmovwXboGvuBVKtWEQ&s';
                }}
              />
              <div className="user-card-content">
                <h3
                  className="user-name"
                  style={{ cursor: 'pointer', color: '#007bff' }}
                  onClick={() => navigate(`/user/${user.id}/recipes`)}
                >
                  {user.username}
                </h3>
                <p className="user-email">{user.email}</p>
                <p className="user-role">{user.role}</p>
                <select
                  value={user.status}
                  onChange={(e) => handleStatusChange(user.id, e.target.value)}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserManage;