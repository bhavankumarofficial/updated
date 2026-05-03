import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  LinearProgress,
  Alert,
  CircularProgress,
  Chip,
  Link,
} from '@mui/material';
import {
  Lock,
  Visibility,
  VisibilityOff,
  ArrowBack,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { changeOwnPassword } from '../../api/authAPI';

// ── Password strength helpers ─────────────────────────────────────────────────
const getStrength = (pwd) => {
  if (!pwd || pwd.length < 8) return { value: 15, label: 'Weak', color: 'error' };
  const hasUpper = /[A-Z]/.test(pwd);
  const hasNumber = /[0-9]/.test(pwd);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
  const score = [hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
  if (score === 0) return { value: 30, label: 'Fair', color: 'warning' };
  if (score === 1) return { value: 55, label: 'Good', color: 'info' };
  if (score === 2) return { value: 75, label: 'Good', color: 'info' };
  return { value: 100, label: 'Strong', color: 'success' };
};

const strengthColors = {
  error: '#ef5350',
  warning: '#fb8c00',
  info: '#f9a825',
  success: '#43a047',
};

const getRequirements = (pwd) => [
  { label: 'At least 8 characters', met: pwd.length >= 8 },
  { label: 'Contains uppercase letter (A-Z)', met: /[A-Z]/.test(pwd) },
  { label: 'Contains a number (0-9)', met: /[0-9]/.test(pwd) },
  { label: 'Contains special character (!@#$%^&*)', met: /[!@#$%^&*(),.?":{}|<>]/.test(pwd) },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function ChangePasswordPage() {
  const navigate = useNavigate();

  const [current, setCurrent] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState({ current: false, newPwd: false, confirm: false });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null); // { type: 'success'|'error', message }

  const strength = getStrength(newPwd);
  const requirements = getRequirements(newPwd);
  const passwordsMatch = confirm.length > 0 && newPwd === confirm;
  const passwordsMismatch = confirm.length > 0 && newPwd !== confirm;

  const toggleShow = (field) => setShow((s) => ({ ...s, [field]: !s[field] }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (newPwd !== confirm) {
      setAlert({ type: 'error', message: "New passwords don't match." });
      return;
    }
    if (newPwd.length < 8) {
      setAlert({ type: 'error', message: 'Password must be at least 8 characters.' });
      return;
    }

    setLoading(true);
    try {
      await changeOwnPassword(current, newPwd, confirm);
      setAlert({ type: 'success', message: '✅ Password changed successfully!' });
      setCurrent('');
      setNewPwd('');
      setConfirm('');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        'Failed to change password. Please try again.';
      setAlert({ type: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0d1b2a 0%, #1a2f4a 50%, #0d1b2a 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      {/* Back link */}
      <Box sx={{ width: '100%', maxWidth: 560, mb: 1 }}>
        <Link
          component="button"
          onClick={() => navigate('/dashboard')}
          underline="hover"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            color: 'rgba(255,255,255,0.7)',
            fontSize: 14,
            '&:hover': { color: '#fff' },
          }}
        >
          <ArrowBack sx={{ fontSize: 18 }} />
          Back to Dashboard
        </Link>
      </Box>

      {/* Card */}
      <Card
        sx={{
          width: '100%',
          maxWidth: 560,
          borderRadius: 3,
          boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
          background: '#fff',
          overflow: 'visible',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #0d47a1, #1565c0)',
            borderRadius: '12px 12px 0 0',
            p: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Lock sx={{ color: '#fff', fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={700} color="#fff">
              Change Password
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)' }}>
              Keep your account secure
            </Typography>
          </Box>
        </Box>

        <CardContent sx={{ p: 3 }}>
          {/* Alert */}
          {alert && (
            <Alert severity={alert.type} sx={{ mb: 2.5, borderRadius: 2 }}>
              {alert.message}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            {/* Current Password */}
            <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              Current Password
            </Typography>
            <TextField
              fullWidth
              type={show.current ? 'text' : 'password'}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              placeholder="Enter current password"
              required
              sx={{ mb: 2.5 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => toggleShow('current')} edge="end" size="small">
                      {show.current ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* New Password */}
            <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              New Password
            </Typography>
            <TextField
              fullWidth
              type={show.newPwd ? 'text' : 'password'}
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="Enter new password"
              required
              sx={{ mb: 1 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => toggleShow('newPwd')} edge="end" size="small">
                      {show.newPwd ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Strength meter */}
            {newPwd.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    Password Strength
                  </Typography>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    sx={{ color: strengthColors[strength.color] }}
                  >
                    {strength.label}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={strength.value}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: '#e0e0e0',
                    '& .MuiLinearProgress-bar': {
                      backgroundColor: strengthColors[strength.color],
                      borderRadius: 3,
                      transition: 'all 0.4s ease',
                    },
                  }}
                />
              </Box>
            )}

            {/* Confirm Password */}
            <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
              Confirm Password
            </Typography>
            <TextField
              fullWidth
              type={show.confirm ? 'text' : 'password'}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Re-enter new password"
              required
              error={passwordsMismatch}
              sx={{ mb: confirm.length > 0 ? 1 : 2.5 }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => toggleShow('confirm')} edge="end" size="small">
                      {show.confirm ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Match indicator */}
            {confirm.length > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2, ml: 0.5 }}>
                {passwordsMatch ? (
                  <>
                    <CheckCircle sx={{ fontSize: 16, color: '#43a047' }} />
                    <Typography variant="caption" color="#43a047" fontWeight={600}>
                      Passwords match
                    </Typography>
                  </>
                ) : (
                  <>
                    <Cancel sx={{ fontSize: 16, color: '#ef5350' }} />
                    <Typography variant="caption" color="error" fontWeight={600}>
                      Passwords don't match
                    </Typography>
                  </>
                )}
              </Box>
            )}

            {/* Requirements checklist */}
            {newPwd.length > 0 && (
              <Box
                sx={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 2,
                  p: 2,
                  mb: 2.5,
                }}
              >
                <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                  Password Requirements
                </Typography>
                {requirements.map((req) => (
                  <Box key={req.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.8, mb: 0.5 }}>
                    {req.met ? (
                      <CheckCircle sx={{ fontSize: 15, color: '#43a047' }} />
                    ) : (
                      <Cancel sx={{ fontSize: 15, color: '#ef5350' }} />
                    )}
                    <Typography
                      variant="caption"
                      sx={{ color: req.met ? '#43a047' : '#757575', fontWeight: req.met ? 600 : 400 }}
                    >
                      {req.label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                py: 1.5,
                fontSize: 15,
                fontWeight: 700,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #0d47a1, #1565c0)',
                boxShadow: '0 4px 15px rgba(13,71,161,0.35)',
                textTransform: 'none',
                letterSpacing: 0.5,
                '&:hover': {
                  background: 'linear-gradient(135deg, #0d47a1, #1976d2)',
                  boxShadow: '0 6px 20px rgba(13,71,161,0.45)',
                  transform: 'translateY(-1px)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {loading ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={20} sx={{ color: '#fff' }} />
                  <span>Changing Password…</span>
                </Box>
              ) : (
                'Change Password'
              )}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
