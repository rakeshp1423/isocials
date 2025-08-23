// src/components/DarkModeToggle.jsx

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

export default function DarkModeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center p-3 my-1 text-xl rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 w-fit transition-colors duration-200"
    >
      {theme === 'light' ? <Moon size={26} /> : <Sun size={26} />}
      <span className="ml-5 hidden xl:inline">
        {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
      </span>
    </button>
  );
}