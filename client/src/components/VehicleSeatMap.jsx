import React from 'react';
import { FaCar, FaLock, FaCheck, FaUser } from 'react-icons/fa';

// Vehicle seating definitions according to Indian Right-Hand Drive (RHD) standard
export const VEHICLE_CONFIGS = {
    hatchback_4: {
        id: 'hatchback_4',
        name: 'Hatchback (4 Passengers)',
        modelExample: 'Swift, i20, Tiago',
        totalCapacity: 4,
        rows: [
            {
                rowName: 'Front Row',
                seats: [
                    { id: '1A', label: '1A', name: 'Front Passenger (Left Window)' },
                    { id: 'driver', label: 'Driver', name: 'Driver (Right-Hand Drive)', isDriver: true }
                ]
            },
            {
                rowName: 'Rear Row',
                seats: [
                    { id: '2A', label: '2A', name: 'Rear Left Window' },
                    { id: '2B', label: '2B', name: 'Rear Middle' },
                    { id: '2C', label: '2C', name: 'Rear Right Window (Behind Driver)' }
                ]
            }
        ]
    },
    sedan_4: {
        id: 'sedan_4',
        name: 'Sedan (3-4 Passengers)',
        modelExample: 'Honda City, Dzire, Verna',
        totalCapacity: 4,
        rows: [
            {
                rowName: 'Front Row',
                seats: [
                    { id: '1A', label: '1A', name: 'Front Passenger (Left Window)' },
                    { id: 'driver', label: 'Driver', name: 'Driver (Right-Hand Drive)', isDriver: true }
                ]
            },
            {
                rowName: 'Rear Row',
                seats: [
                    { id: '2A', label: '2A', name: 'Rear Left Window' },
                    { id: '2B', label: '2B', name: 'Rear Center / Armrest' },
                    { id: '2C', label: '2C', name: 'Rear Right Window (Behind Driver)' }
                ]
            }
        ]
    },
    suv_6: {
        id: 'suv_6',
        name: 'SUV / MUV 6-Seater (Captain Seats)',
        modelExample: 'Innova Captain, XL6, Hector Plus',
        totalCapacity: 5,
        rows: [
            {
                rowName: 'Front Row',
                seats: [
                    { id: '1A', label: '1A', name: 'Front Passenger (Left Window)' },
                    { id: 'driver', label: 'Driver', name: 'Driver (Right-Hand Drive)', isDriver: true }
                ]
            },
            {
                rowName: 'Middle Row (Captain Seats)',
                seats: [
                    { id: '2A', label: '2A', name: 'Captain Seat Left' },
                    { id: 'aisle_1', isAisle: true },
                    { id: '2B', label: '2B', name: 'Captain Seat Right (Behind Driver)' }
                ]
            },
            {
                rowName: 'Third Row',
                seats: [
                    { id: '3A', label: '3A', name: 'Third Row Left' },
                    { id: 'aisle_2', isAisle: true },
                    { id: '3B', label: '3B', name: 'Third Row Right' }
                ]
            }
        ]
    },
    suv_7: {
        id: 'suv_7',
        name: 'SUV / Innova 7-Seater',
        modelExample: 'Innova Crysta, XUV700, Ertiga',
        totalCapacity: 6,
        rows: [
            {
                rowName: 'Front Row',
                seats: [
                    { id: '1A', label: '1A', name: 'Front Passenger (Left Window)' },
                    { id: 'driver', label: 'Driver', name: 'Driver (Right-Hand Drive)', isDriver: true }
                ]
            },
            {
                rowName: 'Middle Row (Bench 3)',
                seats: [
                    { id: '2A', label: '2A', name: 'Middle Left Window' },
                    { id: '2B', label: '2B', name: 'Middle Center' },
                    { id: '2C', label: '2C', name: 'Middle Right Window (Behind Driver)' }
                ]
            },
            {
                rowName: 'Third Row',
                seats: [
                    { id: '3A', label: '3A', name: 'Third Row Left' },
                    { id: '3B', label: '3B', name: 'Third Row Right' }
                ]
            }
        ]
    }
};

const VehicleSeatMap = ({
    vehicleType = 'suv_7',
    mode = 'passenger', // 'passenger' or 'owner_configure'
    offeredSeats = [],  // array of seat IDs offered by owner e.g. ['1A', '2A', '2B']
    bookedSeatIds = [], // array of seat IDs already booked
    selectedSeats = [], // array of seat IDs selected by user
    onSeatClick = () => {}
}) => {
    const config = VEHICLE_CONFIGS[vehicleType] || VEHICLE_CONFIGS.suv_7;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* RHD Indicator Banner */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '0.3rem 0.85rem', borderRadius: 'var(--rb-radius-pill)', fontSize: '0.72rem', fontWeight: 800, color: 'var(--rb-muted)', textTransform: 'uppercase', marginBottom: '1.25rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                <span>🇮🇳 India Standard RHD (Driver on Right)</span>
            </div>

            {/* Vehicle Boundary Box */}
            <div style={{
                background: '#ffffff',
                border: '2.5px solid #94a3b8',
                borderRadius: '32px 32px 20px 20px',
                padding: '1.4rem 1.6rem 1.6rem',
                width: '100%',
                maxWidth: '330px',
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.08)',
                position: 'relative'
            }}>
                {/* Windshield Curve */}
                <div style={{
                    borderTop: '3.5px solid #06b6d4',
                    borderRadius: '20px 20px 0 0',
                    paddingTop: '0.5rem',
                    marginBottom: '1.2rem',
                    textAlign: 'center',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    color: '#0891b2',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase'
                }}>
                    ▲ Front Windshield
                </div>

                {/* Rows Grid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {config.rows.map((row, rIdx) => (
                        <div key={rIdx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                            {row.seats.map((seat, sIdx) => {
                                if (seat.isAisle) {
                                    return <div key={sIdx} style={{ width: '24px' }} />;
                                }

                                if (seat.isDriver) {
                                    return (
                                        <div
                                            key={sIdx}
                                            style={{
                                                width: '54px',
                                                height: '54px',
                                                borderRadius: '12px',
                                                background: 'linear-gradient(135deg, #0f172a, #1e293b)',
                                                color: '#f8fafc',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '0.72rem',
                                                fontWeight: 800,
                                                border: '1.5px solid #0f172a',
                                                userSelect: 'none',
                                                boxShadow: '0 4px 10px rgba(15, 23, 42, 0.2)'
                                            }}
                                            title="Driver Seat (Right Side - RHD India)"
                                        >
                                            <span style={{ fontSize: '1.15rem' }}>🚗</span>
                                            <span style={{ fontSize: '0.62rem', letterSpacing: '0.02em' }}>DRIVER</span>
                                        </div>
                                    );
                                }

                                const isOffered = offeredSeats.length === 0 || offeredSeats.includes(seat.id);
                                const isBooked = bookedSeatIds.includes(seat.id);
                                const isSelected = selectedSeats.includes(seat.id);

                                if (mode === 'owner_configure') {
                                    const activeForOffer = offeredSeats.includes(seat.id);
                                    return (
                                        <button
                                            key={sIdx}
                                            type="button"
                                            onClick={() => onSeatClick(seat.id)}
                                            style={{
                                                width: '54px',
                                                height: '54px',
                                                borderRadius: '12px',
                                                border: activeForOffer ? '2px solid #1d4ed8' : '1.5px dashed #cbd5e1',
                                                background: activeForOffer ? '#eff6ff' : '#f8fafc',
                                                color: activeForOffer ? '#1d4ed8' : '#94a3b8',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                fontWeight: 800,
                                                fontSize: '0.82rem',
                                                transform: activeForOffer ? 'scale(1.04)' : 'scale(1)',
                                                transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
                                            }}
                                            title={`${seat.name} - ${activeForOffer ? 'Open for Passenger Booking' : 'Reserved / Blocked by Owner'}`}
                                        >
                                            <span>{seat.label}</span>
                                            <span style={{ fontSize: '0.6rem', fontWeight: 800, marginTop: '2px' }}>
                                                {activeForOffer ? 'OPEN' : 'BLOCKED'}
                                            </span>
                                        </button>
                                    );
                                }

                                // Passenger Selection Mode
                                const canSelect = isOffered && !isBooked;

                                return (
                                    <button
                                        key={sIdx}
                                        type="button"
                                        disabled={!canSelect}
                                        onClick={() => onSeatClick(seat.id)}
                                        style={{
                                            width: '54px',
                                            height: '54px',
                                            borderRadius: '12px',
                                            border: isSelected ? '2px solid #1d4ed8' : isBooked ? '1.5px solid #cbd5e1' : !isOffered ? '1.5px dashed #cbd5e1' : '1.5px solid #94a3b8',
                                            background: isSelected ? 'linear-gradient(135deg, #1d4ed8, #0284c7)' : isBooked ? '#e2e8f0' : !isOffered ? '#f1f5f9' : '#ffffff',
                                            color: isSelected ? '#ffffff' : isBooked ? '#94a3b8' : !isOffered ? '#94a3b8' : '#1e293b',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: canSelect ? 'pointer' : 'not-allowed',
                                            fontWeight: 800,
                                            fontSize: '0.82rem',
                                            boxShadow: isSelected ? '0 6px 16px rgba(29, 78, 216, 0.35)' : 'none',
                                            transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                                            transition: 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)'
                                        }}
                                        title={`${seat.name} - ${isSelected ? 'Selected' : isBooked ? 'Booked by Passenger' : !isOffered ? 'Reserved by Owner' : 'Available'}`}
                                    >
                                        <span>{seat.label}</span>
                                        <span style={{ fontSize: '0.58rem', marginTop: '2px', opacity: 0.9 }}>
                                            {isSelected ? '✓ CHOSEN' : isBooked ? 'BOOKED' : !isOffered ? 'RESERVED' : 'AVAILABLE'}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>

                {/* Rear Boot / Trunk Accent */}
                <div style={{
                    borderBottom: '3px solid #cbd5e1',
                    borderRadius: '0 0 14px 14px',
                    paddingBottom: '0.45rem',
                    marginTop: '1.4rem',
                    textAlign: 'center',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    color: '#94a3b8',
                    textTransform: 'uppercase'
                }}>
                    ▼ Rear Boot / Luggage Space
                </div>
            </div>
        </div>
    );
};

export default VehicleSeatMap;
