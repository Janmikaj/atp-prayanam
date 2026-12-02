import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import VehicleSeatMap, { VEHICLE_CONFIGS } from '../components/VehicleSeatMap';
import { getTodayISODate, formatDMY } from '../utils/dateUtils';
import { 
    FaCar, 
    FaShieldAlt, 
    FaUsers, 
    FaInfoCircle,
    FaCheckCircle,
    FaCalendarAlt 
} from 'react-icons/fa';

const CreateRide = () => {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);

    // Initial vehicle configuration
    const [vehicleType, setVehicleType] = useState('suv_7');
    const [offeredSeats, setOfferedSeats] = useState(['1A', '2A', '2B', '2C', '3A', '3B']);

    const [formData, setFormData] = useState({
        from: 'Hyderabad',
        to: 'Anantapur',
        via: 'Kurnool, Gooty',
        date: '',
        time: '07:30',
        price: 550,
        vehicleModel: 'Toyota Innova Crysta AC',
        vehiclePlate: 'AP 02 AB 1234',
        contact: '',
        luggage: true,
        comments: 'AC on throughout, pickup from Gachibowli ORR junction, direct drop at Clock Tower.',
    });

    useEffect(() => {
        if (user && user.phone) {
            setFormData(prev => ({ ...prev, contact: user.phone }));
        }
    }, [user]);

    // When vehicle type changes, initialize all passenger seats as offered by default
    const handleVehicleTypeChange = (newType) => {
        setVehicleType(newType);
        const config = VEHICLE_CONFIGS[newType];
        if (config) {
            const allPassengerSeatIds = [];
            config.rows.forEach(row => {
                row.seats.forEach(seat => {
                    if (!seat.isDriver && !seat.isAisle) {
                        allPassengerSeatIds.push(seat.id);
                    }
                });
            });
            setOfferedSeats(allPassengerSeatIds);
            
            // Suggest default vehicle model name
            if (newType === 'hatchback_4') setFormData(prev => ({ ...prev, vehicleModel: 'Maruti Swift / i20 (4 Seater)' }));
            else if (newType === 'sedan_4') setFormData(prev => ({ ...prev, vehicleModel: 'Honda City / Dzire (4 Seater)' }));
            else if (newType === 'suv_6') setFormData(prev => ({ ...prev, vehicleModel: 'Maruti XL6 / Innova Captain (6 Seater)' }));
            else if (newType === 'suv_7') setFormData(prev => ({ ...prev, vehicleModel: 'Toyota Innova Crysta (7 Seater)' }));
        }
    };

    // Owner clicks a seat in the diagram to toggle offer status
    const toggleOfferSeat = (seatId) => {
        if (offeredSeats.includes(seatId)) {
            if (offeredSeats.length > 1) {
                setOfferedSeats(offeredSeats.filter(id => id !== seatId));
            } else {
                addToast('You must offer at least 1 passenger seat', 'warning');
            }
        } else {
            setOfferedSeats([...offeredSeats, seatId]);
        }
    };

    const handleChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (offeredSeats.length === 0) {
            addToast('Please select at least 1 seat to offer', 'warning');
            return;
        }

        setLoading(true);
        try {
            const viaArray = formData.via ? formData.via.split(',').map(s => s.trim()).filter(Boolean) : [];
            const totalCapacity = VEHICLE_CONFIGS[vehicleType]?.totalCapacity || offeredSeats.length;

            await api.post('/rides', {
                ...formData,
                via: viaArray,
                availableSeats: offeredSeats.length,
                price: Number(formData.price),
                vehicleDetails: {
                    model: formData.vehicleModel,
                    plateNumber: formData.vehiclePlate,
                    vehicleType,
                    totalCapacity,
                    offeredSeats
                }
            });
            addToast('🎉 Ride published successfully with customized seat map!', 'success');
            navigate('/');
        } catch (error) {
            console.error('Ride Creation Error:', error);
            addToast(error.response?.data?.message || 'Failed to post ride', 'error');
        } finally {
            setLoading(false);
        }
    };

    const totalEstimatedEarnings = formData.price * offeredSeats.length;

    return (
        <div style={{ maxWidth: '960px', margin: '2rem auto 4rem', padding: '0 1rem' }}>
            <div style={{ background: '#ffffff', borderRadius: '16px', padding: '2.5rem 2rem', boxShadow: 'var(--rb-shadow-lg)', border: '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f0f0f0', paddingBottom: '1.25rem', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'var(--rb-blue-light)', color: 'var(--rb-blue)', padding: '0.25rem 0.75rem', borderRadius: 'var(--rb-radius-pill)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                            <FaShieldAlt /> Driver Partner Portal
                        </div>
                        <h1 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--rb-navy)' }}>Offer a Carpool Ride</h1>
                        <p style={{ fontSize: '0.85rem', color: 'var(--rb-muted)' }}>Configure your car model, route, and choose exactly which seats to open.</p>
                    </div>

                    <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '0.75rem 1.25rem', borderRadius: '10px', textAlign: 'right' }}>
                        <span style={{ fontSize: '0.75rem', color: '#065f46', fontWeight: 700 }}>Estimated Trip Revenue:</span>
                        <div style={{ fontSize: '1.45rem', fontWeight: 900, color: '#047857' }}>
                            ₹{totalEstimatedEarnings || 0}
                        </div>
                        <span style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 700 }}>
                            ({offeredSeats.length} seats × ₹{formData.price})
                        </span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                    {/* Section 1: Vehicle Type & Custom Seat Selection */}
                    <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--rb-navy)', marginBottom: '0.5rem' }}>
                            1. Select Car Model & Configure Available Seats
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--rb-muted)', marginBottom: '1.25rem' }}>
                            Choose your car type and tap on any seat to open it for passengers or reserve it for yourself/luggage.
                        </p>

                        {/* Vehicle Type Selection Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
                            {Object.values(VEHICLE_CONFIGS).map(cfg => {
                                const isSelected = vehicleType === cfg.id;
                                return (
                                    <button
                                        key={cfg.id}
                                        type="button"
                                        onClick={() => handleVehicleTypeChange(cfg.id)}
                                        style={{
                                            padding: '0.85rem 1rem',
                                            borderRadius: '10px',
                                            border: isSelected ? '2px solid var(--rb-blue)' : '1.5px solid #cbd5e1',
                                            background: isSelected ? '#eff6ff' : '#ffffff',
                                            color: isSelected ? 'var(--rb-blue)' : 'var(--rb-dark-text)',
                                            textAlign: 'left',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease'
                                        }}
                                    >
                                        <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>{cfg.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--rb-muted)', marginTop: '0.2rem' }}>e.g. {cfg.modelExample}</div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Interactive Right-Hand Drive Seat Configuration Visualizer */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'white', padding: '1.5rem', borderRadius: '12px', border: '1px solid #cbd5e1' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', maxWidth: '420px', marginBottom: '1rem', fontSize: '0.82rem', fontWeight: 700 }}>
                                <span style={{ color: 'var(--rb-blue)' }}>🟢 Blue = Offered to Passengers ({offeredSeats.length})</span>
                                <span style={{ color: '#94a3b8' }}>⚪ Gray = Blocked / Private</span>
                            </div>

                            <VehicleSeatMap
                                vehicleType={vehicleType}
                                mode="owner_configure"
                                offeredSeats={offeredSeats}
                                onSeatClick={toggleOfferSeat}
                            />

                            <p style={{ fontSize: '0.78rem', color: 'var(--rb-muted)', marginTop: '1rem', textAlign: 'center' }}>
                                💡 <em>Tap on any seat above to toggle it between Open and Blocked.</em>
                            </p>
                        </div>
                    </div>

                    {/* Section 2: Route Details */}
                    <div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--rb-navy)', marginBottom: '0.75rem' }}>
                            2. Origin, Destination & Stoppages
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>From (Pickup City) *</label>
                                <input
                                    name="from"
                                    required
                                    placeholder="e.g. Hyderabad"
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem', fontWeight: 700 }}
                                    value={formData.from}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>To (Drop City) *</label>
                                <input
                                    name="to"
                                    required
                                    placeholder="e.g. Anantapur"
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem', fontWeight: 700 }}
                                    value={formData.to}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div style={{ marginTop: '0.75rem' }}>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Via Stops (Comma separated)</label>
                            <input
                                name="via"
                                placeholder="e.g. Kurnool, Dhone, Gooty"
                                style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                value={formData.via}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Section 3: Date & Schedule */}
                    <div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--rb-navy)', marginBottom: '0.75rem' }}>
                            3. Journey Date (DD/MM/YYYY) & Departure Time
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                                    Travel Date (Today or Future) *
                                </label>
                                <input
                                    name="date"
                                    type="date"
                                    min={getTodayISODate()}
                                    required
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                    value={formData.date}
                                    onChange={handleChange}
                                />
                                {formData.date ? (
                                    <div style={{ fontSize: '0.78rem', color: 'var(--rb-blue)', fontWeight: 700, marginTop: '0.35rem' }}>
                                        Selected: {formatDMY(formData.date)} (DD/MM/YYYY)
                                    </div>
                                ) : (
                                    <div style={{ fontSize: '0.75rem', color: 'var(--rb-muted)', marginTop: '0.35rem' }}>
                                        Format: DD/MM/YYYY (Past dates are disabled)
                                    </div>
                                )}
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Departure Time *</label>
                                <input
                                    name="time"
                                    type="time"
                                    required
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                    value={formData.time}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 4: Vehicle Specifics & Fare */}
                    <div>
                        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--rb-navy)', marginBottom: '0.75rem' }}>
                            4. Vehicle Plate & Fare per Seat
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Vehicle Model & Name *</label>
                                <input
                                    name="vehicleModel"
                                    required
                                    placeholder="e.g. Toyota Innova Crysta AC"
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                    value={formData.vehicleModel}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>License Plate Number</label>
                                <input
                                    name="vehiclePlate"
                                    placeholder="e.g. AP 02 AB 1234"
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                    value={formData.vehiclePlate}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Fare per Passenger (₹) *</label>
                                <input
                                    name="price"
                                    type="number"
                                    min="50"
                                    required
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                    value={formData.price}
                                    onChange={handleChange}
                                />
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Driver Contact Number *</label>
                                <input
                                    name="contact"
                                    required
                                    placeholder="9876543210"
                                    style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                    value={formData.contact}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 5: Luggage & Pickup Notes */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '0.75rem' }}>
                            <input
                                name="luggage"
                                type="checkbox"
                                id="luggage-box"
                                style={{ width: '18px', height: '18px', accentColor: 'var(--rb-blue)', cursor: 'pointer' }}
                                checked={formData.luggage}
                                onChange={handleChange}
                            />
                            <label htmlFor="luggage-box" style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--rb-dark-text)', margin: 0, cursor: 'pointer' }}>
                                Allow Standard Passenger Luggage (Bags & Suitcases)
                            </label>
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>Pickup Landmarks & Trip Notes</label>
                            <textarea
                                name="comments"
                                rows="3"
                                placeholder="e.g. Pickup from Gachibowli ORR junction, direct drop at Clock Tower."
                                style={{ width: '100%', padding: '0.75rem 1rem', border: '1.5px solid #d1d5db', borderRadius: '8px', fontSize: '0.95rem' }}
                                value={formData.comments}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{ background: 'linear-gradient(135deg, #1d4ed8, #1e40af)', color: 'white', border: 'none', padding: '1rem', borderRadius: '8px', fontWeight: 900, fontSize: '1.1rem', cursor: 'pointer', boxShadow: '0 4px 14px var(--rb-blue-glow)', letterSpacing: '0.02em' }}
                    >
                        {loading ? 'Publishing Route...' : `PUBLISH RIDE (${offeredSeats.length} SEATS OFFERED) ➔`}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default CreateRide;
