// src/pages/PostDetailPage.jsx

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';
import { ArrowLeft } from 'lucide-react';
import Comment from '../components/comment/Comment';
import CommentInput from '../components/comment/CommentInput';

const fetchPost = async (postId) => {
  const { data } = await apiClient.get(`/posts/${postId}/`);
  return data;
};

export default function PostDetailPage() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { data: post, isLoading, isError, error } = useQuery({
    queryKey: ['post', postId],
    queryFn: () => fetchPost(postId),
  });

  const postDate = post ? new Date(post.created_at).toLocaleString() : '';

  return (
    <div>
      {/* Page Header */}
      <header className="sticky top-0 z-10 flex items-center p-4 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <button onClick={() => navigate(-1)} className="p-2 mr-4 rounded-full hover:bg-gray-200">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">Post</h1>
      </header>

      {isLoading && <div className="p-4 text-center">Loading post...</div>}
      {isError && <div className="p-4 text-center text-red-500">Error: {error.message}</div>}
      
      {post && (
        <div>
          {/* Main Post Content */}
          <div className="p-4 border-b border-gray-200">
            <p className="text-sm text-gray-600">
              Posted by <strong>{post.author.username}</strong> on {postDate}
            </p>
            <p className="my-4 text-xl whitespace-pre-wrap">{post.content}</p>
            {post.media_file && (
              <img src={post.media_file} alt="Post media" className="rounded-lg max-w-full h-auto" />
            )}
          </div>

          {/* Comment Input */}
          <CommentInput postId={post.id} />
          
          {/* Comment Thread */}
          <div>
            {post.comments.map(comment => <Comment key={comment.id} comment={comment} />)}
          </div>
        </div>
      )}
    </div>
  );
}