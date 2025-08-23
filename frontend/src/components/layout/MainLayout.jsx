import React from 'react';
import Sidebar from './Sidebar';

export default function MainLayout({ children }) {
  return (
    // Add dark mode classes for background colors and text
    <div className="flex container mx-auto min-h-screen bg-white dark:bg-black text-black dark:text-gray-100">
      <Sidebar />
      {/* Add dark mode class for the borders */}
      <main className="flex-grow border-x border-gray-200 dark:border-gray-800" style={{ flexBasis: '600px', flexShrink: 0 }}>
        {children}
      </main>
      <aside className="w-[350px] p-6 hidden lg:block">
        {/* Widgets and "Who to follow" will go here later */}
        <div className="p-4 bg-gray-100 dark:bg-gray-900 rounded-lg">
          <h2 className="font-bold">What's Happening</h2>
          {/* Placeholder content */}
        </div>
      </aside>
    </div>
  );
}