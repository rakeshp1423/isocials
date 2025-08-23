// src/pages/RoomsPage.jsx

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import apiClient from '../lib/apiClient';
import { useAuthStore } from '../store/authStore';

const fetchRooms = async (token) => {
  const { data } = await apiClient.get('/rooms/', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
};

const createRoom = async ({ name, token }) => {
    const { data } = await apiClient.post('/rooms/', { name }, {
        headers: { Authorization: `Bearer ${token}` },
    });
    return data;
};

export default function RoomsPage() {
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();
  const [newRoomName, setNewRoomName] = useState('');

  const { data: rooms, isLoading } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => fetchRooms(accessToken),
  });

  const mutation = useMutation({
      mutationFn: createRoom,
      onSuccess: () => {
          setNewRoomName('');
          queryClient.invalidateQueries(['rooms']);
      },
  });

  const handleCreateRoom = (e) => {
      e.preventDefault();
      if (!newRoomName.trim()) return;
      mutation.mutate({ name: newRoomName, token: accessToken });
  };

  return (
    <div>
      <header className="sticky top-0 z-10 p-4 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <h1 className="text-xl font-bold">Chat Rooms</h1>
      </header>
      
      <div className="p-4">
        <form onSubmit={handleCreateRoom} className="flex gap-2 mb-6">
          <input 
            type="text"
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
            placeholder="New room name"
            className="flex-grow px-3 py-2 border rounded-md"
          />
          <button type="submit" disabled={mutation.isPending} className="px-4 py-2 font-bold text-white bg-blue-500 rounded-md hover:bg-blue-600 disabled:bg-gray-400">
            {mutation.isPending ? 'Creating...' : 'Create'}
          </button>
        </form>

        <div className="space-y-3">
          {isLoading && <p>Loading rooms...</p>}
          {rooms && rooms.map(room => (
            <Link to={`/rooms/${room.id}`} key={room.id} className="block p-4 bg-white border rounded-lg shadow-sm hover:bg-gray-50">
              <h2 className="font-bold">{room.name}</h2>
              <p className="text-sm text-gray-500">{room.members.length} members</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}