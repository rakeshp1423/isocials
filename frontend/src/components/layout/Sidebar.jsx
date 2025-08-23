import React from 'react';
import { NavLink as RouterNavLink, useNavigate } from 'react-router-dom';
import { Home, Hash, Bell, Mail, User, LogOut, Settings, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useTheme } from '../../hooks/useTheme';

// Custom NavLink component with gradient hover effect
const NavLink = ({ to, icon: Icon, text }) => (
  <RouterNavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center p-3 my-1 text-xl rounded-full w-fit transition-colors duration-200 group
       dark:text-gray-200
       ${isActive ? 'font-bold' : ''}
       hover:bg-gradient-to-r hover:from-purple-400 hover:to-pink-500 hover:text-white`
    }
  >
    <Icon size={26} strokeWidth={2.5} />
    <span className="ml-5 hidden xl:inline">{text}</span>
  </RouterNavLink>
);

// Animated Gradient "iHype" Logo
const Logo = () => (
  <div className="p-3 my-1">
    <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600 animate-gradient-xy">
      iHype
    </h1>
  </div>
);

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="w-[88px] xl:w-[275px] flex-shrink-0 px-2">
      <div className="sticky top-0 flex flex-col justify-between h-screen py-2">
        <div>
          <Logo />
          <nav>
            <NavLink to="/" icon={Home} text="Home" />
            <NavLink to="/explore" icon={Hash} text="Explore" />
            <NavLink to="/notifications" icon={Bell} text="Notifications" />
            <NavLink to="/rooms" icon={Mail} text="Rooms" />
            <NavLink to={`/profile/${user?.username}`} icon={User} text="Profile" />
          </nav>
        </div>

        <div className="mb-2">
          {/* Settings and Theme Toggle Buttons */}
          <div className="flex flex-col items-center xl:items-start">
             <button className="flex items-center p-3 my-1 text-xl rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 w-fit">
                <Settings size={26} />
                <span className="ml-5 hidden xl:inline">Settings</span>
             </button>
             <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="flex items-center p-3 my-1 text-xl rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 w-fit">
                {theme === 'light' ? <Moon size={26} /> : <Sun size={26} />}
                <span className="ml-5 hidden xl:inline">Theme</span>
             </button>
          </div>
        
          {/* User Profile / Logout Button */}
          <button onClick={handleLogout} className="flex items-center w-full p-3 mt-4 text-left rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
            <div className="w-10 h-10 bg-gray-300 rounded-full flex-shrink-0">
              {user?.profile_picture && 
                <img src={user.profile_picture} alt={user.username} className="w-full h-full object-cover rounded-full" />
              }
            </div>
            <div className="ml-3 leading-5 hidden xl:inline">
              <p className="font-bold">{user?.username}</p>
              <p className="text-sm text-gray-500">@{user?.username}</p>
            </div>
            <LogOut size={20} className="ml-auto text-gray-600 hidden xl:inline" />
          </button>
        </div>
      </div>
    </div>
  );
}