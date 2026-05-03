import React from 'react';
import { Box, Typography, Grid, Card, CardContent, Skeleton, Chip } from '@mui/material';
import { Insights, AutoGraph, PieChart, BarChart } from '@mui/icons-material';
import PageWrapper from '../../components/common/PageWrapper';

const AnalyticsCard = ({ title, icon: Icon }) => (
    <Card sx={{ borderRadius: '1rem', height: '100%', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)' }}>
        <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, color: '#1E3A5F' }}>{title}</Typography>
                <Icon sx={{ color: '#2874A6' }} />
            </Box>
            <Box sx={{ width: '100%', mb: 2 }}>
                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: '0.5rem', backgroundColor: 'rgba(30, 58, 95, 0.05)' }} />
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
                <Skeleton variant="text" width="60%" />
                <Skeleton variant="text" width="20%" />
            </Box>
        </CardContent>
    </Card>
);

const AnalyticsPage = () => {
    return (
        <PageWrapper 
            title="AI Performance Analytics" 
            subtitle="Deep insights into institutional performance, student metrics, and placement trends."
        >
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                <Chip
                    label="AI Processing Active"
                    color="primary"
                    sx={{ backgroundColor: '#1E3A5F', fontWeight: 600 }}
                />
            </Box>

            <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                    <AnalyticsCard title="Performance Trend" icon={AutoGraph} />
                </Grid>
                <Grid item xs={12} md={6}>
                    <AnalyticsCard title="Attendance Analytics" icon={BarChart} />
                </Grid>
                <Grid item xs={12} md={6}>
                    <AnalyticsCard title="Placement Success Rate" icon={PieChart} />
                </Grid>
                <Grid item xs={12} md={6}>
                    <AnalyticsCard title="Department Comparison" icon={Insights} />
                </Grid>
            </Grid>

            <Box sx={{ mt: 6, p: 4, textAlign: 'center', borderRadius: '1rem', backgroundColor: 'rgba(30, 58, 95, 0.02)', border: '1px solid rgba(30, 58, 95, 0.1)' }}>
                <Typography variant="h6" sx={{ color: '#1E3A5F', mb: 1, fontWeight: 600 }}>
                    Analytics Engine Synchronizing...
                </Typography>
                <Typography variant="body2" color="textSecondary">
                    AI analytics will appear here once sufficient data is collected from the respective modules.
                </Typography>
            </Box>
        </PageWrapper>
    );
};

export default AnalyticsPage;
