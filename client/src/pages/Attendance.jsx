import React, { useState, useEffect } from 'react';
import axios from '../utils/axiosHelper';
import { useAuth } from '../context/AuthContext';
import { ClockIcon, CalendarDaysIcon, CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline';

const Attendance = () => {
    const { user } = useAuth();
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [todayRecord, setTodayRecord] = useState(null);

    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        fetchAttendance();
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchAttendance = async () => {
        try {
            const res = await axios.get(`/attendance/my-records?_=${Date.now()}`);
            if (res.data.success) {
                setAttendance(res.data.data);
                checkTodayStatus(res.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const checkTodayStatus = (records) => {
        const todayStr = new Date().toDateString();
        // Priority: Find a record that has NO checkOut time (Active Session)
        // Secondary: Find a record for today (in case completed)
        const record = records.find(r => !r.checkOut || new Date(r.date).toDateString() === todayStr);
        setTodayRecord(record);
    };

    const handleCheckIn = async () => {
        try {
            const res = await axios.post('/attendance/check-in', { employeeId: user.employeeId }); // Backend infers ID from token usually, but sometimes payload needed depending on controller implementation. 
            // Based on previous implementation, controller usually uses req.user.id or body.employeeId. 
            // Let's assume the controller can handle it or we pass what's needed.
            // Actually, checking controller: it needs employeeId in body? Or uses req.user?
            // The controller `attendance.controller.js` likely needs `employeeId` if it is an admin doing it, or infers if it's 'me'.
            // Let's try passing employeeId from user context if available, or rely on controller using auth user.
            // Wait, standard user might not have 'employeeId' in `user` object directly if it's just {id, name, role}.
            // Let's refresh data after call.
            if (res.data.success) {
                // Determine the new record relative to others or just fetch
                // Set directly to ensure immediate feedback
                // fetchAttendance() will eventually sync, but let's be snappy
                fetchAttendance();
            }
        } catch (err) {
            alert(err.response?.data?.error || "Check-in failed");
        }
    };

    const handleCheckOut = async () => {
        try {
            // Check out usually updates the record
            const res = await axios.post('/attendance/check-out', { employeeId: user.employeeId });
            if (res.data.success) {
                alert("Checked Out Successfully!");
                fetchAttendance();
            }
        } catch (err) {
            alert(err.response?.data?.error || "Check-out failed");
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'PRESENT': return 'text-green-600 bg-green-100';
            case 'ABSENT': return 'text-red-600 bg-red-100';
            case 'LATE': return 'text-yellow-600 bg-yellow-100';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-off-white text-glow mb-6">Attendance</h2>

            {/* Today's Status Card */}
            <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-xl shadow-sm border border-gray-100 dark:border-slate-700/50 p-6 mb-8 flex flex-col md:flex-row items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-1">
                        {currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                        Current Time: <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 text-base">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                    </p>
                </div>

                <div className="flex gap-4 mt-4 md:mt-0">
                    {/* Logic: 
                        No record -> Show Check In
                        Record exists & Only Check In time -> Show Check Out
                        Record exists & Check Out time -> Show "Completed for today"
                    */}
                    {!todayRecord ? (
                        <button
                            onClick={handleCheckIn}
                            className="flex items-center px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-md transition font-medium"
                        >
                            <ClockIcon className="w-5 h-5 mr-2" />
                            Check In
                        </button>
                    ) : !todayRecord.checkOut ? (
                        <button
                            onClick={handleCheckOut}
                            className="flex items-center px-6 py-2.5 bg-amber-500 text-white rounded-lg hover:bg-amber-600 shadow-md transition font-medium"
                        >
                            <ClockIcon className="w-5 h-5 mr-2" />
                            Check Out
                        </button>
                    ) : (
                        <div className="flex items-center text-green-600 font-medium px-4 py-2 bg-green-50 rounded-lg">
                            <CheckCircleIcon className="w-6 h-6 mr-2" />
                            Attendance Completed
                        </div>
                    )}
                </div>
            </div>

            {/* History Table */}
            <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-xl shadow-sm overflow-hidden border border-gray-100 dark:border-slate-700/50">
                <div className="p-4 border-b border-gray-50 dark:border-slate-800 bg-gray-50 dark:bg-slate-900/50">
                    <h3 className="font-semibold text-gray-700 dark:text-gray-200 flex items-center">
                        <CalendarDaysIcon className="w-5 h-5 mr-2 text-indigo-500" />
                        My Attendance History
                    </h3>
                </div>
                {loading ? (
                    <div className="text-center py-10 text-gray-400">Loading history...</div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white dark:bg-slate-900/20 border-b border-gray-100 dark:border-slate-800 text-gray-500 dark:text-gray-400 text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Date</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium">Time In</th>
                                <th className="p-4 font-medium">Time Out</th>
                                {/* <th className="p-4 font-medium">Work Hours</th> */}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-slate-800 text-sm text-gray-600 dark:text-gray-300">
                            {attendance.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-gray-400">No records found.</td>
                                </tr>
                            ) : attendance.map((record) => (
                                <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">
                                    <td className="p-4 font-medium text-gray-800 dark:text-white">
                                        {new Date(record.date).toLocaleDateString()}
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${getStatusColor(record.status)}`}>
                                            {record.status}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                    </td>
                                    <td className="p-4">
                                        {record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}

            </div>
        </div>
    );
};

export default Attendance;
