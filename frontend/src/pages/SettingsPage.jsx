import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import apiClient from '../lib/apiClient';
import { useAuthStore } from '../store/authStore';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import toast from 'react-hot-toast';

const updateProfile = async (formData) => {
    const { data } = await apiClient.patch('/users/me/update/', formData, {
        headers: { 
            'Content-Type': 'multipart/form-data'
        },
    });
    return data;
};

// Function to get the cropped image data as a Blob
function getCroppedImg(image, crop) {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = crop.width;
    canvas.height = crop.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
        image,
        crop.x * scaleX,
        crop.y * scaleY,
        crop.width * scaleX,
        crop.height * scaleY,
        0,
        0,
        crop.width,
        crop.height
    );

    return new Promise((resolve) => {
        canvas.toBlob((blob) => {
            resolve(blob);
        }, 'image/jpeg');
    });
}

export default function SettingsPage() {
    const { user, setUser } = useAuthStore();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    
    const [bio, setBio] = useState(user?.bio || '');
    
    // State for the cropping modal/view
    const [imgSrc, setImgSrc] = useState('');
    const [crop, setCrop] = useState();
    const [imageElement, setImageElement] = useState(null);
    const [croppingField, setCroppingField] = useState(null);

    // State to hold the final cropped files for submission
    const [profilePicFile, setProfilePicFile] = useState(null);
    const [bannerFile, setBannerFile] = useState(null);

    const mutation = useMutation({
        mutationFn: updateProfile,
        onSuccess: (data) => {
            // Use the fresh 'data' object from the API response
            if (data && data.username) {
                setUser(data);
                queryClient.invalidateQueries({ queryKey: ['profile', data.username] });
                
                toast.success('Profile updated successfully!');
                setTimeout(() => {
                    navigate(`/profile/${data.username}`);
                }, 1000);
            } else {
                toast.error('Profile updated, but failed to refresh data.');
            }
        },
        onError: () => {
            toast.error('Failed to update profile.');
        }
    });

    const onSelectFile = (e, field) => {
        if (e.target.files && e.target.files.length > 0) {
            setCroppingField(field);
            const reader = new FileReader();
            reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const onImageLoad = (e) => {
        setImageElement(e.currentTarget);
        const { width, height } = e.currentTarget;
        const aspect = croppingField === 'profile' ? 1 : 3;
        const newCrop = centerCrop(
            makeAspectCrop({ unit: '%', width: 90 }, aspect, width, height),
            width,
            height
        );
        setCrop(newCrop);
    };
    
    const handleCropComplete = async () => {
        if (imageElement && crop?.width && crop?.height) {
            const croppedBlob = await getCroppedImg(imageElement, crop);
            if (croppingField === 'profile') {
                setProfilePicFile(new File([croppedBlob], "profile_picture.jpg", { type: "image/jpeg" }));
            } else if (croppingField === 'banner') {
                setBannerFile(new File([croppedBlob], "banner_image.jpg", { type: "image/jpeg" }));
            }
            setImgSrc('');
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('bio', bio);
        if (profilePicFile) formData.append('profile_picture', profilePicFile);
        if (bannerFile) formData.append('banner_image', bannerFile);
        
        mutation.mutate(formData);
    };

    return (
        <div className="p-8 max-w-2xl mx-auto dark:bg-gray-900 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6">Edit Your Profile</h1>
            
            {imgSrc && (
                <div className="mb-6 p-4 border rounded-lg dark:border-gray-700">
                    <h2 className="font-semibold mb-2">Crop your {croppingField === 'profile' ? 'profile picture' : 'banner'}</h2>
                    <ReactCrop 
                        crop={crop} 
                        onChange={c => setCrop(c)} 
                        aspect={croppingField === 'profile' ? 1 : 3}
                        className="max-w-full"
                    >
                        <img src={imgSrc} onLoad={onImageLoad} alt="Crop preview"/>
                    </ReactCrop>
                    <button onClick={handleCropComplete} className="w-full mt-2 px-4 py-2 font-bold text-white bg-green-600 rounded-md hover:bg-green-700">
                        Confirm Crop
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block mb-2 font-medium">Bio</label>
                    <textarea value={bio} onChange={e => setBio(e.target.value)} rows="4" className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-700"></textarea>
                </div>
                <div className="mb-4">
                    <label className="block mb-2 font-medium">Profile Picture (1:1 Aspect)</label>
                    <input type="file" accept="image/*" onChange={(e) => onSelectFile(e, 'profile')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 dark:file:bg-gray-700 dark:file:text-gray-300 file:text-blue-700 hover:file:bg-blue-100" />
                    {profilePicFile && <p className="text-sm text-green-500 mt-1">New profile picture is ready for upload.</p>}
                </div>
                <div className="mb-6">
                    <label className="block mb-2 font-medium">Banner Image (3:1 Aspect)</label>
                    <input type="file" accept="image/*" onChange={(e) => onSelectFile(e, 'banner')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 dark:file:bg-gray-700 dark:file:text-gray-300 file:text-blue-700 hover:file:bg-blue-100" />
                    {bannerFile && <p className="text-sm text-green-500 mt-1">New banner image is ready for upload.</p>}
                </div>
                <button type="submit" disabled={mutation.isPending} className="w-full px-4 py-2 font-bold text-white bg-blue-500 rounded-md hover:bg-blue-600 disabled:bg-gray-400">
                    {mutation.isPending ? 'Saving...' : 'Save Profile'}
                </button>
            </form>
        </div>
    );
}