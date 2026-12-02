import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
    FaCar, 
    FaUser, 
    FaEnvelope, 
    FaLock, 
    FaPhoneAlt, 
    FaShieldAlt, 
    FaCheckCircle, 
    FaBolt,
    FaArrowRight
} from 'react-icons/fa';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'passenger',
        phone: '',
    });
    const [loading, setLoading] = useState(false);

    const { register } = useContext(AuthContext);
    const { addToast } = useToast();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Prevent public admin registration on the client side as well
            const safeRole = formData.role === 'car_owner' ? 'car_owner' : 'passenger';
            const user = await register({ ...formData, role: safeRole });
            addToast(`Account created! Welcome, ${user.name}!`, 'success');
            if (user.role === 'car_owner') navigate('/create-ride');
            else navigate('/');
        } catch (err) {
            addToast(err.response?.data?.message || 'Registration failed', 'error');
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '0.75rem 1rem 0.75rem 2.6rem',
        background: 'rgba(255, 255, 255, 0.82)',
        border: '1.5px solid rgba(255, 255, 255, 0.9)',
        borderRadius: '10px',
        fontSize: '0.92rem',
        fontWeight: 600,
        color: '#09111e',
        outline: 'none'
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
                    maxWidth: '960px',
                    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.14)',
                    border: '1.5px solid rgba(255, 255, 255, 0.8)',
                    overflow: 'hidden',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1.1fr'
                }}
                className="auth-split-card"
            >
                {/* Left Branding Showcase Panel */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, rgba(9, 14, 26, 0.88) 0%, rgba(15, 43, 92, 0.88) 50%, rgba(29, 78, 216, 0.88) 100%)',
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
                    <div style={{ position: 'relative', zIndex: 2 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.5rem' }}>
                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, #1d4ed8, #06b6d4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: 'white' }}>
                                <FaCar />
                            </div>
                            <span style={{ fontSize: '1.4rem', fontWeight: 900 }}>
                                ATP<span style={{ color: '#38bdf8' }}>Prayanam</span>
                            </span>
                        </div>

                        <h2 style={{ fontSize: '1.85rem', fontWeight: 900, lineHeight: 1.25, color: 'white', marginBottom: '0.75rem' }}>
                            Join the Smartest Commuter Network
                        </h2>
                        <p style={{ fontSize: '0.88rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.6 }}>
                            Whether offering extra seats or booking comfortable rides, travel securely across Andhra Pradesh.
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', margin: '1.5rem 0', position: 'relative', zIndex: 2 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.1)', padding: '0.65rem 0.9rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.16)' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.25)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>
                                <FaCheckCircle />
                            </div>
                            <div>
                                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'white', display: 'block' }}>Passenger Mode</span>
                                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)' }}>Book verified seats with zero surge pricing</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.1)', padding: '0.65rem 0.9rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.16)' }}>
                            <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(6, 182, 212, 0.25)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem' }}>
                                <FaBolt />
                            </div>
                            <div>
                                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: 'white', display: 'block' }}>Driver Partner Mode</span>
                                <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.75)' }}>Publish trips, manage seats & ride as a passenger</span>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.78rem', color: 'rgba(255,255,255,0.8)', position: 'relative', zIndex: 2 }}>
                        <FaShieldAlt style={{ color: '#38bdf8' }} />
                        <span>Instant role activation upon signup</span>
                    </div>
                </div>

                {/* Right Form Panel */}
                <div style={{ padding: '2.5rem 2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ marginBottom: '1.25rem' }}>
                        <h2 style={{ fontSize: '1.65rem', fontWeight: 900, color: '#09111e', letterSpacing: '-0.02em' }}>
                            Create Free Account
                        </h2>
                        <p style={{ fontSize: '0.85rem', color: '#334155', fontWeight: 600, marginTop: '0.2rem' }}>
                            Choose whether you are joining as a Passenger or Driver.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {/* Account Role Tabs (Passenger & Driver Only) */}
                        <div>
                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                                Account Type:
                            </label>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.6rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: 'passenger' })}
                                    style={{
                                        padding: '0.65rem',
                                        borderRadius: '10px',
                                        fontWeight: 800,
                                        fontSize: '0.85rem',
                                        border: '1.5px solid',
                                        borderColor: formData.role === 'passenger' ? '#0284c7' : 'rgba(148,163,184,0.6)',
                                        background: formData.role === 'passenger' ? '#0284c7' : 'rgba(255,255,255,0.75)',
                                        color: formData.role === 'passenger' ? '#ffffff' : '#0f172a',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    🧳 Passenger
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData({ ...formData, role: 'car_owner' })}
                                    style={{
                                        padding: '0.65rem',
                                        borderRadius: '10px',
                                        fontWeight: 800,
                                        fontSize: '0.85rem',
                                        border: '1.5px solid',
                                        borderColor: formData.role === 'car_owner' ? '#0284c7' : 'rgba(148,163,184,0.6)',
                                        background: formData.role === 'car_owner' ? '#0284c7' : 'rgba(255,255,255,0.75)',
                                        color: formData.role === 'car_owner' ? '#ffffff' : '#0f172a',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease'
                                    }}
                                >
                                    🚗 Driver
                                </button>
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>Full Name</label>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <FaUser style={{ position: 'absolute', left: '1rem', color: '#475569' }} />
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Ramesh Reddy"
                                    style={inputStyle}
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>Email Address</label>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <FaEnvelope style={{ position: 'absolute', left: '1rem', color: '#475569' }} />
                                <input
                                    type="email"
                                    required
                                    placeholder="name@example.com"
                                    style={inputStyle}
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>Phone Number (for SMS & Driver Call)</label>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <FaPhoneAlt style={{ position: 'absolute', left: '1rem', color: '#475569' }} />
                                <input
                                    type="text"
                                    required
                                    placeholder="9876543210"
                                    style={inputStyle}
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem' }}>Password</label>
                            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                                <FaLock style={{ position: 'absolute', left: '1rem', color: '#475569' }} />
                                <input
                                    type="password"
                                    required
                                    placeholder="Minimum 6 characters"
                                    style={inputStyle}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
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
                                marginTop: '0.3rem',
                                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem'
                            }}
                        >
                            {loading ? 'Creating Account...' : (
                                <>
                                    <span>REGISTER & GET STARTED</span>
                                    <FaArrowRight style={{ fontSize: '0.85rem' }} />
                                </>
                            )}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.85rem', color: '#1e293b', fontWeight: 600 }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: '#0284c7', fontWeight: 800 }}>
                            Sign in here ➔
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

export default Register;