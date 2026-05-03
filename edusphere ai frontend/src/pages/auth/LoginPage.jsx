import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { login, getSetupStatus } from '../../api/authAPI';
import { toast } from 'react-hot-toast';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login: loginContext } = useContext(AuthContext);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [initialized, setInitialized] = useState(true);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const status = await getSetupStatus();
                setInitialized(status.initialized);
            } catch (err) {
                console.error("Failed to check system status", err);
            }
        };
        checkStatus();
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        
        if (!email || !password) {
            setError('Please enter your email and password.');
            return;
        }

        try {
            setLoading(true);
            setError('');

            console.log('Calling login API...');
            const data = await login(email, password);
            console.log('Login response received:', data);

            // Validate response has required fields
            if (!data || !data.token) {
                setError('Invalid response from server. No token received.');
                return;
            }

            // Store ALL fields from backend response
            localStorage.setItem('edusphere_token',      data.token);
            localStorage.setItem('edusphere_role',       data.role       || '');
            localStorage.setItem('edusphere_name',       data.name       || '');
            localStorage.setItem('edusphere_email',      data.email      || email);
            localStorage.setItem('edusphere_department', data.department  || 'ALL');
            localStorage.setItem('edusphere_year',       data.assignedYear|| 'ALL');

            console.log('✅ Stored in localStorage:');
            console.log('   token:', data.token.substring(0,20) + '...');
            console.log('   role:', data.role);
            console.log('   name:', data.name);
            
            // Small delay then navigate
            setTimeout(() => {
                console.log('Navigating to /dashboard...');
                navigate('/dashboard', { replace: true });
            }, 100);

        } catch (err) {
            console.error('Login error:', err);
            console.error('Response:', err.response?.data);
            console.error('Status:', err.response?.status);
            
            if (err.response?.status === 401) {
                setError('Invalid email or password. Please check and try again.');
            } else if (err.response?.status === 500) {
                setError('Server error: ' + (err.response?.data?.error || 'Internal server error'));
            } else if (err.code === 'ECONNREFUSED' || err.code === 'ERR_NETWORK') {
                setError('Cannot connect to server. Make sure the backend is running on port 8080.');
            } else {
                setError(err.response?.data?.error
                    || err.response?.data?.detail
                    || err.message
                    || 'Login failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const features = [
        {
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#60A5FA" strokeWidth="2">
                    <polyline points="22,12 18,12 15,21 9,3 6,12 2,12" />
                </svg>
            ),
            title: 'AI-Powered Analytics',
            desc: 'Predictive student performance tracking with actionable insights'
        },
        {
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#60A5FA" strokeWidth="2">
                    <rect x="2" y="7" width="20" height="14" rx="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
            ),
            title: 'Smart Placement',
            desc: 'Automated ATS resume screening and precise student shortlisting'
        },
        {
            icon: (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#60A5FA" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                </svg>
            ),
            title: 'Unified Portal',
            desc: 'Seamlessly manage attendance, courses, grading in one hub'
        },
    ];

    return (
        <div style={{
            display: 'flex',
            width: '100vw',
            height: '100vh',
            overflow: 'hidden',
            fontFamily: "'Inter', 'Roboto', sans-serif"
        }}>

            {/* ── LEFT PANEL ── */}
            <div style={{
                width: '50%',
                background: 'linear-gradient(145deg, #0F2744 0%, #1E3A5F 50%, #1a3353 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: '60px 56px',
                position: 'relative',
                overflow: 'hidden'
            }}>

                {/* Background decorative circles */}
                <div style={{
                    position: 'absolute', top: '-80px', right: '-80px',
                    width: '320px', height: '320px', borderRadius: '50%',
                    background: 'rgba(96,165,250,0.06)', pointerEvents: 'none'
                }} />
                <div style={{
                    position: 'absolute', bottom: '-100px', left: '-60px',
                    width: '280px', height: '280px', borderRadius: '50%',
                    background: 'rgba(96,165,250,0.05)', pointerEvents: 'none'
                }} />

                {/* Logo */}
                <div style={{
                    display: 'flex', alignItems: 'center',
                    gap: '14px', marginBottom: '52px'
                }}>
                    <div style={{
                        width: '48px', height: '48px',
                        background: 'linear-gradient(135deg, #3B82F6, #60A5FA)',
                        borderRadius: '12px',
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 16px rgba(59,130,246,0.4)'
                    }}>
                        <svg width="26" height="26" viewBox="0 0 24 24"
                            fill="none" stroke="#fff" strokeWidth="2.5">
                            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                            <path d="M6 12v5c3 3 9 3 12 0v-5" />
                        </svg>
                    </div>
                    <div>
                        <div style={{
                            color: '#FFFFFF', fontSize: '24px',
                            fontWeight: 800, lineHeight: 1.1,
                            letterSpacing: '-0.3px'
                        }}>
                            EduSphere AI
                        </div>
                        <div style={{
                            color: 'rgba(255,255,255,0.55)',
                            fontSize: '11px', letterSpacing: '2px',
                            textTransform: 'uppercase', marginTop: '2px'
                        }}>
                            University Management
                        </div>
                    </div>
                </div>

                {/* Headline */}
                <div style={{ marginBottom: '48px' }}>
                    <h1 style={{
                        color: '#FFFFFF', fontSize: '36px',
                        fontWeight: 800, lineHeight: 1.25,
                        margin: '0 0 16px 0',
                        letterSpacing: '-0.5px'
                    }}>
                        Intelligent<br />
                        <span style={{ color: '#60A5FA' }}>
                            University
                        </span>{' '}
                        Management
                    </h1>
                    <p style={{
                        color: 'rgba(255,255,255,0.6)',
                        fontSize: '15px', lineHeight: 1.7, margin: 0,
                        maxWidth: '340px'
                    }}>
                        One platform to manage students, faculty,
                        placements and academics — powered by AI.
                    </p>
                </div>

                {/* Feature cards */}
                <div style={{
                    display: 'flex', flexDirection: 'column', gap: '20px'
                }}>
                    {features.map((f, i) => (
                        <div key={i} style={{
                            display: 'flex', alignItems: 'flex-start',
                            gap: '16px',
                            padding: '18px 20px',
                            background: 'rgba(255,255,255,0.06)',
                            borderRadius: '12px',
                            border: '1px solid rgba(255,255,255,0.1)',
                            backdropFilter: 'blur(4px)'
                        }}>
                            <div style={{
                                width: '44px', height: '44px',
                                background: 'rgba(96,165,250,0.15)',
                                borderRadius: '10px',
                                display: 'flex', alignItems: 'center',
                                justifyContent: 'center', flexShrink: 0
                            }}>
                                {f.icon}
                            </div>
                            <div>
                                <div style={{
                                    color: '#FFFFFF', fontWeight: 600,
                                    fontSize: '14px', marginBottom: '4px'
                                }}>
                                    {f.title}
                                </div>
                                <div style={{
                                    color: 'rgba(255,255,255,0.55)',
                                    fontSize: '12px', lineHeight: 1.6
                                }}>
                                    {f.desc}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ── RIGHT PANEL ── */}
            <div style={{
                width: '50%',
                backgroundColor: '#F4F6F9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px 48px'
            }}>
                <div style={{
                    width: '100%', maxWidth: '420px'
                }}>

                    {/* Card */}
                    <div style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '20px',
                        padding: '44px 40px',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)'
                    }}>
                        {/* Card header */}
                        <div style={{
                            textAlign: 'center', marginBottom: '36px'
                        }}>
                            <h2 style={{
                                color: '#1E3A5F', fontSize: '28px',
                                fontWeight: 800, margin: '0 0 8px 0',
                                letterSpacing: '-0.3px'
                            }}>
                                Welcome Back
                            </h2>
                            <p style={{
                                color: '#6B7280', fontSize: '14px', margin: 0
                            }}>
                                Sign in to your account to continue
                            </p>
                        </div>

                        {/* Error alert */}
                        {error && (
                            <div style={{
                                backgroundColor: '#FEF2F2',
                                border: '1px solid #FECACA',
                                borderRadius: '10px',
                                padding: '12px 16px',
                                marginBottom: '20px',
                                display: 'flex', alignItems: 'center',
                                gap: '10px'
                            }}>
                                <svg width="18" height="18" viewBox="0 0 24 24"
                                    fill="none" stroke="#EF4444" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" />
                                </svg>
                                <span style={{
                                    color: '#DC2626', fontSize: '13px'
                                }}>
                                    {error}
                                </span>
                            </div>
                        )}

                        <form onSubmit={handleLogin}>
                            {/* Email field */}
                            <div style={{ marginBottom: '18px' }}>
                                <label style={{
                                    display: 'block', color: '#374151',
                                    fontSize: '13px', fontWeight: 600,
                                    marginBottom: '8px'
                                }}>Email Address</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="you@edusphere.com"
                                    required
                                    style={{
                                        width: '100%', height: '48px',
                                        border: '1.5px solid #E5E7EB',
                                        borderRadius: '10px',
                                        padding: '0 16px',
                                        fontSize: '14px', color: '#1F2937',
                                        backgroundColor: '#F9FAFB',
                                        outline: 'none', 
                                        boxSizing: 'border-box'
                                    }}
                                    onFocus={e => 
                                        e.target.style.borderColor='#3B82F6'}
                                    onBlur={e => 
                                        e.target.style.borderColor='#E5E7EB'}
                                />
                            </div>

                            {/* Password field */}
                            <div style={{ marginBottom: '28px' }}>
                                <label style={{
                                    display: 'block', color: '#374151',
                                    fontSize: '13px', fontWeight: 600,
                                    marginBottom: '8px'
                                }}>Password</label>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        required
                                        style={{
                                            width: '100%', height: '48px',
                                            border: '1.5px solid #E5E7EB',
                                            borderRadius: '10px',
                                            padding: '0 48px 0 16px',
                                            fontSize: '14px', color: '#1F2937',
                                            backgroundColor: '#F9FAFB',
                                            outline: 'none', 
                                            boxSizing: 'border-box'
                                        }}
                                        onFocus={e => 
                                            e.target.style.borderColor='#3B82F6'}
                                        onBlur={e => 
                                            e.target.style.borderColor='#E5E7EB'}
                                    />
                                    <button type="button"
                                        onClick={() => 
                                            setShowPassword(!showPassword)}
                                        style={{
                                            position:'absolute', right:'14px',
                                            top:'50%', 
                                            transform:'translateY(-50%)',
                                            background:'none', border:'none',
                                            cursor:'pointer', color:'#9CA3AF'
                                        }}>
                                        {showPassword ? (
                                            <svg width="18" height="18"
                                                viewBox="0 0 24 24" fill="none"
                                                stroke="currentColor" strokeWidth="2">
                                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                                <line x1="1" y1="1" x2="23" y2="23" />
                                            </svg>
                                        ) : (
                                            <svg width="18" height="18"
                                                viewBox="0 0 24 24" fill="none"
                                                stroke="currentColor" strokeWidth="2">
                                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            <button type="submit" disabled={loading}
                                style={{
                                    width:'100%', height:'50px',
                                    background: loading ? '#93C5FD'
                                        : 'linear-gradient(135deg,#1E3A5F,#2563EB)',
                                    color:'#FFFFFF', border:'none',
                                    borderRadius:'10px', fontSize:'15px',
                                    fontWeight:700, cursor: loading 
                                        ? 'not-allowed' : 'pointer',
                                    boxShadow: loading ? 'none'
                                        : '0 4px 14px rgba(30,58,95,0.35)'
                                }}>
                                {loading ? 'Signing in...' : 'Sign In'}
                            </button>
                        </form>

                        {/* Setup Hint */}
                        {!initialized && (
                            <div style={{ marginTop: '20px', textAlign: 'center' }}>
                                <span
                                    onClick={() => navigate('/setup')}
                                    style={{
                                        color: '#3B82F6',
                                        cursor: 'pointer',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        textDecoration: 'none'
                                    }}
                                    onMouseEnter={e => e.target.style.textDecoration = 'underline'}
                                    onMouseLeave={e => e.target.style.textDecoration = 'none'}
                                >
                                    First time here? Set up your system →
                                </span>
                            </div>
                        )}

                        {/* Footer */}
                        <div style={{
                            textAlign: 'center', marginTop: '24px',
                            paddingTop: '20px',
                            borderTop: '1px solid #F3F4F6'
                        }}>
                            <p style={{
                                color: '#9CA3AF', fontSize: '12px', margin: 0
                            }}>
                                © 2026 EduSphere AI · University Management System
                            </p>
                        </div>
                    </div>

                    {/* Below card hint */}
                    <p style={{
                        textAlign: 'center', marginTop: '20px',
                        color: '#9CA3AF', fontSize: '12px'
                    }}>
                        Contact your administrator if you need access
                    </p>
                </div>
            </div>

            {/* Spin animation */}
            <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input::placeholder { color: #9CA3AF; }
        select option { color: #1F2937; }
      `}</style>
        </div>
    );
};

export default LoginPage;
