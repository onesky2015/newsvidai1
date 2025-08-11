import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { CreditCard, Search, Filter, DollarSign, Calendar, Loader2, Crown, CheckCircle, XCircle } from "lucide-react";
import AdminHeader from "@/react-app/components/AdminHeader";

interface Subscription {
  id: number;
  user_id: string;
  user_email: string;
  user_name?: string;
  subscription_tier: string;
  start_date: string;
  end_date?: string;
  payment_status: string;
  amount: number;
  currency: string;
  stripe_subscription_id?: string;
  created_at: string;
}

export default function SubscriptionManagement() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterTier, setFilterTier] = useState('all');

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
      
      fetchSubscriptions();
    } catch (error) {
      console.error('Admin access check failed:', error);
      navigate("/");
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/admin/subscriptions');
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data.subscriptions || []);
      } else {
        setError('Failed to load subscriptions');
      }
    } catch (error) {
      console.error('Failed to fetch subscriptions:', error);
      setError('Failed to load subscriptions');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelSubscription = async (subscriptionId: number) => {
    if (!confirm('Are you sure you want to cancel this subscription?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/subscriptions/${subscriptionId}/cancel`, {
        method: 'POST'
      });

      if (response.ok) {
        await fetchSubscriptions();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to cancel subscription');
      }
    } catch (error) {
      setError('Failed to cancel subscription');
    }
  };

  const filteredSubscriptions = subscriptions.filter(sub => {
    const matchesSearch = sub.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (sub.user_name && sub.user_name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || sub.payment_status === filterStatus;
    const matchesTier = filterTier === 'all' || sub.subscription_tier === filterTier;
    return matchesSearch && matchesStatus && matchesTier;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return { icon: CheckCircle, class: 'bg-green-100 text-green-800' };
      case 'cancelled':
        return { icon: XCircle, class: 'bg-red-100 text-red-800' };
      case 'past_due':
        return { icon: XCircle, class: 'bg-yellow-100 text-yellow-800' };
      default:
        return { icon: CheckCircle, class: 'bg-slate-100 text-slate-800' };
    }
  };

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case 'basic':
        return 'bg-blue-100 text-blue-800';
      case 'pro':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const totalRevenue = subscriptions
    .filter(sub => sub.payment_status === 'active')
    .reduce((sum, sub) => sum + sub.amount, 0);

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
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Subscription Management</h1>
          <p className="text-slate-600">Monitor and manage user subscriptions and billing</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Revenue Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Subscriptions</p>
                <p className="text-2xl font-bold text-slate-900">{subscriptions.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Active</p>
                <p className="text-2xl font-bold text-slate-900">
                  {subscriptions.filter(s => s.payment_status === 'active').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Cancelled</p>
                <p className="text-2xl font-bold text-slate-900">
                  {subscriptions.filter(s => s.payment_status === 'cancelled').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Monthly Revenue</p>
                <p className="text-2xl font-bold text-slate-900">${totalRevenue.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by user email or name..."
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-5 h-5 text-slate-600" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="past_due">Past Due</option>
                </select>
              </div>

              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="all">All Plans</option>
                <option value="basic">Basic</option>
                <option value="pro">Pro</option>
              </select>
              
              <div className="text-sm text-slate-600">
                {filteredSubscriptions.length} of {subscriptions.length} subscriptions
              </div>
            </div>
          </div>
        </div>

        {/* Subscriptions Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">User</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Plan</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Amount</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Status</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Start Date</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">End Date</th>
                  <th className="text-right py-4 px-6 font-medium text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredSubscriptions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12">
                      <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">
                        {searchTerm || filterStatus !== 'all' || filterTier !== 'all' 
                          ? 'No subscriptions match your search' 
                          : 'No subscriptions found'
                        }
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredSubscriptions.map((subscription) => {
                    const statusInfo = getStatusBadge(subscription.payment_status);
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <tr key={subscription.id} className="hover:bg-slate-50">
                        <td className="py-4 px-6">
                          <div>
                            <p className="font-medium text-slate-900">
                              {subscription.user_name || 'Unknown User'}
                            </p>
                            <p className="text-sm text-slate-500">{subscription.user_email}</p>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-sm capitalize ${getTierBadge(subscription.subscription_tier)}`}>
                            {subscription.subscription_tier === 'pro' && <Crown className="w-3 h-3" />}
                            <span>{subscription.subscription_tier}</span>
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="font-medium text-slate-900">
                            ${subscription.amount.toFixed(2)} {subscription.currency}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-sm capitalize ${statusInfo.class}`}>
                            <StatusIcon className="w-3 h-3" />
                            <span>{subscription.payment_status.replace('_', ' ')}</span>
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-1 text-slate-600">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(subscription.start_date).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          {subscription.end_date ? (
                            <div className="flex items-center space-x-1 text-slate-600">
                              <Calendar className="w-3 h-3" />
                              <span>{new Date(subscription.end_date).toLocaleDateString()}</span>
                            </div>
                          ) : (
                            <span className="text-slate-400">Ongoing</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end space-x-2">
                            {subscription.payment_status === 'active' && (
                              <button
                                onClick={() => handleCancelSubscription(subscription.id)}
                                className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors"
                              >
                                Cancel
                              </button>
                            )}
                            {subscription.stripe_subscription_id && (
                              <a
                                href={`https://dashboard.stripe.com/subscriptions/${subscription.stripe_subscription_id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-lg hover:bg-blue-200 transition-colors"
                              >
                                Stripe
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
