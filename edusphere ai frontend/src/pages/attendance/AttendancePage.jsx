import React from 'react';
import { Box, Typography, Grid, Card, CardContent, Avatar } from '@mui/material';
import { EventNote, TrendingUp, Group, Cancel } from '@mui/icons-material';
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

const AttendancePage = () => {
    return (
        <PageWrapper 
            title="Attendance Management" 
            subtitle="Track and manage student and faculty attendance records."
        >
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Total Classes" value="0" icon={EventNote} backgroundColor="#1E3A5F" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Present" value="0" icon={Group} backgroundColor="#27AE60" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Absent" value="0" icon={Cancel} backgroundColor="#E74C3C" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Percentage" value="N/A" icon={TrendingUp} backgroundColor="#F39C12" />
                </Grid>
            </Grid>

            <Card sx={{ borderRadius: '1rem', p: 4, textAlign: 'center', backgroundColor: 'rgba(30, 58, 95, 0.02)', border: '2px dashed rgba(30, 58, 95, 0.1)' }}>
                <Box sx={{ py: 6 }}>
                    <EventNote sx={{ fontSize: 80, color: 'rgba(30, 58, 95, 0.2)', mb: 2 }} />
                    <Typography variant="h5" sx={{ fontWeight: 600, color: '#1E3A5F', mb: 1 }}>
                        Attendance Module Under Development
                    </Typography>
                    <Typography variant="body1" color="textSecondary" sx={{ maxWidth: 500, mx: 'auto' }}>
                        We are currently building an advanced attendance tracking system with biometric and QR-based integration.
                    </Typography>
                </Box>
            </Card>
        </PageWrapper>
    );
};

export default AttendancePage;
