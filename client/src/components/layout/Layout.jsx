import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Footer from './Footer';
import ThemeToggle from '../ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { ArrowRightOnRectangleIcon, Bars3Icon } from '@heroicons/react/24/outline';

const Layout = () => {
    const { user, logout } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    if (!user) {
        return <Navigate to="/login" />
    }

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-slate-950 font-sans transition-colors duration-300 overflow-hidden relative">

            {/* Dark Mode Background Blobs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-0 dark:opacity-70 animate-blob"></div>
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-0 dark:opacity-70 animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-pink-500/20 rounded-full mix-blend-multiply filter blur-3xl opacity-0 dark:opacity-70 animate-blob animation-delay-4000"></div>
            </div>

            <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

            <div className={`flex-1 flex flex-col h-screen overflow-hidden relative transition-all duration-300 ease-in-out z-10 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
                <header className="h-16 bg-white/80 dark:bg-slate-900/70 backdrop-blur-md border-b border-gray-100 dark:border-white/5 flex items-center justify-between px-4 md:px-8 z-10 sticky top-0 transition-colors duration-300">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="p-1.5 -ml-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                            <Bars3Icon className="w-6 h-6" />
                        </button>
                        <div>
                            <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                                EMS Pro
                            </h2>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <ThemeToggle />
                        <div className="hidden md:flex items-center gap-2 mr-4">
                            {['admin', 'manager'].includes(user?.role?.toLowerCase()) && (
                                <div className="hidden md:block">
                                    <a href="/signup" className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-indigo-600 bg-gray-50 hover:bg-indigo-50 rounded-lg transition-colors">
                                        Register User
                                    </a>
                                </div>
                            )}
                            <a href="/login" className="px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm shadow-indigo-200">
                                Login
                            </a>
                        </div>
                        <div className="h-8 w-[1px] bg-gray-200 dark:bg-slate-700 hidden md:block"></div>
                        <div className="text-sm text-right hidden md:block">
                            <p className="text-gray-900 dark:text-gray-100 font-medium leading-none">{user?.name}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 capitalize">{user?.role}</p>
                        </div>
                        <div className="relative group">
                            {user?.avatar ? (
                                <img
                                    src={user.avatar.startsWith('http') ? user.avatar : `http://localhost:5000/${user.avatar}`}
                                    alt="Profile"
                                    className="w-10 h-10 rounded-full object-cover border-2 border-indigo-100 hover:border-indigo-500 transition-colors"
                                />
                            ) : (
                                <div className="p-2 bg-indigo-50 text-indigo-500 rounded-full hover:bg-indigo-100 transition-colors">
                                    <ArrowRightOnRectangleIcon className="w-6 h-6" />
                                </div>
                            )}
                            <button
                                onClick={logout}
                                className="absolute -bottom-2 -right-2 bg-white text-gray-400 p-1 rounded-full shadow-md hover:text-red-500 border border-gray-100 opacity-0 group-hover:opacity-100 transition-all"
                                title="Logout"
                            >
                                <ArrowRightOnRectangleIcon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </header>
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50/50 dark:bg-transparent p-0 flex flex-col justify-between scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-700">
                    <div className="max-w-7xl mx-auto w-full flex-grow">
                        <Outlet />
                    </div>
                    <Footer />
                </main>
            </div>
        </div>
    );
};

export default Layout;
