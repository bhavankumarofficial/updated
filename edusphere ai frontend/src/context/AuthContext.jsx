import React, { createContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [token, setToken] = useState(null);
    const navigate = useNavigate();

    // Initialize auth state from localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('edusphere_token');
        const storedRole = localStorage.getItem('edusphere_role');
        const storedName = localStorage.getItem('edusphere_name');

        if (storedToken) {
            try {
                const decoded = jwtDecode(storedToken);
                const currentTime = Date.now() / 1000;

                if (decoded.exp > currentTime) {
                    setToken(storedToken);
                    setUser({
                        token: storedToken,
                        role: storedRole,
                        name: storedName
                    });
                } else {
                    handleClearAuth();
                }
            } catch (error) {
                console.error('Token Decode Error:', error);
                handleClearAuth();
            }
        }
        setIsLoading(false);
    }, []);

    const handleClearAuth = () => {
        localStorage.removeItem('edusphere_token');
        localStorage.removeItem('edusphere_role');
        localStorage.removeItem('edusphere_name');
        localStorage.removeItem('edusphere_user'); // Clean up old keys if any
        setToken(null);
        setUser(null);
    };

    const login = useCallback((authToken, role, name) => {
        localStorage.setItem('edusphere_token', authToken);
        localStorage.setItem('edusphere_role', role);
        localStorage.setItem('edusphere_name', name);
        setToken(authToken);
        setUser({ token: authToken, role, name });
    }, []);

    const logout = useCallback(() => {
        handleClearAuth();
        navigate('/login');
    }, [navigate]);

    const isAuthenticated = useCallback(() => !!token, [token]);

    const value = {
        user,
        token,
        isLoading,
        login,
        logout,
        isAuthenticated,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
