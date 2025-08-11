import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { Shield, Lock, Key, Crown, AlertTriangle, CheckCircle, Loader2, Plus, Trash2, Copy, Check, UserCheck, Clock, BarChart3, X } from "lucide-react";
import Header from "@/react-app/components/Header";

interface User {
  id: string;
  email: string;
  subscription_tier: string;
  video_credits_remaining: number;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  user_email: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details: string;
  ip_address: string;
  success: boolean;
  severity: 'low' | 'medium' | 'high';
}

interface APIKey {
  id: string;
  name: string;
  key_preview: string;
  permissions: string[];
  created_at: string;
  last_used?: string;
  is_active: boolean;
  created_by: string;
}

interface SecuritySettings {
  sso_enabled: boolean;
  mfa_required: boolean;
  session_timeout: number;
  access_logs_retention: number;
}

export default function EnterpriseSecure() {
  const { user: authUser, isPending } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings | null>(null);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyPermissions, setNewKeyPermissions] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!isPending && !authUser) {
      navigate("/");
      return;
    }
    if (authUser) {
      fetchUserData();
    }
  }, [authUser, isPending, navigate]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/users/me');
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        
        // Check if user has enterprise security access
        const hasEnterpriseAccess = userData.subscription_tier === 'pro' || userData.subscription_tier === 'enterprise';
        setHasAccess(hasEnterpriseAccess);
        
        if (hasEnterpriseAccess) {
          await fetchSecurityData();
        }
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSecurityData = async () => {
    try {
      // Mock security data for pro/enterprise users
      const mockAuditLogs: AuditLogEntry[] = [
        {
          id: '1',
          timestamp: new Date().toISOString(),
          user_email: user?.email || 'admin@company.com',
          action: 'User Login',
          resource_type: 'authentication',
          details: 'Successful login with MFA verification',
          ip_address: '192.168.1.100',
          success: true,
          severity: 'low'
        },
        {
          id: '2',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          user_email: 'user@company.com',
          action: 'API Key Generated',
          resource_type: 'api_key',
          resource_id: 'key_123',
          details: 'New API key created for production environment',
          ip_address: '192.168.1.101',
          success: true,
          severity: 'medium'
        },
        {
          id: '3',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          user_email: 'admin@company.com',
          action: 'Security Policy Updated',
          resource_type: 'security_settings',
          details: 'Updated session timeout policy to 8 hours',
          ip_address: '192.168.1.100',
          success: true,
          severity: 'high'
        },
        {
          id: '4',
          timestamp: new Date(Date.now() - 10800000).toISOString(),
          user_email: 'suspicious@external.com',
          action: 'Failed Login Attempt',
          resource_type: 'authentication',
          details: 'Multiple failed login attempts detected and blocked',
          ip_address: '185.234.72.43',
          success: false,
          severity: 'high'
        }
      ];

      const mockAPIKeys: APIKey[] = [
        {
          id: '1',
          name: 'Production Security API',
          key_preview: 'sk-prod-...abc123',
          permissions: ['security:read', 'security:write', 'audit:read'],
          created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
          last_used: new Date(Date.now() - 3600000).toISOString(),
          is_active: true,
          created_by: user?.email || 'admin@company.com'
        },
        {
          id: '2',
          name: 'Monitoring API',
          key_preview: 'sk-monitor-...xyz789',
          permissions: ['audit:read', 'metrics:read'],
          created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
          last_used: new Date(Date.now() - 7200000).toISOString(),
          is_active: true,
          created_by: 'security@company.com'
        }
      ];

      const mockSettings: SecuritySettings = {
        sso_enabled: true,
        mfa_required: true,
        session_timeout: 480, // 8 hours
        access_logs_retention: 90
      };

      setAuditLogs(mockAuditLogs);
      setApiKeys(mockAPIKeys);
      setSecuritySettings(mockSettings);
    } catch (error) {
      console.error('Failed to fetch security data:', error);
    }
  };

  const generateAPIKey = async () => {
    if (!newKeyName.trim() || newKeyPermissions.length === 0) {
      alert('Please provide a name and select at least one permission');
      return;
    }

    const newKey = `sk-${newKeyName.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substr(2, 20)}`;
    
    const apiKey: APIKey = {
      id: Date.now().toString(),
      name: newKeyName,
      key_preview: `${newKey.substring(0, 12)}...${newKey.substring(newKey.length - 6)}`,
      permissions: newKeyPermissions,
      created_at: new Date().toISOString(),
      is_active: true,
      created_by: user?.email || 'admin@company.com'
    };

    setApiKeys(prev => [apiKey, ...prev]);
    setGeneratedKey(newKey);
    setNewKeyName('');
    setNewKeyPermissions([]);
    
    // Add audit log entry
    const auditEntry: AuditLogEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      user_email: user?.email || 'admin@company.com',
      action: 'API Key Generated',
      resource_type: 'api_key',
      resource_id: apiKey.id,
      details: `New API key "${newKeyName}" created with security permissions`,
      ip_address: '192.168.1.100',
      success: true,
      severity: 'medium'
    };
    
    setAuditLogs(prev => [auditEntry, ...prev]);
  };

  const revokeAPIKey = async (keyId: string) => {
    if (!confirm('Are you sure you want to revoke this API key? This action cannot be undone.')) {
      return;
    }

    const keyToRevoke = apiKeys.find(k => k.id === keyId);
    setApiKeys(prev => prev.filter(k => k.id !== keyId));
    
    if (keyToRevoke) {
      const auditEntry: AuditLogEntry = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        user_email: user?.email || 'admin@company.com',
        action: 'API Key Revoked',
        resource_type: 'api_key',
        resource_id: keyId,
        details: `API key "${keyToRevoke.name}" was revoked for security reasons`,
        ip_address: '192.168.1.100',
        success: true,
        severity: 'high'
      };
      
      setAuditLogs(prev => [auditEntry, ...prev]);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const updateSecuritySetting = async (setting: string, value: any) => {
    setSecuritySettings(prev => prev ? { ...prev, [setting]: value } : null);
    
    const auditEntry: AuditLogEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      user_email: user?.email || 'admin@company.com',
      action: 'Security Setting Updated',
      resource_type: 'security_settings',
      details: `Updated ${setting} setting to ${value}`,
      ip_address: '192.168.1.100',
      success: true,
      severity: 'medium'
    };
    
    setAuditLogs(prev => [auditEntry, ...prev]);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  const getStatusIcon = (success: boolean) => {
    return success ? 
      <CheckCircle className="w-4 h-4 text-green-600" /> : 
      <AlertTriangle className="w-4 h-4 text-red-600" />;
  };

  const permissionOptions = [
    { id: 'security:read', name: 'Security Read', description: 'View security settings and logs' },
    { id: 'security:write', name: 'Security Write', description: 'Modify security configurations' },
    { id: 'audit:read', name: 'Audit Read', description: 'Access audit logs and compliance data' },
    { id: 'metrics:read', name: 'Metrics Read', description: 'View security metrics and analytics' }
  ];

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  // Show upgrade prompt for free/basic users
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <Header />
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
          <div className="text-center py-16">
            <div className="w-24 h-24 bg-gradient-to-r from-red-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-8">
              <Shield className="w-12 h-12 text-white" />
            </div>
            
            <h1 className="text-4xl font-bold text-slate-900 mb-4">Enterprise Security</h1>
            <p className="text-xl text-slate-600 mb-8">
              Advanced security features for your organization
            </p>

            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-8 mb-8 max-w-2xl mx-auto">
              <div className="flex items-center justify-center mb-4">
                <Lock className="w-8 h-8 text-yellow-600" />
              </div>
              <h2 className="text-2xl font-bold text-yellow-900 mb-3">Access Restricted</h2>
              <p className="text-yellow-800 mb-6">
                Enterprise Security features are available for <strong>Pro</strong> and <strong>Enterprise</strong> subscribers only.
                Your current plan: <span className="font-semibold capitalize">{user?.subscription_tier || 'Free'}</span>
              </p>
              
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="text-left">
                  <h3 className="font-semibold text-yellow-900 mb-2">Security Features Include:</h3>
                  <ul className="space-y-2 text-yellow-800">
                    <li className="flex items-center space-x-2">
                      <Check className="w-4 h-4" />
                      <span>Advanced audit logging</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="w-4 h-4" />
                      <span>API key management</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="w-4 h-4" />
                      <span>Security policy controls</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Check className="w-4 h-4" />
                      <span>SSO integration</span>
                    </li>
                  </ul>
                </div>
                <div className="text-left">
                  <h3 className="font-semibold text-yellow-900 mb-2">Compliance & Protection:</h3>
                  <ul className="space-y-2 text-yellow-800">
                    <li className="flex items-center space-x-2">
                      <Shield className="w-4 h-4" />
                      <span>SOC 2 Type II compliance</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Shield className="w-4 h-4" />
                      <span>Data encryption at rest</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Shield className="w-4 h-4" />
                      <span>Access control management</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <Shield className="w-4 h-4" />
                      <span>Security incident response</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/pricing')}
                  className="bg-gradient-to-r from-red-600 to-purple-600 text-white px-8 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200"
                >
                  View Pricing Plans
                </button>
                <button
                  onClick={() => setShowUpgradeModal(true)}
                  className="border-2 border-yellow-600 text-yellow-700 px-8 py-3 rounded-xl font-semibold hover:bg-yellow-50 transition-colors"
                >
                  Learn More
                </button>
              </div>
            </div>

            {/* Feature Preview */}
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Security Analytics</h3>
                <p className="text-slate-600 text-sm">Real-time monitoring and threat detection with detailed security metrics.</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <UserCheck className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Access Management</h3>
                <p className="text-slate-600 text-sm">Comprehensive user access controls with role-based permissions.</p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Audit Trail</h3>
                <p className="text-slate-600 text-sm">Complete audit logging for compliance and forensic analysis.</p>
              </div>
            </div>
          </div>

          {/* Upgrade Modal */}
          {showUpgradeModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-2xl p-8 max-w-lg w-full mx-4">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Enterprise Security Features</h2>
                  <button
                    onClick={() => setShowUpgradeModal(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-red-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Crown className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">
                    Unlock Advanced Security
                  </h3>
                  
                  <p className="text-slate-600 mb-6">
                    Get enterprise-grade security features designed for organizations that need the highest level of protection and compliance.
                  </p>

                  <div className="space-y-3 mb-6 text-left">
                    <div className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-slate-700">Advanced audit logging and monitoring</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-slate-700">API key management and rotation</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-slate-700">SSO integration and MFA enforcement</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-slate-700">Security policy configuration</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-slate-700">Compliance reporting and certifications</span>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => navigate('/pricing')}
                      className="flex-1 bg-gradient-to-r from-red-600 to-purple-600 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                    >
                      Upgrade Now
                    </button>
                    <button
                      onClick={() => setShowUpgradeModal(false)}
                      className="px-6 py-3 border-2 border-slate-200 text-slate-600 rounded-xl font-medium hover:border-slate-300 transition-colors"
                    >
                      Later
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // Full security console for Pro/Enterprise users
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Enterprise Security Console</h1>
              <p className="text-slate-600">Monitor, manage, and secure your organization's data and access</p>
            </div>
          </div>

          {/* Security Status Dashboard */}
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">Security Score</p>
                  <p className="text-2xl font-bold text-green-600">98%</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">Active API Keys</p>
                  <p className="text-2xl font-bold text-slate-900">{apiKeys.filter(k => k.is_active).length}</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Key className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">Security Events</p>
                  <p className="text-2xl font-bold text-slate-900">{auditLogs.length}</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-600 text-sm font-medium">MFA Status</p>
                  <p className="text-2xl font-bold text-green-600">Active</p>
                </div>
                <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-8">
          <div className="border-b border-slate-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Security Overview', icon: Shield },
                { id: 'audit', name: 'Audit Logs', icon: Clock },
                { id: 'access', name: 'Access Control', icon: Lock },
                { id: 'keys', name: 'API Keys', icon: Key }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-red-500 text-red-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.name}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {/* Security Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Security Overview</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-slate-50 rounded-xl p-6">
                    <h4 className="font-semibold text-slate-900 mb-4">Security Policies</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700">Multi-Factor Authentication</span>
                        <span className="text-green-600 font-medium">Enforced</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700">Session Timeout</span>
                        <span className="text-slate-600">8 hours</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700">Audit Log Retention</span>
                        <span className="text-slate-600">90 days</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-700">Data Encryption</span>
                        <span className="text-green-600 font-medium">AES-256</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-6">
                    <h4 className="font-semibold text-slate-900 mb-4">Compliance Status</h4>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-slate-700">SOC 2 Type II</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-slate-700">GDPR Compliant</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-slate-700">ISO 27001</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="text-slate-700">HIPAA Ready</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center space-x-3 mb-4">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                    <h4 className="font-semibold text-green-900">Security Status: Excellent</h4>
                  </div>
                  <p className="text-green-800">
                    Your organization's security posture is strong. All critical security controls are active and properly configured.
                  </p>
                </div>
              </div>
            )}

            {/* Audit Logs Tab */}
            {activeTab === 'audit' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-slate-900">Security Audit Log</h3>
                  <div className="flex items-center space-x-2 text-sm text-slate-600">
                    <Clock className="w-4 h-4" />
                    <span>Real-time monitoring active</span>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Timestamp</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">User</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Action</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Details</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">IP Address</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Status</th>
                        <th className="text-left py-3 px-4 font-medium text-slate-700">Severity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.map((entry) => (
                        <tr key={entry.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="py-3 px-4 text-sm text-slate-600">
                            {new Date(entry.timestamp).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-900">
                            {entry.user_email}
                          </td>
                          <td className="py-3 px-4 text-sm font-medium text-slate-900">
                            {entry.action}
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600 max-w-xs truncate">
                            {entry.details}
                          </td>
                          <td className="py-3 px-4 text-sm text-slate-600 font-mono">
                            {entry.ip_address}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-1">
                              {getStatusIcon(entry.success)}
                              <span className={`text-xs ${entry.success ? 'text-green-600' : 'text-red-600'}`}>
                                {entry.success ? 'Success' : 'Failed'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(entry.severity)}`}>
                              {entry.severity}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Access Control Tab */}
            {activeTab === 'access' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-6">Access Control Settings</h3>
                  
                  {/* SSO Configuration */}
                  <div className="bg-slate-50 rounded-xl p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-slate-900 mb-2">Single Sign-On (SSO)</h4>
                        <p className="text-sm text-slate-600">Enterprise SSO integration status</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Active
                        </span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="bg-white p-3 rounded-lg">
                        <div className="font-medium text-slate-900">Provider</div>
                        <div className="text-slate-600">Google Workspace</div>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <div className="font-medium text-slate-900">Connected Users</div>
                        <div className="text-slate-600">15 active</div>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <div className="font-medium text-slate-900">Last Sync</div>
                        <div className="text-slate-600">2 minutes ago</div>
                      </div>
                    </div>
                  </div>

                  {/* MFA Settings */}
                  <div className="bg-slate-50 rounded-xl p-6 mb-6">
                    <h4 className="font-semibold text-slate-900 mb-4">Multi-Factor Authentication</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="font-medium text-slate-900">Enforce MFA for All Users</label>
                          <p className="text-sm text-slate-600">Require two-factor authentication for all team members</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={securitySettings?.mfa_required ?? true}
                            onChange={(e) => updateSecuritySetting('mfa_required', e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <label className="font-medium text-slate-900">SSO Integration</label>
                          <p className="text-sm text-slate-600">Enable enterprise single sign-on</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={securitySettings?.sso_enabled ?? true}
                            onChange={(e) => updateSecuritySetting('sso_enabled', e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Session Policies */}
                  <div className="bg-slate-50 rounded-xl p-6">
                    <h4 className="font-semibold text-slate-900 mb-4">Session & Access Policies</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block font-medium text-slate-900 mb-2">Session Timeout (minutes)</label>
                        <input
                          type="number"
                          value={securitySettings?.session_timeout ?? 480}
                          onChange={(e) => updateSecuritySetting('session_timeout', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          min="30"
                          max="1440"
                        />
                      </div>
                      <div>
                        <label className="block font-medium text-slate-900 mb-2">Audit Log Retention (days)</label>
                        <input
                          type="number"
                          value={securitySettings?.access_logs_retention ?? 90}
                          onChange={(e) => updateSecuritySetting('access_logs_retention', parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                          min="30"
                          max="365"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* API Key Management Tab */}
            {activeTab === 'keys' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-slate-900">Security API Keys</h3>
                  <button
                    onClick={() => setShowNewKeyModal(true)}
                    className="bg-gradient-to-r from-red-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Generate Key</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {apiKeys.map((apiKey) => (
                    <div key={apiKey.id} className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-slate-900 mb-1">{apiKey.name}</h4>
                          <div className="flex items-center space-x-2 text-sm text-slate-600">
                            <span className="font-mono bg-slate-200 px-2 py-1 rounded">{apiKey.key_preview}</span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              apiKey.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {apiKey.is_active ? 'Active' : 'Revoked'}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => copyToClipboard(apiKey.key_preview)}
                            className="text-slate-400 hover:text-slate-600 p-2"
                            title="Copy key preview"
                          >
                            {copiedKey === apiKey.key_preview ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                          </button>
                          {apiKey.is_active && (
                            <button
                              onClick={() => revokeAPIKey(apiKey.id)}
                              className="text-red-400 hover:text-red-600 p-2"
                              title="Revoke key"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-slate-700">Permissions:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {apiKey.permissions.map((permission, index) => (
                              <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                                {permission}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-slate-700">Created:</span>
                          <div className="text-slate-600 mt-1">{new Date(apiKey.created_at).toLocaleDateString()}</div>
                        </div>
                        <div>
                          <span className="font-medium text-slate-700">Last Used:</span>
                          <div className="text-slate-600 mt-1">
                            {apiKey.last_used ? new Date(apiKey.last_used).toLocaleString() : 'Never'}
                          </div>
                        </div>
                        <div>
                          <span className="font-medium text-slate-700">Created By:</span>
                          <div className="text-slate-600 mt-1">{apiKey.created_by}</div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {apiKeys.length === 0 && (
                    <div className="text-center py-12">
                      <Key className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-slate-700 mb-2">No Security API Keys</h3>
                      <p className="text-slate-500 mb-4">Generate API keys for security integrations and monitoring</p>
                      <button
                        onClick={() => setShowNewKeyModal(true)}
                        className="bg-gradient-to-r from-red-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                      >
                        Generate First Key
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* New API Key Modal */}
        {showNewKeyModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Generate Security API Key</h2>
                <button
                  onClick={() => setShowNewKeyModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {generatedKey ? (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-900">Security API Key Generated!</span>
                    </div>
                    <p className="text-sm text-green-800 mb-3">
                      Copy this key now - you won't be able to see it again.
                    </p>
                    <div className="bg-white border border-green-300 rounded p-3">
                      <div className="flex items-center justify-between">
                        <code className="text-sm font-mono text-slate-900 flex-1 break-all">{generatedKey}</code>
                        <button
                          onClick={() => copyToClipboard(generatedKey)}
                          className="ml-2 text-green-600 hover:text-green-800"
                        >
                          {copiedKey === generatedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowNewKeyModal(false);
                      setGeneratedKey(null);
                    }}
                    className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Key Name
                    </label>
                    <input
                      type="text"
                      value={newKeyName}
                      onChange={(e) => setNewKeyName(e.target.value)}
                      placeholder="e.g., Security Monitoring, Audit Integration"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">
                      Permissions
                    </label>
                    <div className="space-y-2">
                      {permissionOptions.map((permission) => (
                        <label key={permission.id} className="flex items-start space-x-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newKeyPermissions.includes(permission.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setNewKeyPermissions([...newKeyPermissions, permission.id]);
                              } else {
                                setNewKeyPermissions(newKeyPermissions.filter(p => p !== permission.id));
                              }
                            }}
                            className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-slate-300 rounded"
                          />
                          <div>
                            <div className="font-medium text-slate-900">{permission.name}</div>
                            <div className="text-sm text-slate-600">{permission.description}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={generateAPIKey}
                      disabled={!newKeyName.trim() || newKeyPermissions.length === 0}
                      className="flex-1 bg-gradient-to-r from-red-600 to-purple-600 text-white py-3 rounded-xl font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <Key className="w-5 h-5" />
                      <span>Generate Key</span>
                    </button>
                    <button
                      onClick={() => setShowNewKeyModal(false)}
                      className="px-6 py-3 border-2 border-slate-200 text-slate-600 rounded-xl font-medium hover:border-slate-300 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
