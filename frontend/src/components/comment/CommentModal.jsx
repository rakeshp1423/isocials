// src/components/comment/CommentModal.jsx

import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../../lib/apiClient';
import Comment from './Comment';
import CommentInput from './CommentInput';

const fetchPost = async (postId) => {
  if (!postId) return null;
  const { data } = await apiClient.get(`/posts/${postId}/`);
  return data;
};

export default function CommentModal({ post, open, onOpenChange }) {
  const { data: fullPost, isLoading } = useQuery({
    queryKey: ['post', post.id],
    queryFn: () => fetchPost(post.id),
    enabled: open, // Only fetch the post when the modal is open
  });

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-[90vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white p-6 shadow-lg">
          <Dialog.Title className="text-lg font-bold">Spill on @{post.author.username}'s post</Dialog.Title>
          <div className="my-4 border-t border-b py-2">
            <p className="whitespace-pre-wrap">{post.content}</p>
          </div>
          
          <div className="max-h-[50vh] overflow-y-auto">
            <CommentInput postId={post.id} />
            {isLoading && <p>Loading comments...</p>}
            {fullPost?.comments.map(comment => (
              <Comment key={comment.id} comment={comment} />
            ))}
          </div>

          <Dialog.Close className="absolute top-4 right-4 rounded-full p-1 hover:bg-gray-200">
            <X size={20} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}