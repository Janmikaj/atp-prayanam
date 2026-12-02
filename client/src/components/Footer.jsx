import { Link } from 'react-router-dom';
import { FaCar, FaShieldAlt, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaHeart } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer style={{ background: '#0f172a', color: '#94a3b8', padding: '3.5rem 1.5rem 2rem', marginTop: 'auto', borderTop: '4px solid var(--rb-blue)' }}>
            <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2.5rem', marginBottom: '2.5rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'white', fontSize: '1.4rem', fontWeight: 900, marginBottom: '0.75rem' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--rb-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                            <FaCar />
                        </div>
                        <span>ATP<span style={{ color: '#38bdf8' }}>Prayanam</span></span>
                    </div>
                    <p style={{ fontSize: '0.85rem', lineHeight: '1.6', color: '#94a3b8', marginBottom: '1rem' }}>
                        Intercity carpooling and express mobility network for Andhra Pradesh, Bangalore & Hyderabad.
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: '#cbd5e1' }}>
                        <FaShieldAlt style={{ color: 'var(--rb-blue)' }} />
                        <span>100% Secure & Verified Travels</span>
                    </div>
                </div>

                <div>
                    <h4 style={{ color: 'white', fontWeight: 800, fontSize: '0.95rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Top Intercity Routes</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                        <Link to="/?from=Hyderabad&to=Anantapur" style={{ color: '#cbd5e1' }}>Hyderabad ➔ Anantapur Express</Link>
                        <Link to="/?from=Bangalore&to=Anantapur" style={{ color: '#cbd5e1' }}>Bangalore ➔ Anantapur Carpool</Link>
                        <Link to="/?from=Anantapur&to=Bangalore" style={{ color: '#cbd5e1' }}>Anantapur ➔ Bangalore Rides</Link>
                        <Link to="/?from=Chennai&to=Anantapur" style={{ color: '#cbd5e1' }}>Chennai ➔ Anantapur Express</Link>
                        <Link to="/?from=Kurnool&to=Anantapur" style={{ color: '#cbd5e1' }}>Kurnool ➔ Anantapur Direct</Link>
                    </div>
                </div>

                <div>
                    <h4 style={{ color: 'white', fontWeight: 800, fontSize: '0.95rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>About & Services</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                        <Link to="/" style={{ color: '#cbd5e1' }}>Book Intercity Carpool</Link>
                        <Link to="/create-ride" style={{ color: '#cbd5e1' }}>Join as Driver Partner</Link>
                        <Link to="/login" style={{ color: '#cbd5e1' }}>Passenger Login</Link>
                        <Link to="/my-bookings" style={{ color: '#cbd5e1' }}>My Bookings</Link>
                    </div>
                </div>

                <div>
                    <h4 style={{ color: 'white', fontWeight: 800, fontSize: '0.95rem', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Customer Support</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FaPhoneAlt style={{ color: '#38bdf8' }} />
                            <span>1800-ATP-RIDE (24x7 Helpline)</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FaEnvelope style={{ color: '#38bdf8' }} />
                            <span>support@atpprayanam.in</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FaMapMarkerAlt style={{ color: '#38bdf8' }} />
                            <span>Clock Tower, Anantapur, AP</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: '1240px', margin: '0 auto', borderTop: '1px solid #1e293b', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.82rem', color: '#64748b' }}>
                <p>© {new Date().getFullYear()} ATP Prayanam. All rights reserved.</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span>Crafted with</span>
                    <FaHeart style={{ color: '#ef4444' }} />
                    <span>for comfortable Andhra Pradesh travel</span>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
