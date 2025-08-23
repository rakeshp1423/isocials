// src/components/CreatePostInput.jsx

import React, { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../lib/apiClient';
import { useAuthStore } from '../store/authStore';
import TextareaAutosize from 'react-textarea-autosize';
import { Image as ImageIcon, ListOrdered, Smile, X } from 'lucide-react';

const createPost = async (formData) => {
  const { data } = await apiClient.post('/posts/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export default function CreatePostInput() {
  const { user } = useAuthStore();
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      setContent('');
      setMediaFile(null);
      setPreviewUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      queryClient.invalidateQueries({ queryKey: ['feed'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() && !mediaFile) return;

    const formData = new FormData();
    formData.append('content', content);
    if (mediaFile) {
      formData.append('media_file', mediaFile);
      formData.append('media_type', 'IMAGE');
    }
    mutation.mutate(formData);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMediaFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeMedia = () => {
    setMediaFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex gap-4 p-4 border-b border-gray-200 dark:border-gray-800">
      <div className="w-12 h-12 flex-shrink-0">
        <div className="w-full h-full bg-gray-300 rounded-full">
            {user?.profile_picture && 
              <img src={user.profile_picture} alt={user.username} className="w-full h-full object-cover rounded-full" />
            }
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-grow">
        <TextareaAutosize
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full p-2 text-lg bg-transparent border-none focus:ring-0 resize-none placeholder-gray-500"
          placeholder="What's happening?"
          minRows={1}
          maxRows={15}
        />
        
        {previewUrl && (
          <div className="relative mt-2">
            <button type="button" onClick={removeMedia} className="absolute top-2 right-2 p-1 bg-black/60 text-white rounded-full hover:bg-black/80">
              <X size={18} />
            </button>
            <img src={previewUrl} alt="Preview" className="rounded-2xl max-w-full h-auto" />
          </div>
        )}

        <div className="flex items-center justify-between mt-2">
          <div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*,video/*,audio/*"
            />
            <button 
              type="button" 
              onClick={() => fileInputRef.current.click()}
              className="p-2 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800"
              title="Attach media"
            >
              <ImageIcon size={20} />
            </button>
            <button type="button" className="p-2 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800" title="Create poll (coming soon)">
              <ListOrdered size={20} />
            </button>
             <button type="button" className="p-2 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800" title="Add emoji (coming soon)">
              <Smile size={20} />
            </button>
          </div>
          <button 
            type="submit" 
            disabled={mutation.isPending || (!content.trim() && !mediaFile)} 
            className="px-6 py-2 font-bold text-white bg-blue-500 rounded-full hover:bg-blue-600 disabled:opacity-50"
          >
            {mutation.isPending ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
}