import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [username, setUsername] = useState(''); 
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (response.ok) {
        setUsername(data.username);
        setShowPopup(true);
      } else {
        setError(data.message || 'Email not found');
      }
    } catch (err) {
      console.error('Error checking email:', err);
      setError('An unexpected error occurred. Please try again.');
    }
  };

  const handleYes = async () => {
    setMessage('Reset link will be sent to your email. Please check!');
    setShowPopup(false);
    setTimeout(() => navigate('/login'), 3000);

    try {
      await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
    } catch (err) {
      console.error('Error sending reset link:', err);
    }
  };

  const handleNo = () => {
    setShowPopup(false); 
    setEmail('');
  };

  return (
    <div className="forgot-password-container">
      <h2 className="forgot-password-title">Forgot Password</h2>
      <form onSubmit={handleSubmit} className="forgot-password-form">
        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="forgot-password-input"
        />
        <button type="submit" className="forgot-password-btn">Send Reset Link</button>
      </form>
      {message && <p className="forgot-password-success">{message}</p>}
      {error && <p className="forgot-password-error">{error}</p>}

      {showPopup && (
        <div className="popup-container">
          <div className="popup">
            <p>Are you <strong>{username}</strong>?</p>
            <div className="popup-buttons">
              <button onClick={handleYes} className="btn-primary">Yes</button>
              <button onClick={handleNo} className="btn-secondary">No</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForgotPassword;