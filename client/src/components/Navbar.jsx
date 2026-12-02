import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FaCar, FaPlusCircle, FaTicketAlt, FaChartPie, FaSignOutAlt, FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const { addToast } = useToast();
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path) => location.pathname === path ? 'rb-nav-link active' : 'rb-nav-link';

    const handleLogout = () => {
        logout();
        addToast('Signed out successfully', 'info');
        setMobileOpen(false);
        navigate('/login');
    };

    const roleBadgeLabel =
        user?.role === 'admin'
            ? 'ADMIN'
            : user?.role === 'car_owner'
            ? 'DRIVER'
            : 'PASSENGER';

    return (
        <header className="rb-header">
            <div className="rb-nav-container">
                {/* Logo */}
                <Link to="/" className="rb-logo">
                    <div className="rb-logo-badge">
                        <FaCar />
                    </div>
                    <div className="rb-logo-text">
                        ATP<span>Prayanam</span>
                    </div>
                </Link>

                {/* Center Services Navigation Based on Role */}
                <div className="rb-nav-items">
                    {/* Everyone can browse & book rides */}
                    <Link to="/" className={isActive('/')}>
                        <FaCar style={{ color: 'var(--rb-blue)' }} /> Intercity Rides
                    </Link>

                    {/* Driver (car_owner) & Admin can post rides */}
                    {(user?.role === 'car_owner' || user?.role === 'admin') && (
                        <Link to="/create-ride" className={isActive('/create-ride')}>
                            <FaPlusCircle style={{ color: 'var(--rb-blue)' }} /> Offer a Ride
                        </Link>
                    )}

                    {/* Passenger, Driver & Admin can view their bookings */}
                    {user && (
                        <Link to="/my-bookings" className={isActive('/my-bookings')}>
                            <FaTicketAlt style={{ color: 'var(--rb-blue)' }} /> My Bookings
                        </Link>
                    )}

                    {/* Admin Only */}
                    {user?.role === 'admin' && (
                        <Link to="/admin" className={isActive('/admin')}>
                            <FaChartPie style={{ color: 'var(--rb-blue)' }} /> Admin Portal
                        </Link>
                    )}
                </div>

                {/* Right Side: Auth Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.75)', padding: '0.35rem 0.85rem', borderRadius: 'var(--rb-radius-pill)', border: '1px solid rgba(2,132,199,0.35)' }}>
                                <div style={{ width: '26px', height: '26px', borderRadius: '50%', background: 'var(--rb-blue)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800 }}>
                                    {user.name.charAt(0)}
                                </div>
                                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#0f172a' }}>{user.name}</span>
                                <span style={{ fontSize: '0.66rem', fontWeight: 800, padding: '0.15rem 0.45rem', borderRadius: '999px', background: '#0284c7', color: '#ffffff' }}>
                                    {roleBadgeLabel}
                                </span>
                            </div>
                            <button
                                onClick={handleLogout}
                                title="Sign Out"
                                style={{ background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.9)', padding: '0.5rem', borderRadius: '50%', color: '#0f172a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <FaSignOutAlt />
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Link to="/login" style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a', background: 'rgba(255,255,255,0.65)', padding: '0.5rem 0.95rem', borderRadius: 'var(--rb-radius-sm)', border: '1px solid rgba(255,255,255,0.85)' }}>
                                Sign In
                            </Link>
                            <Link to="/register" style={{ fontSize: '0.88rem', fontWeight: 800, color: 'white', background: 'var(--rb-blue)', padding: '0.5rem 1.1rem', borderRadius: 'var(--rb-radius-sm)', boxShadow: '0 2px 6px var(--rb-blue-glow)' }}>
                                Register
                            </Link>
                        </div>
                    )}

                    {/* Mobile Toggle */}
                    <button
                        onClick={() => setMobileOpen(!mobileOpen)}
                        style={{ display: 'none', background: 'none', border: 'none', fontSize: '1.4rem', color: '#0f172a', cursor: 'pointer' }}
                        id="rb-mobile-btn"
                    >
                        {mobileOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </div>

            {/* Mobile Nav Drawer */}
            {mobileOpen && (
                <div style={{ position: 'fixed', top: '74px', left: 0, right: 0, bottom: 0, background: 'rgba(15,23,42,0.55)', zIndex: 999 }} onClick={() => setMobileOpen(false)}>
                    <div style={{ background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }} onClick={e => e.stopPropagation()}>
                        <Link to="/" onClick={() => setMobileOpen(false)} style={{ fontWeight: 700, padding: '0.5rem 0' }}>🚗 Intercity Rides</Link>
                        {(user?.role === 'car_owner' || user?.role === 'admin') && (
                            <Link to="/create-ride" onClick={() => setMobileOpen(false)} style={{ fontWeight: 700, padding: '0.5rem 0' }}>🚘 Offer a Ride</Link>
                        )}
                        {user && (
                            <Link to="/my-bookings" onClick={() => setMobileOpen(false)} style={{ fontWeight: 700, padding: '0.5rem 0' }}>🎫 My Bookings</Link>
                        )}
                        {user?.role === 'admin' && (
                            <Link to="/admin" onClick={() => setMobileOpen(false)} style={{ fontWeight: 700, padding: '0.5rem 0' }}>🛡️ Admin Portal</Link>
                        )}
                        {user ? (
                            <button onClick={handleLogout} style={{ background: 'var(--rb-blue)', color: 'white', border: 'none', padding: '0.75rem', borderRadius: '8px', fontWeight: 800 }}>Sign Out</button>
                        ) : (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <Link to="/login" onClick={() => setMobileOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: 700 }}>Login</Link>
                                <Link to="/register" onClick={() => setMobileOpen(false)} style={{ flex: 1, textAlign: 'center', padding: '0.75rem', background: 'var(--rb-blue)', color: 'white', borderRadius: '8px', fontWeight: 800 }}>Register</Link>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
                @media (max-width: 900px) {
                    #rb-mobile-btn { display: block !important; }
                }
            `}</style>
        </header>
    );
};

export default Navbar;