import { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { 
    FaCar, 
    FaUsers, 
    FaTicketAlt, 
    FaExclamationTriangle, 
    FaCheckCircle, 
    FaShieldAlt, 
    FaTimes, 
    FaSync,
    FaUserShield,
    FaSearch,
    FaStar
} from 'react-icons/fa';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const { addToast } = useToast();
    const [activeTab, setActiveTab] = useState('TICKETS'); // 'TICKETS' | 'FEEDBACK' | 'USERS'
    const [tickets, setTickets] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [usersList, setUsersList] = useState([]);
    const [userSearch, setUserSearch] = useState('');
    const [updatingUserId, setUpdatingUserId] = useState(null);
    const [stats, setStats] = useState({ users: 0, rides: 0, bookings: 0, tickets: 0, openTickets: 0 });
    const [loading, setLoading] = useState(true);
    const [ticketFilter, setTicketFilter] = useState('ALL');
    const [resolveModal, setResolveModal] = useState(null);
    const [resolution, setResolution] = useState('');
    const [resolving, setResolving] = useState(false);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [ticketsRes, statsRes, usersRes, feedbackRes] = await Promise.all([
                api.get('/feedback/tickets'),
                api.get('/admin/stats'),
                api.get('/admin/users'),
                api.get('/feedback')
            ]);
            setTickets(ticketsRes.data || []);
            setStats(statsRes.data || { users: 0, rides: 0, bookings: 0, tickets: 0, openTickets: 0 });
            setUsersList(usersRes.data || []);
            setFeedbacks(feedbackRes.data || []);
        } catch (error) {
            console.error('Error fetching admin data:', error);
            addToast('Could not load operator statistics', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleRoleChange = async (targetUser, newRole) => {
        setUpdatingUserId(targetUser._id);
        try {
            const { data } = await api.patch(`/admin/users/${targetUser._id}/role`, { role: newRole });
            setUsersList(prev => prev.map(u => (u._id === data._id ? data : u)));
            addToast(
                newRole === 'admin'
                    ? `Granted Admin access to ${targetUser.name}`
                    : `Updated ${targetUser.name}'s role to ${newRole === 'car_owner' ? 'Driver' : 'Passenger'}`,
                'success'
            );
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to update user role', 'error');
        } finally {
            setUpdatingUserId(null);
        }
    };

    const handleResolve = async (e) => {
        e.preventDefault();
        if (!resolveModal) return;
        setResolving(true);
        try {
            await api.put(`/feedback/tickets/${resolveModal._id}`, {
                resolution: resolution.trim() || 'Issue investigated and resolved by operations team.'
            });
            addToast('Ticket resolved successfully!', 'success');
            setResolveModal(null);
            fetchData();
        } catch (error) {
            addToast('Failed to resolve ticket', 'error');
        } finally {
            setResolving(false);
        }
    };

    const filteredTickets = tickets.filter(t => {
        if (ticketFilter === 'OPEN') return t.status === 'OPEN';
        if (ticketFilter === 'RESOLVED') return t.status === 'RESOLVED';
        return true;
    });

    const filteredUsers = usersList.filter(u => {
        const q = userSearch.toLowerCase();
        return (
            u.name?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q) ||
            u.role?.toLowerCase().includes(q)
        );
    });

    const glassCardStyle = {
        background: 'rgba(255, 255, 255, 0.56)',
        backdropFilter: 'blur(14px) saturate(155%)',
        WebkitBackdropFilter: 'blur(14px) saturate(155%)',
        borderRadius: '16px',
        border: '1.5px solid rgba(255, 255, 255, 0.8)',
        boxShadow: '0 14px 36px rgba(15, 23, 42, 0.1)',
    };

    const subTabs = [
        {
            id: 'TICKETS',
            label: 'Support Tickets',
            count: tickets.length,
            badgeAlert: tickets.filter(t => t.status === 'OPEN').length,
            icon: <FaExclamationTriangle />
        },
        {
            id: 'FEEDBACK',
            label: 'Passenger Feedback',
            count: feedbacks.length,
            icon: <FaStar />
        },
        {
            id: 'USERS',
            label: 'All Users & Admin Access',
            count: usersList.length,
            icon: <FaUserShield />
        }
    ];

    return (
        <div style={{ maxWidth: '1100px', margin: '2rem auto 4rem', padding: '0 1rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(255,255,255,0.72)', color: '#0369a1', padding: '0.28rem 0.8rem', borderRadius: 'var(--rb-radius-pill)', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '0.35rem', border: '1px solid rgba(255,255,255,0.85)' }}>
                        <FaShieldAlt /> Operations Command Portal
                    </div>
                    <h1 style={{ fontSize: '1.85rem', fontWeight: 900, color: '#09111e', textShadow: '0 2px 12px rgba(255,255,255,0.9)' }}>
                        Fleet Intelligence & Access Control
                    </h1>
                </div>

                <button
                    onClick={fetchData}
                    style={{ background: 'rgba(255,255,255,0.75)', border: '1px solid rgba(255,255,255,0.9)', padding: '0.55rem 1rem', borderRadius: '10px', fontWeight: 800, fontSize: '0.85rem', color: '#09111e', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', backdropFilter: 'blur(10px)' }}
                >
                    <FaSync /> Refresh Fleet Stats
                </button>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
                <div style={{ ...glassCardStyle, padding: '1.25rem', borderLeft: '4px solid #0284c7' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase' }}>Registered Travelers</span>
                            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#09111e', marginTop: '0.25rem' }}>{stats.users}</div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(2,132,199,0.15)', color: '#0284c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                            <FaUsers />
                        </div>
                    </div>
                </div>

                <div style={{ ...glassCardStyle, padding: '1.25rem', borderLeft: '4px solid #16a34a' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase' }}>Active Fleet / Routes</span>
                            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#09111e', marginTop: '0.25rem' }}>{stats.rides}</div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(22,163,74,0.15)', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                            <FaCar />
                        </div>
                    </div>
                </div>

                <div style={{ ...glassCardStyle, padding: '1.25rem', borderLeft: '4px solid #f59e0b' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase' }}>Total Bookings</span>
                            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#09111e', marginTop: '0.25rem' }}>{stats.bookings}</div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(245,158,11,0.18)', color: '#b45309', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                            <FaTicketAlt />
                        </div>
                    </div>
                </div>

                <div style={{ ...glassCardStyle, padding: '1.25rem', borderLeft: '4px solid #ef4444' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase' }}>Open Tickets</span>
                            <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#dc2626', marginTop: '0.25rem' }}>{stats.openTickets}</div>
                        </div>
                        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(239,68,68,0.15)', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                            <FaExclamationTriangle />
                        </div>
                    </div>
                </div>
            </div>

            {/* 3 Sub-Tabs Navigation Bar */}
            <div
                style={{
                    ...glassCardStyle,
                    padding: '0.5rem',
                    marginBottom: '1.5rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '0.5rem'
                }}
            >
                {subTabs.map(tab => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.55rem',
                                padding: '0.8rem 1rem',
                                borderRadius: '12px',
                                border: 'none',
                                cursor: 'pointer',
                                fontWeight: 800,
                                fontSize: '0.9rem',
                                transition: 'all 0.2s ease',
                                background: isActive
                                    ? 'linear-gradient(135deg, #0284c7, #1d4ed8)'
                                    : 'rgba(255, 255, 255, 0.45)',
                                color: isActive ? '#ffffff' : '#09111e',
                                boxShadow: isActive ? '0 6px 18px rgba(2, 132, 199, 0.35)' : 'none'
                            }}
                        >
                            {tab.icon}
                            <span>{tab.label}</span>
                            <span
                                style={{
                                    padding: '0.15rem 0.55rem',
                                    borderRadius: '999px',
                                    fontSize: '0.75rem',
                                    fontWeight: 900,
                                    background: isActive ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.1)',
                                    color: isActive ? '#ffffff' : '#09111e'
                                }}
                            >
                                {tab.count}
                            </span>
                            {tab.badgeAlert > 0 && (
                                <span
                                    style={{
                                        padding: '0.12rem 0.5rem',
                                        borderRadius: '999px',
                                        fontSize: '0.7rem',
                                        fontWeight: 900,
                                        background: '#ef4444',
                                        color: '#ffffff'
                                    }}
                                >
                                    {tab.badgeAlert} Open
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* TAB 1: SUPPORT TICKETS */}
            {activeTab === 'TICKETS' && (
                <div style={{ ...glassCardStyle, padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(15,23,42,0.1)', paddingBottom: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#09111e' }}>
                                Customer Escalations & Support Tickets
                            </h2>
                            <p style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600 }}>
                                Raised directly by passengers or triggered automatically from low-star ratings.
                            </p>
                        </div>

                        <div style={{ display: 'flex', gap: '0.35rem', background: 'rgba(255,255,255,0.65)', padding: '0.25rem', borderRadius: '8px' }}>
                            <button onClick={() => setTicketFilter('ALL')} style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', border: 'none', background: ticketFilter === 'ALL' ? '#0284c7' : 'transparent', color: ticketFilter === 'ALL' ? 'white' : '#09111e', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}>All ({tickets.length})</button>
                            <button onClick={() => setTicketFilter('OPEN')} style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', border: 'none', background: ticketFilter === 'OPEN' ? '#ef4444' : 'transparent', color: ticketFilter === 'OPEN' ? 'white' : '#09111e', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}>Open ({tickets.filter(t => t.status === 'OPEN').length})</button>
                            <button onClick={() => setTicketFilter('RESOLVED')} style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', border: 'none', background: ticketFilter === 'RESOLVED' ? '#16a34a' : 'transparent', color: ticketFilter === 'RESOLVED' ? 'white' : '#09111e', fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer' }}>Resolved ({tickets.filter(t => t.status === 'RESOLVED').length})</button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {filteredTickets.map(t => {
                            const isOpen = t.status === 'OPEN';
                            return (
                                <div key={t._id} style={{ border: '1px solid rgba(255,255,255,0.85)', borderRadius: '12px', padding: '1.25rem', background: isOpen ? 'rgba(255,255,255,0.78)' : 'rgba(248,250,252,0.65)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ background: isOpen ? '#fee2e2' : '#dcfce7', color: isOpen ? '#991b1b' : '#166534', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 800 }}>
                                                {t.status}
                                            </span>
                                            <span style={{ fontSize: '0.8rem', color: '#334155', fontWeight: 600 }}>
                                                {new Date(t.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                            </span>
                                        </div>

                                        {isOpen && (
                                            <button
                                                onClick={() => { setResolveModal(t); setResolution(''); }}
                                                style={{ background: '#0284c7', color: 'white', border: 'none', padding: '0.4rem 0.85rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                                            >
                                                <FaCheckCircle /> Resolve Ticket
                                            </button>
                                        )}
                                    </div>

                                    <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem', color: '#09111e' }}>
                                        <strong>Passenger:</strong> {t.raisedBy?.name} ({t.raisedBy?.email}) • <strong>Route:</strong> {t.ride ? `${t.ride.from} to ${t.ride.to}` : 'N/A'}
                                    </div>

                                    <div style={{ background: '#fef2f2', border: '1px solid #fecaca', padding: '0.75rem 1rem', borderRadius: '8px', color: '#991b1b', fontSize: '0.88rem' }}>
                                        "{t.description}"
                                    </div>

                                    {t.resolution && (
                                        <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '0.65rem 1rem', borderRadius: '8px', color: '#065f46', fontSize: '0.82rem', marginTop: '0.5rem' }}>
                                            <strong>Operator Resolution:</strong> {t.resolution}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {filteredTickets.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '2rem', color: '#334155', fontWeight: 600 }}>
                                No support tickets in this view.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 2: PASSENGER FEEDBACK */}
            {activeTab === 'FEEDBACK' && (
                <div style={{ ...glassCardStyle, padding: '1.5rem' }}>
                    <div style={{ borderBottom: '1px solid rgba(15,23,42,0.1)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#09111e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FaStar style={{ color: '#f59e0b' }} /> Passenger Reviews & Feedback ({feedbacks.length})
                        </h2>
                        <p style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600 }}>
                            Complete log of all trip ratings and passenger comments across the fleet.
                        </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        {feedbacks.map(fb => (
                            <div key={fb._id} style={{ background: 'rgba(255,255,255,0.78)', border: '1px solid rgba(255,255,255,0.9)', borderRadius: '12px', padding: '1rem 1.25rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.4rem' }}>
                                    <div style={{ fontWeight: 800, color: '#09111e', fontSize: '0.9rem' }}>
                                        {fb.passenger?.name || 'Passenger'} <span style={{ fontWeight: 500, color: '#475569', fontSize: '0.8rem' }}>({fb.passenger?.email})</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{ background: fb.rating <= 2 ? '#fee2e2' : '#fef3c7', color: fb.rating <= 2 ? '#991b1b' : '#92400e', padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 800 }}>
                                            {'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)} ({fb.rating}/5)
                                        </span>
                                        <span style={{ fontSize: '0.76rem', color: '#475569' }}>
                                            {new Date(fb.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ fontSize: '0.82rem', color: '#334155', marginBottom: '0.4rem' }}>
                                    <strong>Route:</strong> {fb.ride ? `${fb.ride.from} → ${fb.ride.to}` : 'N/A'} • <strong>Driver:</strong> {fb.ride?.carOwner?.name || 'Verified Driver'}
                                </div>

                                <div style={{ fontSize: '0.88rem', color: '#0f172a', background: '#f8fafc', padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                    "{fb.comment}"
                                </div>
                            </div>
                        ))}

                        {feedbacks.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '1.75rem', color: '#334155', fontWeight: 600 }}>
                                No passenger feedback submitted yet.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 3: ALL USERS & ADMIN ACCESS */}
            {activeTab === 'USERS' && (
                <div style={{ ...glassCardStyle, padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(15,23,42,0.1)', paddingBottom: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                            <h2 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#09111e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <FaUserShield style={{ color: '#0284c7' }} /> All Users & Admin Access Management
                            </h2>
                            <p style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600 }}>
                                View every registered traveler and driver, and grant or revoke Admin access.
                            </p>
                        </div>

                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <FaSearch style={{ position: 'absolute', left: '0.85rem', color: '#475569', fontSize: '0.85rem' }} />
                            <input
                                type="text"
                                placeholder="Search name, email, or role..."
                                value={userSearch}
                                onChange={e => setUserSearch(e.target.value)}
                                style={{
                                    padding: '0.5rem 0.9rem 0.5rem 2.2rem',
                                    borderRadius: '10px',
                                    border: '1px solid rgba(255,255,255,0.9)',
                                    background: 'rgba(255,255,255,0.8)',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    color: '#09111e',
                                    outline: 'none'
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                            <thead>
                                <tr style={{ borderBottom: '1.5px solid rgba(15,23,42,0.12)', textAlign: 'left', color: '#334155', fontSize: '0.76rem', textTransform: 'uppercase' }}>
                                    <th style={{ padding: '0.65rem 0.75rem' }}>User</th>
                                    <th style={{ padding: '0.65rem 0.75rem' }}>Phone</th>
                                    <th style={{ padding: '0.65rem 0.75rem' }}>Current Role</th>
                                    <th style={{ padding: '0.65rem 0.75rem', textAlign: 'right' }}>Admin Privilege</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map(u => {
                                    const isSelf = user?._id === u._id;
                                    const isAdmin = u.role === 'admin';
                                    return (
                                        <tr key={u._id} style={{ borderBottom: '1px solid rgba(15,23,42,0.08)' }}>
                                            <td style={{ padding: '0.75rem' }}>
                                                <div style={{ fontWeight: 800, color: '#09111e' }}>
                                                    {u.name} {isSelf && <span style={{ fontSize: '0.72rem', color: '#0284c7' }}>(You)</span>}
                                                </div>
                                                <div style={{ fontSize: '0.78rem', color: '#334155' }}>{u.email}</div>
                                            </td>
                                            <td style={{ padding: '0.75rem', color: '#1e293b', fontWeight: 600 }}>
                                                {u.phone || '—'}
                                            </td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <span
                                                    style={{
                                                        padding: '0.22rem 0.65rem',
                                                        borderRadius: '999px',
                                                        fontSize: '0.72rem',
                                                        fontWeight: 800,
                                                        textTransform: 'uppercase',
                                                        background: isAdmin ? '#0f172a' : u.role === 'car_owner' ? '#dbeafe' : '#e2e8f0',
                                                        color: isAdmin ? '#ffffff' : u.role === 'car_owner' ? '#1d4ed8' : '#334155'
                                                    }}
                                                >
                                                    {isAdmin ? 'Admin' : u.role === 'car_owner' ? 'Driver' : 'Passenger'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                                                {isSelf ? (
                                                    <span style={{ fontSize: '0.78rem', color: '#475569', fontWeight: 700 }}>Active Owner</span>
                                                ) : isAdmin ? (
                                                    <button
                                                        type="button"
                                                        disabled={updatingUserId === u._id}
                                                        onClick={() => handleRoleChange(u, 'passenger')}
                                                        style={{
                                                            background: 'rgba(239, 68, 68, 0.14)',
                                                            color: '#b91c1c',
                                                            border: '1px solid rgba(239, 68, 68, 0.35)',
                                                            padding: '0.4rem 0.85rem',
                                                            borderRadius: '8px',
                                                            fontSize: '0.78rem',
                                                            fontWeight: 800,
                                                            cursor: 'pointer'
                                                        }}
                                                    >
                                                        {updatingUserId === u._id ? 'Updating...' : 'Revoke Admin'}
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        disabled={updatingUserId === u._id}
                                                        onClick={() => handleRoleChange(u, 'admin')}
                                                        style={{
                                                            background: '#0284c7',
                                                            color: '#ffffff',
                                                            border: 'none',
                                                            padding: '0.42rem 0.9rem',
                                                            borderRadius: '8px',
                                                            fontSize: '0.78rem',
                                                            fontWeight: 800,
                                                            cursor: 'pointer',
                                                            boxShadow: '0 2px 8px rgba(2, 132, 199, 0.3)'
                                                        }}
                                                    >
                                                        {updatingUserId === u._id ? 'Granting...' : 'Grant Admin Access'}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>

                        {filteredUsers.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '1.5rem', color: '#334155', fontWeight: 600 }}>
                                No matching users found.
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Resolve Modal */}
            {resolveModal && (
                <div className="rb-modal-overlay" onClick={() => setResolveModal(null)}>
                    <div className="rb-modal-box" onClick={e => e.stopPropagation()}>
                        <div className="rb-modal-header">
                            <h3 style={{ fontWeight: 800, fontSize: '1.15rem' }}>Resolve Passenger Escalation</h3>
                            <button onClick={() => setResolveModal(null)} style={{ background: 'none', border: 'none', color: 'white', fontSize: '1.2rem', cursor: 'pointer' }}><FaTimes /></button>
                        </div>
                        <form onSubmit={handleResolve} style={{ padding: '1.5rem' }}>
                            <div style={{ background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '1rem', fontSize: '0.85rem' }}>
                                <p style={{ color: '#475569' }}>Passenger Issue:</p>
                                <p style={{ fontWeight: 700, color: '#09111e', marginTop: '0.2rem' }}>{resolveModal.description}</p>
                            </div>

                            <div style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 800, color: '#334155', marginBottom: '0.35rem' }}>Resolution Action Taken *</label>
                                <textarea
                                    rows="3"
                                    required
                                    placeholder="e.g. Spoke with driver and passenger. Issued warning for unpunctual arrival."
                                    style={{ width: '100%', padding: '0.75rem', border: '1.5px solid #d1d5db', borderRadius: '8px' }}
                                    value={resolution}
                                    onChange={e => setResolution(e.target.value)}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                                <button type="button" onClick={() => setResolveModal(null)} style={{ background: '#f1f5f9', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={resolving} style={{ background: '#16a34a', color: 'white', border: 'none', padding: '0.65rem 1.25rem', borderRadius: '8px', fontWeight: 800, cursor: 'pointer' }}>{resolving ? 'Saving...' : 'Mark Resolved'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;