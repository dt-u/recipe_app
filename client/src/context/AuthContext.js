import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

//React Context manage authentication state and user data
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [userId, setUserId] = useState(null);

    const refreshUser = async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No token found');
            }
            const response = await axios.get('http://localhost:5000/api/auth/profile', {
                headers: { Authorization: `Bearer ${token}` },
            });
            console.log('Refreshed user:', response.data);
            setUser(response.data); // Ensure role is stored in user
            setIsAuthenticated(true);
            setUserRole(response.data.role);
            setUserId(response.data.id);
        } catch (err) {
            console.error('Error refreshing user:', err);
            localStorage.removeItem('token');
            setIsAuthenticated(false);
            setUser(null);
            setUserRole(null);
            setUserId(null);
        }
    };

    const login = async (token) => {
        localStorage.setItem('token', token);
        await refreshUser(); // Call refreshUser to get full user data
        console.log('Login successful - User ID:', userId);
        console.log('Login successful - User Role:', userRole);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        setUser(null);
        setUserRole(null);
        setUserId(null);
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            refreshUser();
        }
    }, []);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;

                const response = await axios.get('http://localhost:5000/api/auth/me', {
                    headers: { Authorization: `Bearer ${token}` },
                });

                setUserId(response.data.id);
                setUserRole(response.data.role);
            } catch (error) {
                console.error('Error fetching user data:', error);
            }
        };

        fetchUser();
    }, []);

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, userRole, userId, login, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);