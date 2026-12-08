import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import axios from '../utils/axiosHelper';
import { useAuth } from '../context/AuthContext';
import {
    PlusIcon,
    CheckIcon,
    XMarkIcon,
    CalendarDaysIcon,
    BriefcaseIcon,
    ClockIcon,
    EllipsisVerticalIcon
} from '@heroicons/react/24/outline';

const Leaves = () => {
    const { user } = useAuth();
    const [leaves, setLeaves] = useState([]);
    const [balance, setBalance] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        leaveType: 'SICK',
        startDate: '',
        endDate: '',
        reason: ''
    });

    const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

    const fetchData = useCallback(async () => {
        try {
            const [balanceRes, leavesRes] = await Promise.all([
                axios.get('/leaves/my-balance').catch(() => ({ data: { success: false } })),
                axios.get('/leaves').catch(() => ({ data: { success: false, data: [] } }))
            ]);

            if (balanceRes.data.success) setBalance(balanceRes.data.data);

            if (leavesRes.data.success) {
                const allLeaves = leavesRes.data.data;
                if (!isManagerOrAdmin) {
                    setLeaves(allLeaves.filter(l => l.employee?.user?.name === user?.name));
                } else {
                    setLeaves(allLeaves);
                }
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [isManagerOrAdmin, user?.name]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const empRes = await axios.get(`/employees?name=${user.name}`);
            const myEmp = empRes.data.data?.find(e => e.userId === user.id || e.user.email === user.email);

            if (!myEmp) {
                alert("Could not find your employee profile. Contact Admin.");
                return;
            }

            await axios.post('/leaves', { ...formData, employeeId: myEmp.id });
            setIsModalOpen(false);
            setFormData({ leaveType: 'SICK', startDate: '', endDate: '', reason: '' });
            fetchData();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || "Failed to submit request");
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            const action = status === 'APPROVED' ? 'approve' : 'reject';
            await axios.patch(`/leaves/${id}/${action}`, {});
            fetchData();
        } catch (err) {
            console.error("Update failed", err);
            alert("Failed to update status");
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            PENDING: 'bg-amber-100 text-amber-700 border-amber-200',
            APPROVED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            REJECTED: 'bg-rose-100 text-rose-700 border-rose-200'
        };
        return styles[status] || 'bg-gray-100 text-gray-700';
    };

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-950">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-off-white text-glow">Leave Management</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Manage leave requests and view balance history.</p>
                </div>
                {!isManagerOrAdmin && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                    >
                        <PlusIcon className="w-5 h-5" />
                        <span>Request Leave</span>
                    </button>
                )}
            </div>

            {/* Balance Cards */}
            {balance && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg overflow-hidden relative transform transition hover:scale-105 duration-300">
                        <div className="relative z-10">
                            <p className="text-indigo-100 font-medium mb-1">Total Taken</p>
                            <h3 className="text-4xl font-bold">{balance.totalTaken || 0}</h3>
                            <p className="text-indigo-200 text-sm mt-1">Days</p>
                        </div>
                        <CalendarDaysIcon className="absolute right-[-20px] bottom-[-20px] w-32 h-32 text-indigo-400 opacity-30" />
                    </div>

                    <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700/50 flex items-center justify-between hover:shadow-md transition">
                        <div>
                            <p className="text-slate-500 dark:text-slate-400 font-medium mb-1">Sick Taken</p>
                            <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{balance.sickTaken || 0}</h3>
                            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Days</p>
                        </div>
                        <div className="bg-rose-50 p-3 rounded-xl text-rose-500">
                            <PlusIcon className="w-6 h-6 rotate-45" />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700/50 flex items-center justify-between hover:shadow-md transition">
                        <div>
                            <p className="text-slate-500 dark:text-slate-400 font-medium mb-1">Emergency Taken</p>
                            <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{balance.vacationTaken || 0}</h3>
                            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Days</p>
                        </div>
                        <div className="bg-amber-50 p-3 rounded-xl text-amber-500">
                            <BriefcaseIcon className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-700/50 flex items-center justify-between hover:shadow-md transition">
                        <div>
                            <p className="text-slate-500 dark:text-slate-400 font-medium mb-1">Personal Taken</p>
                            <h3 className="text-3xl font-bold text-slate-800 dark:text-white">{balance.personalTaken || 0}</h3>
                            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">Days</p>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-xl text-blue-500">
                            <ClockIcon className="w-6 h-6" />
                        </div>
                    </div>
                </div>
            )}

            {/* Leaves List */}
            <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm border border-slate-100 dark:border-slate-700/50 rounded-3xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-50 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50 dark:bg-slate-900/50">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-white">Leave History</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                <th className="p-5 font-semibold">Employee</th>
                                <th className="p-5 font-semibold">Type</th>
                                <th className="p-5 font-semibold">Duration</th>
                                <th className="p-5 font-semibold">Days</th>
                                <th className="p-5 font-semibold">Reason</th>
                                <th className="p-5 font-semibold">Status</th>
                                {isManagerOrAdmin && <th className="p-5 font-semibold text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 dark:divide-slate-800 text-sm">
                            {leaves.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-12 text-center text-slate-400">
                                        <div className="flex flex-col items-center justify-center">
                                            <CalendarDaysIcon className="w-12 h-12 mb-3 text-slate-300" />
                                            <p>No leave requests found.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                leaves.map((leave) => {
                                    const diffTime = Math.abs(new Date(leave.endDate) - new Date(leave.startDate));
                                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

                                    return (
                                        <tr key={leave.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors group">
                                            <td className="p-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs overflow-hidden">
                                                        {leave.employee?.user?.avatar ? (
                                                            <img
                                                                src={leave.employee.user.avatar}
                                                                alt={leave.employee.user.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            leave.employee?.user?.name ? leave.employee.user.name.charAt(0) : '?'
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-800 dark:text-white">{leave.employee?.user?.name || 'Unknown'}</p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">{leave.employee?.employeeId}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-5">
                                                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700 uppercase">
                                                    {leave.leaveType === 'VACATION' ? 'EMERGENCY' : leave.leaveType}
                                                </span>
                                            </td>
                                            <td className="p-5 text-slate-600 dark:text-slate-300">
                                                <div className="flex flex-col text-xs font-medium">
                                                    <span>{new Date(leave.startDate).toLocaleDateString()}</span>
                                                    <span className="text-slate-400">to</span>
                                                    <span>{new Date(leave.endDate).toLocaleDateString()}</span>
                                                </div>
                                            </td>
                                            <td className="p-5 text-slate-600 dark:text-slate-300 font-medium">
                                                {diffDays} Days
                                            </td>
                                            <td className="p-5 text-slate-500 dark:text-slate-400 max-w-xs truncate" title={leave.reason}>
                                                {leave.reason}
                                            </td>
                                            <td className="p-5">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${getStatusBadge(leave.status)}`}>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                                                    {leave.status}
                                                </span>
                                            </td>
                                            {isManagerOrAdmin && (
                                                <td className="p-5 text-right">
                                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {leave.status === 'PENDING' && (
                                                            <>
                                                                <button onClick={() => handleStatusUpdate(leave.id, 'APPROVED')} className="p-2 rounded-lg text-white bg-emerald-500 hover:bg-emerald-600 shadow-sm transition-colors" title="Approve">
                                                                    <CheckIcon className="w-4 h-4" />
                                                                </button>
                                                                <button onClick={() => handleStatusUpdate(leave.id, 'REJECTED')} className="p-2 rounded-lg text-white bg-rose-500 hover:bg-rose-600 shadow-sm transition-colors" title="Reject">
                                                                    <XMarkIcon className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                        {leave.status !== 'PENDING' && (
                                                            <span className="text-xs text-slate-400 italic">Action taken</span>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Dark Glassmorphism Modal using Portal */}
            {isModalOpen && createPortal(
                <div className="fixed inset-0 z-[99999] h-screen w-screen flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 transition-all duration-300">
                    <div className="relative bg-[#1a1a2e]/60 backdrop-blur-2xl rounded-[2rem] shadow-2xl w-full max-w-4xl overflow-hidden border border-white/10 ring-1 ring-white/5 transform scale-100 transition-all">
                        {/* Glow Effects */}
                        <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/30 rounded-full blur-[100px] pointer-events-none"></div>
                        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-600/30 rounded-full blur-[100px] pointer-events-none"></div>

                        <div className="relative px-8 py-6 border-b border-white/5 flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl font-bold text-white tracking-tight drop-shadow-lg">Request Time Off</h3>
                                <p className="text-sm text-slate-400 mt-1">Submit your leave request for approval.</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all">
                                <XMarkIcon className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="relative p-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Left Column: Inputs */}
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-300 mb-3 uppercase tracking-wider">Select Type</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {['SICK', 'EMERGENCY', 'PERSONAL'].map((type) => (
                                                <div key={type} className="relative group">
                                                    <input
                                                        type="radio"
                                                        name="leaveType"
                                                        id={type}
                                                        value={type}
                                                        checked={formData.leaveType === type}
                                                        onChange={e => setFormData({ ...formData, leaveType: e.target.value })}
                                                        className="peer sr-only"
                                                    />
                                                    <label htmlFor={type} className="flex flex-col items-center justify-center p-3 border border-white/10 bg-slate-900/40 rounded-xl cursor-pointer hover:bg-white/5 hover:border-white/20 peer-checked:bg-violet-600 peer-checked:border-violet-500 peer-checked:text-white transition-all duration-300 text-sm font-medium text-slate-400 peer-checked:shadow-[0_0_20px_rgba(124,58,237,0.5)]">
                                                        <span className="capitalize">{type.toLowerCase()}</span>
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Start Date</label>
                                            <input
                                                required
                                                type="date"
                                                style={{ colorScheme: 'dark' }}
                                                className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none text-white font-medium placeholder:text-slate-500 shadow-inner"
                                                value={formData.startDate}
                                                onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">End Date</label>
                                            <input
                                                required
                                                type="date"
                                                style={{ colorScheme: 'dark' }}
                                                className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none text-white font-medium placeholder:text-slate-500 shadow-inner"
                                                value={formData.endDate}
                                                onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column: Reason & Actions */}
                                <div className="space-y-6 flex flex-col h-full">
                                    <div className="flex-grow">
                                        <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Reason</label>
                                        <textarea
                                            required
                                            className="w-full h-full min-h-[180px] px-4 py-4 bg-slate-900/50 border border-white/10 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none resize-none text-white placeholder:text-slate-600 leading-relaxed shadow-inner"
                                            placeholder="Please describe the reason for your leave request in detail..."
                                            value={formData.reason}
                                            onChange={e => setFormData({ ...formData, reason: e.target.value })}
                                        ></textarea>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-4 pt-6 mt-2 border-t border-white/5">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl font-medium transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-8 py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white rounded-xl font-bold shadow-[0_0_20px_rgba(124,58,237,0.3)] transition-all transform active:scale-95 hover:-translate-y-0.5 border border-white/10">
                                    Submit Request
                                </button>
                            </div>
                        </form>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default Leaves;
