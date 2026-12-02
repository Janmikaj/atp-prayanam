import { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import RideCard from '../components/RideCard';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { getTodayISODate, formatDMY } from '../utils/dateUtils';
import { 
    FaBus, 
    FaMapMarkerAlt, 
    FaCalendarAlt, 
    FaSearch, 
    FaExchangeAlt, 
    FaBolt
} from 'react-icons/fa';

const POPULAR_ROUTES = [
    { from: 'Hyderabad', to: 'Anantapur' },
    { from: 'Bangalore', to: 'Anantapur' },
    { from: 'Anantapur', to: 'Bangalore' },
    { from: 'Chennai', to: 'Anantapur' },
    { from: 'Kurnool', to: 'Anantapur' },
];

const Home = () => {
    const [rides, setRides] = useState([]);
    const [search, setSearch] = useState({ from: 'Hyderabad', to: 'Anantapur', date: '' });
    const [loading, setLoading] = useState(false);
    const [filterLuggage, setFilterLuggage] = useState(false);
    const [sortBy, setSortBy] = useState('date');
    const [bookingRideId, setBookingRideId] = useState(null);

    const { user } = useContext(AuthContext);
    const { addToast } = useToast();
    const navigate = useNavigate();

    const fetchRides = async (filters = {}) => {
        setLoading(true);
        try {
            const clean = {};
            if (filters.from) clean.from = filters.from.trim();
            if (filters.to) clean.to = filters.to.trim();
            if (filters.date) clean.date = filters.date;

            const params = new URLSearchParams(clean).toString();
            const { data } = await api.get(`/rides?${params}`);
            setRides(data || []);
        } catch (error) {
            console.error('Error fetching rides:', error);
            addToast('Could not load rides from server', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRides({ from: '', to: '' });
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        fetchRides(search);
    };

    const handleSwapCities = () => {
        setSearch(prev => ({
            ...prev,
            from: prev.to,
            to: prev.from
        }));
    };

    const handleQuickRoute = (r) => {
        setSearch(prev => ({ ...prev, from: r.from, to: r.to }));
        fetchRides({ ...search, from: r.from, to: r.to });
    };

    const handleBookSeat = async (rideId, seatCount = 1, seatIds = []) => {
        if (!user) {
            addToast('Please login to complete seat reservation', 'warning');
            navigate('/login');
            return;
        }

        setBookingRideId(rideId);
        try {
            await api.post('/bookings', {
                rideId,
                seatsBooked: seatCount,
                seatIds
            });
            addToast(`🎉 Successfully booked seat(s) ${seatIds.join(', ')}! Ticket confirmed.`, 'success');
            fetchRides(search);
            navigate('/my-bookings');
        } catch (error) {
            addToast(error.response?.data?.message || 'Booking failed. Please try again.', 'error');
        } finally {
            setBookingRideId(null);
        }
    };

    const filteredRides = rides.filter(r => {
        if (filterLuggage && !r.luggage) return false;
        return true;
    }).sort((a, b) => {
        if (sortBy === 'price_low') return a.price - b.price;
        if (sortBy === 'price_high') return b.price - a.price;
        if (sortBy === 'seats') return b.availableSeats - a.availableSeats;
        return new Date(a.date) - new Date(b.date);
    });

    return (
        <div>
            {/* Transparent Hero Section Floating Over the 3D Mountain Drive */}
            <div className="rb-hero-wrapper glass-hero-transparent">
                <motion.div
                    className="rb-hero-content"
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                >
                    <div className="glass-badge">
                        <FaBolt style={{ color: '#fbbf24' }} />
                        <span>Andhra Pradesh 3D Intercity Express Network</span>
                    </div>

                    <h1 className="rb-hero-title">
                        Fast, Safe & Affordable Intercity Rides
                    </h1>
                    <p className="rb-hero-subtitle">
                        Scroll to drive the mountain corridor • Direct city-to-city carpooling connecting Anantapur, Hyderabad, Bangalore, Chennai & Kurnool.
                    </p>

                    {/* Frosted Glass Search Capsule */}
                    <form onSubmit={handleSearch} className="rb-search-capsule glass-panel">
                        <div className="rb-search-segment">
                            <FaBus className="rb-segment-icon" />
                            <div className="rb-segment-body">
                                <label className="rb-segment-label">Leaving From</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter Source City"
                                    className="rb-segment-input"
                                    value={search.from}
                                    onChange={e => setSearch({ ...search, from: e.target.value })}
                                />
                            </div>

                            <button
                                type="button"
                                onClick={handleSwapCities}
                                className="rb-swap-btn"
                                title="Swap source and destination"
                            >
                                <FaExchangeAlt />
                            </button>
                        </div>

                        <div className="rb-search-divider" />

                        <div className="rb-search-segment">
                            <FaMapMarkerAlt className="rb-segment-icon" />
                            <div className="rb-segment-body">
                                <label className="rb-segment-label">Going To</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter Destination City"
                                    className="rb-segment-input"
                                    value={search.to}
                                    onChange={e => setSearch({ ...search, to: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="rb-search-divider" />

                        <div className="rb-search-segment">
                            <FaCalendarAlt className="rb-segment-icon" />
                            <div className="rb-segment-body">
                                <label className="rb-segment-label">
                                    Date (DD/MM/YYYY)
                                </label>
                                <input
                                    type="date"
                                    min={getTodayISODate()}
                                    className="rb-segment-input"
                                    value={search.date}
                                    onChange={e => setSearch({ ...search, date: e.target.value })}
                                />
                                {search.date && (
                                    <span style={{ fontSize: '0.72rem', color: '#38bdf8', fontWeight: 700 }}>
                                        {formatDMY(search.date)}
                                    </span>
                                )}
                            </div>
                        </div>

                        <button type="submit" className="rb-search-btn">
                            <FaSearch /> SEARCH RIDES
                        </button>
                    </form>

                    {/* Popular Routes Chips */}
                    <div className="rb-popular-routes">
                        <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'rgba(224,242,254,0.9)' }}>
                            POPULAR ROUTES:
                        </span>
                        {POPULAR_ROUTES.map((r, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => handleQuickRoute(r)}
                                className="rb-route-chip"
                            >
                                {r.from} ➔ {r.to}
                            </button>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Main Listing Section */}
            <div className="rb-results-container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.55rem', fontWeight: 900, color: '#f8fafc', textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
                            Available Express Rides & Carpools
                        </h2>
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                            {loading ? 'Searching live fleet...' : `${filteredRides.length} verified express vehicles available`}
                        </p>
                    </div>

                    {/* Glass Filter Pills & Sort */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                        <button
                            type="button"
                            onClick={() => setFilterLuggage(!filterLuggage)}
                            className={`glass-pill-btn ${filterLuggage ? 'active' : ''}`}
                        >
                            🧳 Luggage Allowed
                        </button>

                        <div className="glass-select-wrap">
                            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8' }}>Sort by:</span>
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                style={{ border: 'none', background: 'transparent', fontWeight: 700, fontSize: '0.85rem', color: '#f8fafc', outline: 'none', cursor: 'pointer' }}
                            >
                                <option value="date" style={{ color: '#0f172a' }}>Soonest Time</option>
                                <option value="price_low" style={{ color: '#0f172a' }}>Price: Low to High</option>
                                <option value="price_high" style={{ color: '#0f172a' }}>Price: High to Low</option>
                                <option value="seats" style={{ color: '#0f172a' }}>Most Seats Left</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 3D Interactive Ride Cards List */}
                {loading ? (
                    <div className="glass-panel" style={{ padding: '4rem 2rem', borderRadius: '16px', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🚗</div>
                        <h3 style={{ fontWeight: 800, color: '#f8fafc' }}>Searching live verified rides...</h3>
                        <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>Fetching real-time seat availability across Andhra Pradesh network.</p>
                    </div>
                ) : filteredRides.length > 0 ? (
                    <div style={{ perspective: '1200px' }}>
                        {filteredRides.map((ride, index) => (
                            <RideCard
                                key={ride._id}
                                ride={ride}
                                index={index}
                                onBook={handleBookSeat}
                                bookingInProgress={bookingRideId === ride._id}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="glass-panel" style={{ padding: '4rem 2rem', borderRadius: '16px', textAlign: 'center', borderStyle: 'dashed' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗺️</div>
                        <h3 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#f8fafc' }}>No Rides Found For This Route</h3>
                        <p style={{ color: '#94a3b8', maxWidth: '480px', margin: '0.5rem auto 1.5rem' }}>
                            We couldn't find any active rides between <strong>{search.from}</strong> and <strong>{search.to}</strong>. Try clearing filters or exploring other popular cities!
                        </p>
                        <button
                            type="button"
                            onClick={() => { setSearch({ from: '', to: '', date: '' }); fetchRides(); }}
                            className="rb-book-btn"
                        >
                            View All Available Rides
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;