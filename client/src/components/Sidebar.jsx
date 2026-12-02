import { NavLink } from 'react-router-dom';
import { FaChartLine, FaTicketAlt, FaList, FaPlusCircle } from 'react-icons/fa';

const Sidebar = ({ role }) => {
    return (
        <aside className="sidebar hidden md:block w-64 bg-white border-r border-gray-200 p-4 h-full min-h-screen">
            <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-4">Menu</h3>
            <nav className="flex flex-col gap-2">
                {role === 'admin' && (
                    <>
                        <NavLink to="/admin" end className={({ isActive }) => `flex items-center gap-3 p-3 rounded transition ${isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <FaChartLine /> Dashboard
                        </NavLink>
                        <NavLink to="/admin/tickets" className={({ isActive }) => `flex items-center gap-3 p-3 rounded transition ${isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <FaTicketAlt /> Tickets
                        </NavLink>
                    </>
                )}

                {role === 'car_owner' && (
                    <>
                        <NavLink to="/create-ride" className={({ isActive }) => `flex items-center gap-3 p-3 rounded transition ${isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <FaPlusCircle /> Offer Ride
                        </NavLink>
                        <NavLink to="/my-rides" className={({ isActive }) => `flex items-center gap-3 p-3 rounded transition ${isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <FaList /> My Rides
                        </NavLink>
                    </>
                )}
            </nav>
        </aside>
    );
};

export default Sidebar;
