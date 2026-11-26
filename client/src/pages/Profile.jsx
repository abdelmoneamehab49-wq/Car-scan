import { useState, useEffect } from 'react';
import { User, Mail, Lock, Bell, Moon, Sun, Monitor, Save, Loader2, Trash2, AlertCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../hooks/useTheme';
import api from '../lib/api';

export default function Profile() {
  const { user, updateProfile, logout, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    avatar: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [settings, setSettings] = useState({
    theme: 'system',
    notifications: true,
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        avatar: user.avatar || '',
      });
      setSettings({
        theme: user.settings?.theme || 'system',
        notifications: user.settings?.notifications ?? true,
      });
    }
  }, [user]);

  const handleProfileSave = async () => {
    setSaving(true);
    try {
      await updateProfile({ name: profileData.name, avatar: profileData.avatar, settings });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setSaving(true);
    try {
      await api.put('/auth/update-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password changed');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure? This will permanently delete your account and all scans.')) return;
    if (!confirm('This action cannot be undone. Continue?')) return;
    
    setLoading(true);
    try {
      await api.delete('/users/account');
      toast.success('Account deleted');
      setTimeout(() => window.location.href = '/login', 1500);
    } catch (err) {
      toast.error('Failed to delete account');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'preferences', label: 'Preferences', icon: Bell },
    { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Profile Settings</h1>
        <p className="text-slate-600 dark:text-slate-400">Manage your account and preferences</p>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-700 overflow-x-auto">
          <nav className="flex gap-1 px-2" aria-label="Settings tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'profile' && (
            <ProfileTab profileData={profileData} setProfileData={setProfileData} saving={saving} onSave={handleProfileSave} />
          )}
          {activeTab === 'security' && (
            <SecurityTab passwordData={passwordData} setPasswordData={setPasswordData} saving={saving} onSave={handlePasswordChange} />
          )}
          {activeTab === 'preferences' && (
            <PreferencesTab settings={settings} setSettings={setSettings} theme={theme} setTheme={setTheme} />
          )}
          {activeTab === 'danger' && (
            <DangerZoneTab loading={loading} onDelete={handleDeleteAccount} />
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ profileData, setProfileData, saving, onSave }) {
  return (
    <form onSubmit={onSave} className="space-y-6">
      <div className="flex items-center gap-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
            {profileData.avatar ? (
              <img src={profileData.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <User className="w-12 h-12 text-primary-600 dark:text-primary-400" />
            )}
          </div>
          <label className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full cursor-pointer hover:bg-primary-700 transition-colors">
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = () => setProfileData(prev => ({ ...prev, avatar: reader.result }));
                reader.readAsDataURL(file);
              }
            }} />
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </label>
        </div>
        <div className="flex-1">
          <p className="text-sm text-slate-500 dark:text-slate-400">JPG, PNG up to 2MB</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Click avatar to change</p>
        </div>
      </div>

      <div>
        <label htmlFor="name" className="label">Full Name</label>
        <input
          id="name"
          type="text"
          value={profileData.name}
          onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
          className="input"
          placeholder="Your name"
        />
      </div>

      <div>
        <label htmlFor="email" className="label">Email</label>
        <input
          id="email"
          type="email"
          value={profileData.email}
          className="input bg-slate-100 dark:bg-slate-800 cursor-not-allowed"
          disabled
        />
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Email cannot be changed</p>
      </div>

      <button type="submit" disabled={saving} className="btn-primary w-full sm:w-auto gap-2">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </form>
  );
}

function SecurityTab({ passwordData, setPasswordData, saving, onSave }) {
  return (
    <form onSubmit={onSave} className="space-y-6 max-w-md">
      <div>
        <label htmlFor="currentPassword" className="label">Current Password</label>
        <input
          id="currentPassword"
          type="password"
          value={passwordData.currentPassword}
          onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
          className="input"
          placeholder="••••••••"
        />
      </div>

      <div>
        <label htmlFor="newPassword" className="label">New Password</label>
        <input
          id="newPassword"
          type="password"
          value={passwordData.newPassword}
          onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
          className="input"
          placeholder="••••••••"
          minLength={8}
        />
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">At least 8 characters</p>
      </div>

      <div>
        <label htmlFor="confirmPassword" className="label">Confirm New Password</label>
        <input
          id="confirmPassword"
          type="password"
          value={passwordData.confirmPassword}
          onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
          className="input"
          placeholder="••••••••"
        />
        {passwordData.confirmPassword && passwordData.newPassword !== passwordData.confirmPassword && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            Passwords do not match
          </p>
        )}
      </div>

      <button type="submit" disabled={saving || !passwordData.currentPassword || !passwordData.newPassword} className="btn-primary w-full sm:w-auto gap-2">
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
        {saving ? 'Updating...' : 'Change Password'}
      </button>
    </form>
  );
}

function PreferencesTab({ settings, setSettings, theme, setTheme }) {
  const themeOptions = [
    { value: 'light', label: 'Light', icon: Sun, desc: 'Always use light mode' },
    { value: 'dark', label: 'Dark', icon: Moon, desc: 'Always use dark mode' },
    { value: 'system', label: 'System', icon: Monitor, desc: 'Match system preference' },
  ];

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h3 className="font-medium text-slate-900 dark:text-white mb-4">Appearance</h3>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const isActive = theme === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={`p-4 rounded-xl border-2 transition-all relative ${
                  isActive
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {isActive && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                  </div>
                )}
                <div className="flex flex-col items-center gap-2">
                  <Icon className={`w-6 h-6 ${isActive ? 'text-primary-600' : 'text-slate-500'}`} />
                  <span className="font-medium text-sm">{option.label}</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 text-center">{option.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
        <h3 className="font-medium text-slate-900 dark:text-white mb-4">Notifications</h3>
        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <div>
            <p className="font-medium text-slate-900 dark:text-white">Email Notifications</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Receive scan updates and alerts</p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={(e) => setSettings(prev => ({ ...prev, notifications: e.target.checked }))}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-slate-600 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-primary-600"></div>
          </label>
        </div>
      </div>
    </div>
  );
}

function DangerZoneTab({ loading, onDelete }) {
  return (
    <div className="max-w-md">
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg mb-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-800 dark:text-red-300">Danger Zone</h3>
            <p className="text-sm text-red-700 dark:text-red-400 mt-1">
              Once you delete your account, there is no going back. All your scans, favorites, and history will be permanently removed.
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={onDelete}
        disabled={loading}
        className="btn-danger w-full gap-2"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
        {loading ? 'Deleting...' : 'Delete Account Permanently'}
      </button>

      <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-4">
        This action is irreversible. You will be signed out immediately.
      </p>
    </div>
  );
}