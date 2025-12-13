import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from '../utils/axiosHelper';
import { PlusIcon, PencilSquareIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]); // List of potential managers
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentDept, setCurrentDept] = useState(null); // null = create mode
    const [formData, setFormData] = useState({ name: '', description: '', managerId: '' });
    const [error, setError] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [deptRes, empRes] = await Promise.all([
                axios.get('/departments'),
                axios.get('/employees')
            ]);

            if (deptRes.data.success) {
                setDepartments(deptRes.data.data);
            }
            if (empRes.data.success) {
                setEmployees(empRes.data.data);
            }
        } catch (err) {
            console.error("Failed to fetch data", err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (dept = null) => {
        if (dept) {
            setCurrentDept(dept);
            setFormData({
                name: dept.name,
                description: dept.description || '',
                managerId: dept.manager ? dept.manager.id : ''
            });
        } else {
            setCurrentDept(null);
            setFormData({ name: '', description: '', managerId: '' });
        }
        setIsModalOpen(true);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const payload = { ...formData };
            if (!payload.managerId) payload.managerId = null; // Handle unassignment

            if (currentDept) {
                // Update
                await axios.put(`/departments/${currentDept.id}`, payload);
            } else {
                // Create
                await axios.post('/departments', payload);
            }

            // Refresh departments only
            const response = await axios.get('/departments');
            if (response.data.success) {
                setDepartments(response.data.data);
            }
            setIsModalOpen(false);
        } catch (err) {
            setError(err.response?.data?.error || "Operation failed");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this department?")) {
            try {
                await axios.delete(`/departments/${id}`);
                const response = await axios.get('/departments');
                if (response.data.success) {
                    setDepartments(response.data.data);
                }
            } catch (err) {
                alert(err.response?.data?.error || "Failed to delete");
            }
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-off-white text-glow">Departments</h2>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30"
                >
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Add Department
                </button>
            </div>

            {loading ? (
                <div className="text-center py-10 dark:text-gray-400">Loading...</div>
            ) : (
                <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-xl shadow-sm overflow-hidden border border-gray-100 dark:border-slate-700/50">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-400 text-xs uppercase tracking-wider">
                                <th className="p-4 font-semibold">Name</th>
                                <th className="p-4 font-semibold">Description</th>
                                <th className="p-4 font-semibold">Manager</th>
                                <th className="p-4 font-semibold text-center">Employees</th>
                                <th className="p-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {departments.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-400">
                                        No departments found. Create one to get started.
                                    </td>
                                </tr>
                            ) : departments.map((dept) => (
                                <tr key={dept.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">
                                    <td className="p-4 font-medium text-gray-900 dark:text-white">{dept.name}</td>
                                    <td className="p-4 text-gray-500 dark:text-gray-400">{dept.description || '-'}</td>
                                    <td className="p-4 text-gray-500 dark:text-gray-400">
                                        {dept.manager ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                                {dept.manager.name}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400 italic">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="p-4 text-center">
                                        <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-indigo-100 bg-indigo-600 rounded-full">
                                            {dept._count?.employees || 0}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        <button
                                            onClick={() => handleOpenModal(dept)}
                                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 p-1 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
                                        >
                                            <PencilSquareIcon className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(dept.id)}
                                            className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/30"
                                        >
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Dark Glassmorphism Modal using Portal */}
            {isModalOpen && createPortal(
                <div className="fixed inset-0 z-[99999] h-screen w-screen flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 transition-all duration-300">
                    <div className="relative bg-[#1a1a2e]/60 backdrop-blur-2xl rounded-[2rem] shadow-2xl w-full max-w-lg overflow-hidden border border-white/10 ring-1 ring-white/5 animate-fade-in-up">
                        {/* Glow Effects */}
                        <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-600/30 rounded-full blur-[100px] pointer-events-none"></div>
                        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-indigo-600/30 rounded-full blur-[100px] pointer-events-none"></div>

                        <div className="relative px-8 py-6 border-b border-white/5 flex justify-between items-center">
                            <div>
                                <h3 className="text-2xl font-bold text-white drop-shadow-lg">
                                    {currentDept ? 'Edit Department' : 'New Department'}
                                </h3>
                                <p className="text-sm text-slate-400 mt-1">
                                    {currentDept ? 'Update department details below.' : 'Create a new department for your organization.'}
                                </p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all">
                                <XMarkIcon className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="relative p-8 space-y-6">
                            {error && (
                                <div className="bg-red-500/10 text-red-200 text-sm p-4 rounded-xl border border-red-500/20 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                                    {error}
                                </div>
                            )}

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Department Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium"
                                        placeholder="e.g. Engineering"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Manager</label>
                                    <div className="relative">
                                        <select
                                            value={formData.managerId}
                                            onChange={(e) => setFormData({ ...formData, managerId: e.target.value })}
                                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all appearance-none font-medium [&>option]:bg-slate-800"
                                        >
                                            <option value="">-- Select Manager --</option>
                                            {employees.filter(emp => emp.userId).map(emp => (
                                                <option key={emp.id} value={emp.user?.id || emp.userId}>
                                                    {emp.user?.name} {emp.user?.role ? `(${emp.user.role})` : ''}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                                <path fillRule="evenodd" d="M10 3a1 1 0 01.707.293l3 3a1 1 0 01-1.414 1.414L10 5.414 7.707 7.707a1 1 0 01-1.414-1.414l3-3A1 1 0 0110 3zm-3.707 9.293a1 1 0 011.414 0L10 14.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wider">Description</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium resize-none"
                                        rows="3"
                                        placeholder="Brief description of responsibilities..."
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end pt-4 gap-3 border-t border-white/5 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-6 py-2.5 text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-all font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl shadow-lg shadow-indigo-500/25 font-bold transition-all transform hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    {currentDept ? 'Save Changes' : 'Create Department'}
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

export default Departments;
