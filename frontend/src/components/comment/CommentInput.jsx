// src/components/comment/CommentInput.jsx

import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../lib/apiClient';
import { useAuthStore } from '../../store/authStore';

const addComment = async ({ postId, content }) => {
  const { data } = await apiClient.post(`/posts/${postId}/comments/`, { content });
  return data;
};

export default function CommentInput({ postId }) {
  const [content, setContent] = useState('');
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: addComment,
    onSuccess: () => {
      setContent('');
      // Refetch the specific post to show the new comment
      queryClient.invalidateQueries(['post', postId]);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    mutation.mutate({ postId, content });
  };

  return (
    <div className="p-4 border-t border-gray-200">
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full p-2 border rounded-md"
          placeholder="Post your reply"
          rows="3"
        />
        <div className="flex justify-end mt-2">
          <button type="submit" disabled={mutation.isPending} className="px-4 py-2 font-bold text-white bg-blue-500 rounded-full hover:bg-blue-600 disabled:bg-blue-300">
            {mutation.isPending ? 'Replying...' : 'Reply'}
          </button>
        </div>
      </form>
    </div>
  );
}