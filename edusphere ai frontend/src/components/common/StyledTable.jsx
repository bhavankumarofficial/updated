import React from 'react';
import { TableHead, TableCell, TableRow } from '@mui/material';

export const StyledTableHead = ({ children }) => (
  <TableHead sx={{ backgroundColor: '#1E3A5F' }}>
    {children}
  </TableHead>
);

export const StyledHeaderCell = ({ children, ...props }) => (
  <TableCell sx={{
    color: '#FFFFFF !important',
    fontWeight: 700,
    fontSize: '13px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    whiteSpace: 'nowrap',
    backgroundColor: '#1E3A5F'
  }} {...props}>
    {children}
  </TableCell>
);

export const StyledDataCell = ({ children, ...props }) => (
  <TableCell sx={{
    color: '#1A1A2E',
    fontSize: '14px',
    padding: '12px 16px'
  }} {...props}>
    {children}
  </TableCell>
);

export const StyledTableRow = ({ children, ...props }) => (
  <TableRow sx={{
    '&:hover': { backgroundColor: '#F0F4FF' },
    '&:nth-of-type(even)': { 
      backgroundColor: '#FAFBFF' 
    }
  }} {...props}>
    {children}
  </TableRow>
);
