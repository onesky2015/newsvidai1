import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { Users, Search, Filter, Edit, Trash2, Crown, Loader2, Mail, Calendar } from "lucide-react";
import AdminHeader from "@/react-app/components/AdminHeader";

interface AdminUser {
  id: string;
  email: string;
  name?: string;
  picture_url?: string;
  subscription_tier: string;
  video_credits_remaining: number;
  created_at: string;
  last_login?: string;
  total_videos: number;
}

export default function UserManagement() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTier, setFilterTier] = useState('all');
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [showEditForm, setShowEditForm] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      checkAdminAccess();
    }
  }, [user, isPending, navigate]);

  const checkAdminAccess = async () => {
    try {
      const response = await fetch('/api/admin/check');
      if (!response.ok) {
        if (response.status === 403) {
          navigate("/");
          return;
        }
        throw new Error('Failed to verify admin access');
      }
      
      fetchUsers();
    } catch (error) {
      console.error('Admin access check failed:', error);
      navigate("/");
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      } else {
        setError('Failed to load users');
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (userId: string, updates: Partial<AdminUser>) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });

      if (response.ok) {
        await fetchUsers();
        setShowEditForm(false);
        setEditingUser(null);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to update user');
      }
    } catch (error) {
      setError('Failed to update user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchUsers();
      } else {
        setError('Failed to delete user');
      }
    } catch (error) {
      setError('Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterTier === 'all' || user.subscription_tier === filterTier;
    return matchesSearch && matchesFilter;
  });

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'free':
        return 'bg-slate-100 text-slate-800';
      case 'basic':
        return 'bg-blue-100 text-blue-800';
      case 'pro':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <AdminHeader />
        <div className="flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <AdminHeader />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">User Management</h1>
          <p className="text-slate-600">Manage user accounts and subscriptions</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8">
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search users by email or name..."
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-slate-600" />
                <select
                  value={filterTier}
                  onChange={(e) => setFilterTier(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="all">All Tiers</option>
                  <option value="free">Free</option>
                  <option value="basic">Basic</option>
                  <option value="pro">Pro</option>
                </select>
              </div>
              
              <div className="text-sm text-slate-600">
                {filteredUsers.length} of {users.length} users
              </div>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">User</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Subscription</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Credits</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Videos</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Joined</th>
                  <th className="text-right py-4 px-6 font-medium text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12">
                      <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">
                        {searchTerm || filterTier !== 'all' ? 'No users match your search' : 'No users found'}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((adminUser) => (
                    <tr key={adminUser.id} className="hover:bg-slate-50">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          {adminUser.picture_url ? (
                            <img
                              src={adminUser.picture_url}
                              alt={adminUser.name || adminUser.email}
                              className="w-10 h-10 rounded-full border-2 border-slate-200"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                              <Users className="w-5 h-5 text-slate-500" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-slate-900">
                              {adminUser.name || 'Unknown'}
                            </p>
                            <p className="text-sm text-slate-500 flex items-center">
                              <Mail className="w-3 h-3 mr-1" />
                              {adminUser.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-sm capitalize ${getTierBadge(adminUser.subscription_tier)}`}>
                          {adminUser.subscription_tier === 'pro' && <Crown className="w-3 h-3" />}
                          <span>{adminUser.subscription_tier}</span>
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-medium text-slate-900">
                          {adminUser.video_credits_remaining}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-slate-600">{adminUser.total_videos}</span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-1 text-slate-600">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(adminUser.created_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => {
                              setEditingUser(adminUser);
                              setShowEditForm(true);
                            }}
                            className="text-slate-400 hover:text-blue-600 transition-colors"
                            title="Edit user"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(adminUser.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors"
                            title="Delete user"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Edit User Modal */}
        {showEditForm && editingUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Edit User</h2>
              
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const updates = {
                  subscription_tier: formData.get('subscription_tier') as string,
                  video_credits_remaining: parseInt(formData.get('video_credits_remaining') as string)
                };
                handleUpdateUser(editingUser.id, updates);
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email (Read-only)
                  </label>
                  <input
                    type="email"
                    value={editingUser.email}
                    disabled
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Subscription Tier
                  </label>
                  <select
                    name="subscription_tier"
                    defaultValue={editingUser.subscription_tier}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  >
                    <option value="free">Free</option>
                    <option value="basic">Basic</option>
                    <option value="pro">Pro</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Video Credits
                  </label>
                  <input
                    type="number"
                    name="video_credits_remaining"
                    defaultValue={editingUser.video_credits_remaining}
                    min="0"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-red-600 to-orange-600 text-white py-2 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200"
                  >
                    Update User
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditForm(false);
                      setEditingUser(null);
                    }}
                    className="flex-1 border-2 border-slate-200 text-slate-600 py-2 px-4 rounded-lg font-medium hover:border-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
