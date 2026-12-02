import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
    FaCar,
    FaEnvelope,
    FaLock,
    FaShieldAlt,
    FaArrowRight,
    FaUserShield,
    FaCarSide,
    FaSuitcase
} from 'react-icons/fa';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [selectedRoleTab, setSelectedRoleTab] = useState('passenger');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const { addToast } = useToast();
    const navigate = useNavigate();

    const handleRolePreset = (roleKey, demoEmail) => {
        setSelectedRoleTab(roleKey);
        setEmail(demoEmail);
        setPassword('password123');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const loggedInUser = await login(email, password);
            addToast(`Welcome back, ${loggedInUser.name}!`, 'success');

            if (loggedInUser.role === 'admin') {
                navigate('/admin');
            } else if (loggedInUser.role === 'car_owner') {
                navigate('/create-ride');
            } else {
                navigate('/');
            }
        } catch (err) {
            addToast(err.response?.data?.message || 'Invalid email or password', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: 'calc(100vh - 160px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2.5rem 1rem 4rem' }}>
            <div
                style={{
                    background: 'rgba(255, 255, 255, 0.56)',
                    backdropFilter: 'blur(16px) saturate(160%)',
                    WebkitBackdropFilter: 'blur(16px) saturate(160%)',
                    borderRadius: '24px',
                    width: '100%',
                    maxWidth: '940px',
                    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.14)',
                    border: '1.5px solid rgba(255, 255, 255, 0.8)',
                    overflow: 'hidden',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1.05fr'
                }}
                className="auth-split-card"
            >
                {/* Left Branding Showcase Panel */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, rgba(9, 14, 26, 0.88) 0%, rgba(15, 43, 92, 0.88) 55%, rgba(2, 132, 199, 0.88) 100%)',
                        color: 'white',
                        padding: '3rem 2.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                    className="auth-showcase-panel"
                >
                    <div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #1d4ed8, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: 'white' }}>
                                <FaCar />
                            </div>
                            <span style={{ fontSize: '1.4rem', fontWeight: 900 }}>
                                ATP<span style={{ color: '#38bdf8' }}>Prayanam</span>
                            </span>
                        </div>

                        <h2 style={{ fontSize: '1.85rem', fontWeight: 900, lineHeight: 1.25, color: 'white', marginBottom: '0.75rem' }}>
                            Welcome Back to Your Intercity Hub
                        </h2>
                        <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                            Sign in to access your role dashboard—book highway seats, publish carpool rides, or manage network operations.
                        </p>
                    </div>

                    {/* Role Permissions Summary */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', margin: '1.5rem 0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.1)', padding: '0.65rem 0.9rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.16)' }}>
                            <FaSuitcase style={{ color: '#38bdf8', fontSize: '1rem' }} />
                            <div>
                                <span style={{ fontSize: '0.82rem', fontWeight: 800, display: 'block' }}>Passenger Access</span>
                                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)' }}>Search rides, pick seats & manage tickets</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.1)', padding: '0.65rem 0.9rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.16)' }}>
                            <FaCarSide style={{ color: '#34d399', fontSize: '1rem' }} />
                            <div>
                                <span style={{ fontSize: '0.82rem', fontWeight: 800, display: 'block' }}>Driver Partner Access</span>
                                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)' }}>Post new trips & book seats as a rider</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.1)', padding: '0.65rem 0.9rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.16)' }}>
                            <FaUserShield style={{ color: '#fbbf24', fontSize: '1rem' }} />
                            <div>
                                <span style={{ fontSize: '0.82rem', fontWeight: 800, display: 'block' }}>Admin Control Center</span>
                                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)' }}>Full access to analytics, rides, bookings & users</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'rgba(255,255,255,0.8)' }}>
                        <FaShieldAlt style={{ color: '#38bdf8' }} />
                        <span>Role-based encrypted authentication</span>
                    </div>
                </div>

                {/* Right Sign-In Form Panel */}
                <div style={{ padding: '2.75rem 2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <h2 style={{ fontSize: '1.7rem', fontWeight: 900, color: '#09111e', letterSpacing: '-0.02em' }}>
                            Sign In
                        </h2>
                        <p style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 600, marginTop: '0.2rem' }}>
                            Enter your credentials or tap a role below to auto-fill demo login.
                        </p>
                    </div>

                    {/* Quick Role Auto-Fill Pills */}
                    <div style={{ marginBottom: '1.15rem' }}>
                        <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
                            Quick Demo Fill:
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem' }}>
                            {[
                                { key: 'passenger', label: '🧳 Passenger', email: 'passenger@atp.com' },
                                { key: 'car_owner', label: '🚗 Driver', email: 'owner@atp.com' },
                                { key: 'admin', label: '🛡️ Admin', email: 'admin@atp.com' },
                            ].map((item) => (
                                <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => handleRolePreset(item.key, item.email)}
                                    style={{
                                        padding: '0.5rem',
                                        borderRadius: '8px',
                                        fontWeight: 800,
                                        fontSize: '0.78rem',
                                        border: '1.5px solid',
                                        borderColor: selectedRoleTab === item.key ? '#0284c7' : 'rgba(148,163,184,0.6)',
                                        background: selectedRoleTab === item.key ? '#0284c7' : 'rgba(255,255,255,0.75)',
                                        color: selectedRoleTab === item.key ? '#ffffff' : '#0f172a',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.05rem' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>
                                Email Address
                            </label>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <FaEnvelope style={{ position: 'absolute', left: '1rem', color: '#475569' }} />
                                <input
                                    type="email"
                                    required
                                    placeholder="name@example.com"
                                    style={{
                                        width: '100%',
                                        padding: '0.78rem 1rem 0.78rem 2.6rem',
                                        background: 'rgba(255, 255, 255, 0.82)',
                                        border: '1.5px solid rgba(255, 255, 255, 0.9)',
                                        borderRadius: '10px',
                                        fontSize: '0.92rem',
                                        fontWeight: 600,
                                        color: '#09111e',
                                        outline: 'none'
                                    }}
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>
                                Password
                            </label>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <FaLock style={{ position: 'absolute', left: '1rem', color: '#475569' }} />
                                <input
                                    type="password"
                                    required
                                    placeholder="Enter your password"
                                    style={{
                                        width: '100%',
                                        padding: '0.78rem 1rem 0.78rem 2.6rem',
                                        background: 'rgba(255, 255, 255, 0.82)',
                                        border: '1.5px solid rgba(255, 255, 255, 0.9)',
                                        borderRadius: '10px',
                                        fontSize: '0.92rem',
                                        fontWeight: 600,
                                        color: '#09111e',
                                        outline: 'none'
                                    }}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                background: 'linear-gradient(135deg, #1d4ed8 0%, #0284c7 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '0.9rem',
                                borderRadius: '10px',
                                fontWeight: 800,
                                fontSize: '1.02rem',
                                cursor: 'pointer',
                                marginTop: '0.35rem',
                                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            {loading ? 'Signing In...' : (
                                <>
                                    <span>SIGN IN TO ACCOUNT</span>
                                    <FaArrowRight style={{ fontSize: '0.85rem' }} />
                                </>
                            )}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '1.35rem', fontSize: '0.85rem', color: '#1e293b', fontWeight: 600 }}>
                        Don't have an account yet?{' '}
                        <Link to="/register" style={{ color: '#0284c7', fontWeight: 800 }}>
                            Create free account ➔
                        </Link>
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 800px) {
                    .auth-split-card {
                        grid-template-columns: 1fr !important;
                    }
                    .auth-showcase-panel {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default Login;