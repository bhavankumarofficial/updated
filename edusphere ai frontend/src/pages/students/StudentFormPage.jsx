import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    Container,
    Grid,
    TextField,
    Typography,
    MenuItem,
    CircularProgress,
    Alert,
} from '@mui/material';
import { Save, Cancel } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { canWrite } from '../../utils/roleUtils';
import { 
    getStudentById, 
    updateStudent, 
    createStudent 
} from '../../api/studentAPI';
import { getAllDepartments, getAllCourses, getSemesters } from '../../api/constantsAPI';
import { getGenderOptions, getStatusOptions, getAcademicYears } from '../../api/enumsAPI';

// Default values - will be overridden by backend data
const GENDERS = ['Male', 'Female', 'Other'];
const STATUSES = ['ACTIVE', 'INACTIVE'];
const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);

const StudentFormPage = () => {
    const navigate = useNavigate();
    const { user } = React.useContext(AuthContext);
    const { id } = useParams();
    const isEditMode = Boolean(id);

    const [loading, setLoading] = useState(isEditMode);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    
    // Backend metadata
    const [departments, setDepartments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [semesters, setSemesters] = useState([1, 2, 3, 4, 5, 6, 7, 8]);
    const [genders, setGenders] = useState(GENDERS);
    const [statuses, setStatuses] = useState(STATUSES);
    const [years, setYears] = useState(YEARS);

    // Form state matching backend Student entity
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        rollNo: '',
        dateOfBirth: '',
        gender: '',
        department: '',
        course: '',
        semester: 1,
        cgpa: '',
        admissionYear: new Date().getFullYear(),
        address: '',
        guardianName: '',
        guardianPhone: '',
        status: 'ACTIVE'
    });

    const [errors, setErrors] = useState({});

    // Fetch metadata (departments, courses, semesters, genders, statuses, years) from backend
    useEffect(() => {
        const fetchMetadata = async () => {
            try {
                const [deptRes, courseRes, semRes, genderRes, statusRes, yearRes] = await Promise.all([
                    getAllDepartments(),
                    getAllCourses(),
                    getSemesters(),
                    getGenderOptions(),
                    getStatusOptions(),
                    getAcademicYears()
                ]);
                
                setDepartments(deptRes);
                setCourses(courseRes);
                setSemesters(semRes);
                setGenders(genderRes);
                setStatuses(statusRes);
                setYears(yearRes);
            } catch (err) {
                console.error('Error fetching metadata:', err);
                // Fallback to defaults handled above
            }
        };
        fetchMetadata();
    }, []);

    // Fetch student data if editing
    useEffect(() => {
        if (isEditMode) {
            const fetchStudent = async () => {
                try {
                    setLoading(true);
                    const response = await getStudentById(id);
                    setFormData(response.data);
                } catch (err) {
                    console.error('Error fetching student:', err);
                    setError('Failed to load student data');
                    toast.error('Failed to load student data');
                } finally {
                    setLoading(false);
                }
            };
            fetchStudent();
        }
    }, [id, isEditMode]);

    // Validate form
    const validateForm = () => {
        const newErrors = {};
        if (!formData.name?.trim()) newErrors.name = 'Name is required';
        if (!formData.email?.trim()) newErrors.email = 'Email is required';
        if (!formData.rollNo?.trim()) newErrors.rollNo = 'Roll No is required';
        if (!formData.department) newErrors.department = 'Department is required';
        if (!formData.course) newErrors.course = 'Course is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle input change
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // Handle submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            toast.error('Please fix the errors in the form');
            return;
        }

        try {
            setSubmitting(true);
            if (isEditMode) {
                await updateStudent(id, formData);
                toast.success('Student saved successfully!');
            } else {
                await createStudent(formData);
                toast.success('Student saved successfully!');
            }
            navigate('/students');
        } catch (err) {
            console.error('Error saving student:', err);
            const errMsg = err.response?.data?.message || 'Failed to save student';
            setError(errMsg);
            toast.error(errMsg);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!canWrite(user?.role, 'STUDENT_MANAGEMENT')) {
        return (
            <Container maxWidth="lg" sx={{ py: 10, textAlign: 'center' }}>
                <Typography variant="h5" color="error" gutterBottom>Access Denied</Typography>
                <Typography>You do not have permission to {isEditMode ? 'edit' : 'add'} students.</Typography>
                <Button variant="contained" sx={{ mt: 3 }} onClick={() => navigate('/students')}>Go Back</Button>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1E3A5F', mb: 3 }}>
                {isEditMode ? 'Edit Student' : 'Add New Student'}
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Card sx={{ p: 4, borderRadius: '0.75rem' }}>
                <Box component="form" onSubmit={handleSubmit}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Roll No" name="rollNo" value={formData.rollNo} onChange={handleInputChange} error={!!errors.rollNo} helperText={errors.rollNo} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Name" name="name" value={formData.name} onChange={handleInputChange} error={!!errors.name} helperText={errors.name} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Email" name="email" value={formData.email} onChange={handleInputChange} error={!!errors.email} helperText={errors.email} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Phone" name="phone" value={formData.phone} onChange={handleInputChange} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth type="date" label="Date of Birth" name="dateOfBirth" InputLabelProps={{ shrink: true }} value={formData.dateOfBirth} onChange={handleInputChange} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth select label="Gender" name="gender" value={formData.gender} onChange={handleInputChange}>
                                {genders.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth select label="Department" name="department" value={formData.department} onChange={handleInputChange}>
                                {departments.map(d => <MenuItem key={d.id || d} value={d.code || d}>{d.name || d}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth select label="Course" name="course" value={formData.course} onChange={handleInputChange}>
                                {courses.map(c => <MenuItem key={c.id || c} value={c.code || c}>{c.name || c}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth select label="Semester" name="semester" value={formData.semester} onChange={handleInputChange}>
                                {semesters.map(s => <MenuItem key={s} value={s}>Semester {s}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="CGPA" name="cgpa" type="number" value={formData.cgpa} onChange={handleInputChange} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth select label="Admission Year" name="admissionYear" value={formData.admissionYear} onChange={handleInputChange}>
                                {years.map(y => <MenuItem key={y} value={y}>{y}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth select label="Status" name="status" value={formData.status} onChange={handleInputChange}>
                                {statuses.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth multiline rows={2} label="Address" name="address" value={formData.address} onChange={handleInputChange} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Guardian Name" name="guardianName" value={formData.guardianName} onChange={handleInputChange} />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField fullWidth label="Guardian Phone" name="guardianPhone" value={formData.guardianPhone} onChange={handleInputChange} />
                        </Grid>
                    </Grid>
                    <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                        <Button variant="outlined" startIcon={<Cancel />} onClick={() => navigate('/students')}>Cancel</Button>
                        <Button variant="contained" type="submit" startIcon={<Save />} disabled={submitting}>
                            {submitting ? 'Saving...' : 'Save Student'}
                        </Button>
                    </Box>
                </Box>
            </Card>
        </Container>
    );
};

export default StudentFormPage;
