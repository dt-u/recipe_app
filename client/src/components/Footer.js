import React from 'react';
import { FaUtensils, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa';
import '../App.css';

const Footer = () => {
  return (
    <footer className="footer py-5">
      <div className="container">
        <div className="row g-4">
          {/* Left - Recipe App */}
          <div className="col-lg-4 col-md-12 text-center">
            <h3 className="footer-title fs-4 fw-semibold mb-4">Recipe Sharing</h3>
            <FaUtensils className="navbar-icon footer-fa-icon"  style={{ fontSize: '48px', color: '#bdc3c7', marginTop: '14px' }} />
          </div>

          {/* Center - About Us */}
          <div className="col-lg-4 col-md-12 text-center">
            <h3 className="footer-title fs-4 fw-semibold mb-4">About Us</h3>
            <p className="footer-text">
              Discover a world of culinary delights with Recipe App! We offer a variety of easy-to-follow recipes for all cooking enthusiasts.
            </p>
          </div>

          {/* Right - Contact */}
          <div className="col-lg-4 col-md-12 text-center">
            <h3 className="footer-title fs-4 fw-semibold mb-4">Contact</h3>
            <p className="footer-text mb-2">
              <FaEnvelope className="me-2" /> recipeapp@gmail.com
            </p>
            <p className="footer-text mb-3">
              <FaMapMarkerAlt className="me-2" /> Hanoi, Vietnam
            </p>
            <div className="d-flex justify-content-center gap-3">
              <a href="https://facebook.com" target="_blank" rel="noreferrer">
                <FaFacebook className="footer-icon" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer">
                <FaInstagram className="footer-icon" />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer">
                <FaYoutube className="footer-icon" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-bottom text-center mt-4 pt-3">
        © {new Date().getFullYear()} Recipe App. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;