import React, { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, MenuItem, Alert, CircularProgress, Box
} from '@mui/material';
import axiosInstance from '../../api/axiosInstance'; // use existing axios instance

const PERIODS = [1,2,3,4,5,6,7,8];
const SEMESTERS = [1,2,3,4,5,6,7,8];

export default function SubstitutionRequestDialog({ open, onClose, onSuccess }) {
    const [form, setForm] = useState({
        department: '',
        semester: '',
        section: '',
        subjectCode: '',
        date: new Date().toISOString().split('T')[0],
        period: '',
        originalFacultyEmail: '',
        reason: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (field) => (e) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }));
        setError('');
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');
        try {
            await axiosInstance.post('/api/attendance/substitution/request', {
                ...form,
                semester: Number(form.semester),
                period: Number(form.period)
            });
            onSuccess?.();
            onClose();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to submit substitution request. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const isValid = form.department && form.semester && form.section &&
                    form.subjectCode && form.date && form.period &&
                    form.originalFacultyEmail;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ fontWeight: 700, color: '#1E3A5F' }}>Request Substitution</DialogTitle>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
                {error && <Alert severity="error">{error}</Alert>}

                <TextField
                    label="Department" value={form.department}
                    onChange={handleChange('department')} fullWidth required size="small" />

                <TextField
                    select label="Semester" value={form.semester}
                    onChange={handleChange('semester')} fullWidth required size="small">
                    {SEMESTERS.map(s => (
                        <MenuItem key={s} value={s}>Semester {s}</MenuItem>
                    ))}
                </TextField>

                <TextField
                    label="Section" value={form.section}
                    onChange={handleChange('section')} fullWidth required size="small" />

                <TextField
                    label="Subject Code" value={form.subjectCode}
                    onChange={handleChange('subjectCode')} fullWidth required size="small" />

                <TextField
                    label="Date" type="date" value={form.date}
                    onChange={handleChange('date')} fullWidth required size="small"
                    InputLabelProps={{ shrink: true }} />

                <TextField
                    select label="Period" value={form.period}
                    onChange={handleChange('period')} fullWidth required size="small">
                    {PERIODS.map(p => (
                        <MenuItem key={p} value={p}>Period {p}</MenuItem>
                    ))}
                </TextField>

                <TextField
                    label="Original Faculty Email"
                    value={form.originalFacultyEmail}
                    onChange={handleChange('originalFacultyEmail')}
                    fullWidth required type="email" size="small"
                    helperText="Email of the faculty whose class you are covering" />

                <TextField
                    label="Reason (optional)" value={form.reason}
                    onChange={handleChange('reason')}
                    fullWidth multiline rows={2} inputProps={{ maxLength: 500 }} size="small" />
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onClose} disabled={loading}>Cancel</Button>
                <Button
                    variant="contained" onClick={handleSubmit}
                    disabled={!isValid || loading}
                    startIcon={loading ? <CircularProgress size={16} /> : null}>
                    {loading ? 'Submitting...' : 'Submit Request'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
