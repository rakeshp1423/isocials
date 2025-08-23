import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';
import CommentModal from './comment/CommentModal';
import { useAuthStore } from '../store/authStore';

// --- Custom SVG Icons based on your design ---
const HypeIcon = ({ isActive }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={isActive ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 11.5L12 2l-2.5 9.5L2 12l9.5 2.5L12 22l2.5-9.5L22 12z" />
  </svg>
);
const SpillIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.7 11.3c.6-2.5-1-5.1-3.5-5.8C15.1 5 13 6.3 12.1 8.2c-.4 1.1-.3 2.5.3 3.6 1.1 2.3 3.4 3.7 5.9 3.5.5 0 1-.1 1.4-.2zM4 20l8.5-8.5" />
    <path d="M13 12l-2.5 2.5" />
    <path d="M4 16l2-2" />
  </svg>
);
const SpreadIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3v12" />
    <path d="M18 9v12" />
    <path d="M6 21v-6a3 3 0 013-3h6a3 3 0 013 3v6" />
  </svg>
);

// --- API Mutation Functions ---
const toggleHype = (postId) => apiClient.post(`/posts/${postId}/reactions/`, { reaction_type: 'LIKE' });
const spreadWord = (postId) => apiClient.post(`/posts/${postId}/share/`);
const toggleFollow = (username) => apiClient.post(`/users/${username}/follow/`);

export default function PostCard({ post }) {
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const { user: currentUser } = useAuthStore();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  if (!post) {
    return null; // Add a guard clause to prevent rendering if post is undefined
  }
  
  const postDate = new Date(post.created_at).toLocaleString();

  const invalidateQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['feed'] });
    queryClient.invalidateQueries({ queryKey: ['post', post.id] });
    queryClient.invalidateQueries({ queryKey: ['profile', post.author.username] });
  };

  const hypeMutation = useMutation({ mutationFn: toggleHype, onSuccess: invalidateQueries });
  const spreadMutation = useMutation({ mutationFn: spreadWord, onSuccess: invalidateQueries });
  const followMutation = useMutation({ mutationFn: toggleFollow, onSuccess: invalidateQueries });

  const handleActionClick = (e, mutation, param) => {
    e.preventDefault();
    e.stopPropagation();
    mutation.mutate(param);
  };

  const handleCardClick = () => {
    navigate(`/post/${post.id}`);
  };

  const commentCount = post.comments.length;
  const reactionCount = post.reactions.reduce((acc, r) => acc + r.count, 0);
  const isHyped = post.is_hyped;
  const isSupporting = post.author.is_following;

  return (
    <>
      <div onClick={handleCardClick} className="block p-4 border-b border-gray-200 bg-gray-50 dark:bg-black dark:border-gray-800 cursor-pointer">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Link to={`/profile/${post.author.username}`} onClick={(e) => e.stopPropagation()} className="flex-shrink-0">
              <div className="w-12 h-12 bg-gray-800 rounded-full">
                {post.author.profile_picture && <img src={post.author.profile_picture} alt={post.author.username} className="w-full h-full object-cover rounded-full" />}
              </div>
            </Link>
            <div className="ml-4">
              <Link to={`/profile/${post.author.username}`} onClick={(e) => e.stopPropagation()} className="font-bold hover:underline">{post.author.username}</Link>
              <p className="text-sm text-gray-500">{postDate}</p>
            </div>
          </div>
          {currentUser?.username !== post.author.username && (
            <button 
              onClick={(e) => handleActionClick(e, followMutation, post.author.username)} 
              className={`px-4 py-2 text-sm font-bold text-white rounded-full ${isSupporting ? 'bg-gray-600' : 'bg-gradient-to-r from-purple-500 to-pink-500'}`}
            >
              {isSupporting ? 'Supporting' : 'Support'}
            </button>
          )}
        </div>

        <p className="my-4 whitespace-pre-wrap">{post.content}</p>
        
        {post.media_file && (
          <div className="mt-3 mb-2 aspect-video w-full overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-800">
            {post.media_type === 'IMAGE' ? (
              <img src={post.media_file} alt="Post media" className="w-full h-full object-cover" />
            ) : post.media_type === 'VIDEO' ? (
              <video src={post.media_file} controls className="w-full h-full object-cover" />
            ) : post.media_type === 'AUDIO' ? (
              <div className="p-4 flex items-center justify-center h-full">
                <audio src={post.media_file} controls className="w-full" />
              </div>
            ) : null}
          </div>
        )}
        
        <div className="flex items-center gap-6 text-sm text-gray-600">
          <button onClick={(e) => handleActionClick(e, hypeMutation, post.id)} className={`flex items-center gap-2 hover:text-pink-500 ${isHyped ? 'text-pink-500' : ''}`}>
            <HypeIcon isActive={isHyped} />
            <span>{reactionCount} Hypes</span>
          </button>
          <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsCommentModalOpen(true); }} className="flex items-center gap-2 hover:text-blue-500">
            <SpillIcon />
            <span>{commentCount} Spills</span>
          </button>
          <button onClick={(e) => handleActionClick(e, spreadMutation, post.id)} className="flex items-center gap-2 hover:text-green-500">
            <SpreadIcon />
            <span>{post.share_count} Spread Words</span>
          </button>
        </div>
      </div>
      
      <CommentModal post={post} open={isCommentModalOpen} onOpenChange={setIsCommentModalOpen} />
    </>
  );
}