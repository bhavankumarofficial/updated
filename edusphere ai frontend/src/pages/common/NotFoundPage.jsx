import React from 'react';
import { Box, Button, Container, Typography } from '@mui/material';
import { Home } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
    const navigate = useNavigate();

    return (
        <Container maxWidth="sm">
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '100vh',
                    textAlign: 'center',
                    gap: 3,
                }}
            >
                {/* 404 Text */}
                <Typography
                    variant="h1"
                    sx={{
                        fontSize: { xs: '5rem', md: '8rem' },
                        fontWeight: 900,
                        color: '#1E3A5F',
                        lineHeight: 1,
                        mb: 2,
                    }}
                >
                    404
                </Typography>

                {/* Page Not Found Message */}
                <Typography variant="h4" sx={{ color: '#1E3A5F', fontWeight: 600, mb: 1 }}>
                    Page Not Found
                </Typography>

                <Typography variant="body1" sx={{ color: '#7F8C8D', mb: 4, maxWidth: '400px' }}>
                    We couldn't find the page you're looking for. It might have been moved or deleted.
                </Typography>

                {/* Go to Dashboard Button */}
                <Button
                    variant="contained"
                    size="large"
                    startIcon={<Home />}
                    onClick={() => navigate('/dashboard')}
                    sx={{
                        backgroundColor: '#2874A6',
                        color: '#FFFFFF',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        paddingX: 4,
                        paddingY: 1.5,
                        fontSize: '1rem',
                        '&:hover': { backgroundColor: '#1B5E8F' },
                    }}
                >
                    Go to Dashboard
                </Button>
            </Box>
        </Container>
    );
};

export default NotFoundPage;
