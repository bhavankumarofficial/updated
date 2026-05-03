import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    TextField,
    Typography,
    Chip,
    Slider,
    CircularProgress,
    List,
    ListItem,
    Divider,
    Alert,
} from '@mui/material';
import { Add, AppRegistration } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { canWrite } from '../../utils/roleUtils';
import { getAllCriteria, createCriteria } from '../../api/placementAPI';

const PlacementPage = () => {
    const navigate = useNavigate();
    const { user } = React.useContext(AuthContext);
    const [drives, setDrives] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    // Form state
    const [formData, setFormData] = useState({
        companyName: '',
        jobRole: '',
        packageAmount: '',
        minCGPA: 6.5,
        requiredSkills: [],
        minBacklogs: 0,
    });

    const [skillInput, setSkillInput] = useState('');

    // Fetch all placement drives on mount
    const fetchDrives = async () => {
        try {
            setLoading(true);
            const response = await getAllCriteria();
            setDrives(response.data || []);
        } catch (error) {
            console.error('Error fetching drives:', error);
            toast.error('Failed to fetch placement drives');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrives();
    }, []);

    // Validate form
    const validateForm = () => {
        const newErrors = {};
        if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required';
        if (!formData.jobRole.trim()) newErrors.jobRole = 'Job role is required';
        if (!formData.packageAmount) newErrors.packageAmount = 'Package is required';
        if (formData.requiredSkills.length === 0) newErrors.requiredSkills = 'At least one skill is required';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle input change
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSliderChange = (event, newValue) => {
        setFormData((prev) => ({ ...prev, minCGPA: newValue }));
    };

    const handleSkillKeyPress = (e) => {
        if (e.key === 'Enter' && skillInput.trim()) {
            e.preventDefault();
            if (!formData.requiredSkills.includes(skillInput.trim())) {
                setFormData((prev) => ({
                    ...prev,
                    requiredSkills: [...prev.requiredSkills, skillInput.trim()],
                }));
            }
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setFormData((prev) => ({
            ...prev,
            requiredSkills: prev.requiredSkills.filter((skill) => skill !== skillToRemove),
        }));
    };

    // Handle submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        try {
            setSubmitting(true);
            await createCriteria({
                companyName: formData.companyName,
                jobRole: formData.jobRole,
                packageAmount: parseFloat(formData.packageAmount),
                minCGPA: formData.minCGPA,
                requiredSkills: formData.requiredSkills.join(','),
                minBacklogs: parseInt(formData.minBacklogs),
                createdBy: localStorage.getItem('edusphere_name') || 'Admin'
            });

            toast.success('Placement drive created successfully');
            setFormData({
                companyName: '',
                jobRole: '',
                packageAmount: '',
                minCGPA: 6.5,
                requiredSkills: [],
                minBacklogs: 0,
            });
            fetchDrives();
        } catch (error) {
            console.error('Error creating drive:', error);
            toast.error('Failed to create drive');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1E3A5F', mb: 0.5 }}>
                Placement Management
            </Typography>
            <Typography variant="body2" sx={{ color: '#34495E', mb: 3 }}>
                Real-time placement drive coordination and AI screening
            </Typography>

            <Grid container spacing={3}>
                {canWrite(user?.role, 'PLACEMENT_MANAGEMENT') && (
                    <Grid item xs={12} md={5}>
                        <Card sx={{ borderRadius: '0.75rem', p: 2 }}>
                            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Create Drive</Typography>
                            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <TextField fullWidth label="Company Name" name="companyName" value={formData.companyName} onChange={handleInputChange} error={!!errors.companyName} helperText={errors.companyName} size="small" />
                                <TextField fullWidth label="Job Role" name="jobRole" value={formData.jobRole} onChange={handleInputChange} error={!!errors.jobRole} helperText={errors.jobRole} size="small" />
                                <TextField fullWidth label="Package (LPA)" name="packageAmount" type="number" value={formData.packageAmount} onChange={handleInputChange} error={!!errors.packageAmount} helperText={errors.packageAmount} size="small" />

                                <Box>
                                    <Typography variant="body2">Min CGPA: {formData.minCGPA}</Typography>
                                    <Slider value={formData.minCGPA} onChange={handleSliderChange} min={0} max={10} step={0.1} valueLabelDisplay="auto" />
                                </Box>

                                <Box>
                                    <TextField fullWidth placeholder="Type skill + Enter" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyPress={handleSkillKeyPress} size="small" label="Required Skills" />
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                                        {formData.requiredSkills.map(s => <Chip key={s} label={s} onDelete={() => handleRemoveSkill(s)} size="small" />)}
                                    </Box>
                                </Box>

                                <TextField fullWidth label="Max Backlogs" name="minBacklogs" type="number" value={formData.minBacklogs} onChange={handleInputChange} size="small" />

                                <Button fullWidth variant="contained" type="submit" disabled={submitting}>
                                    {submitting ? 'Creating...' : 'Create Drive'}
                                </Button>
                            </Box>
                        </Card>
                    </Grid>
                )}

                <Grid item xs={12} md={canWrite(user?.role, 'PLACEMENT_MANAGEMENT') ? 7 : 12}>
                    <Card sx={{ borderRadius: '0.75rem', p: 2 }}>
                        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Active Drives ({drives.length})</Typography>
                        {loading ? <CircularProgress /> : drives.length === 0 ? <Alert severity="info">No placement drives created yet.</Alert> : (
                            <List>
                                {drives.map((drive) => (
                                    <ListItem key={drive.id} sx={{ flexDirection: 'column', alignItems: 'flex-start', mb: 2, border: '1px solid #eee', borderRadius: 2 }}>
                                        <Typography variant="h6" color="primary">{drive.companyName}</Typography>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{drive.jobRole}</Typography>
                                        <Typography variant="body2">{drive.packageAmount} LPA • Min {drive.minCGPA} CGPA</Typography>
                                        <Box sx={{ mt: 1, mb: 1 }}>
                                            {drive.requiredSkills?.split(',').map(s => <Chip key={s} label={s} size="small" sx={{ mr: 0.5 }} />)}
                                        </Box>
                                        {canWrite(user?.role, 'PLACEMENT_MANAGEMENT') && (
                                            <Button variant="contained" color="success" size="small" onClick={() => navigate(`/placement/screening?criteriaId=${drive.id}`)}>
                                                Screen Resumes
                                            </Button>
                                        )}
                                    </ListItem>
                                ))}
                            </List>
                        )}
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default PlacementPage;
