// src/components/comment/Comment.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { ThumbsUp } from 'lucide-react';
// We'll add the mutation logic later, for now, we'll just display

export default function Comment({ comment }) {
  const commentDate = new Date(comment.created_at).toLocaleString();
  const reactionCount = comment.reactions?.reduce((acc, r) => acc + r.count, 0) || 0;

  return (
    <div className="flex gap-3 p-4 border-t border-gray-200 dark:border-gray-800">
      <Link to={`/profile/${comment.author.username}`}>
        <div className="w-10 h-10 bg-gray-300 rounded-full flex-shrink-0">
          {comment.author.profile_picture && 
            <img src={comment.author.profile_picture} alt={comment.author.username} className="w-full h-full object-cover rounded-full" />
          }
        </div>
      </Link>
      <div className="w-full">
        <p className="text-sm">
          <Link to={`/profile/${comment.author.username}`} className="font-bold hover:underline">
            {comment.author.username}
          </Link>
          <span className="text-xs text-gray-500 ml-2">{commentDate}</span>
        </p>
        <p className="mt-1 whitespace-pre-wrap">{comment.content}</p>
        
        {/* Action buttons for comments */}
        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
          <button className={`flex items-center gap-1 hover:text-pink-500 ${comment.is_hyped ? 'text-pink-500' : ''}`}>
            <ThumbsUp size={14} />
            <span>{reactionCount > 0 && reactionCount} Hype</span>
          </button>
        </div>

        {/* Render replies recursively */}
        {comment.replies && (
          <div className="mt-4 space-y-4">
            {comment.replies.map(reply => <Comment key={reply.id} comment={reply} />)}
          </div>
        )}
      </div>
    </div>
  );
}