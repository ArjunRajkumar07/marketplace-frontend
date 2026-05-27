import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load user from localStorage when app starts
    useEffect(() => {
        const savedToken = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');
        if (savedToken && savedUser) {
            setToken(savedToken);
            setUser(JSON.parse(savedUser));
        }
        setLoading(false);
    }, []);

    // Called after successful login
    const login = (token, userData) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(token);
        setUser(userData);
    };

    // Called on logout
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
    };

    // Check if user is logged in
    const isLoggedIn = () => token !== null;

    // Check user role
    const isAdmin = () => user?.role === 'ADMIN';
    const isSeller = () => user?.role === 'SELLER';
    const isBuyer = () => user?.role === 'BUYER';

    return (
        <AuthContext.Provider value={{
            user, token, loading,
            login, logout,
            isLoggedIn, isAdmin, isSeller, isBuyer
        }}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook to use auth anywhere
export const useAuth = () => useContext(AuthContext);