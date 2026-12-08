import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    HomeIcon,
    UserGroupIcon,
    BuildingOfficeIcon,
    CalendarDaysIcon,
    ClipboardDocumentCheckIcon,
    Cog6ToothIcon,
    XMarkIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { resolveAssetUrl } from '../../utils/axiosHelper';

const Sidebar = ({ isOpen, setIsOpen }) => {
    const { user } = useAuth();

    const navigation = [
        { name: 'Dashboard', to: '/', icon: HomeIcon, roles: ['admin', 'manager', 'employee'] },
        { name: 'Employees', to: '/employees', icon: UserGroupIcon, roles: ['admin', 'manager'] },
        { name: 'Departments', to: '/departments', icon: BuildingOfficeIcon, roles: ['admin', 'manager'] },
        { name: 'Attendance', to: '/attendance', icon: CalendarDaysIcon, roles: ['admin', 'manager', 'employee'] },
        { name: 'Leaves', to: '/leaves', icon: ClipboardDocumentCheckIcon, roles: ['admin', 'manager', 'employee'] },
    ];

    const bottomNav = [
        { name: 'Settings', to: '/settings', icon: Cog6ToothIcon, roles: ['admin'] },
    ]

    return (
        <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            {/* Branding */}
            <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 bg-slate-950">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                        <span className="text-white font-bold text-lg">E</span>
                    </div>
                    <span className="text-white font-semibold text-lg">EMS Pro</span>
                </div>
                {/* Close Button */}
                <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                >
                    <XMarkIcon className="w-6 h-6" />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
                <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Main Menu</p>
                {navigation.map((item) => {
                    if (item.roles && !item.roles.includes(user?.role?.toLowerCase())) return null;
                    return (
                        <NavLink
                            key={item.name}
                            to={item.to}
                            className={({ isActive }) =>
                                `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group ${isActive
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`
                            }
                        >
                            <item.icon className="w-5 h-5 mr-3 flex-shrink-0 transition-colors" />
                            {item.name}
                        </NavLink>
                    )
                })}

                <div className="my-6 border-t border-slate-800 mx-3"></div>

                <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">System</p>
                {bottomNav.map((item) => {
                    if (item.roles && !item.roles.includes(user?.role?.toLowerCase())) return null;
                    return (
                        <NavLink
                            key={item.name}
                            to={item.to}
                            className={({ isActive }) =>
                                `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 group ${isActive
                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/20'
                                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                                }`
                            }
                        >
                            <item.icon className="w-5 h-5 mr-3 flex-shrink-0 transition-colors" />
                            {item.name}
                        </NavLink>
                    )
                })}
            </nav>

            {/* User Profile Snippet (Moved to Bottom) */}
            {/* User Profile Snippet (Moved to Bottom) */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/50">
                <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                        `flex items-center gap-3 p-2 rounded-lg transition-all duration-200 cursor-pointer group ${isActive ? 'bg-indigo-600/20 border border-indigo-500/30' : 'hover:bg-slate-800/50 border border-transparent'
                        }`
                    }
                >
                    <div className="relative">
                        {user?.avatar ? (
                            <img
                                src={resolveAssetUrl(user.avatar)}
                                alt="Profile"
                                className="w-10 h-10 rounded-full object-cover border-2 border-slate-700 group-hover:border-indigo-500 transition-colors"
                            />
                        ) : (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold shadow-inner border-2 border-slate-700 group-hover:border-indigo-500 transition-colors">
                                {user?.name?.[0]?.toUpperCase()}
                            </div>
                        )}
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-slate-900 rounded-full"></div>
                    </div>
                    <div className="overflow-hidden">
                        <p className="text-sm font-medium text-white truncate group-hover:text-indigo-400 transition-colors">{user?.name}</p>
                        <p className="text-xs text-slate-500 capitalize truncate group-hover:text-slate-400 transition-colors">{user?.role}</p>
                    </div>
                </NavLink>
            </div>
        </div>
    );
};

export default Sidebar;
