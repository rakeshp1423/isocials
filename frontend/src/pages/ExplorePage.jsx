// src/pages/ExplorePage.jsx

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';
import PostCard from '../components/PostCard';
import UserCard from '../components/UserCard';

const fetchSuggestions = async () => {
    const { data } = await apiClient.get('/users/suggestions/');
    return data;
};

const fetchAllPosts = async () => {
    const { data } = await apiClient.get('/posts/');
    return data;
};

export default function ExplorePage() {
    const { data: suggestedUsers, isLoading: isLoadingUsers } = useQuery({
        queryKey: ['suggestions'],
        queryFn: fetchSuggestions,
    });

    const { data: allPosts, isLoading: isLoadingPosts } = useQuery({
        queryKey: ['allPosts'],
        queryFn: fetchAllPosts,
    });

    return (
        <div>
            <header className="sticky top-0 z-10 p-4 bg-white/80 backdrop-blur-md border-b border-gray-200">
                <h1 className="text-xl font-bold">Explore</h1>
            </header>

            <div className="p-4 border-b border-gray-200">
                <h2 className="text-lg font-bold mb-4">Who to Support</h2>
                {isLoadingUsers && <p>Loading suggestions...</p>}
                <div className="space-y-3">
                    {Array.isArray(suggestedUsers) && suggestedUsers.map(user => <UserCard key={user.id} user={user} />)}
                </div>
            </div>

            <div>
                <h2 className="text-lg font-bold p-4">Recent Posts</h2>
                {isLoadingPosts && <p className="p-4">Loading posts...</p>}
                {Array.isArray(allPosts) && allPosts.map(post => <PostCard key={post.id} post={post} />)}
            </div>
        </div>
    );
}