import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDMY } from '../utils/dateUtils';
import { 
    FaCar, 
    FaPhoneAlt, 
    FaStar, 
    FaTimes, 
    FaCheckCircle, 
    FaCalendarAlt, 
    FaClock,
    FaExclamationTriangle
} from 'react-icons/fa';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    // Rating Modal State
    const [reviewModal, setReviewModal] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [escalateTicket, setEscalateTicket] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Direct Support Ticket Modal State
    const [ticketModal, setTicketModal] = useState(null);
    const [issueType, setIssueType] = useState('Driver Behavior / Driving');
    const [ticketDescription, setTicketDescription] = useState('');
    const [submittingTicket, setSubmittingTicket] = useState(false);

    const { user } = useContext(AuthContext);
    const { addToast } = useToast();

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/bookings/my');
            setBookings(data || []);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            addToast('Could not load tickets', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    const openReviewModal = (booking) => {
        setRating(5);
        setComment('');
        setEscalateTicket(false);
        setReviewModal(booking);
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!reviewModal) return;
        setSubmitting(true);
        try {
            const numericRating = Number(rating);
            await api.post('/feedback', {
                bookingId: reviewModal._id,
                rating: numericRating,
                comment: comment.trim() || 'Pleasant and on-time trip!',
                raiseTicket: escalateTicket || numericRating <= 2
            });
            addToast(
                numericRating <= 2 || escalateTicket
                    ? 'Review submitted & escalation ticket sent to Admin!'
                    : '⭐ Thank you! Review submitted successfully.',
                'success'
            );
            setReviewModal(null);
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to submit review', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const openTicketModal = (booking) => {
        setIssueType('Driver Behavior / Driving');
        setTicketDescription('');
        setTicketModal(booking);
    };

    const handleTicketSubmit = async (e) => {
        e.preventDefault();
        if (!ticketModal || !ticketDescription.trim()) return;
        setSubmittingTicket(true);
        try {
            await api.post('/feedback/tickets', {
                bookingId: ticketModal._id,
                issueType,
                description: ticketDescription.trim()
            });
            addToast('🎫 Support ticket raised! Our Admin team will review it shortly.', 'success');
            setTicketModal(null);
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to raise support ticket', 'error');
        } finally {
            setSubmittingTicket(false);
        }
    };

    if (loading) {
        return (
            <div style={{ maxWidth: '880px', margin: '3rem auto', textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '2.5rem', color: 'var(--rb-blue)', marginBottom: '1rem' }}>🎫</div>
                <h3 style={{ fontWeight: 800 }}>Loading your bookings...</h3>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: '880px', margin: '2rem auto 4rem', padding: '0 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--rb-navy)' }}>
                        My Bus & Carpool Bookings
                    </h1>
                    <p style={{ fontSize: '0.85rem', color: 'var(--rb-muted)' }}>
                        Confirmed bookings with driver contact & live itinerary
                    </p>
                </div>
                <Link to="/" style={{ background: 'var(--rb-blue)', color: 'white', padding: '0.6rem 1.25rem', borderRadius: '8px', fontWeight: 800, fontSize: '0.88rem' }}>
                    + Book Another Ride
                </Link>
            </div>

            {bookings.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {bookings.map(b => {
                        const ride = b.ride || {};
                        const carOwner = ride.carOwner || {};

                        return (
                            <div key={b._id} style={{ background: '#ffffff', borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: 'var(--rb-shadow-md)', overflow: 'hidden' }}>
                                {/* Booking Card Header */}
                                <div style={{ background: 'linear-gradient(90deg, #1e3a8a, #1d4ed8)', color: 'white', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <FaCar style={{ fontSize: '1.3rem' }} />
                                        <div>
                                            <span style={{ fontSize: '0.7rem', fontWeight: 800, opacity: 0.85, textTransform: 'uppercase' }}>Booking Reference #</span>
                                            <div style={{ fontWeight: 900, fontFamily: 'monospace', fontSize: '0.95rem' }}>
                                                {b._id.slice(-10).toUpperCase()}
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.2)', padding: '0.3rem 0.75rem', borderRadius: 'var(--rb-radius-pill)', fontWeight: 800, fontSize: '0.75rem' }}>
                                        <FaCheckCircle /> {b.status}
                                    </div>
                                </div>

                                {/* M-Ticket Body */}
                                <div style={{ padding: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                                        <div>
                                            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--rb-navy)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <span>{ride.from}</span>
                                                <span style={{ color: 'var(--rb-blue)' }}>➔</span>
                                                <span>{ride.to}</span>
                                            </div>
                                            {ride.via && ride.via.length > 0 && (
                                                <p style={{ fontSize: '0.8rem', color: 'var(--rb-muted)', marginTop: '0.2rem' }}>
                                                    via {Array.isArray(ride.via) ? ride.via.join(', ') : ride.via}
                                                </p>
                                            )}
                                        </div>

                                        <div style={{ textAlign: 'right' }}>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--rb-muted)', fontWeight: 700 }}>Total Fare Paid:</span>
                                            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: 'var(--rb-navy)' }}>
                                                ₹{(ride.price || 0) * b.seatsBooked}
                                            </div>
                                            <span style={{ fontSize: '0.75rem', color: 'var(--rb-green-dark)', fontWeight: 800 }}>
                                                ({b.seatsBooked} Reserved Seat{b.seatsBooked > 1 ? 's' : ''})
                                            </span>
                                        </div>
                                    </div>

                                    {/* Trip Spec Blocks */}
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', background: '#f8fafc', padding: '1rem', borderRadius: '10px', border: '1px solid #e2e8f0', marginBottom: '1.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                                            <FaCalendarAlt style={{ color: 'var(--rb-blue)' }} />
                                            <span><strong>Date (DD/MM/YYYY):</strong> {ride.date ? formatDMY(ride.date) : 'N/A'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                                            <FaClock style={{ color: 'var(--rb-blue)' }} />
                                            <span><strong>Time:</strong> {ride.time || '07:30 AM'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                                            <FaCar style={{ color: 'var(--rb-blue)' }} />
                                            <span><strong>Vehicle:</strong> {ride.vehicleDetails?.model || 'Car'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                                            <FaStar style={{ color: 'var(--rb-amber)' }} />
                                            <span><strong>Driver:</strong> {carOwner.name || 'Verified Driver'}</span>
                                        </div>
                                    </div>

                                    {/* Contact, Raise Ticket & Review Actions */}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #e2e8f0', paddingTop: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                                        {carOwner.phone ? (
                                            <a
                                                href={`tel:${carOwner.phone}`}
                                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: '#eff6ff', color: 'var(--rb-blue)', border: '1px solid var(--rb-blue-border)', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 800 }}
                                            >
                                                <FaPhoneAlt /> Call Driver ({carOwner.phone})
                                            </a>
                                        ) : (
                                            <span style={{ fontSize: '0.82rem', color: 'var(--rb-muted)' }}>Driver contact available on journey day</span>
                                        )}

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                                            <button
                                                onClick={() => openTicketModal(b)}
                                                style={{ background: '#fef2f2', border: '1.5px solid #fecaca', color: '#dc2626', padding: '0.5rem 0.95rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                                            >
                                                <FaExclamationTriangle /> Raise Ticket
                                            </button>

                                            <button
                                                onClick={() => openReviewModal(b)}
                                                style={{ background: 'white', border: '1.5px solid var(--rb-blue)', color: 'var(--rb-blue)', padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                                            >
                                                <FaStar style={{ color: 'var(--rb-amber)' }} /> Rate Experience
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div style={{ background: 'white', padding: '4rem 2rem', borderRadius: '16px', textAlign: 'center', border: '2px dashed #cbd5e1' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎫</div>
                    <h3 style={{ fontWeight: 900, fontSize: '1.35rem', color: 'var(--rb-navy)' }}>No Active Bookings</h3>
                    <p style={{ color: 'var(--rb-muted)', maxWidth: '440px', margin: '0.5rem auto 1.5rem' }}>
                        Book your intercity seats with 100% money back safety and verified express drivers!
                    </p>
                    <Link to="/" style={{ background: 'var(--rb-blue)', color: 'white', padding: '0.85rem 1.75rem', borderRadius: '8px', fontWeight: 900 }}>
                        Search Available Rides ➔
                    </Link>
                </div>
            )}

            {/* Rating Modal */}
            {reviewModal && (
                <div className="rb-modal-overlay" onClick={() => setReviewModal(null)}>
                    <div className="rb-modal-box" onClick={e => e.stopPropagation()}>
                        <div className="rb-modal-header">
                            <h3 style={{ fontWeight: 800, fontSize: '1.15rem' }}>⭐ Rate Your Journey</h3>
                            <button onClick={() => setReviewModal(null)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleReviewSubmit} style={{ padding: '1.5rem' }}>
                            <p style={{ fontSize: '0.88rem', color: 'var(--rb-muted)', marginBottom: '1rem' }}>
                                How was your trip from <strong>{reviewModal.ride?.from}</strong> to <strong>{reviewModal.ride?.to}</strong>?
                            </p>

                            <div style={{ textAlign: 'center', margin: '1rem 0' }}>
                                <div style={{ fontSize: '2.2rem', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                                    {[1, 2, 3, 4, 5].map(s => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => setRating(s)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: s <= rating ? '#f59e0b' : '#cbd5e1' }}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>
                                <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--rb-dark-text)' }}>
                                    {rating === 5 ? '⭐⭐⭐⭐⭐ Superb Journey' : rating === 4 ? '⭐⭐⭐⭐ Good Ride' : rating === 3 ? '⭐⭐⭐ Average' : '⭐⭐ Needs Improvement (Auto-escalates to Admin)'}
                                </span>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', marginBottom: '0.35rem' }}>Comments / Feedback</label>
                                <textarea
                                    rows="3"
                                    placeholder="Driver punctuality, AC comfort, driving..."
                                    style={{ width: '100%', padding: '0.75rem', border: '1.5px solid #d1d5db', borderRadius: '8px' }}
                                    value={comment}
                                    onChange={e => setComment(e.target.value)}
                                />
                            </div>

                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '1.25rem', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={escalateTicket || rating <= 2}
                                    disabled={rating <= 2}
                                    onChange={e => setEscalateTicket(e.target.checked)}
                                />
                                Also raise an Admin support ticket for this feedback
                            </label>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setReviewModal(null)} style={{ background: '#f1f5f9', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={submitting} style={{ background: 'var(--rb-blue)', color: 'white', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>{submitting ? 'Submitting...' : 'Submit Rating'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Raise Support Ticket Modal */}
            {ticketModal && (
                <div className="rb-modal-overlay" onClick={() => setTicketModal(null)}>
                    <div className="rb-modal-box" onClick={e => e.stopPropagation()}>
                        <div className="rb-modal-header" style={{ background: 'linear-gradient(90deg, #991b1b, #dc2626)' }}>
                            <h3 style={{ fontWeight: 800, fontSize: '1.15rem' }}>🎫 Raise Support / Escalation Ticket</h3>
                            <button onClick={() => setTicketModal(null)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleTicketSubmit} style={{ padding: '1.5rem' }}>
                            <p style={{ fontSize: '0.86rem', color: 'var(--rb-muted)', marginBottom: '1rem' }}>
                                Report an issue for <strong>{ticketModal.ride?.from} → {ticketModal.ride?.to}</strong>. This goes directly to the Admin Operations Portal.
                            </p>

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', marginBottom: '0.35rem' }}>Issue Category</label>
                                <select
                                    value={issueType}
                                    onChange={e => setIssueType(e.target.value)}
                                    style={{ width: '100%', padding: '0.7rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontWeight: 600 }}
                                >
                                    <option value="Driver Behavior / Driving">Driver Behavior / Driving</option>
                                    <option value="Late Arrival / Delay">Late Arrival / Delay</option>
                                    <option value="Vehicle Condition / AC">Vehicle Condition / AC</option>
                                    <option value="Fare / Seat Dispute">Fare / Seat Dispute</option>
                                    <option value="Safety Concern">Safety Concern</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', marginBottom: '0.35rem' }}>Describe the Issue *</label>
                                <textarea
                                    rows="4"
                                    required
                                    placeholder="Provide details so our operations team can investigate and resolve this quickly..."
                                    style={{ width: '100%', padding: '0.75rem', border: '1.5px solid #d1d5db', borderRadius: '8px' }}
                                    value={ticketDescription}
                                    onChange={e => setTicketDescription(e.target.value)}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setTicketModal(null)} style={{ background: '#f1f5f9', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={submittingTicket} style={{ background: '#dc2626', color: 'white', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>
                                    {submittingTicket ? 'Submitting...' : 'Submit Ticket to Admin'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyBookings;