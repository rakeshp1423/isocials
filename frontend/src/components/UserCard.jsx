// src/components/UserCard.jsx

import React from 'react';
import { Link } from 'react-router-dom';
// We'll add the follow button logic later if needed, for now it's just a link
export default function UserCard({ user }) {
    return (
        <div className="flex items-center justify-between p-4 bg-white border rounded-lg">
            <Link to={`/profile/${user.username}`} className="flex items-center">
                <div className="w-12 h-12 bg-gray-300 rounded-full">
                    {user.profile_picture && <img src={user.profile_picture} alt={user.username} className="w-full h-full object-cover rounded-full" />}
                </div>
                <div className="ml-4">
                    <p className="font-bold hover:underline">@{user.username}</p>
                    <p className="text-sm text-gray-600">{user.bio?.substring(0, 40) || ''}{user.bio?.length > 40 ? '...' : ''}</p>
                </div>
            </Link>
            {/* We can add a follow button here later */}
        </div>
    );
}