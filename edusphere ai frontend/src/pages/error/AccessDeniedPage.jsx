import React from 'react';
import { Box, Typography, Button, Container } from '@mui/material';
import { LockOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { formatRole } from '../../utils/roleUtils';

const AccessDeniedPage = () => {
    const navigate = useNavigate();
    const userRole = localStorage.getItem('edusphere_role') || 'Unknown';

    return (
        <Container maxWidth="md">
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '80vh',
                    textAlign: 'center',
                }}
            >
                <LockOutlined sx={{ fontSize: 100, color: '#E74C3C', mb: 2 }} />
                <Typography variant="h3" sx={{ fontWeight: 700, color: '#E74C3C', mb: 2 }}>
                    Access Denied
                </Typography>
                <Typography variant="h6" sx={{ color: '#34495E', mb: 1 }}>
                    You don't have permission to view this page.
                </Typography>
                <Typography variant="body1" sx={{ color: '#7F8C8D', mb: 4 }}>
                    Your role: <strong>{formatRole(userRole)}</strong>
                </Typography>
                <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate(-1)}
                    sx={{
                        backgroundColor: '#1E3A5F',
                        '&:hover': { backgroundColor: '#132841' },
                        px: 4,
                        py: 1.5,
                        borderRadius: '0.5rem',
                        fontWeight: 600,
                    }}
                >
                    Go Back
                </Button>
            </Box>
        </Container>
    );
};

export default AccessDeniedPage;
