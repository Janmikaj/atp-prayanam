import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { 
    FaSearch, 
    FaPlusCircle, 
    FaTicketAlt, 
    FaUserCircle, 
    FaChartPie 
} from 'react-icons/fa';

const MobileBottomNav = () => {
    const { user } = useContext(AuthContext);
    const location = useLocation();

    return (
        <nav className="mobile-bottom-nav">
            <NavLink 
                to="/" 
                className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
            >
                <FaSearch className="mobile-nav-icon" />
                <span>Find Rides</span>
            </NavLink>

            <NavLink 
                to={user?.role === 'car_owner' ? '/create-ride' : '/create-ride'} 
                className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
            >
                <FaPlusCircle className="mobile-nav-icon" />
                <span>Offer Ride</span>
            </NavLink>

            <NavLink 
                to={user ? '/my-bookings' : '/login'} 
                className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
            >
                <FaTicketAlt className="mobile-nav-icon" />
                <span>My Tickets</span>
            </NavLink>

            {user?.role === 'admin' ? (
                <NavLink 
                    to="/admin" 
                    className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
                >
                    <FaChartPie className="mobile-nav-icon" />
                    <span>Admin</span>
                </NavLink>
            ) : (
                <NavLink 
                    to={user ? '/my-bookings' : '/login'} 
                    className={({ isActive }) => `mobile-nav-tab ${isActive ? 'active' : ''}`}
                >
                    <FaUserCircle className="mobile-nav-icon" />
                    <span>{user ? user.name.split(' ')[0] : 'Profile'}</span>
                </NavLink>
            )}
        </nav>
    );
};

export default MobileBottomNav;
