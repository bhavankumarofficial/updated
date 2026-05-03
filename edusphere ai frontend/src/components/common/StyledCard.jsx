import React from 'react';
import { Paper } from '@mui/material';

export const StyledCard = ({ children, sx = {} }) => (
    <Paper elevation={0} sx={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E5E7EB',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        overflow: 'hidden',
        width: '100%',
        ...sx,
    }}>
        {children}
    </Paper>
);

export default StyledCard;
