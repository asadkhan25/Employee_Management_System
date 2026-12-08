
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from '../utils/axiosHelper';
import { PhotoIcon } from '@heroicons/react/24/outline';

const Signup = () => {
    const navigate = useNavigate();
    const [departments, setDepartments] = useState([]);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'EMPLOYEE',
        // Extended fields
        employeeId: '',
        departmentId: '',
        position: '',
        salary: '',
        phone: '',
        address: '',
        joinDate: new Date().toISOString().split('T')[0]
    });

    const [profileImage, setProfileImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const res = await axios.get('/departments/public');
                if (res.data.success) setDepartments(res.data.data);
            } catch (err) { console.error("Failed to fetch departments", err); }
        };
        fetchDepartments();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileImage(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        try {
            const data = new FormData();
            // Append all simple fields
            Object.keys(formData).forEach(key => {
                if (key !== 'confirmPassword') data.append(key, formData[key]);
            });

            if (profileImage) {
                data.append('profileImage', profileImage);
            }

            // Using axios instance but need to handle multipart/form-data
            // The instance should auto-detect, but we can force header if needed.
            // Actually, axios handles it if data is FormData.

            const res = await axios.post('/auth/register', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (res.data.success) {
                navigate('/login');
            }
        } catch (err) {
            setError(err.response?.data?.error || "Registration failed");
        }
    };

    const showExtendedFields = ['EMPLOYEE', 'MANAGER', 'ADMIN'].includes(formData.role);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-black font-sans relative overflow-hidden py-10">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute bottom-[10%] right-[10%] w-[60%] h-[60%] rounded-full bg-indigo-600/20 blur-3xl animate-blob"></div>
                <div className="absolute top-[10%] left-[10%] w-[40%] h-[40%] rounded-full bg-purple-600/20 blur-3xl animate-blob animation-delay-2000"></div>
            </div>

            <div className="w-full max-w-4xl p-8 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl relative z-10 mx-4 flex flex-col md:flex-row gap-8">

                {/* Left Side: Header & Basic Info */}
                <div className="md:w-1/3 text-white">
                    <h2 className="text-3xl font-bold mb-2">Create Account</h2>
                    <p className="text-gray-400 text-sm mb-6">Join the team</p>

                    <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-600 rounded-xl hover:border-indigo-500 transition-colors cursor-pointer relative group">
                        <input type="file" onChange={handleFileChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        {previewUrl ? (
                            <img src={previewUrl} alt="Preview" className="w-32 h-32 rounded-full object-cover shadow-lg border-2 border-white" />
                        ) : (
                            <>
                                <PhotoIcon className="w-12 h-12 text-gray-400 group-hover:text-indigo-400 mb-2" />
                                <span className="text-sm text-gray-400 group-hover:text-indigo-400">Upload Photo</span>
                            </>
                        )}
                    </div>
                </div>

                {/* Right Side: Form */}
                <div className="md:w-2/3">
                    {error && (
                        <div className="p-4 mb-6 text-sm text-red-200 bg-red-500/20 border border-red-500/30 rounded-lg">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Account Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-300 ml-1">Full Name</label>
                                <input type="text" name="name" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.name} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-300 ml-1">Email</label>
                                <input type="email" name="email" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.email} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
                                <input type="password" name="password" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.password} onChange={handleChange} required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-300 ml-1">Confirm</label>
                                <input type="password" name="confirmPassword" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.confirmPassword} onChange={handleChange} required />
                            </div>
                        </div>

                        <div>
                            <label className="text-sm font-medium text-gray-300 ml-1">Role</label>
                            <select name="role" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.role} onChange={handleChange}>
                                <option value="EMPLOYEE">Employee</option>
                                <option value="MANAGER">Manager</option>
                                <option value="ADMIN">Admin</option>
                            </select>
                        </div>

                        {/* Extended Details */}
                        {showExtendedFields && (
                            <div className="pt-4 border-t border-white/10 mt-4 animate-fade-in">
                                <h3 className="text-white font-semibold mb-4">Employee Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* Department */}
                                    <div>
                                        <label className="text-sm font-medium text-gray-300 ml-1">Department</label>
                                        <select name="departmentId" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.departmentId} onChange={handleChange}>
                                            <option value="">Select Department</option>
                                            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-300 ml-1">Employee ID</label>
                                        <input type="text" name="employeeId" placeholder="EMP-001" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.employeeId} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-300 ml-1">Position</label>
                                        <input type="text" name="position" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.position} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-300 ml-1">Salary</label>
                                        <input type="number" name="salary" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.salary} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-300 ml-1">Phone</label>
                                        <input type="text" name="phone" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.phone} onChange={handleChange} />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-300 ml-1">Join Date</label>
                                        <input type="date" name="joinDate" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.joinDate} onChange={handleChange} />
                                    </div>
                                    <div className="col-span-full">
                                        <label className="text-sm font-medium text-gray-300 ml-1">Address</label>
                                        <input type="text" name="address" className="w-full px-4 py-2 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-white mt-1" value={formData.address} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-lg shadow-lg shadow-indigo-500/30 mt-6 transition-transform hover:-translate-y-0.5"
                        >
                            Register User
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-gray-400">
                            Already have an account?{' '}
                            <Link to="/login" className="text-indigo-400 hover:text-indigo-300">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Signup;
