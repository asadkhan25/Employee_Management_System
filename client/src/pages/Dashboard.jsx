import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios, { resolveAssetUrl } from '../utils/axiosHelper';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    UsersIcon,
    BuildingOfficeIcon,
    ClipboardDocumentCheckIcon,
    ClockIcon,
    ArrowRightIcon
} from '@heroicons/react/24/outline';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';

const Dashboard = () => {
    const { user } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalEmployees: 0,
        totalDepartments: 0,
        attendanceToday: 0,
        pendingLeaves: 0
    });
    const [loading, setLoading] = useState(true);

    const [attendanceTimeframe, setAttendanceTimeframe] = useState('weekly');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get(`/dashboard/stats?timeframe=${attendanceTimeframe}`);
                if (res.data.success) {
                    setStats(res.data.data);
                }
            } catch (err) {
                console.error("Failed to fetch dashboard stats", err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [attendanceTimeframe]);



    // Updated colors: LightBlue, WarmWhite, Turquoise, HotPink, White, Orange (Dark Neon Vibe)
    const COLORS = ['#00C2FF', '#FFE5B4', '#00E0D0', '#FF1493', '#E2E8F0', '#FF4500'];

    // Use data from stats or default to empty
    const weeklyAttendance = stats.weeklyAttendance || [];
    const departmentData = stats.departmentData || [];



    const StatCard = ({ title, value, icon, color, bg, className, textMain, textSub }) => {
        const IconComponent = icon;
        return (
            <div className={`rounded-2xl shadow-sm border p-6 flex flex-col hover:shadow-lg transition-all duration-300 group relative overflow-hidden ${className || 'bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm border-slate-100 dark:border-slate-700/50'}`}>
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-slate-50/10 rounded-bl-full -mr-4 -mt-4 opacity-50 group-hover:scale-110 transition-transform"></div>
                <div className="flex items-center justify-between z-10">
                    <div className={`p-3 rounded-xl ${bg}`}>
                        <IconComponent className={`w-6 h-6 ${color}`} />
                    </div>
                </div>
                <div className="mt-4 z-10">
                    <h3 className={`text-3xl font-bold ${textMain || 'text-slate-800 dark:text-off-white text-glow'}`}>{loading ? '...' : value}</h3>
                    <p className={`text-sm font-medium mt-1 ${textSub || 'text-slate-500 dark:text-slate-400'}`}>{title}</p>
                </div>
            </div>
        );
    };

    return (
        <div className="p-6 space-y-8 max-w-[1600px] mx-auto">
            {/* Conditional Header Layout */}
            {stats.isEmployee ? (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
                    {/* Combined Welcome Card (Span 3) */}
                    <div className="lg:col-span-3 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden border border-indigo-500/30 flex flex-col justify-center min-h-[160px]"
                        style={{
                            background: user?.banner
                                ? `linear-gradient(rgba(79, 70, 229, 0.8), rgba(147, 51, 234, 0.8)), url(${resolveAssetUrl(user.banner)}) center/cover no-repeat`
                                : 'linear-gradient(to right, #4f46e5, #9333ea)'
                        }}
                    >
                        <div className="relative z-10 space-y-3">
                            <h1 className="text-3xl font-bold text-white drop-shadow-md">HELLO {user?.name}!</h1>
                            <p className="text-indigo-50 text-lg leading-relaxed max-w-2xl drop-shadow-sm">
                                Welcome Back Here is your daily snapshot & You are currently logged in as an <strong>{stats.position || 'Employee'}</strong> in the <strong>{stats.departmentName}</strong> Department.
                            </p>
                        </div>
                        {!user?.banner && (
                            <div className="absolute right-0 bottom-0 opacity-10">
                                <BuildingOfficeIcon className="w-64 h-64 -mr-12 -mb-12" />
                            </div>
                        )}
                    </div>

                    {/* Date Widget (Span 1) */}
                    <div className="lg:col-span-1 flex flex-col gap-4">
                        <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm flex items-center justify-center h-full">
                            <div className="text-center">
                                <p className="text-sm text-slate-400 font-medium uppercase tracking-wider mb-1">Today is</p>
                                <p className="text-lg font-bold text-slate-700 dark:text-off-white text-glow">
                                    {new Date().toLocaleDateString(undefined, { weekday: 'long' })}
                                </p>
                                <p className="text-slate-500 dark:text-slate-400">
                                    {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* Admin Header (Standard) */
                <div className="rounded-2xl p-8 text-white shadow-xl relative overflow-hidden border border-indigo-500/30 flex flex-col justify-center min-h-[160px] mb-8"
                    style={{
                        background: user?.banner
                            ? `linear-gradient(rgba(79, 70, 229, 0.8), rgba(147, 51, 234, 0.8)), url(${resolveAssetUrl(user.banner)}) center/cover no-repeat`
                            : 'linear-gradient(to right, #4f46e5, #9333ea)'
                    }}
                >
                    <div className="relative z-10 space-y-3">
                        <h1 className="text-3xl font-bold text-white drop-shadow-md">HELLO {user?.name}!</h1>
                        <p className="text-indigo-50 text-lg leading-relaxed max-w-2xl drop-shadow-sm">
                            Welcome back, here's what's happening today.
                        </p>
                    </div>
                    {!user?.banner && (
                        <div className="absolute right-0 bottom-0 opacity-10">
                            <BuildingOfficeIcon className="w-64 h-64 -mr-12 -mb-12" />
                        </div>
                    )}
                </div>
            )}

            {/* Dashboard Content Based on Role */}
            {stats.isEmployee ? (
                /* --- Employee Dashboard View --- */
                <div className="space-y-8">




                    {/* 3. My Attendance Pie Chart (Semantic Colors) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="bg-white dark:bg-slate-900/50 dark:backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300 flex flex-col relative overflow-hidden">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 z-10">My Attendance Breakdown</h3>
                            <div className="h-64 w-full relative z-10">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <defs>
                                            <linearGradient id="gradPresent" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#00E0D0" />
                                                <stop offset="100%" stopColor="#008080" />
                                            </linearGradient>
                                            <linearGradient id="gradAbsent" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#FF1493" />
                                                <stop offset="100%" stopColor="#8B008B" />
                                            </linearGradient>
                                            <linearGradient id="gradLeave" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#FF4500" />
                                                <stop offset="100%" stopColor="#8B0000" />
                                            </linearGradient>
                                        </defs>
                                        <Pie
                                            data={departmentData.some(d => d.value > 0) ? departmentData : [{ name: 'No Data', value: 1 }]}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={80}
                                            outerRadius={110}
                                            paddingAngle={departmentData.some(d => d.value > 0) ? 5 : 0}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {departmentData.some(d => d.value > 0) ? (
                                                departmentData.map((entry, index) => {
                                                    let fill = '#94a3b8';
                                                    if (entry.name === 'Present') fill = 'url(#gradPresent)';
                                                    if (entry.name === 'Absent') fill = 'url(#gradAbsent)';
                                                    if (entry.name === 'Leave') fill = 'url(#gradLeave)';
                                                    return <Cell key={`cell-${index}`} fill={fill} strokeWidth={0} />;
                                                })
                                            ) : (
                                                <Cell fill="#f1f5f9" strokeWidth={0} />
                                            )}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'rgba(255, 255, 255, 0.9)' }}
                                            itemStyle={{ color: '#1e293b' }}
                                        />
                                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
                                            <tspan x="50%" dy="-10" fontSize="26" fontWeight="bold" fill={theme === 'dark' ? '#fff' : '#1e293b'}>
                                                {departmentData.reduce((acc, curr) => acc + (curr.value || 0), 0)}
                                            </tspan>
                                            <tspan x="50%" dy="24" fontSize="14" fontWeight="medium" fill={theme === 'dark' ? '#94a3b8' : '#64748b'}>
                                                Total Days
                                            </tspan>
                                        </text>
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                                {departmentData.map((entry, index) => {
                                    let background = 'linear-gradient(135deg, #94a3b8 0%, #475569 100%)';
                                    let textColor = '#fff';

                                    if (entry.name === 'Present') {
                                        background = 'linear-gradient(135deg, #34d399 0%, #059669 100%)';
                                    }
                                    if (entry.name === 'Absent') {
                                        background = 'linear-gradient(135deg, #e879f9 0%, #a21caf 100%)';
                                    }
                                    if (entry.name === 'Leave') {
                                        background = 'linear-gradient(135deg, #fb7185 0%, #be123c 100%)';
                                    }

                                    return (
                                        <div key={index}
                                            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-transparent text-xs font-bold shadow-md transition-all hover:scale-105 cursor-pointer"
                                            style={{
                                                background: background,
                                                color: textColor
                                            }}
                                        >
                                            <div className="w-1.5 h-1.5 rounded-full bg-white/80"></div>
                                            <span>{entry.name}: {entry.value || 0}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* 4. Activity Graph (Employee) */}
                        <div className="bg-white dark:bg-slate-900/50 dark:backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col relative overflow-hidden transition-colors duration-300">
                            <div className="flex justify-between items-center mb-6 z-10 w-full">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                                    {attendanceTimeframe === 'weekly' ? 'Weekly' : 'Monthly'} Activity
                                </h3>
                                <select
                                    value={attendanceTimeframe}
                                    onChange={(e) => setAttendanceTimeframe(e.target.value)}
                                    className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none transition-colors"
                                >
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                </select>
                            </div>
                            <div className="h-64 w-full relative z-10">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={weeklyAttendance}>
                                        <defs>
                                            <linearGradient id="barGradPresent" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#00E0D0" />
                                                <stop offset="100%" stopColor="#008080" />
                                            </linearGradient>
                                            <linearGradient id="barGradLate" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#FFE5B4" />
                                                <stop offset="100%" stopColor="#FFB347" />
                                            </linearGradient>
                                            <linearGradient id="barGradAbsent" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#FF1493" />
                                                <stop offset="100%" stopColor="#8B008B" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                        <YAxis hide />
                                        <Tooltip
                                            cursor={{ fill: '#f8fafc' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#fff' }}
                                            itemStyle={{ color: '#1e293b' }}
                                            labelStyle={{ color: '#1e293b' }}
                                        />
                                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                                        <Bar dataKey="present" name="Present" stackId="a" fill="url(#barGradPresent)" barSize={attendanceTimeframe === 'monthly' ? 8 : 32} />
                                        <Bar dataKey="late" name="Late" stackId="a" fill="url(#barGradLate)" barSize={attendanceTimeframe === 'monthly' ? 8 : 32} />
                                        <Bar dataKey="absent" name="Absent" stackId="a" fill="url(#barGradAbsent)" radius={[4, 4, 0, 0]} barSize={attendanceTimeframe === 'monthly' ? 8 : 32} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* 2. Quick Actions (Neon) - Moved to Bottom */}

                    {/* 2. Quick Actions (Neon) - Employee Bottom */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <button
                            onClick={() => navigate('/attendance')}
                            className="p-6 rounded-2xl shadow-lg transform transition-all hover:scale-105 text-left group relative overflow-hidden"
                            style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
                                <UsersIcon className="w-24 h-24 text-white" />
                            </div>
                            <div className="relative z-10">
                                <p className="text-emerald-100 text-sm font-medium uppercase tracking-wider mb-1">Action</p>
                                <h3 className="text-2xl font-bold text-white mb-2">Mark Attendance</h3>
                                <p className="text-emerald-50 text-sm opacity-90">Check-in now to record your presence.</p>
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/leaves')}
                            className="p-6 rounded-2xl shadow-lg transform transition-all hover:scale-105 text-left group relative overflow-hidden"
                            style={{ background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)' }}
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
                                <ClipboardDocumentCheckIcon className="w-24 h-24 text-white" />
                            </div>
                            <div className="relative z-10">
                                <p className="text-pink-100 text-sm font-medium uppercase tracking-wider mb-1">Request</p>
                                <h3 className="text-2xl font-bold text-white mb-2">Apply for Leave</h3>
                                <p className="text-pink-50 text-sm opacity-90">Need a break? Submit a request here.</p>
                            </div>
                        </button>

                        <button
                            onClick={() => navigate('/profile')}
                            className="p-6 rounded-2xl shadow-lg transform transition-all hover:scale-105 text-left group relative overflow-hidden"
                            style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
                                <ClockIcon className="w-24 h-24 text-white" />
                            </div>
                            <div className="relative z-10">
                                <p className="text-blue-100 text-sm font-medium uppercase tracking-wider mb-1">Profile</p>
                                <h3 className="text-2xl font-bold text-white mb-2">View Profile</h3>
                                <p className="text-blue-50 text-sm opacity-90">Check your details and settings.</p>
                            </div>
                        </button>
                    </div>
                </div>

            ) : (
                /* --- Admin/Manager Dashboard View (Standard) --- */
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <StatCard
                            title="Total Employees"
                            value={stats.totalEmployees}
                            icon={UsersIcon}
                            color="text-indigo-600"
                            bg="bg-indigo-50"
                        />
                        <StatCard
                            title="Departments"
                            value={stats.totalDepartments}
                            icon={BuildingOfficeIcon}
                            color="text-fuchsia-600"
                            bg="bg-fuchsia-50"
                        />
                        <StatCard
                            title="Pending Leaves"
                            value={stats.pendingLeaves}
                            icon={ClipboardDocumentCheckIcon}
                            color="text-amber-600"
                            bg="bg-amber-50"
                        />
                        <StatCard
                            title="Present Today"
                            value={stats.attendanceToday}
                            icon={ClockIcon}
                            color="text-emerald-600"
                            bg="bg-emerald-50"
                        />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Attendance Chart */}
                        <div className="bg-white dark:bg-slate-900/50 dark:backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 transition-colors duration-300">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                                    {attendanceTimeframe === 'weekly' ? 'Weekly' : 'Monthly'} Attendance
                                </h3>
                                <select
                                    value={attendanceTimeframe}
                                    onChange={(e) => setAttendanceTimeframe(e.target.value)}
                                    className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-gray-300 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2 outline-none transition-colors"
                                >
                                    <option value="weekly">Weekly</option>
                                    <option value="monthly">Monthly</option>
                                </select>
                            </div>
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={weeklyAttendance}>
                                        <defs>
                                            <linearGradient id="barGradPresent" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#00E0D0" />
                                                <stop offset="100%" stopColor="#008080" />
                                            </linearGradient>
                                            <linearGradient id="barGradAbsent" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="#FF1493" />
                                                <stop offset="100%" stopColor="#8B008B" />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                        <Tooltip
                                            cursor={{ fill: '#f8fafc' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#fff' }}
                                            itemStyle={{ color: '#1e293b' }}
                                            labelStyle={{ color: '#1e293b' }}
                                        />
                                        <Bar dataKey="present" name="Present" fill="url(#barGradPresent)" radius={[4, 4, 0, 0]} barSize={attendanceTimeframe === 'monthly' ? 12 : 32} />
                                        <Bar dataKey="absent" name="Absent" fill="url(#barGradAbsent)" radius={[4, 4, 0, 0]} barSize={attendanceTimeframe === 'monthly' ? 12 : 32} />
                                    </BarChart>

                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Department Distribution */}
                        <div className="bg-white dark:bg-slate-900/50 dark:backdrop-blur-xl p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col transition-colors duration-300">
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Employee Distribution</h3>

                            {/* Chart Container */}
                            <div className="h-64 w-full relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <defs>
                                            <linearGradient id="grad0" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#00C2FF" />
                                                <stop offset="100%" stopColor="#005c99" />
                                            </linearGradient>
                                            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#FFE5B4" />
                                                <stop offset="100%" stopColor="#FFB347" />
                                            </linearGradient>
                                            <linearGradient id="grad2" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#00E0D0" />
                                                <stop offset="100%" stopColor="#008080" />
                                            </linearGradient>
                                            <linearGradient id="grad3" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#FF1493" />
                                                <stop offset="100%" stopColor="#8B008B" />
                                            </linearGradient>
                                            <linearGradient id="grad4" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#E2E8F0" />
                                                <stop offset="100%" stopColor="#94A3B8" />
                                            </linearGradient>
                                            <linearGradient id="grad5" x1="0%" y1="0%" x2="100%" y2="100%">
                                                <stop offset="0%" stopColor="#FF4500" />
                                                <stop offset="100%" stopColor="#8B0000" />
                                            </linearGradient>
                                        </defs>
                                        <Pie
                                            data={departmentData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={80}
                                            outerRadius={110}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {departmentData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={`url(#grad${index % 6})`} strokeWidth={0} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: '#fff' }}
                                            itemStyle={{ color: '#1e293b' }}
                                        />
                                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle">
                                            <tspan x="50%" dy="-10" fontSize="26" fontWeight="bold" fill={theme === 'dark' ? '#fff' : '#1e293b'}>
                                                {stats.totalEmployees}
                                            </tspan>
                                            <tspan x="50%" dy="24" fontSize="14" fontWeight="medium" fill={theme === 'dark' ? '#94a3b8' : '#64748b'}>
                                                Total
                                            </tspan>
                                        </text>
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Legend */}
                            <div className="mt-6 flex flex-wrap gap-3 justify-center">
                                {departmentData.map((entry, index) => {
                                    const color = COLORS[index % COLORS.length];
                                    // Adjust text color for very light backgrounds (White/WarmWhite) to be legible
                                    const isLight = ['#E2E8F0', '#FFE5B4'].includes(color);

                                    return (
                                        <div key={index}
                                            className="flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold shadow-sm transition-all"
                                            style={{
                                                backgroundColor: `${color}20`, // 12% opacity background
                                                borderColor: `${color}40`,     // 25% opacity border
                                                color: isLight ? '#475569' : color  // Darker text for light colors
                                            }}
                                        >
                                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></div>
                                            <span>{entry.name}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Admin Quick Actions (Premium) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                        {/* 1. Mark Attendance */}
                        <div onClick={() => navigate('/attendance')}
                            className="group relative overflow-hidden rounded-2xl p-6 cursor-pointer transition-all hover:scale-[1.02] shadow-xl"
                            style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #312e81 100%)' }}>
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                <ClockIcon className="w-32 h-32 text-white" />
                            </div>
                            <div className="relative z-10">
                                <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl w-fit mb-4 border border-white/20">
                                    <ClockIcon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">Mark Attendance</h3>
                                <p className="text-indigo-200 text-sm mb-6">Manage daily check-ins.</p>
                                <div className="flex items-center text-white font-semibold text-sm group-hover:translate-x-1 transition-transform">
                                    Action Now <ArrowRightIcon className="w-4 h-4 ml-2" />
                                </div>
                            </div>
                        </div>


                        {/* 2. Manage Employees */}
                        <div onClick={() => navigate('/employees')}
                            className="group relative overflow-hidden rounded-2xl p-6 cursor-pointer transition-all hover:scale-[1.02] shadow-xl"
                            style={{ background: 'linear-gradient(135deg, #0f172a 0%, #334155 100%)' }}>
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                <UsersIcon className="w-32 h-32 text-white" />
                            </div>
                            <div className="relative z-10">
                                <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl w-fit mb-4 border border-white/20">
                                    <UsersIcon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">Manage Employees</h3>
                                <p className="text-slate-300 text-sm mb-6">Add, edit, or remove staff.</p>
                                <div className="flex items-center text-white font-semibold text-sm group-hover:translate-x-1 transition-transform">
                                    Manage Staff <ArrowRightIcon className="w-4 h-4 ml-2" />
                                </div>
                            </div>
                        </div>

                        {/* 3. Leave Requests */}
                        <div onClick={() => navigate('/leaves')}
                            className="group relative overflow-hidden rounded-2xl p-6 cursor-pointer transition-all hover:scale-[1.02] shadow-xl"
                            style={{ background: 'linear-gradient(135deg, #be123c 0%, #881337 100%)' }}>
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                <ClipboardDocumentCheckIcon className="w-32 h-32 text-white" />
                            </div>
                            <div className="relative z-10">
                                <div className="p-3 bg-white/10 backdrop-blur-md rounded-xl w-fit mb-4 border border-white/20">
                                    <ClipboardDocumentCheckIcon className="w-8 h-8 text-white" />
                                </div>
                                <h3 className="text-2xl font-bold text-white mb-2">Leave Requests</h3>
                                <p className="text-rose-200 text-sm mb-6">Review pending approvals.</p>
                                <div className="flex items-center text-white font-semibold text-sm group-hover:translate-x-1 transition-transform">
                                    Review Now <ArrowRightIcon className="w-4 h-4 ml-2" />
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )
            }

        </div >
    );
};


export default Dashboard;
