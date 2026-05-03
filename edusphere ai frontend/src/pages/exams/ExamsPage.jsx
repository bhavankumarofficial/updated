import React from 'react';
import { Box, Typography, Grid, Card, CardContent, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Avatar } from '@mui/material';
import { Assignment, Event, HourglassEmpty, ReceiptLong } from '@mui/icons-material';
import PageWrapper from '../../components/common/PageWrapper';

const StatCard = ({ title, value, icon: Icon, backgroundColor }) => (
    <Card sx={{ borderRadius: '0.75rem', boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' }}>
        <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ backgroundColor, width: 48, height: 48 }}>
                    <Icon sx={{ color: '#FFFFFF' }} />
                </Avatar>
                <Box>
                    <Typography variant="body2" color="textSecondary">{title}</Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700, color: '#1E3A5F' }}>{value}</Typography>
                </Box>
            </Box>
        </CardContent>
    </Card>
);

const ExamsPage = () => {
    return (
        <PageWrapper 
            title="Examination & Grading System" 
            subtitle="Schedule exams, manage results, and monitor student academic performance."
        >
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard title="Total Exams" value="0" icon={Assignment} backgroundColor="#1E3A5F" />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard title="Upcoming" value="0" icon={Event} backgroundColor="#27AE60" />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard title="Results Pending" value="0" icon={HourglassEmpty} backgroundColor="#F39C12" />
                </Grid>
            </Grid>

            <Card sx={{ borderRadius: '0.75rem', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}>
                <TableContainer component={Paper} elevation={0}>
                    <Table sx={{ minWidth: 650 }}>
                        <TableHead sx={{ backgroundColor: '#1E3A5F' }}>
                            <TableRow>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Subject</TableCell>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Date</TableCell>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Time</TableCell>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Venue</TableCell>
                                <TableCell sx={{ color: '#FFFFFF', fontWeight: 700, textTransform: 'uppercase', fontSize: '13px' }}>Status</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 10 }}>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'rgba(0,0,0,0.3)' }}>
                                        <ReceiptLong sx={{ fontSize: 60, mb: 1 }} />
                                        <Typography variant="h6" sx={{ fontWeight: 500 }}>No exams scheduled</Typography>
                                        <Typography variant="body2">When exams are added, they will appear in this list.</Typography>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>
        </PageWrapper>
    );
};

export default ExamsPage;
