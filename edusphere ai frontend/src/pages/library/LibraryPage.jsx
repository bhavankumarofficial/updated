import React from 'react';
import { Box, Typography, Card, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, InputAdornment } from '@mui/material';
import { Search, LocalLibrary, LibraryBooks } from '@mui/icons-material';
import PageWrapper from '../../components/common/PageWrapper';

const LibraryPage = () => {
    return (
        <PageWrapper 
            title="Library Management" 
            subtitle="Explore our digital and physical academic resources."
        >
            <Card sx={{ p: 2, mb: 3, borderRadius: '0.75rem', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <TextField
                    fullWidth
                    placeholder="Search by book name, author, or category..."
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search sx={{ color: '#2874A6' }} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '0.5rem' } }}
                />
            </Card>

            <Card sx={{ borderRadius: '0.75rem', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}>
                <TableContainer component={Paper} elevation={0}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ backgroundColor: '#1E3A5F' }}>
                            <TableRow>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Book Name</TableCell>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Author</TableCell>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Category</TableCell>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Available</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            <TableRow>
                                <TableCell colSpan={4} align="center" sx={{ py: 12 }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'rgba(0,0,0,0.3)' }}>
                                        <LocalLibrary sx={{ fontSize: 70, mb: 2 }} />
                                        <Typography variant="h6" sx={{ fontWeight: 600, color: '#1E3A5F' }}>
                                            No books in library yet
                                        </Typography>
                                        <Typography variant="body2" sx={{ maxWidth: 400, mx: 'auto', mt: 1 }}>
                                            We are currently cataloging our collection. Check back soon for our full repository of learning materials.
                                        </Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>

            <Box sx={{ mt: 3, display: 'flex', alignItems: 'center', gap: 1, color: '#2874A6' }}>
                <LibraryBooks fontSize="small" />
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    Powered by EduSphere Digital Repository
                </Typography>
            </Box>
        </PageWrapper>
    );
};

export default LibraryPage;
