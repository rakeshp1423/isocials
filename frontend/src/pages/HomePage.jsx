// src/pages/HomePage.jsx

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';
import PostCard from '../components/PostCard';
import CreatePostInput from '../components/CreatePostInput';
import { useAuthStore } from '../store/authStore';

// Simplified fetch function
const fetchFeed = async () => {
  const { data } = await apiClient.get('/feed/');
  return data;
};

export default function HomePage() {
  const { user, logout } = useAuthStore();
  
  const { data: posts, isLoading, isError, error } = useQuery({
    queryKey: ['feed'],
    queryFn: fetchFeed, // No need to pass token here
  });

  return (
    <div>
      <header className="sticky top-0 z-10 p-4 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <h1 className="text-xl font-bold">Home</h1>
      </header>
      
      <CreatePostInput />

      <div>
        {isLoading && <div className="p-4 text-center">Loading feed...</div>}
        {isError && <div className="p-4 text-center text-red-500">Error: {error.message}</div>}
        
        {posts && posts.length > 0 ? (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          !isLoading && (
            <div className="p-8 text-center bg-white border-t border-gray-200">
              <h2 className="text-lg font-semibold">Your feed is empty!</h2>
              <p className="text-gray-600">Follow some users to see their posts here.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}