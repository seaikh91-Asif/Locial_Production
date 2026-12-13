import React, { useState } from 'react'
import { dummyUserData } from '../assets/assets'
import { Pencil } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { updateUser } from '../features/user/userSlice';
import { useAuth } from '@clerk/react';
import toast from 'react-hot-toast';
import {compressImage} from '../utils/compressImage'

const ProfileModel = ({setShowEdit}) => {
    const dispatch = useDispatch();
    const {getToken} = useAuth()

    const user = useSelector(state => state.value)

    const [editForm, setEditForm] = useState({
        username: user?.username || '',
        bio: user?.bio || '',
        location: user?.location || '',
        profile_picture: null,
        full_name: user?.full_name || '',
        cover_photo: null,
    }

    const [isSaving, setIsSaving] = useState(false);

    const handleSaveProfile = async (e) => {
        e.preventDefault()

        // Validate image files
        if (editForm.profile_picture) {
            if (!editForm.profile_picture.type.startsWith('image/')) {
                toast.error('Profile picture must be an image file')
                return;
            }
            if (editForm.profile_picture.size > 4_000_000) {
                toast.error('Profile picture must be under 4 MB')
                return;
            }
        }
        if (editForm.cover_photo) {
            if (!editForm.cover_photo.type.startsWith('image/')) {
                toast.error('Cover photo must be an image file')
                return;
            }
            if (editForm.cover_photo.size > 4_000_000) {
                toast.error('Cover photo must be under 4 MB')
                return;
            }
        }

        setIsSaving(true);
        const toastId = toast.loading('Saving...');

        try {
            const userData = new FormData()
            const { full_name, username, bio, location, profile_picture, cover_photo } = editForm

            userData.append('username', username)
            userData.append('bio', bio)
            userData.append('location', location)
            userData.append('full_name', full_name)

            if (profile_picture) userData.append('profile', profile_picture)
            if (cover_photo) userData.append('cover', cover_photo)

            const token = await getToken()

            const result = await dispatch(updateUser({ userData, token })).unwrap()

            if (result) {
                setShowEdit(false)
                toast.success('Profile saved successfully!')
            }
        } catch (error) {
            toast.error(error.message || 'Something went wrong')
        } finally {
            setIsSaving(false);
            toast.dismiss(toastId)
        }
    }

  return (
    // FIX: Removed h-screen, used inset-0, and added p-4 for safe mobile padding
    <div className='fixed inset-0 z-110 overflow-y-auto bg-black/50 p-4 sm:p-6'>
        {/* FIX: Added my-4 sm:my-8 so the box has margin on top and bottom and doesn't cut off */}
        <div className='max-w-2xl mx-auto my-4 sm:my-8'>
            <div className='bg-white rounded-lg shadow p-6'>
                <h1 className='text-2xl font-bold text-gray-900 mb-6'>Edit profile</h1>

                <form className="space-y-4" onSubmit={handleSaveProfile}>

                    {/* Profile Picture */}
                    <div className='flex flex-col items-start gap-3'>
                        <label htmlFor="profile_picture" className='block text-sm font-medium text-gray-700 mb-1'>
                            Profile Picture
                            <input
                                hidden
                                type="file"
                                accept='image/*'
                                id='profile_picture'
                                onChange={(e) => setEditForm({ ...editForm, profile_picture: e.target.files[0] })}
                            />
                            <div className='group/profile relative w-24 h-24 mt-2'>
                                <img
                                    src={editForm.profile_picture ? URL.createObjectURL(editForm.profile_picture) : user?.profile_picture}
                                    alt=""
                                    className='w-24 h-24 rounded-full object-cover'
                                />
                                <div className='absolute hidden group-hover/profile:flex inset-0 bg-black/20 rounded-full items-center justify-center'>
                                    <Pencil className='w-5 h-5 text-white' />
                                </div>
                            </div>
                        </label>``

                    </div>

                    {/* Cover Photo */}
                    <div className='w-full mb-2'>
                        <label htmlFor="cover_photo" className='block text-sm font-medium text-gray-700 mb-1 w-full'>
                            Cover Photo
                            <input
                                hidden
                                type="file"
                                accept='image/*'
                                id='cover_photo'
                                onChange={async (e) => {
                                    const file = e.target.files?.[0]
                                    if (!file) return

                                    const compressed = await compressImage(file, 1280)
                                    setEditForm((prev) => ({ ...prev, cover_photo: compressed }))

                                    // same file abar select korar jonno
                                    e.target.value = ''
                                }}
                            />
                            <div className='group/cover relative w-full h-32 sm:h-40 mt-2 rounded-lg overflow-hidden bg-linear-to-r from-indigo-200 via-purple-200 to-pink-200'>
                                {(editForm.cover_photo || user?.cover_photo) && (
                                    <img
                                        src={editForm.cover_photo ? URL.createObjectURL(editForm.cover_photo) : user.cover_photo}
                                        className='w-full h-full object-cover'
                                        alt=""
                                    />
                                )}
                                <div className='absolute hidden group-hover/cover:flex inset-0 bg-black/20 items-center justify-center'>
                                    <Pencil className='w-5 h-5 text-white' />
                                </div>
                            </div>
                        </label>
                    </div>

                    <div>
                        <label htmlFor="full_name" className='block text-sm font-medium text-gray-700 mb-1'>
                            Name
                        </label>
                        <input type="text" className='w-full p-3 border border-gray-200 rounded-lg outline-none focus:border-indigo-500' placeholder='Please Enter a full name' id="full_name" onChange={(e) => setEditForm({...editForm, full_name: e.target.value}) } value={editForm.full_name} />
                    </div>

                    <div>
                        <label htmlFor="username" className='block text-sm font-medium text-gray-700 mb-1'>
                            Username
                        </label>
                        <input type="text" className='w-full p-3 border border-gray-200 rounded-lg outline-none focus:border-indigo-500' placeholder='Place enter a username' id="username" onChange={(e) => setEditForm({...editForm, username: e.target.value}) } value={editForm.username} />
                    </div>

                    <div>
                        <label htmlFor="bio" className='block text-sm font-medium text-gray-700 mb-1'>
                            Bio
                        </label>
                        <textarea rows={3}  className='w-full p-3 border border-gray-200 rounded-lg outline-none focus:border-indigo-500' placeholder='Please Enter a short bio' id="bio" onChange={(e) => setEditForm({...editForm, bio: e.target.value}) } value={editForm.bio} />
                    </div>

                    <div>
                        <label htmlFor="location" className='block text-sm font-medium text-gray-700 mb-1'>
                            Location
                        </label>
                        <input type="text" className='w-full p-3 border border-gray-200 rounded-lg outline-none focus:border-indigo-500' placeholder='Place enter your location' id="location" onChange={(e) => setEditForm({...editForm, location: e.target.value}) } value={editForm.location} />
                    </div>

                    {/* Buttons wrapper with extra padding at the bottom for safety */}
                    <div className='flex justify-end space-x-3 pt-6 pb-2'>
                        <button onClick={() => setShowEdit(false)} type='button' className='px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer'>Cancel</button>

                        <button type='submit' className='px-4 py-2 bg-linear-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition cursor-pointer' disabled={isSaving}>
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
  )
}

export default ProfileModel