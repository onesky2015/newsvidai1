import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { Users, UserPlus, Crown, Edit3, Settings, Loader2, Mail, X, Check, Lock, AlertCircle, Share2 } from "lucide-react";
import Header from "@/react-app/components/Header";

interface TeamMember {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  status: 'active' | 'pending' | 'suspended';
  joined_at: string;
  last_active: string;
  permissions: {
    can_create: boolean;
    can_edit: boolean;
    can_delete: boolean;
    can_share: boolean;
    can_invite: boolean;
  };
}

interface Project {
  id: string;
  title: string;
  status: string;
  collaborators: string[];
  last_updated: string;
  thumbnail_url?: string;
  share_link?: string;
  owner_id: string;
  permissions: {
    can_view: boolean;
    can_edit: boolean;
    can_comment: boolean;
  };
}

interface TeamInvite {
  id: string;
  email: string;
  role: string;
  invited_by: string;
  expires_at: string;
  status: 'pending' | 'accepted' | 'expired';
  invite_link: string;
}

interface User {
  id: string;
  email: string;
  subscription_tier: string;
  video_credits_remaining: number;
}

export default function TeamCollaboration() {
  const { user: authUser, isPending } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [sharedProjects, setSharedProjects] = useState<Project[]>([]);
  const [pendingInvites, setPendingInvites] = useState<TeamInvite[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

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
        
        // Check if user has team collaboration access
        if (userData.subscription_tier === 'free') {
          // Free users get limited access
          setTeamMembers([{
            id: userData.id,
            email: userData.email,
            name: userData.name || userData.email,
            avatar: userData.picture_url,
            role: 'owner',
            status: 'active',
            joined_at: userData.created_at,
            last_active: new Date().toISOString(),
            permissions: {
              can_create: true,
              can_edit: true,
              can_delete: true,
              can_share: false, // Limited for free users
              can_invite: false // Limited for free users
            }
          }]);
          setSharedProjects([]);
          setPendingInvites([]);
        } else {
          // Pro/Enterprise users get full team features
          await fetchTeamData();
        }
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      setError('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeamData = async () => {
    try {
      const [membersRes, projectsRes, invitesRes] = await Promise.all([
        fetch('/api/team/members'),
        fetch('/api/team/projects'),  
        fetch('/api/team/invites')
      ]);

      if (membersRes.ok) {
        const data = await membersRes.json();
        setTeamMembers(data.members || []);
      }

      if (projectsRes.ok) {
        const data = await projectsRes.json();
        setSharedProjects(data.projects || []);
      }

      if (invitesRes.ok) {
        const data = await invitesRes.json();
        setPendingInvites(data.invites || []);
      }
    } catch (error) {
      console.error('Failed to fetch team data:', error);
      setError('Failed to load team data');
    }
  };

  const sendInvite = async () => {
    if (!inviteEmail.trim()) return;

    if (user?.subscription_tier === 'free') {
      setShowUpgradeModal(true);
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/team/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: inviteEmail.trim(),
          role: inviteRole
        })
      });

      if (response.ok) {
        setInviteEmail('');
        setShowInviteModal(false);
        await fetchTeamData();
      } else if (response.status === 403) {
        setShowUpgradeModal(true);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to send invite');
      }
    } catch (error) {
      console.error('Failed to send invite:', error);
      setError('Failed to send invite');
    } finally {
      setSending(false);
    }
  };

  const removeMember = async (memberId: string) => {
    if (!confirm('Are you sure you want to remove this team member?')) return;

    try {
      const response = await fetch(`/api/team/members/${memberId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchTeamData();
      }
    } catch (error) {
      console.error('Failed to remove member:', error);
    }
  };

  const updateMemberRole = async (memberId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/team/members/${memberId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });

      if (response.ok) {
        await fetchTeamData();
      }
    } catch (error) {
      console.error('Failed to update member role:', error);
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner': return <Crown className="w-4 h-4 text-yellow-600" />;
      case 'admin': return <Settings className="w-4 h-4 text-blue-600" />;
      case 'editor': return <Edit3 className="w-4 h-4 text-green-600" />;
      default: return <Users className="w-4 h-4 text-slate-600" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-yellow-100 text-yellow-800';
      case 'admin': return 'bg-blue-100 text-blue-800';
      case 'editor': return 'bg-green-100 text-green-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-red-100 text-red-800';
    }
  };

  const isLimitedUser = user?.subscription_tier === 'free';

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-blue-600 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-slate-900">Team Collaboration</h1>
                <p className="text-slate-600">
                  {isLimitedUser ? 'Upgrade to unlock team features' : 'Manage your team and shared projects'}
                </p>
              </div>
            </div>
            <button
              onClick={() => isLimitedUser ? setShowUpgradeModal(true) : setShowInviteModal(true)}
              className="bg-gradient-to-r from-green-600 to-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
            >
              <UserPlus className="w-5 h-5" />
              <span>{isLimitedUser ? 'Upgrade to Invite' : 'Invite Member'}</span>
            </button>
          </div>

          {/* Subscription Status Alert */}
          {isLimitedUser && (
            <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-semibold text-yellow-900 mb-2">Team Collaboration Limited</h3>
                  <p className="text-yellow-800 mb-4">
                    You're currently on the Free plan. Team collaboration features including member invitations, 
                    project sharing, and advanced permissions are available with Pro or Enterprise plans.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={() => navigate('/pricing')}
                      className="bg-yellow-600 text-white px-6 py-2 rounded-lg hover:bg-yellow-700 transition-colors font-medium"
                    >
                      View Pricing Plans
                    </button>
                    <button
                      onClick={() => setShowUpgradeModal(true)}
                      className="border border-yellow-600 text-yellow-700 px-6 py-2 rounded-lg hover:bg-yellow-50 transition-colors font-medium"
                    >
                      Learn More
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Team Members */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-6">Team Members</h2>
              
              {teamMembers.length > 0 ? (
                <div className="space-y-4">
                  {teamMembers.map((member) => (
                    <div key={member.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl">
                      <div className="flex items-center space-x-4">
                        {member.avatar ? (
                          <img
                            src={member.avatar}
                            alt={member.name}
                            className="w-12 h-12 rounded-full border-2 border-slate-200"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center">
                            <span className="text-slate-600 font-medium">
                              {member.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        
                        <div>
                          <h3 className="font-medium text-slate-900">{member.name}</h3>
                          <p className="text-sm text-slate-600">{member.email}</p>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center space-x-1 ${getRoleColor(member.role)}`}>
                              {getRoleIcon(member.role)}
                              <span className="capitalize">{member.role}</span>
                            </span>
                            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${getStatusColor(member.status)}`}>
                              {member.status}
                            </span>
                            {member.role === 'owner' && isLimitedUser && (
                              <span className="px-2 py-1 rounded-lg text-xs font-medium bg-yellow-100 text-yellow-800">
                                Free Plan
                              </span>
                            )}
                          </div>
                          
                          {/* Permissions Display */}
                          <div className="flex items-center space-x-1 mt-2">
                            <span className="text-xs text-slate-500">Can:</span>
                            {member.permissions.can_create && <span className="text-xs bg-green-100 text-green-700 px-1 rounded">Create</span>}
                            {member.permissions.can_edit && <span className="text-xs bg-blue-100 text-blue-700 px-1 rounded">Edit</span>}
                            {member.permissions.can_share && <span className="text-xs bg-purple-100 text-purple-700 px-1 rounded">Share</span>}
                            {member.permissions.can_invite && <span className="text-xs bg-yellow-100 text-yellow-700 px-1 rounded">Invite</span>}
                            {isLimitedUser && !member.permissions.can_share && !member.permissions.can_invite && (
                              <span className="text-xs bg-red-100 text-red-700 px-1 rounded">Limited</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        {!isLimitedUser && (
                          <>
                            <select
                              value={member.role}
                              onChange={(e) => updateMemberRole(member.id, e.target.value)}
                              className="text-sm border border-slate-200 rounded-lg px-2 py-1"
                              disabled={member.role === 'owner'}
                            >
                              <option value="viewer">Viewer</option>
                              <option value="editor">Editor</option>
                              <option value="admin">Admin</option>
                              {member.role === 'owner' && <option value="owner">Owner</option>}
                            </select>
                            
                            {member.role !== 'owner' && (
                              <button
                                onClick={() => removeMember(member.id)}
                                className="text-red-600 hover:text-red-800 transition-colors p-1"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">No team members yet</h3>
                  <p className="text-slate-500">
                    {isLimitedUser ? 'Upgrade to Pro to invite team members' : 'Invite team members to start collaborating'}
                  </p>
                </div>
              )}
            </div>

            {/* Shared Projects */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-6">Shared Projects</h2>
              
              {isLimitedUser ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
                  <Lock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">Project Sharing Locked</h3>
                  <p className="text-slate-500 mb-4">Upgrade to Pro to share projects with your team</p>
                  <button
                    onClick={() => navigate('/pricing')}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    View Plans
                  </button>
                </div>
              ) : sharedProjects.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {sharedProjects.map((project) => (
                    <div key={project.id} className="border border-slate-200 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-medium text-slate-900">{project.title}</h3>
                          <p className="text-sm text-slate-600">
                            {project.collaborators.length} collaborator{project.collaborators.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                          project.status === 'completed' ? 'bg-green-100 text-green-800' :
                          project.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                          'bg-slate-100 text-slate-800'
                        }`}>
                          {project.status}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-2 mb-3">
                        <span className="text-xs text-slate-500">Your access:</span>
                        {project.permissions.can_view && <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">View</span>}
                        {project.permissions.can_edit && <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Edit</span>}
                        {project.permissions.can_comment && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">Comment</span>}
                      </div>
                      
                      <div className="text-xs text-slate-500">
                        Updated {new Date(project.last_updated).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Share2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">No shared projects</h3>
                  <p className="text-slate-500">Share your projects with team members to collaborate</p>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pending Invites */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Pending Invites</h3>
              
              {isLimitedUser ? (
                <div className="text-center py-8">
                  <Lock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">Upgrade to send invites</p>
                </div>
              ) : pendingInvites.length > 0 ? (
                <div className="space-y-3">
                  {pendingInvites.map((invite) => (
                    <div key={invite.id} className="border border-slate-200 rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-slate-900 text-sm">{invite.email}</p>
                          <p className="text-xs text-slate-600 capitalize">{invite.role} role</p>
                          <div className="text-xs text-slate-500 mt-1">
                            Expires {new Date(invite.expires_at).toLocaleDateString()}
                          </div>
                        </div>
                        <button className="text-red-600 hover:text-red-800 p-1">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <Mail className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">No pending invites</p>
                </div>
              )}
            </div>

            {/* Team Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Team Statistics</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Plan Status</span>
                  <span className={`font-semibold capitalize ${isLimitedUser ? 'text-yellow-600' : 'text-green-600'}`}>
                    {user?.subscription_tier || 'free'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Team Members</span>
                  <span className="font-semibold">{teamMembers.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Shared Projects</span>
                  <span className="font-semibold">{isLimitedUser ? 'N/A' : sharedProjects.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Video Credits</span>
                  <span className="font-semibold">{user?.video_credits_remaining || 0}</span>
                </div>
              </div>
            </div>

            {/* Feature List */}
            <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-3">Team Features</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center space-x-2">
                  <Check className="w-4 h-4" />
                  <span>Personal workspace</span>
                </li>
                <li className={`flex items-center space-x-2 ${isLimitedUser ? 'opacity-50' : ''}`}>
                  {isLimitedUser ? <Lock className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  <span>Team member invitations</span>
                </li>
                <li className={`flex items-center space-x-2 ${isLimitedUser ? 'opacity-50' : ''}`}>
                  {isLimitedUser ? <Lock className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  <span>Project sharing & collaboration</span>
                </li>
                <li className={`flex items-center space-x-2 ${isLimitedUser ? 'opacity-50' : ''}`}>
                  {isLimitedUser ? <Lock className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  <span>Role-based permissions</span>
                </li>
                <li className={`flex items-center space-x-2 ${isLimitedUser ? 'opacity-50' : ''}`}>
                  {isLimitedUser ? <Lock className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  <span>Real-time collaboration</span>
                </li>
              </ul>
              {isLimitedUser && (
                <button
                  onClick={() => navigate('/pricing')}
                  className="w-full mt-4 bg-white text-blue-600 py-2 px-4 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                >
                  Upgrade Now
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Invite Modal */}
        {showInviteModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Invite Team Member</h2>
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@company.com"
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Role & Permissions
                  </label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="viewer">Viewer - Can view projects only</option>
                    <option value="editor">Editor - Can edit and create content</option>
                    <option value="admin">Admin - Full team and project management</option>
                  </select>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={sendInvite}
                    disabled={sending || !inviteEmail.trim()}
                    className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 rounded-xl font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    {sending ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Mail className="w-5 h-5" />
                        <span>Send Invite</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setShowInviteModal(false)}
                    className="px-6 py-3 border-2 border-slate-200 text-slate-600 rounded-xl font-medium hover:border-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upgrade Modal */}
        {showUpgradeModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Upgrade Required</h2>
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Crown className="w-8 h-8 text-yellow-600" />
                </div>
                
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  Team Collaboration Features
                </h3>
                
                <p className="text-slate-600 mb-6">
                  Team invitations, project sharing, and advanced collaboration features are available with Pro and Enterprise plans.
                </p>

                <div className="space-y-3 mb-6 text-left">
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-600" />
                    <span className="text-slate-700">Unlimited team member invitations</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-600" />
                    <span className="text-slate-700">Project sharing and collaboration</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-600" />
                    <span className="text-slate-700">Role-based permissions system</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Check className="w-5 h-5 text-green-600" />
                    <span className="text-slate-700">Real-time collaboration tools</span>
                  </div>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => navigate('/pricing')}
                    className="flex-1 bg-gradient-to-r from-green-600 to-blue-600 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                  >
                    View Plans
                  </button>
                  <button
                    onClick={() => setShowUpgradeModal(false)}
                    className="px-6 py-3 border-2 border-slate-200 text-slate-600 rounded-xl font-medium hover:border-slate-300 transition-colors"
                  >
                    Maybe Later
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
