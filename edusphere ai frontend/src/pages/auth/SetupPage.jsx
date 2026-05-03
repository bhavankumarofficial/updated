import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
    Box,
    Card,
    TextField,
    Button,
    Typography,
    Container,
    Grid,
    InputAdornment,
    IconButton,
    Alert,
    CircularProgress,
    Stepper,
    Step,
    StepLabel,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    SchoolOutlined,
    VpnKeyOutlined,
    PersonAddOutlined,
    SettingsOutlined,
    CheckCircleOutline,
} from '@mui/icons-material';
import { getSetupStatus, initializeSetup } from '../../api/authAPI';

const WizardStep = ({ icon: Icon, title, active }) => (
    <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: 4, opacity: active ? 1 : 0.6 }}>
        <Box 
            sx={{ 
                width: 40, 
                height: 40, 
                borderRadius: '50%', 
                backgroundColor: active ? '#2874A6' : 'rgba(255,255,255,0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 2,
                border: active ? 'none' : '1px solid rgba(255,255,255,0.3)'
            }}
        >
            <Icon sx={{ color: '#FFFFFF', fontSize: 20 }} />
        </Box>
        <Typography variant="body1" sx={{ fontWeight: 600, color: '#FFFFFF' }}>
            {title}
        </Typography>
    </Box>
);

const SetupPage = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        universityName: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const status = await getSetupStatus();
                if (status.initialized) {
                    toast.info('System already set up. Redirecting to login...');
                    navigate('/login');
                }
            } catch (err) {
                console.error("Failed to check system status", err);
            }
        };
        checkStatus();
    }, [navigate]);

    const handleTogglePasswordVisibility = () => setShowPassword(!showPassword);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long');
            return;
        }

        setLoading(true);

        try {
            await initializeSetup({
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            localStorage.setItem('edusphere_university', formData.universityName);
            setSuccess(true);
            toast.success('System initialized successfully!');
            
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (err) {
            setLoading(false);
            setError(err.response?.data?.message || 'Setup failed. Please try again.');
        }
    };

    return (
        <Box sx={{ minHeight: '100vh', backgroundColor: '#F4F6F9', display: 'flex', alignItems: 'center' }}>
            <Container maxWidth="lg">
                <Grid container sx={{ borderRadius: '1rem', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.15)', minHeight: '650px' }}>
                    {/* Left Panel */}
                    <Grid item xs={12} md={5} sx={{ background: 'linear-gradient(135deg, #1E3A5F 0%, #2F5080 100%)', padding: 5, color: '#FFFFFF' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
                            <SchoolOutlined sx={{ fontSize: 40, marginRight: 1.5, color: '#2874A6' }} />
                            <Typography variant="h4" sx={{ fontWeight: 700 }}>EduSphere AI</Typography>
                        </Box>

                        <Typography variant="h5" sx={{ marginBottom: 1, fontWeight: 700 }}>Welcome to EduSphere AI</Typography>
                        <Typography variant="body1" sx={{ marginBottom: 6, opacity: 0.8 }}>Let's set up your institutional system.</Typography>

                        <Box>
                            <WizardStep icon={PersonAddOutlined} title="Create Super Admin" active={!success} />
                            <WizardStep icon={CheckCircleOutline} title="System Configuration" active={success} />
                            <WizardStep icon={VpnKeyOutlined} title="Ready to Login" active={false} />
                        </Box>
                    </Grid>

                    {/* Right Panel */}
                    <Grid item xs={12} md={7} sx={{ backgroundColor: '#FFFFFF', padding: 5, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        {success ? (
                            <Box sx={{ textAlign: 'center' }}>
                                <CheckCircleOutline sx={{ fontSize: 80, color: '#2ECC71', marginBottom: 2 }} />
                                <Typography variant="h4" sx={{ color: '#1E3A5F', fontWeight: 700, marginBottom: 2 }}>Setup Complete!</Typography>
                                <Typography variant="body1" sx={{ color: '#7F8C8D' }}>Super Admin created successfully. Redirecting you to login...</Typography>
                            </Box>
                        ) : (
                            <Box>
                                <Typography variant="h4" sx={{ color: '#1E3A5F', fontWeight: 700, marginBottom: 1 }}>Create Super Admin Account</Typography>
                                <Typography variant="body1" sx={{ color: '#7F8C8D', marginBottom: 4 }}>This account will have full system access permissions.</Typography>

                                {error && <Alert severity="error" sx={{ marginBottom: 3 }}>{error}</Alert>}

                                <Alert severity="warning" sx={{ marginBottom: 4, backgroundColor: '#FFF3E0', color: '#E65100' }}>
                                    ⚠️ Store these credentials safely. This setup can only be performed once.
                                </Alert>

                                <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                                    <TextField 
                                        fullWidth label="Full Name" 
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        required
                                    />
                                    <TextField 
                                        fullWidth label="Email Address" type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                                        required
                                    />
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <TextField 
                                                fullWidth label="Password" type={showPassword ? "text" : "password"}
                                                value={formData.password}
                                                onChange={(e) => setFormData({...formData, password: e.target.value})}
                                                required
                                            />
                                        </Grid>
                                        <Grid item xs={6}>
                                            <TextField 
                                                fullWidth label="Confirm Password" type={showPassword ? "text" : "password"}
                                                value={formData.confirmPassword}
                                                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                                                required
                                            />
                                        </Grid>
                                    </Grid>
                                    <TextField 
                                        fullWidth label="University/Institution Name" 
                                        value={formData.universityName}
                                        onChange={(e) => setFormData({...formData, universityName: e.target.value})}
                                        required
                                    />

                                    <Button 
                                        type="submit" fullWidth variant="contained" size="large" disableElevation
                                        disabled={loading}
                                        sx={{ 
                                            backgroundColor: '#1E3A5F', padding: '0.8rem', borderRadius: '0.5rem', marginTop: 2,
                                            fontWeight: 700, textTransform: 'none', fontSize: '1.1rem',
                                            '&:hover': { backgroundColor: '#153048' }
                                        }}
                                    >
                                        {loading ? <CircularProgress size={24} color="inherit" /> : "Initialize System"}
                                    </Button>
                                </Box>
                            </Box>
                        )}
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

export default SetupPage;
