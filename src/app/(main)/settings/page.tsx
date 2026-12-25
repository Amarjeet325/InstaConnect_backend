'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { userService } from '@/services/userService';
import { authService } from '@/services/authService';
import { uploadService } from '@/services/uploadService';
import { getErrorMessage } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';

export default function SettingsPage() {
  const { user, setUser, logout } = useAuth();

  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const uploaded = await uploadService.uploadFile(file);
      setAvatar(uploaded.url);
      toast.success('Avatar uploaded! Click Save Profile to apply.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await userService.updateProfile({
        username: username.trim(),
        bio: bio.trim(),
        avatar: avatar.trim()
      });
      setUser(updated);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await authService.changePassword({ currentPassword, newPassword });
      toast.success('Password changed. Please sign in again.');
      await logout();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-bold tracking-tight">Account Settings</h1>

      <form
        onSubmit={handleProfileSave}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <h2 className="text-base font-semibold">Edit Profile</h2>

        <div className="flex items-center gap-4">
          <Avatar src={avatar} username={username || user?.username || 'U'} size="lg" />
          <label className="rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900 cursor-pointer">
            {uploadingAvatar ? 'Uploading...' : 'Change Avatar'}
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              disabled={uploadingAvatar}
              className="hidden"
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Username</label>
          <input
            type="text"
            required
            minLength={3}
            maxLength={30}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Bio</label>
          <textarea
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="rounded-xl bg-zinc-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900 cursor-pointer"
        >
          {savingProfile ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
      >
        <h2 className="text-base font-semibold">Change Password</h2>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium">Current Password</label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium">New Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-sm outline-none dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>

        <button
          type="submit"
          disabled={savingPassword}
          className="rounded-xl bg-zinc-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-900 cursor-pointer"
        >
          {savingPassword ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
