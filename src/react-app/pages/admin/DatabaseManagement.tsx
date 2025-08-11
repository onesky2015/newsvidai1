import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { 
  Database, 
  Shield, 
  Download, 
  AlertTriangle, 
  CheckCircle, 
  Settings, 
  Lock,
  Server,
  BarChart3,
  Loader2,
  RefreshCw,
  Archive,
  Eye
} from "lucide-react";
import AdminHeader from "@/react-app/components/AdminHeader";

interface DatabaseTable {
  name: string;
  rows: number;
  size: string;
  lastModified: string;
  securityLevel: 'low' | 'medium' | 'high';
}

interface BackupInfo {
  id: string;
  name: string;
  size: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
}

interface SecurityEvent {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  timestamp: string;
  resolved: boolean;
}

export default function DatabaseManagement() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [tables, setTables] = useState<DatabaseTable[]>([]);
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [stats, setStats] = useState({
    totalTables: 0,
    totalRows: 0,
    databaseSize: '0 MB',
    lastBackup: 'Never',
    securityScore: 95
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
        navigate("/");
        return;
      }
      
      fetchDatabaseData();
    } catch (error) {
      console.error('Admin access check failed:', error);
      navigate("/");
    }
  };

  const fetchDatabaseData = async () => {
    try {
      // Mock data for demonstration
      setTables([
        { name: 'users', rows: 1247, size: '2.4 MB', lastModified: '2 hours ago', securityLevel: 'high' },
        { name: 'projects', rows: 3891, size: '15.7 MB', lastModified: '5 minutes ago', securityLevel: 'high' },
        { name: 'video_tasks', rows: 2156, size: '8.3 MB', lastModified: '1 hour ago', securityLevel: 'medium' },
        { name: 'user_subscriptions', rows: 568, size: '1.1 MB', lastModified: '3 hours ago', securityLevel: 'high' },
        { name: 'api_keys', rows: 43, size: '0.2 MB', lastModified: '1 day ago', securityLevel: 'high' },
        { name: 'audit_logs', rows: 15420, size: '45.2 MB', lastModified: '1 minute ago', securityLevel: 'medium' },
        { name: 'admin_sessions', rows: 28, size: '0.1 MB', lastModified: '5 minutes ago', securityLevel: 'high' },
        { name: 'refund_requests', rows: 89, size: '0.4 MB', lastModified: '6 hours ago', securityLevel: 'medium' }
      ]);

      setBackups([
        { id: '1', name: 'full_backup_2025_01_10_06_00', size: '127.4 MB', status: 'completed', createdAt: '6 hours ago' },
        { id: '2', name: 'incremental_backup_2025_01_10_00_00', size: '23.1 MB', status: 'completed', createdAt: '12 hours ago' },
        { id: '3', name: 'full_backup_2025_01_09_06_00', size: '124.8 MB', status: 'completed', createdAt: '1 day ago' },
        { id: '4', name: 'incremental_backup_2025_01_09_18_00', size: '18.7 MB', status: 'completed', createdAt: '1 day ago' }
      ]);

      setSecurityEvents([
        { id: '1', type: 'Failed Login Attempt', severity: 'medium', description: 'Multiple failed admin login attempts from IP 192.168.1.100', timestamp: '2 hours ago', resolved: false },
        { id: '2', type: 'Unusual Query Pattern', severity: 'low', description: 'Detected unusual SELECT query pattern on users table', timestamp: '4 hours ago', resolved: true },
        { id: '3', type: 'Permission Escalation', severity: 'high', description: 'User attempted to access admin endpoints without permission', timestamp: '6 hours ago', resolved: true },
        { id: '4', type: 'Data Export', severity: 'low', description: 'Large data export operation completed successfully', timestamp: '8 hours ago', resolved: true }
      ]);

      setStats({
        totalTables: 8,
        totalRows: 23442,
        databaseSize: '73.4 MB',
        lastBackup: '6 hours ago',
        securityScore: 95
      });
    } catch (error) {
      console.error('Failed to fetch database data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createBackup = async () => {
    try {
      // Mock backup creation
      const newBackup: BackupInfo = {
        id: Date.now().toString(),
        name: `manual_backup_${new Date().toISOString().split('T')[0]}_${new Date().toTimeString().split(' ')[0].replace(/:/g, '_')}`,
        size: 'Calculating...',
        status: 'pending',
        createdAt: 'Just now'
      };
      setBackups(prev => [newBackup, ...prev]);
      
      // Simulate backup completion
      setTimeout(() => {
        setBackups(prev => prev.map(backup => 
          backup.id === newBackup.id 
            ? { ...backup, size: '73.4 MB', status: 'completed' as const }
            : backup
        ));
      }, 3000);
    } catch (error) {
      console.error('Failed to create backup:', error);
    }
  };

  const exportTable = async (tableName: string) => {
    try {
      // Mock CSV export
      const csvData = `id,name,email,created_at
1,John Doe,john@example.com,2025-01-01
2,Jane Smith,jane@example.com,2025-01-02`;
      
      const blob = new Blob([csvData], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${tableName}_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Failed to export table:', error);
    }
  };

  const getSecurityBadgeColor = (level: string) => {
    switch (level) {
      case 'high': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getSeverityBadgeColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <AdminHeader />
        <div className="flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <AdminHeader />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Database Management</h1>
          <p className="text-slate-600">Comprehensive database administration and monitoring</p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Tables</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalTables}</p>
              </div>
              <Database className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Rows</p>
                <p className="text-2xl font-bold text-slate-900">{stats.totalRows.toLocaleString()}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Database Size</p>
                <p className="text-2xl font-bold text-slate-900">{stats.databaseSize}</p>
              </div>
              <Server className="w-8 h-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Last Backup</p>
                <p className="text-2xl font-bold text-slate-900">{stats.lastBackup}</p>
              </div>
              <Archive className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Security Score</p>
                <p className="text-2xl font-bold text-slate-900">{stats.securityScore}%</p>
              </div>
              <Shield className={`w-8 h-8 ${stats.securityScore >= 90 ? 'text-green-600' : 'text-yellow-600'}`} />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-8">
          <div className="border-b border-slate-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', label: 'Tables Overview', icon: Database },
                { id: 'backups', label: 'Backups', icon: Archive },
                { id: 'security', label: 'Security Events', icon: Shield },
                { id: 'settings', label: 'Settings', icon: Settings }
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center space-x-2 py-4 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-slate-900">Database Tables</h3>
                  <button
                    onClick={fetchDatabaseData}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Refresh</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b">
                      <tr>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Table Name</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Rows</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Size</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Security Level</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Last Modified</th>
                        <th className="text-right py-3 px-4 font-medium text-slate-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {tables.map((table) => (
                        <tr key={table.name} className="hover:bg-slate-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-2">
                              <Database className="w-4 h-4 text-slate-400" />
                              <span className="font-medium text-slate-900">{table.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{table.rows.toLocaleString()}</td>
                          <td className="py-3 px-4 text-slate-600">{table.size}</td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getSecurityBadgeColor(table.securityLevel)}`}>
                              <Lock className="w-3 h-3 mr-1" />
                              {table.securityLevel}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-600">{table.lastModified}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end space-x-2">
                              <button className="p-1 text-slate-400 hover:text-slate-600">
                                <Eye className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => exportTable(table.name)}
                                className="p-1 text-slate-400 hover:text-slate-600"
                              >
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'backups' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-slate-900">Database Backups</h3>
                  <button
                    onClick={createBackup}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Archive className="w-4 h-4" />
                    <span>Create Backup</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {backups.map((backup) => (
                    <div key={backup.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-3 h-3 rounded-full ${
                          backup.status === 'completed' ? 'bg-green-500' :
                          backup.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                        <div>
                          <h4 className="font-medium text-slate-900">{backup.name}</h4>
                          <p className="text-sm text-slate-600">{backup.size} • {backup.createdAt}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          backup.status === 'completed' ? 'bg-green-100 text-green-800' :
                          backup.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {backup.status}
                        </span>
                        {backup.status === 'completed' && (
                          <button className="p-1 text-slate-400 hover:text-slate-600">
                            <Download className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Security Events</h3>
                
                <div className="space-y-4">
                  {securityEvents.map((event) => (
                    <div key={event.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-lg">
                      <div className="flex items-start space-x-4">
                        <div className={`mt-1 w-3 h-3 rounded-full ${
                          event.resolved ? 'bg-green-500' : 'bg-red-500'
                        }`} />
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h4 className="font-medium text-slate-900">{event.type}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityBadgeColor(event.severity)}`}>
                              {event.severity}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 mb-1">{event.description}</p>
                          <p className="text-xs text-slate-500">{event.timestamp}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {event.resolved ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <AlertTriangle className="w-5 h-5 text-red-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Database Settings</h3>
                
                <div className="space-y-6">
                  <div className="bg-slate-50 rounded-lg p-4">
                    <h4 className="font-medium text-slate-900 mb-3">Backup Configuration</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Backup Frequency</label>
                        <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                          <option value="daily">Daily</option>
                          <option value="weekly">Weekly</option>
                          <option value="monthly">Monthly</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Retention Period</label>
                        <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                          <option value="30">30 days</option>
                          <option value="90">90 days</option>
                          <option value="365">1 year</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-4">
                    <h4 className="font-medium text-slate-900 mb-3">Security Settings</h4>
                    <div className="space-y-3">
                      <label className="flex items-center">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                        <span className="ml-2 text-sm text-slate-700">Enable query logging</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                        <span className="ml-2 text-sm text-slate-700">Encrypt sensitive data at rest</span>
                      </label>
                      <label className="flex items-center">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                        <span className="ml-2 text-sm text-slate-700">Enable access monitoring</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
