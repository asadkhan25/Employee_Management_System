import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-lg transition-all duration-300 focus:outline-none 
            bg-gray-100 text-gray-600 hover:bg-gray-200
            dark:bg-slate-800 dark:text-yellow-400 dark:hover:bg-slate-700
            dark:hover:text-yellow-300 dark:shadow-[0_0_15px_rgba(250,204,21,0.3)]"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-label="Toggle Theme"
        >
            {theme === 'light' ? (
                <MoonIcon className="w-5 h-5 text-indigo-600" />
            ) : (
                <SunIcon className="w-5 h-5" />
            )}
        </button>
    );
};

export default ThemeToggle;
