// src/App.jsx
import { Toaster } from 'react-hot-toast';
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import MainLayout from './components/layout/MainLayout';
import { useAuthStore } from './store/authStore';
import PostDetailPage from './pages/PostDetailPage';
import ProfilePage from './pages/ProfilePage';
import RoomsPage from './pages/RoomsPage';
import ChatPage from './pages/ChatPage';
import ExplorePage from './pages/ExplorePage';
import SettingsPage from './pages/SettingsPage';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuthStore();
  if (!user) {
    return <Navigate to="/login" />;
  }
  // Wrap the protected pages with the MainLayout
  return <MainLayout>{children}</MainLayout>;
};

function App() {
  return (
    <BrowserRouter>
    <Toaster position="top-center" reverseOrder={false} />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        
        {/* Define routes that should use the MainLayout */}
        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        {/* Add placeholders for other routes */}
         <Route path="/profile/:username" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
         <Route path="/post/:postId" element={<ProtectedRoute><PostDetailPage /></ProtectedRoute>} />
          <Route path="/rooms" element={<ProtectedRoute><RoomsPage /></ProtectedRoute>} />
           <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
         <Route path="/rooms" element={<ProtectedRoute><RoomsPage /></ProtectedRoute>} />
        <Route path="/explore" element={<ProtectedRoute><ExplorePage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><div>Notifications Page</div></ProtectedRoute>} />
        <Route path="/messages" element={<ProtectedRoute><div>Messages Page</div></ProtectedRoute>} />
        <Route path="/profile/:username" element={<ProtectedRoute><div>Profile Page</div></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;