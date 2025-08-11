import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { Plus, Key, Edit, Trash2, Eye, EyeOff, Loader2, CheckCircle } from "lucide-react";
import AdminHeader from "@/react-app/components/AdminHeader";

interface ApiKey {
  id: number;
  service_name: string;
  key_name: string;
  api_key: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function ApiKeyManagement() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingKey, setEditingKey] = useState<ApiKey | null>(null);
  const [visibleKeys, setVisibleKeys] = useState<Set<number>>(new Set());
  const [formData, setFormData] = useState({
    service_name: '',
    key_name: '',
    api_key: '',
    description: '',
    is_active: true
  });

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
      
      fetchApiKeys();
    } catch (error) {
      console.error('Admin access check failed:', error);
      navigate("/");
    }
  };

  const fetchApiKeys = async () => {
    try {
      const response = await fetch('/api/admin/api-keys');
      if (response.ok) {
        const data = await response.json();
        setApiKeys(data.apiKeys || []);
      } else {
        setError('Failed to load API keys');
      }
    } catch (error) {
      console.error('Failed to fetch API keys:', error);
      setError('Failed to load API keys');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      const url = editingKey 
        ? `/api/admin/api-keys/${editingKey.id}`
        : '/api/admin/api-keys';
      
      const method = editingKey ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        await fetchApiKeys();
        resetForm();
      } else {
        const errorData = await response.json();
        setError(errorData.error || `Failed to ${editingKey ? 'update' : 'create'} API key`);
      }
    } catch (error) {
      setError(`Failed to ${editingKey ? 'update' : 'create'} API key`);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this API key?')) return;
    
    try {
      const response = await fetch(`/api/admin/api-keys/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchApiKeys();
      } else {
        setError('Failed to delete API key');
      }
    } catch (error) {
      setError('Failed to delete API key');
    }
  };

  const toggleKeyVisibility = (id: number) => {
    const newVisible = new Set(visibleKeys);
    if (newVisible.has(id)) {
      newVisible.delete(id);
    } else {
      newVisible.add(id);
    }
    setVisibleKeys(newVisible);
  };

  const resetForm = () => {
    setFormData({
      service_name: '',
      key_name: '',
      api_key: '',
      description: '',
      is_active: true
    });
    setEditingKey(null);
    setShowForm(false);
    setError('');
  };

  const startEdit = (apiKey: ApiKey) => {
    setFormData({
      service_name: apiKey.service_name,
      key_name: apiKey.key_name,
      api_key: apiKey.api_key,
      description: apiKey.description || '',
      is_active: apiKey.is_active
    });
    setEditingKey(apiKey);
    setShowForm(true);
  };

  const maskApiKey = (key: string) => {
    if (key.length <= 8) return '*'.repeat(key.length);
    return key.substring(0, 4) + '*'.repeat(key.length - 8) + key.substring(key.length - 4);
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">API Key Management</h1>
            <p className="text-slate-600">Manage AI service API keys for video generation</p>
          </div>
          
          <button
            onClick={() => setShowForm(true)}
            className="bg-gradient-to-r from-red-600 to-orange-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add API Key</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Add/Edit Form */}
        {showForm && (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 mb-8">
            <h2 className="text-xl font-bold text-slate-900 mb-6">
              {editingKey ? 'Edit API Key' : 'Add New API Key'}
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Service Name
                  </label>
                  <select
                    value={formData.service_name}
                    onChange={(e) => setFormData({ ...formData, service_name: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  >
                    <option value="">Select Service</option>
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic (Claude)</option>
                    <option value="google">Google AI</option>
                    <option value="elevenlabs">ElevenLabs</option>
                    <option value="runway">Runway ML</option>
                    <option value="stability">Stability AI</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Key Name
                  </label>
                  <input
                    type="text"
                    value={formData.key_name}
                    onChange={(e) => setFormData({ ...formData, key_name: e.target.value })}
                    placeholder="e.g., GPT-4 API Key, Claude API Key"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  API Key
                </label>
                <input
                  type="password"
                  value={formData.api_key}
                  onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                  placeholder="Enter your API key"
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what this API key is used for"
                  rows={3}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
              </div>

              <div className="flex items-center space-x-3">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-red-600 border-slate-300 rounded focus:ring-red-500"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-slate-700">
                  Active (key will be used for API calls)
                </label>
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="bg-gradient-to-r from-red-600 to-orange-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                >
                  {editingKey ? 'Update' : 'Create'} API Key
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="border-2 border-slate-200 text-slate-600 px-6 py-3 rounded-xl font-medium hover:border-slate-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* API Keys List */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Service</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Key Name</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">API Key</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Status</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Created</th>
                  <th className="text-right py-4 px-6 font-medium text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {apiKeys.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12">
                      <Key className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">No API keys configured yet</p>
                      <button
                        onClick={() => setShowForm(true)}
                        className="mt-4 text-red-600 hover:text-red-700 font-medium"
                      >
                        Add your first API key
                      </button>
                    </td>
                  </tr>
                ) : (
                  apiKeys.map((apiKey) => (
                    <tr key={apiKey.id} className="hover:bg-slate-50">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                            <Key className="w-4 h-4 text-slate-600" />
                          </div>
                          <span className="font-medium text-slate-900 capitalize">
                            {apiKey.service_name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-medium text-slate-900">{apiKey.key_name}</p>
                          {apiKey.description && (
                            <p className="text-sm text-slate-500">{apiKey.description}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2">
                          <code className="text-sm bg-slate-100 px-2 py-1 rounded font-mono">
                            {visibleKeys.has(apiKey.id) ? apiKey.api_key : maskApiKey(apiKey.api_key)}
                          </code>
                          <button
                            onClick={() => toggleKeyVisibility(apiKey.id)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            {visibleKeys.has(apiKey.id) ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {apiKey.is_active ? (
                          <span className="inline-flex items-center space-x-1 text-green-700 bg-green-100 px-2 py-1 rounded-full text-sm">
                            <CheckCircle className="w-3 h-3" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-slate-600 bg-slate-100 px-2 py-1 rounded-full text-sm">
                            <span>Inactive</span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-slate-600">
                        {new Date(apiKey.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => startEdit(apiKey)}
                            className="text-slate-400 hover:text-blue-600 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(apiKey.id)}
                            className="text-slate-400 hover:text-red-600 transition-colors"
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
      </main>
    </div>
  );
}
