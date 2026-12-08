import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheckIcon, UserGroupIcon, UserIcon, SparklesIcon } from '@heroicons/react/24/outline';

const DEMO_ACCOUNTS = [
    {
        role: 'Admin',
        email: 'admin@ems.com',
        password: 'admin',
        description: 'Full access & analytics',
        icon: ShieldCheckIcon,
        badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/30 hover:bg-purple-500/30',
    },
    {
        role: 'Manager',
        email: 'manager@ems.com',
        password: 'manager123',
        description: 'Team & leave approvals',
        icon: UserGroupIcon,
        badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/30 hover:bg-sky-500/30',
    },
    {
        role: 'Employee',
        email: 'employee@ems.com',
        password: 'employee123',
        description: 'Check-in & leave portal',
        icon: UserIcon,
        badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30 hover:bg-emerald-500/30',
    },
];

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const performLogin = async (targetEmail, targetPassword) => {
        setError(null);
        setSubmitting(true);
        try {
            const result = await login(targetEmail, targetPassword);
            if (result.success) {
                navigate('/');
            } else {
                setError(result.error);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await performLogin(email, password);
    };

    const handleDemoLogin = async (account) => {
        setEmail(account.email);
        setPassword(account.password);
        await performLogin(account.email, account.password);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-black font-sans relative overflow-hidden py-10 px-4">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-indigo-600/20 blur-3xl animate-blob"></div>
                <div className="absolute top-[30%] -right-[10%] w-[60%] h-[60%] rounded-full bg-purple-600/20 blur-3xl animate-blob animation-delay-2000"></div>
                <div className="absolute -bottom-[20%] left-[20%] w-[60%] h-[60%] rounded-full bg-pink-600/20 blur-3xl animate-blob animation-delay-4000"></div>
            </div>

            <div className="w-full max-w-md p-8 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl relative z-10">
                <div className="mb-6 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl mx-auto flex items-center justify-center shadow-lg shadow-indigo-500/30 mb-4 transform hover:scale-105 transition-transform duration-300">
                        <span className="text-3xl font-bold text-white">E</span>
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
                    <p className="text-gray-400 text-sm">Enter your credentials to access EMS Pro</p>
                </div>

                {error && (
                    <div className="p-4 mb-5 text-sm text-red-200 bg-red-500/20 border border-red-500/30 rounded-lg backdrop-blur-sm animate-shake">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1" htmlFor="email">
                            Email Address
                        </label>
                        <input
                            type="email"
                            id="email"
                            className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all duration-200 hover:bg-slate-900/70"
                            placeholder="name@company.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 ml-1" htmlFor="password">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-white placeholder-gray-500 transition-all duration-200 hover:bg-slate-900/70"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-lg shadow-lg shadow-indigo-500/30 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-900 transform transition-all duration-200 hover:-translate-y-0.5"
                    >
                        {submitting ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>

                {/* Portfolio One-Click Demo Access */}
                <div className="mt-6 pt-5 border-t border-white/15">
                    <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-3">
                        <SparklesIcon className="w-4 h-4" />
                        <span>Instant Portfolio Demo Login</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {DEMO_ACCOUNTS.map((account) => {
                            const IconComponent = account.icon;
                            return (
                                <button
                                    key={account.role}
                                    type="button"
                                    disabled={submitting}
                                    onClick={() => handleDemoLogin(account)}
                                    title={`${account.email} / ${account.password}`}
                                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all duration-200 disabled:opacity-50 ${account.badgeClass}`}
                                >
                                    <IconComponent className="w-5 h-5 mb-1" />
                                    <span className="text-xs font-bold">{account.role}</span>
                                    <span className="text-[10px] opacity-80 leading-tight text-center mt-0.5">
                                        {account.description}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <p className="text-[11px] text-center text-gray-400 mt-3">
                        Click any role above to explore the live demo instantly.
                    </p>
                </div>

                <div className="mt-5 text-center text-sm text-gray-400">
                    New here?{' '}
                    <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                        Create an account
                    </Link>
                </div>
            </div>

            <div className="mt-6 text-center text-xs text-gray-500 relative z-10">
                &copy; {new Date().getFullYear()} EMS Pro &mdash; Employee Management System.
            </div>
        </div>
    );
};

export default Login;
