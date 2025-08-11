import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { RefreshCw, Search, Filter, CheckCircle, XCircle, Clock, DollarSign, Loader2, Calendar } from "lucide-react";
import AdminHeader from "@/react-app/components/AdminHeader";

interface RefundRequest {
  id: number;
  user_id: string;
  user_email: string;
  user_name?: string;
  subscription_id?: number;
  amount: number;
  reason: string;
  status: string;
  processed_by?: string;
  processed_at?: string;
  created_at: string;
}

export default function RefundManagement() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [processingRefund, setProcessingRefund] = useState<number | null>(null);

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
      
      fetchRefunds();
    } catch (error) {
      console.error('Admin access check failed:', error);
      navigate("/");
    }
  };

  const fetchRefunds = async () => {
    try {
      const response = await fetch('/api/admin/refunds');
      if (response.ok) {
        const data = await response.json();
        setRefunds(data.refunds || []);
      } else {
        setError('Failed to load refund requests');
      }
    } catch (error) {
      console.error('Failed to fetch refunds:', error);
      setError('Failed to load refund requests');
    } finally {
      setLoading(false);
    }
  };

  const handleProcessRefund = async (refundId: number, status: 'approved' | 'rejected') => {
    setProcessingRefund(refundId);
    setError('');

    try {
      const response = await fetch(`/api/admin/refunds/${refundId}/process`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        await fetchRefunds();
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to process refund');
      }
    } catch (error) {
      setError('Failed to process refund');
    } finally {
      setProcessingRefund(null);
    }
  };

  const filteredRefunds = refunds.filter(refund => {
    const matchesSearch = refund.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (refund.user_name && refund.user_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         refund.reason.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || refund.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return { icon: Clock, class: 'bg-yellow-100 text-yellow-800' };
      case 'approved':
        return { icon: CheckCircle, class: 'bg-green-100 text-green-800' };
      case 'rejected':
        return { icon: XCircle, class: 'bg-red-100 text-red-800' };
      default:
        return { icon: Clock, class: 'bg-slate-100 text-slate-800' };
    }
  };

  const totalPendingAmount = refunds
    .filter(refund => refund.status === 'pending')
    .reduce((sum, refund) => sum + refund.amount, 0);

  const totalProcessedAmount = refunds
    .filter(refund => refund.status === 'approved')
    .reduce((sum, refund) => sum + refund.amount, 0);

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
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Refund Management</h1>
          <p className="text-slate-600">Process and manage customer refund requests</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Refund Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Requests</p>
                <p className="text-2xl font-bold text-slate-900">{refunds.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <RefreshCw className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Pending</p>
                <p className="text-2xl font-bold text-slate-900">
                  {refunds.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Pending Amount</p>
                <p className="text-2xl font-bold text-slate-900">${totalPendingAmount.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium">Total Refunded</p>
                <p className="text-2xl font-bold text-slate-900">${totalProcessedAmount.toFixed(2)}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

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
                  placeholder="Search by user, email, or reason..."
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
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              
              <div className="text-sm text-slate-600">
                {filteredRefunds.length} of {refunds.length} requests
              </div>
            </div>
          </div>
        </div>

        {/* Refunds Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">User</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Amount</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Reason</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Status</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Requested</th>
                  <th className="text-left py-4 px-6 font-medium text-slate-700">Processed</th>
                  <th className="text-right py-4 px-6 font-medium text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRefunds.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12">
                      <RefreshCw className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                      <p className="text-slate-500">
                        {searchTerm || filterStatus !== 'all' 
                          ? 'No refund requests match your search' 
                          : 'No refund requests found'
                        }
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredRefunds.map((refund) => {
                    const statusInfo = getStatusBadge(refund.status);
                    const StatusIcon = statusInfo.icon;
                    
                    return (
                      <tr key={refund.id} className="hover:bg-slate-50">
                        <td className="py-4 px-6">
                          <div>
                            <p className="font-medium text-slate-900">
                              {refund.user_name || 'Unknown User'}
                            </p>
                            <p className="text-sm text-slate-500">{refund.user_email}</p>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className="font-medium text-slate-900 flex items-center">
                            <DollarSign className="w-4 h-4 mr-1" />
                            {refund.amount.toFixed(2)}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <p className="text-slate-700 max-w-xs truncate" title={refund.reason}>
                            {refund.reason}
                          </p>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-sm capitalize ${statusInfo.class}`}>
                            <StatusIcon className="w-3 h-3" />
                            <span>{refund.status}</span>
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center space-x-1 text-slate-600">
                            <Calendar className="w-3 h-3" />
                            <span>{new Date(refund.created_at).toLocaleDateString()}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          {refund.processed_at ? (
                            <div className="text-slate-600">
                              <div className="flex items-center space-x-1">
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(refund.processed_at).toLocaleDateString()}</span>
                              </div>
                              {refund.processed_by && (
                                <p className="text-xs text-slate-500">by {refund.processed_by}</p>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end space-x-2">
                            {refund.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleProcessRefund(refund.id, 'approved')}
                                  disabled={processingRefund === refund.id}
                                  className="text-sm bg-green-100 text-green-700 px-3 py-1 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                                >
                                  {processingRefund === refund.id ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    <CheckCircle className="w-3 h-3" />
                                  )}
                                  <span>Approve</span>
                                </button>
                                <button
                                  onClick={() => handleProcessRefund(refund.id, 'rejected')}
                                  disabled={processingRefund === refund.id}
                                  className="text-sm bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                                >
                                  <XCircle className="w-3 h-3" />
                                  <span>Reject</span>
                                </button>
                              </>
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
