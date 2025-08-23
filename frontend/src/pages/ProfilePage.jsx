// src/pages/ProfilePage.jsx

import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';
import { ArrowLeft } from 'lucide-react';
import PostCard from '../components/PostCard';
import { useAuthStore } from '../store/authStore';

const fetchUserProfile = async (username) => {
  const { data } = await apiClient.get(`/users/${username}/`);
  return data;
};

const fetchUserPosts = async (username) => {
  // This is inefficient and should be replaced with a dedicated backend endpoint
  const { data } = await apiClient.get('/posts/');
  return data.filter(post => post.author.username === username);
};

// Simplified mutation function - no need to pass the token
const toggleFollow = async (username) => {
    const { data } = await apiClient.post(`/users/${username}/follow/`);
    return data;
};

export default function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: profile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => fetchUserProfile(username),
  });

  const { data: posts, isLoading: isLoadingPosts } = useQuery({
    queryKey: ['userPosts', username],
    queryFn: () => fetchUserPosts(username),
  });
  
  const followMutation = useMutation({
      mutationFn: toggleFollow,
      onSuccess: () => {
          // Refetch profile data to update follow counts and button state
          queryClient.invalidateQueries({ queryKey: ['profile', username] });
      }
  });

  const handleFollowClick = () => {
      // No need to pass token here, interceptor handles it
      followMutation.mutate(username);
  };
  
  const isLoading = isLoadingProfile || isLoadingPosts;

  const followButtonText = () => {
      if (followMutation.isPending) return '...';
      return profile?.is_following ? 'Unfollow' : 'Follow';
  };

  return (
    <div>
      <header className="sticky top-0 z-10 flex items-center p-4 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="p-2 mr-4 rounded-full hover:bg-gray-200">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold">{username}</h1>
          <p className="text-sm text-gray-500">{posts ? `${posts.length} posts` : ''}</p>
        </div>
      </header>
      
      {isLoading && <div className="p-4 text-center">Loading profile...</div>}

      {profile && (
        <div>
          <div className="h-48 bg-gray-300">
            {profile.banner_image && <img src={profile.banner_image} alt="Banner" className="w-full h-full object-cover" />}
          </div>
          
          <div className="p-4 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <div className="w-24 h-24 -mt-16 bg-white border-4 border-white rounded-full">
                {profile.profile_picture && <img src={profile.profile_picture} alt="Profile" className="w-full h-full object-cover rounded-full" />}
              </div>
              
              {currentUser?.username === username ? (
                <Link to="/settings" className="px-4 py-2 font-bold border border-gray-300 rounded-full h-fit hover:bg-gray-100">
                  Edit profile
                </Link>
              ) : (
                <button onClick={handleFollowClick} disabled={followMutation.isPending} className="px-4 py-2 font-bold bg-black text-white rounded-full h-fit hover:bg-gray-800 disabled:bg-gray-400">
                  {followButtonText()}
                </button>
              )}
            </div>
            <h2 className="mt-2 text-xl font-bold">@{profile.username}</h2>
            <p className="mt-2 text-gray-600">{profile.bio || 'This user has no bio yet.'}</p>
            
            <div className="flex gap-4 mt-4 text-sm text-gray-600">
              <span><strong>{profile.following_count}</strong> Supporting</span>
              <span><strong>{profile.followers_count}</strong> Connections</span>
            </div>
          </div>
          
          <div>
            {posts && posts.map((post) => <PostCard key={post.id} post={post} />)}
            {posts && posts.length === 0 && <div className="p-4 text-center text-gray-500">This user hasn't posted anything yet.</div>}
          </div>
        </div>
      )}
    </div>
  );
}