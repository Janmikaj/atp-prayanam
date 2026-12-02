import { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { 
    FaStar, 
    FaChevronDown, 
    FaChevronUp
} from 'react-icons/fa';
import VehicleSeatMap, { VEHICLE_CONFIGS } from './VehicleSeatMap';
import { formatDMY } from '../utils/dateUtils';

const RideCard = ({ ride, index = 0, onBook, bookingInProgress = false }) => {
    const [isSeatsExpanded, setIsSeatsExpanded] = useState(false);
    const cardRef = useRef(null);

    // 3D Tilt Physics on Mouse Move
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springConfig = { stiffness: 220, damping: 22 };
    const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), springConfig);
    const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-4.5, 4.5]), springConfig);

    const handleMouseMove = (e) => {
        if (!cardRef.current || isSeatsExpanded) return;
        const rect = cardRef.current.getBoundingClientRect();
        const xPct = (e.clientX - rect.left) / rect.width - 0.5;
        const yPct = (e.clientY - rect.top) / rect.height - 0.5;
        mouseX.set(xPct);
        mouseY.set(yPct);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    const vehicleType = ride.vehicleDetails?.vehicleType || 'suv_7';
    const vehicleConfig = VEHICLE_CONFIGS[vehicleType] || VEHICLE_CONFIGS.suv_7;
    const offeredSeats = ride.vehicleDetails?.offeredSeats || ['1A', '2A', '2B', '2C', '3A', '3B'];
    const bookedSeatIds = ride.bookedSeatIds || [];

    const firstAvailableSeat = offeredSeats.find(s => !bookedSeatIds.includes(s)) || (offeredSeats[0] || '1A');
    const [selectedSeats, setSelectedSeats] = useState([firstAvailableSeat]);

    const isFull = ride.availableSeats === 0 || ride.status === 'FULL';

    const handleSeatToggle = (seatId) => {
        if (selectedSeats.includes(seatId)) {
            if (selectedSeats.length > 1) {
                setSelectedSeats(selectedSeats.filter(s => s !== seatId));
            }
        } else {
            if (selectedSeats.length < ride.availableSeats) {
                setSelectedSeats([...selectedSeats, seatId]);
            }
        }
    };

    const handleConfirmBooking = () => {
        onBook(ride._id, selectedSeats.length, selectedSeats);
    };

    const departureTime = ride.time || '07:00';
    const [depHours, depMins] = departureTime.split(':').map(Number);
    const arrHours = ((depHours || 7) + 5) % 24;
    const arrivalTimeFormatted = `${String(arrHours).padStart(2, '0')}:${String(depMins || 0).padStart(2, '0')}`;

    return (
        <motion.div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.3) }}
            style={{
                rotateX: isSeatsExpanded ? 0 : rotateX,
                rotateY: isSeatsExpanded ? 0 : rotateY,
                transformStyle: 'preserve-3d',
            }}
            className="rb-bus-card glass-ride-card"
        >
            {/* Main Bus / Ride Row */}
            <div className="rb-bus-main">
                {/* 1. Travels / Driver Info */}
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.25rem' }}>
                        <span className="rb-operator-name">
                            {ride.carOwner?.name ? `${ride.carOwner.name}` : 'Verified Driver'}
                        </span>
                    </div>

                    <div className="rb-bus-type">
                        {ride.vehicleDetails?.model || vehicleConfig.name} • AC Express
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <span className="rb-rating-pill">
                            <FaStar style={{ fontSize: '0.7rem' }} /> 4.8
                        </span>
                        <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                            (Verified Driver • {ride.vehicleDetails?.plateNumber || 'AP 02 AP 2026'})
                        </span>
                    </div>
                </div>

                {/* 2. Route Timeline & Departure / Arrival */}
                <div className="rb-timeline-wrap">
                    <div className="rb-time-block">
                        <div className="rb-departure-time">{ride.time || '07:30'}</div>
                        <div className="rb-station-name">{ride.from}</div>
                        <div className="rb-station-sub">{formatDMY(ride.date)}</div>
                    </div>

                    <div className="rb-duration-line">
                        <span className="rb-duration-text">5h 00m</span>
                        <div className="rb-line-graphic" />
                        {ride.via && ride.via.length > 0 && (
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.35rem' }}>
                                via {Array.isArray(ride.via) ? ride.via.join(', ') : ride.via}
                            </span>
                        )}
                    </div>

                    <div className="rb-time-block right">
                        <div className="rb-departure-time">{arrivalTimeFormatted}</div>
                        <div className="rb-station-name">{ride.to}</div>
                        <div className="rb-station-sub">Direct Drop</div>
                    </div>
                </div>

                {/* 3. Pricing & Select Seat Button */}
                <div className="rb-price-col">
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.4rem' }}>
                        <span className="rb-price-original">₹{ride.price + 150}</span>
                        <span className="rb-price-amount">₹{ride.price}</span>
                    </div>

                    <div className="rb-seats-left">
                        {isFull ? 'Sold Out' : `${ride.availableSeats} of ${offeredSeats.length} Seats Open`}
                    </div>

                    <button
                        onClick={() => setIsSeatsExpanded(!isSeatsExpanded)}
                        disabled={isFull}
                        className="rb-book-btn"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    >
                        {isFull ? (
                            'Fully Booked'
                        ) : (
                            <>
                                <span>{isSeatsExpanded ? 'Hide Seats' : 'View Seats'}</span>
                                {isSeatsExpanded ? <FaChevronUp style={{ fontSize: '0.8rem' }} /> : <FaChevronDown style={{ fontSize: '0.8rem' }} />}
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Amenities Strip */}
            <div className="rb-amenities-bar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <span className="rb-amenity-chip">❄️ Air Conditioned</span>
                    <span className="rb-amenity-chip">🧳 {ride.luggage ? 'Luggage Allowed' : 'Hand Bag Only'}</span>
                    <span className="rb-amenity-chip">🔌 Fast USB Charging</span>
                    <span className="rb-amenity-chip">💧 Drinking Water</span>
                    <span className="rb-amenity-chip">⚡ Toll Fastag Included</span>
                </div>

                {ride.comments && (
                    <span style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                        💬 <em>"{ride.comments}"</em>
                    </span>
                )}
            </div>

            {/* Expandable Interactive Seat Layout */}
            {isSeatsExpanded && (
                <div className="rb-seat-picker-drawer">
                    <div className="rb-seat-grid-container">
                        <div>
                            <VehicleSeatMap
                                vehicleType={vehicleType}
                                mode="passenger"
                                offeredSeats={offeredSeats}
                                bookedSeatIds={bookedSeatIds}
                                selectedSeats={selectedSeats}
                                onSeatClick={handleSeatToggle}
                            />
                        </div>

                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
                            <div>
                                <h4 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '0.25rem', color: '#f8fafc' }}>
                                    Select Passenger Seat(s)
                                </h4>
                                <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.75rem' }}>
                                    Vehicle Layout: <strong>{vehicleConfig.name}</strong> (Driver on Right side)
                                </p>

                                <div className="rb-seat-legend">
                                    <div className="rb-legend-item">
                                        <div className="rb-legend-box" style={{ background: '#ffffff', border: '1.5px solid #94a3b8' }} />
                                        <span>Available Seat</span>
                                    </div>
                                    <div className="rb-legend-item">
                                        <div className="rb-legend-box" style={{ background: '#38bdf8' }} />
                                        <span>Selected Seat ({selectedSeats.length})</span>
                                    </div>
                                    <div className="rb-legend-item">
                                        <div className="rb-legend-box" style={{ background: '#334155', border: '1px solid #475569' }} />
                                        <span>Already Booked</span>
                                    </div>
                                    <div className="rb-legend-item">
                                        <div className="rb-legend-box" style={{ background: '#1e293b', border: '1.5px dashed #475569' }} />
                                        <span>Reserved by Owner / Luggage</span>
                                    </div>
                                </div>
                            </div>

                            {/* Booking Action Box */}
                            <div className="glass-booking-summary">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                    <div>
                                        <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>Selected Seat(s):</span>
                                        <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#f8fafc' }}>
                                            {selectedSeats.join(', ')} ({selectedSeats.length} seat{selectedSeats.length > 1 ? 's' : ''})
                                        </div>
                                    </div>

                                    <div style={{ textAlign: 'right' }}>
                                        <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>Total Payable:</span>
                                        <div style={{ fontWeight: 900, fontSize: '1.45rem', color: '#38bdf8' }}>
                                            ₹{ride.price * selectedSeats.length}
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleConfirmBooking}
                                    disabled={bookingInProgress || selectedSeats.length === 0}
                                    className="rb-book-btn"
                                    style={{ padding: '0.85rem 1.5rem', fontSize: '1.05rem', width: '100%' }}
                                >
                                    {bookingInProgress ? 'Reserving Seats...' : `PROCEED TO BOOK SEAT ${selectedSeats.join(', ')} (₹${ride.price * selectedSeats.length}) ➔`}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default RideCard;