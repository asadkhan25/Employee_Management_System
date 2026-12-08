import React, { useEffect, useState, useRef } from 'react';
import axios, { resolveAssetUrl } from '../utils/axiosHelper';
import { useAuth } from '../context/AuthContext';
import {
    UserCircleIcon,
    EnvelopeIcon,
    BriefcaseIcon,
    BuildingOfficeIcon,
    PhoneIcon,
    MapPinIcon,
    CalendarDaysIcon,
    CurrencyDollarIcon,
    CameraIcon,
    LinkIcon
} from '@heroicons/react/24/outline';

const Profile = () => {
    const { user, verifyUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [uploadingBanner, setUploadingBanner] = useState(false);

    const bannerInputRef = useRef(null);
    const avatarInputRef = useRef(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get('/employees/profile');
                if (res.data.success) {
                    setProfile(res.data.data);
                }
            } catch (err) {
                console.error("Profile fetch error", err);
                setError('Failed to load detailed profile information.');
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchProfile();
        }
    }, [user]);

    const handleBannerChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        await performUpload('/employees/profile/banner', 'banner', file, 'banner');
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        await performUpload('/employees/profile/avatar', 'avatar', file, 'avatar');
    };

    const performUpload = async (endpoint, key, file, stateField) => {
        setUploadingBanner(true);
        try {
            const formData = new FormData();
            formData.append(key, file);
            const res = await axios.post(endpoint, formData);
            if (res.data.success) {
                updateProfileState(stateField, res.data[stateField]);
            }
        } catch (err) {
            console.error("File upload error", err);
            alert(err.response?.data?.error || "File upload failed");
        } finally {
            setUploadingBanner(false);
        }
    };

    // --- REWRITTEN URL LOGIC ---
    const handleBannerUrl = async () => {
        const url = prompt("Enter Banner Image URL:");
        if (!url) return;
        await performUrlUpdate('/employees/profile/banner/url', { bannerUrl: url }, 'banner');
    }

    const handleAvatarUrl = async () => {
        const url = prompt("Enter Avatar Image URL:");
        if (!url) return;
        await performUrlUpdate('/employees/profile/avatar/url', { avatarUrl: url }, 'avatar');
    }

    const performUrlUpdate = async (endpoint, body, stateField) => {
        setUploadingBanner(true);
        try {
            const res = await axios.put(endpoint, body);
            if (res.data.success) {
                updateProfileState(stateField, res.data[stateField]);
            }
        } catch (err) {
            console.error("URL update error", err);
            alert(err.response?.data?.error || "URL update failed");
        } finally {
            setUploadingBanner(false);
        }
    }

    const updateProfileState = async (field, value) => {
        if (profile) {
            setProfile(prev => ({
                ...prev,
                user: { ...prev.user, [field]: value }
            }));
            await verifyUser();
        }
    }

    if (loading) return (
        <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );

    const displayUser = profile?.user || user;
    const empDetails = profile || {};
    const bannerUrl = displayUser?.banner;

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            {error && (
                <div className="p-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl dark:bg-red-900/20 dark:text-red-300 dark:border-red-800/50">
                    {error}
                </div>
            )}
            {/* Header Card */}
            <div className="relative bg-white dark:bg-[#0f172a]/90 dark:backdrop-blur-sm rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-slate-700/50 group/banner">
                {/* Banner Image or Gradient */}
                {/* Banner Image or Gradient */}
                <div className="h-64 w-full relative">
                    {bannerUrl ? (
                        <img
                            src={resolveAssetUrl(bannerUrl)}
                            alt="Profile Banner"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-center"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"></div>
                    )}

                    {/* Banner Upload Buttons */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover/banner:opacity-100 transition-opacity flex gap-2">
                        <input
                            type="file"
                            ref={bannerInputRef}
                            onChange={handleBannerChange}
                            accept="image/*"
                            className="hidden"
                        />
                        <button
                            onClick={() => bannerInputRef.current?.click()}
                            title="Upload Banner Photo"
                            disabled={uploadingBanner}
                            className="flex items-center justify-center bg-black/40 hover:bg-black/60 text-white rounded-full p-2 backdrop-blur-sm transition-all shadow-sm"
                        >
                            <CameraIcon className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleBannerUrl}
                            title="Paste Banner Link"
                            disabled={uploadingBanner}
                            className="flex items-center justify-center bg-black/40 hover:bg-black/60 text-white rounded-full p-2 backdrop-blur-sm transition-all shadow-sm"
                        >
                            <LinkIcon className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-20 mb-6">
                        <div className="flex items-end gap-6">
                            {/* Avatar Section */}
                            <div className="relative group/avatar">
                                <div className="p-1 bg-white dark:bg-slate-800 rounded-full relative overflow-hidden shadow-2xl">
                                    {displayUser?.avatar ? (
                                        <img
                                            src={resolveAssetUrl(displayUser.avatar)}
                                            alt="Profile"
                                            referrerPolicy="no-referrer"
                                            className="w-40 h-40 rounded-full object-cover border-4 border-white dark:border-slate-800"
                                        />
                                    ) : (
                                        <div className="w-40 h-40 rounded-full bg-indigo-50 dark:bg-indigo-900/50 flex items-center justify-center text-4xl font-bold text-indigo-600 dark:text-indigo-400 border-4 border-white dark:border-slate-800">
                                            {displayUser?.name?.[0]?.toUpperCase()}
                                        </div>
                                    )}

                                    {/* Avatar Upload Overlay */}
                                    <div className="absolute inset-0 rounded-full flex items-center justify-center gap-2 bg-black/40 opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                                        <input
                                            type="file"
                                            ref={avatarInputRef}
                                            onChange={handleAvatarChange}
                                            accept="image/*"
                                            className="hidden"
                                        />
                                        <button
                                            onClick={() => avatarInputRef.current?.click()}
                                            title="Upload Profile Photo"
                                            className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-sm transition-all"
                                        >
                                            <CameraIcon className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={handleAvatarUrl}
                                            title="Paste Profile Link"
                                            className="p-2 bg-white/20 hover:bg-white/40 rounded-full text-white backdrop-blur-sm transition-all"
                                        >
                                            <LinkIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="mb-2">
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-off-white text-glow">{displayUser?.name}</h1>
                                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 font-medium">
                                    <span className="capitalize px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-sm border border-indigo-100 dark:border-indigo-800">
                                        {displayUser?.role}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
                        {/* Personal Information */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-700 pb-2">Contact Information</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                    <EnvelopeIcon className="w-5 h-5 text-indigo-500" />
                                    <span>{displayUser?.email}</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                    <PhoneIcon className="w-5 h-5 text-indigo-500" />
                                    <span>{empDetails.phone || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                    <MapPinIcon className="w-5 h-5 text-indigo-500" />
                                    <span>{empDetails.address || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Professional Details */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-slate-700 pb-2">Employment Details</h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                    <BriefcaseIcon className="w-5 h-5 text-purple-500" />
                                    <div>
                                        <p className="text-sm text-gray-400">Position</p>
                                        <p className="font-medium">{empDetails.position || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                    <BuildingOfficeIcon className="w-5 h-5 text-purple-500" />
                                    <div>
                                        <p className="text-sm text-gray-400">Department</p>
                                        <p className="font-medium">{empDetails.department?.name || 'Unassigned'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                    <CalendarDaysIcon className="w-5 h-5 text-purple-500" />
                                    <div>
                                        <p className="text-sm text-gray-400">Joined Date</p>
                                        <p className="font-medium">
                                            {empDetails.joinDate ? new Date(empDetails.joinDate).toLocaleDateString() : 'N/A'}
                                        </p>
                                    </div>
                                </div>
                                {(user?.role === 'ADMIN' || user?.id === empDetails.userId) && (
                                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                                        <CurrencyDollarIcon className="w-5 h-5 text-green-500" />
                                        <div>
                                            <p className="text-sm text-gray-400">Salary</p>
                                            <p className="font-medium">${empDetails.salary || '0'}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
