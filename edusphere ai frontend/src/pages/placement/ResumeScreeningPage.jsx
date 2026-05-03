import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    Grid,
    TextField,
    Typography,
    Chip,
    CircularProgress,
    Alert,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';
import { CloudUpload, Download, Refresh } from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { canWrite } from '../../utils/roleUtils';
import { 
    getAllCriteria, 
    getRankedList, 
    uploadResume, 
    runShortlisting 
} from '../../api/placementAPI';

const ResumeScreeningPage = () => {
    const { user } = React.useContext(AuthContext);
    const [searchParams] = useSearchParams();
    const criteriaId = searchParams.get('criteriaId');

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [criteria, setCriteria] = useState(null);
    const [rankedCandidates, setRankedCandidates] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [errors, setErrors] = useState({});

    // Form state
    const [formData, setFormData] = useState({
        studentName: '',
        rollNo: '',
        department: '',
        cgpa: '',
        skills: [],
        certifications: '',
    });

    const [skillInput, setSkillInput] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            const criteriaRes = await getAllCriteria();
            const matched = criteriaRes.data?.find(c => c.id.toString() === criteriaId);
            setCriteria(matched);

            const rankedRes = await getRankedList(criteriaId);
            setRankedCandidates(rankedRes.data || []);
        } catch (error) {
            console.error('Fetch Error:', error);
            toast.error('Failed to fetch screening data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (criteriaId) fetchData();
    }, [criteriaId]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSkillKeyPress = (e) => {
        if (e.key === 'Enter' && skillInput.trim()) {
            e.preventDefault();
            setFormData(prev => ({ ...prev, skills: [...prev.skills, skillInput.trim()] }));
            setSkillInput('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            await uploadResume({
                ...formData,
                skills: formData.skills.join(','),
                cgpa: parseFloat(formData.cgpa),
                studentId: 0 // Placeholder
            });
            await runShortlisting(criteriaId);
            toast.success('Resume submitted and screened!');
            fetchData();
            setFormData({ studentName: '', rollNo: '', department: '', cgpa: '', skills: [], certifications: '' });
        } catch (error) {
            toast.error('Screening failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleExportCSV = () => {
        if (rankedCandidates.length === 0) return;
        const headers = ['Rank', 'Name', 'Roll No', 'Dept', 'CGPA', 'ATS Score', 'Status'];
        const csvRows = rankedCandidates.map((c, i) => [
            i + 1, c.studentName, c.rollNo, c.department, c.cgpa, c.atsScore, c.shortlisted ? 'Shortlisted' : 'Rejected'
        ]);
        const csvContent = "data:text/csv;charset=utf-8," + [headers, ...csvRows].map(e => e.join(",")).join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `shortlist_${criteria?.companyName}.csv`);
        document.body.appendChild(link);
        link.click();
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="xl" sx={{ py: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, color: '#1E3A5F', mb: 1 }}>AI Resume Screening</Typography>
            <Typography variant="subtitle1" sx={{ mb: 3 }}>{criteria?.companyName} • {criteria?.jobRole}</Typography>

            <Grid container spacing={3}>
                {canWrite(user?.role, 'PLACEMENT_MANAGEMENT') && (
                    <Grid item xs={12} md={4}>
                        <Card sx={{ p: 2 }}>
                            <Typography variant="h6" sx={{ mb: 2 }}>Add Candidate</Typography>
                            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <TextField fullWidth label="Name" name="studentName" value={formData.studentName} onChange={handleInputChange} size="small" />
                                <TextField fullWidth label="Roll No" name="rollNo" value={formData.rollNo} onChange={handleInputChange} size="small" />
                                <TextField fullWidth label="Dept" name="department" value={formData.department} onChange={handleInputChange} size="small" />
                                <TextField fullWidth label="CGPA" name="cgpa" type="number" value={formData.cgpa} onChange={handleInputChange} size="small" />
                                <TextField fullWidth label="Skills" placeholder="Skill + Enter" value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyPress={handleSkillKeyPress} size="small" />
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {formData.skills.map(s => <Chip key={s} label={s} size="small" />)}
                                </Box>
                                <Button variant="contained" type="submit" disabled={submitting}>
                                    {submitting ? 'Screening...' : 'Submit & Screen'}
                                </Button>
                            </Box>
                        </Card>
                    </Grid>
                )}

                <Grid item xs={12} md={canWrite(user?.role, 'PLACEMENT_MANAGEMENT') ? 8 : 12}>
                    <Card sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                            <Typography variant="h6">Ranked Candidates</Typography>
                            {(user?.role === 'SUPER_ADMIN' || user?.role === 'PLACEMENT_OFFICER') && (
                                <Button startIcon={<Download />} onClick={handleExportCSV} disabled={rankedCandidates.length === 0}>Export CSV</Button>
                            )}
                        </Box>
                        {rankedCandidates.length === 0 ? <Alert severity="info">No resumes submitted yet for this drive.</Alert> : (
                            <TableContainer>
                                <Table size="small">
                                    <TableHead><TableRow>
                                        <TableCell>Rank</TableCell>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Dept</TableCell>
                                        <TableCell>ATS Score</TableCell>
                                        <TableCell>Status</TableCell>
                                    </TableRow></TableHead>
                                    <TableBody>
                                        {rankedCandidates.map((c, i) => (
                                            <TableRow key={i}>
                                                <TableCell>{i + 1}</TableCell>
                                                <TableCell>{c.studentName}</TableCell>
                                                <TableCell>{c.department}</TableCell>
                                                <TableCell>{c.atsScore}%</TableCell>
                                                <TableCell>
                                                    <Chip label={c.shortlisted ? 'Shortlisted' : 'Rejected'} color={c.shortlisted ? 'success' : 'error'} size="small" />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Card>
                </Grid>
            </Grid>
        </Container>
    );
};

export default ResumeScreeningPage;
