import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

const LoadingSpinner = () => {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '100vh',
                backgroundColor: '#F4F6F9',
                gap: 2,
            }}
        >
            <CircularProgress
                size={60}
                sx={{
                    color: '#2874A6',
                }}
            />
            <Typography
                variant="h6"
                sx={{
                    color: '#1E3A5F',
                    fontWeight: 600,
                    animation: 'pulse 1.5s ease-in-out infinite',
                    '@keyframes pulse': {
                        '0%': { opacity: 0.6 },
                        '50%': { opacity: 1 },
                        '100%': { opacity: 0.6 },
                    },
                }}
            >
                Loading EduSphere AI...
            </Typography>
        </Box>
    );
};

export default LoadingSpinner;
