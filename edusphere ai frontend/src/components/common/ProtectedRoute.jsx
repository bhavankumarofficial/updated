import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { canAccess } from '../../utils/roleUtils';
import { Box, Typography } from '@mui/material';
import AccessDeniedPage from '../../pages/error/AccessDeniedPage';

/**
 * ProtectedRoute Component
 * Wraps routes that require authentication and optional role-based access
 *
 * @param {object} props - Component props
 * @param {React.ReactNode} props.children - Route component to render
 * @param {string|string[]} props.allowedRoles - Required role(s) for access
 * @returns {React.ReactNode} Protected route or redirect
 */
const ProtectedRoute = ({ allowedRoles, children }) => {
    const { user, isLoading, isAuthenticated } = useContext(AuthContext);

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <Typography>Loading...</Typography>
            </Box>
        );
    }

    if (!isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !canAccess(user?.role, allowedRoles)) {
        return <AccessDeniedPage />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedRoute;
