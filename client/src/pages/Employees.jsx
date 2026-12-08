import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import axios, { resolveAssetUrl } from '../utils/axiosHelper';
import { PlusIcon, PencilSquareIcon, TrashIcon, XMarkIcon, MagnifyingGlassIcon, XCircleIcon, CameraIcon, LinkIcon } from '@heroicons/react/24/outline';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentEmp, setCurrentEmp] = useState(null);
    const [filterName, setFilterName] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    // Detailed Form State
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', role: 'EMPLOYEE',
        employeeId: '', departmentId: '', position: '',
        salary: '', phone: '', address: '',
        joinDate: new Date().toISOString().split('T')[0]
    });
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);

    const fetchDepartments = useCallback(async () => {
        try {
            const res = await axios.get('/departments');
            if (res.data.success) setDepartments(res.data.data);
        } catch (err) { console.error(err); }
    }, []);

    const fetchEmployees = useCallback(async () => {
        try {
            let query = '/employees?';
            if (filterName) query += `name=${encodeURIComponent(filterName)}&`;
            if (filterDept) query += `departmentId=${encodeURIComponent(filterDept)}`;
            const res = await axios.get(query);
            if (res.data.success) setEmployees(res.data.data);
        } catch (err) { console.error(err); }
    }, [filterName, filterDept]);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try { await Promise.all([fetchEmployees(), fetchDepartments()]); }
        catch (err) { console.error("Initial data fetch failed", err); }
        finally { setLoading(false); }
    }, [fetchEmployees, fetchDepartments]);

    useEffect(() => { fetchData(); }, [fetchData]);
    useEffect(() => {
        const timer = setTimeout(() => { fetchEmployees(); }, 500);
        return () => clearTimeout(timer);
    }, [fetchEmployees]);

    const handleOpenModal = (emp = null) => {
        setError('');
        setImage(null);
        setPreview(null);
        if (emp) {
            setCurrentEmp(emp);
            setFormData({
                name: emp.user.name,
                email: emp.user.email,
                password: '',
                role: emp.user.role,
                employeeId: emp.employeeId,
                departmentId: emp.departmentId || '',
                position: emp.position,
                salary: emp.salary,
                phone: emp.phone || '',
                address: emp.address || '',
                joinDate: emp.joinDate ? new Date(emp.joinDate).toISOString().split('T')[0] : ''
            });
            if (emp.user.avatar) {
                setPreview(resolveAssetUrl(emp.user.avatar));
            }
        } else {
            setCurrentEmp(null);
            setFormData({
                name: '', email: '', password: '', role: 'EMPLOYEE',
                employeeId: '', departmentId: '', position: '',
                salary: '', phone: '', address: '',
                joinDate: new Date().toISOString().split('T')[0]
            });
        }
        setIsModalOpen(true);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setFormData(prev => ({ ...prev, avatarUrl: '' })); // Clear URL if file selected
            const previewUrl = URL.createObjectURL(file);
            setPreview(previewUrl);
        }
    };

    const handleAvatarUrl = () => {
        const url = prompt("Enter Image URL:");
        if (url) {
            setImage(null); // Clear file if URL is set
            setFormData(prev => ({ ...prev, avatarUrl: url }));
            setPreview(url);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const data = new FormData();
            Object.keys(formData).forEach(key => {
                data.append(key, formData[key] === null ? '' : formData[key]);
            });

            if (image) {
                data.append('image', image);
            }


            if (currentEmp) {
                await axios.put(`/employees/${currentEmp.id}`, data);
            } else {
                await axios.post('/employees', data);
            }
            fetchEmployees();
            setIsModalOpen(false);
        } catch (err) {
            console.error("Submit error:", err);
            setError(err.response?.data?.error || "Operation failed");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this employee? This will remove their user account as well.")) {
            try {
                await axios.delete(`/employees/${id}`);
                fetchEmployees();
            } catch (err) {
                alert(err.response?.data?.error || "Failed to delete");
            }
        }
    };

    const isDepartmentRequired = formData.role !== 'ADMIN';

    return (
        <div className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-off-white text-glow">Employees</h2>
                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative">
                        <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name..."
                            className="pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-[#1e293b] dark:text-white"
                            value={filterName}
                            onChange={(e) => setFilterName(e.target.value)}
                        />
                    </div>
                    <select
                        className="px-4 py-2 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white dark:bg-[#1e293b] dark:text-white"
                        value={filterDept}
                        onChange={(e) => setFilterDept(e.target.value)}
                    >
                        <option value="">All Departments</option>
                        {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    <button
                        onClick={() => handleOpenModal()}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition ml-auto"
                    >
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Add New
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-10 dark:text-gray-400">Loading...</div>
            ) : (
                <div className="bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-xl shadow-sm overflow-hidden border border-gray-100 dark:border-slate-700/50 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-slate-900/50 border-b border-gray-100 dark:border-slate-800 text-gray-600 dark:text-gray-400 text-xs uppercase tracking-wider">
                                <th className="p-4 font-semibold">Name</th>
                                <th className="p-4 font-semibold">Role</th>
                                <th className="p-4 font-semibold">Department</th>
                                <th className="p-4 font-semibold">Position</th>
                                <th className="p-4 font-semibold">Contact & Address</th>
                                <th className="p-4 font-semibold text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                            {employees.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-400">No employees found.</td>
                                </tr>
                            ) : employees.map((emp) => (
                                <tr key={emp.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            {emp.user.avatar ? (
                                                <img
                                                    src={resolveAssetUrl(emp.user.avatar)}
                                                    alt={emp.user.name}
                                                    className="w-10 h-10 rounded-full object-cover border border-gray-100"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm font-bold border border-indigo-100">
                                                    {emp.user.name.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white">{emp.user.name}</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">{emp.user.email}</div>
                                                <div className="text-xs text-gray-400 dark:text-gray-500">ID: {emp.employeeId}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${emp.user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                                            emp.user.role === 'MANAGER' ? 'bg-blue-100 text-blue-700' :
                                                'bg-green-100 text-green-700'
                                            }`}>
                                            {emp.user.role}
                                        </span>
                                    </td>
                                    <td className="p-4 text-gray-600 dark:text-gray-300">{emp.department?.name || 'Unassigned'}</td>
                                    <td className="p-4 text-gray-600 dark:text-gray-300">{emp.position}</td>
                                    <td className="p-4 text-gray-500 dark:text-gray-400 text-sm">
                                        <div>{emp.phone}</div>
                                        <div className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[150px]">{emp.address}</div>
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        <button onClick={() => handleOpenModal(emp)} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 p-1 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30">
                                            <PencilSquareIcon className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleDelete(emp.id)} className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/30">
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Enhanced Modal */}
            {isModalOpen && createPortal(
                <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-fade-in-up border border-gray-100 dark:border-slate-700">
                        {/* Gradient Header */}
                        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 p-6 text-white">
                            <div className="flex justify-between items-center">
                                <div>
                                    <h3 className="text-2xl font-bold flex items-center gap-2">
                                        {currentEmp ? '✏️ Edit Employee' : '➕ Add New Employee'}
                                    </h3>
                                    <p className="text-indigo-100 text-sm mt-1">
                                        {currentEmp ? 'Update employee information below' : 'Fill in the details to register a new employee'}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="text-white hover:bg-white/20 p-2 rounded-full transition"
                                >
                                    <XMarkIcon className="w-6 h-6" />
                                </button>
                            </div>
                        </div>

                        {/* Scrollable Form Content */}
                        <div className="overflow-y-auto flex-1 bg-gray-50 dark:bg-[#0f172a]">
                            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                                {error && (
                                    <div className="bg-red-50 text-red-700 text-sm p-4 rounded-xl border-l-4 border-red-500 flex items-center shadow-sm">
                                        <XCircleIcon className="w-5 h-5 mr-3 flex-shrink-0" />
                                        <span>{error}</span>
                                    </div>
                                )}

                                {/* Profile & Account Section */}
                                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-indigo-100 dark:border-indigo-500/20">
                                    <h4 className="text-lg font-bold text-indigo-900 dark:text-indigo-300 mb-5 flex items-center gap-2">
                                        <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-md">1</span>
                                        Profile & Account
                                    </h4>
                                    <div className="flex flex-col md:flex-row gap-6">
                                        {/* Image Upload */}
                                        <div className="flex-shrink-0 mx-auto md:mx-0">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 text-center">Profile Photo</label>
                                            <div className="relative group">
                                                <div className="w-32 h-32 rounded-full border-4 border-dashed border-indigo-300 dark:border-indigo-600 flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-slate-800 dark:to-slate-800 relative shadow-lg mx-auto">
                                                    {preview ? (
                                                        <img src={preview} alt="Preview" className="w-full h-full object-cover object-center" />
                                                    ) : (
                                                        <div className="text-center px-3">
                                                            <CameraIcon className="mx-auto h-12 w-12 text-indigo-400 mb-2" />
                                                            <p className="text-xs text-gray-500 font-medium">Click to upload</p>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Upload Buttons */}
                                                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-3">
                                                    <button
                                                        type="button"
                                                        onClick={triggerFileInput}
                                                        className="bg-indigo-600 text-white p-2.5 rounded-full shadow-lg hover:bg-indigo-700 hover:scale-110 transition-all duration-200"
                                                        title="Upload Photo"
                                                    >
                                                        <CameraIcon className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleAvatarUrl}
                                                        className="bg-purple-600 text-white p-2.5 rounded-full shadow-lg hover:bg-purple-700 hover:scale-110 transition-all duration-200"
                                                        title="Paste Link"
                                                    >
                                                        <LinkIcon className="w-5 h-5" />
                                                    </button>
                                                </div>

                                                <input
                                                    ref={fileInputRef}
                                                    type="file"
                                                    onChange={handleImageChange}
                                                    className="hidden"
                                                    accept="image/*"
                                                />
                                            </div>
                                        </div>

                                        {/* Form Fields */}
                                        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Full Name *</label>
                                                <input
                                                    required
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                    placeholder="John Doe"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                                                <input
                                                    required
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                    placeholder="john@company.com"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Role *</label>
                                                <select
                                                    value={formData.role}
                                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                >
                                                    <option value="EMPLOYEE">👤 Employee</option>
                                                    <option value="MANAGER">👔 Manager</option>
                                                    <option value="ADMIN">⭐ Admin</option>
                                                </select>
                                            </div>
                                            {!currentEmp && (
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
                                                    <input
                                                        required
                                                        type="password"
                                                        value={formData.password}
                                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                        placeholder="••••••••"
                                                    />
                                                </div>
                                            )}
                                            {currentEmp && (
                                                <div>
                                                    <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                                                    <input
                                                        type="password"
                                                        value={formData.password}
                                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                                        className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                        placeholder="Leave blank to keep current"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Professional Details Section */}
                                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-purple-100 dark:border-purple-500/20">
                                    <h4 className="text-lg font-bold text-purple-900 dark:text-purple-300 mb-5 flex items-center gap-2">
                                        <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-md">2</span>
                                        Professional Details
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Employee ID</label>
                                            <input
                                                type="text"
                                                value={formData.employeeId}
                                                onChange={e => setFormData({ ...formData, employeeId: e.target.value })}
                                                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                placeholder="EMP-001"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Department {formData.role === 'ADMIN' && <span className="text-gray-400 text-xs">(Not Applicable)</span>}
                                            </label>
                                            {formData.role === 'ADMIN' ? (
                                                <div className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 bg-gray-50 dark:bg-slate-700/50 rounded-xl text-gray-400 italic flex items-center">
                                                    <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                                    </svg>
                                                    Admin - No Department
                                                </div>
                                            ) : (
                                                <select
                                                    required={isDepartmentRequired}
                                                    value={formData.departmentId}
                                                    onChange={e => setFormData({ ...formData, departmentId: e.target.value })}
                                                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                >
                                                    <option value="">Select Department</option>
                                                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                                </select>
                                            )}
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Position</label>
                                            <input
                                                type="text"
                                                value={formData.position}
                                                onChange={e => setFormData({ ...formData, position: e.target.value })}
                                                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                placeholder="Software Engineer"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                                Salary <span className="text-xs text-gray-500">(Max: 99,999,999)</span>
                                            </label>
                                            <input
                                                type="number"
                                                value={formData.salary}
                                                onChange={e => setFormData({ ...formData, salary: e.target.value })}
                                                max="99999999"
                                                step="0.01"
                                                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                placeholder="50000.00"
                                            />
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Join Date *</label>
                                            <input
                                                type="date"
                                                value={formData.joinDate}
                                                onChange={e => setFormData({ ...formData, joinDate: e.target.value })}
                                                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Contact Information Section */}
                                <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-md border border-blue-100 dark:border-blue-500/20">
                                    <h4 className="text-lg font-bold text-blue-900 dark:text-blue-300 mb-5 flex items-center gap-2">
                                        <span className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-md">3</span>
                                        Contact Information
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Phone Number</label>
                                            <input
                                                type="tel"
                                                value={formData.phone}
                                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                placeholder="+1 234 567 890"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Address</label>
                                            <input
                                                type="text"
                                                value={formData.address}
                                                onChange={e => setFormData({ ...formData, address: e.target.value })}
                                                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-slate-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white dark:bg-slate-700 dark:text-white"
                                                placeholder="123 Main St, City, State"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </form>
                        </div>

                        {/* Footer Actions */}
                        <div className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700 px-6 py-4 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="px-6 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-xl transition font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="px-8 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-semibold flex items-center gap-2"
                            >
                                {currentEmp ? '💾 Save Changes' : '✨ Create Employee'}
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default Employees;
