import React from 'react';
import { Box, Typography } from '@mui/material';

const PageWrapper = ({ title, subtitle, action, children }) => (
    <Box sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
    }}>
        {/* Page Header */}
        <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 2,
        }}>
            <Box>
                <Typography variant="h4" sx={{
                    color: '#1E3A5F',
                    fontWeight: 700,
                    fontSize: '26px',
                }}>
                    {title}
                </Typography>
                {subtitle && (
                    <Typography variant="body2" sx={{
                        color: '#6B7280',
                        mt: 0.5,
                    }}>
                        {subtitle}
                    </Typography>
                )}
            </Box>
            {action && <Box>{action}</Box>}
        </Box>

        {/* Page Content */}
        <Box sx={{ flex: 1, width: '100%' }}>
            {children}
        </Box>
    </Box>
);

export default PageWrapper;
