import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { RefreshCw, Send, AlertCircle, CheckCircle, Clock, X, FileText, Loader2 } from "lucide-react";
import Header from "@/react-app/components/Header";

interface Subscription {
  id: string;
  plan_name: string;
  amount: number;
  start_date: string;
  status: string;
  transaction_id: string;
  billing_cycle: string;
}

interface RefundRequest {
  id: string;
  subscription_id: string;
  plan_name: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'denied' | 'processed';
  submitted_at: string;
  processed_at?: string;
  admin_notes?: string;
}

export default function Refund() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [refundRequests, setRefundRequests] = useState<RefundRequest[]>([]);
  const [selectedSubscription, setSelectedSubscription] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const refundReasons = [
    { id: 'not_satisfied', label: 'Not satisfied with the service' },
    { id: 'technical_issues', label: 'Technical issues or bugs' },
    { id: 'billing_error', label: 'Billing error or duplicate charge' },
    { id: 'did_not_use', label: 'Did not use the service' },
    { id: 'found_alternative', label: 'Found a better alternative' },
    { id: 'too_expensive', label: 'Too expensive for my needs' },
    { id: 'accidental_purchase', label: 'Accidental purchase' },
    { id: 'other', label: 'Other (please specify)' }
  ];

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }
    if (user) {
      fetchData();
    }
  }, [user, isPending, navigate]);

  const fetchData = async () => {
    try {
      const [subscriptionsRes, refundsRes] = await Promise.all([
        fetch('/api/user/subscriptions'),
        fetch('/api/user/refund-requests')
      ]);

      if (subscriptionsRes.ok) {
        const data = await subscriptionsRes.json();
        setSubscriptions(data.subscriptions || []);
      }

      if (refundsRes.ok) {
        const data = await refundsRes.json();
        setRefundRequests(data.requests || []);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitRefundRequest = async () => {
    if (!selectedSubscription || !refundReason) return;

    const finalReason = refundReason === 'other' ? customReason : 
                       refundReasons.find(r => r.id === refundReason)?.label || refundReason;

    if (!finalReason.trim()) {
      alert('Please provide a reason for the refund request.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/request-refund', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription_id: selectedSubscription,
          reason: finalReason
        })
      });

      if (response.ok) {
        setShowSuccess(true);
        setSelectedSubscription('');
        setRefundReason('');
        setCustomReason('');
        fetchData();
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to submit refund request');
      }
    } catch (error) {
      console.error('Failed to submit refund request:', error);
      alert('Failed to submit refund request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'processed': return 'bg-green-100 text-green-800';
      case 'denied': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'approved': return <CheckCircle className="w-4 h-4" />;
      case 'processed': return <CheckCircle className="w-4 h-4" />;
      case 'denied': return <X className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const eligibleSubscriptions = subscriptions.filter(sub => 
    sub.status === 'active' && 
    !refundRequests.some(req => req.subscription_id === sub.id && req.status !== 'denied')
  );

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
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-pink-600 rounded-xl flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Refund Request</h1>
              <p className="text-slate-600">Request a refund for your subscription</p>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="mb-8 bg-green-50 border border-green-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
              <div>
                <h3 className="font-medium text-green-900">Refund Request Submitted</h3>
                <p className="text-green-700 mt-1">
                  Your refund request has been submitted successfully. We'll review it within 2-3 business days 
                  and send you an email with the decision. You can track the status below.
                </p>
                <button
                  onClick={() => setShowSuccess(false)}
                  className="mt-3 text-green-600 hover:text-green-800 text-sm font-medium"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Refund Request Form */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Submit Refund Request</h2>
            
            {eligibleSubscriptions.length > 0 ? (
              <div className="space-y-6">
                {/* Subscription Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Select Subscription
                  </label>
                  <div className="space-y-3">
                    {eligibleSubscriptions.map((subscription) => (
                      <label key={subscription.id} className="cursor-pointer">
                        <input
                          type="radio"
                          name="subscription"
                          value={subscription.id}
                          checked={selectedSubscription === subscription.id}
                          onChange={(e) => setSelectedSubscription(e.target.value)}
                          className="sr-only peer"
                        />
                        <div className="p-4 border-2 border-slate-200 rounded-lg peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:border-slate-300 transition-all">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-medium text-slate-900">{subscription.plan_name} Plan</h3>
                              <p className="text-sm text-slate-600">
                                Started: {new Date(subscription.start_date).toLocaleDateString()}
                              </p>
                              <p className="text-sm text-slate-600">
                                Billing: {subscription.billing_cycle}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-slate-900">${subscription.amount}</div>
                              <div className="text-xs text-slate-500">Transaction: {subscription.transaction_id}</div>
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Refund Reason */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Reason for Refund
                  </label>
                  <div className="space-y-2">
                    {refundReasons.map((reason) => (
                      <label key={reason.id} className="flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name="reason"
                          value={reason.id}
                          checked={refundReason === reason.id}
                          onChange={(e) => setRefundReason(e.target.value)}
                          className="w-4 h-4 text-blue-600 border-slate-300 focus:ring-blue-500"
                        />
                        <span className="ml-3 text-sm text-slate-700">{reason.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Custom Reason */}
                {refundReason === 'other' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Please specify your reason
                    </label>
                    <textarea
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      placeholder="Please provide details about your refund request..."
                      rows={4}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>
                )}

                {/* Submit Button */}
                <button
                  onClick={submitRefundRequest}
                  disabled={submitting || !selectedSubscription || !refundReason || (refundReason === 'other' && !customReason.trim())}
                  className="w-full bg-gradient-to-r from-red-600 to-pink-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Submit Refund Request</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="text-center py-12">
                <RefreshCw className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-700 mb-2">No Eligible Subscriptions</h3>
                <p className="text-slate-500 mb-6">
                  You don't have any active subscriptions that are eligible for refund, or you already have pending refund requests for them.
                </p>
                <button
                  onClick={() => navigate('/pricing')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Pricing Plans
                </button>
              </div>
            )}

            {/* Refund Policy */}
            <div className="mt-8 p-4 bg-slate-50 rounded-lg">
              <h4 className="font-medium text-slate-900 mb-2">💡 Refund Policy</h4>
              <ul className="text-sm text-slate-600 space-y-1">
                <li>• Refunds are processed within 5-7 business days</li>
                <li>• 30-day money-back guarantee for all plans</li>
                <li>• Refunds are issued to the original payment method</li>
                <li>• Processing fees may be deducted from refunds</li>
                <li>• Account access ends immediately upon refund processing</li>
              </ul>
            </div>
          </div>

          {/* Refund Request History */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Refund Request History</h2>
            
            {refundRequests.length > 0 ? (
              <div className="space-y-4">
                {refundRequests.map((request) => (
                  <div key={request.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-medium text-slate-900">{request.plan_name} Plan</h3>
                        <p className="text-sm text-slate-600">${request.amount} refund requested</p>
                        <p className="text-xs text-slate-500">
                          Submitted: {new Date(request.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center space-x-1 ${getStatusColor(request.status)}`}>
                          {getStatusIcon(request.status)}
                          <span className="capitalize">{request.status}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mb-3">
                      <h4 className="text-sm font-medium text-slate-700 mb-1">Reason:</h4>
                      <p className="text-sm text-slate-600">{request.reason}</p>
                    </div>

                    {request.admin_notes && (
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <h4 className="text-sm font-medium text-blue-900 mb-1">Admin Notes:</h4>
                        <p className="text-sm text-blue-800">{request.admin_notes}</p>
                      </div>
                    )}

                    {request.processed_at && (
                      <div className="mt-2 text-xs text-slate-500">
                        Processed: {new Date(request.processed_at).toLocaleDateString()}
                      </div>
                    )}

                    {/* Status-specific information */}
                    {request.status === 'pending' && (
                      <div className="mt-3 text-sm text-yellow-700 bg-yellow-50 p-2 rounded">
                        ⏳ Your request is being reviewed. We'll email you with an update within 2-3 business days.
                      </div>
                    )}

                    {request.status === 'approved' && (
                      <div className="mt-3 text-sm text-blue-700 bg-blue-50 p-2 rounded">
                        ✅ Your refund has been approved and is being processed. Expect the refund within 5-7 business days.
                      </div>
                    )}

                    {request.status === 'processed' && (
                      <div className="mt-3 text-sm text-green-700 bg-green-50 p-2 rounded">
                        🎉 Your refund has been processed successfully. Check your original payment method.
                      </div>
                    )}

                    {request.status === 'denied' && (
                      <div className="mt-3 text-sm text-red-700 bg-red-50 p-2 rounded">
                        ❌ Your refund request was denied. Contact support if you have questions.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-700 mb-2">No Refund Requests</h3>
                <p className="text-slate-500">You haven't submitted any refund requests yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Additional Help */}
        <div className="mt-12 bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Need Help?</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-slate-50 rounded-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-medium text-slate-900 mb-2">Contact Support</h3>
              <p className="text-sm text-slate-600 mb-4">Have questions about your refund?</p>
              <button
                onClick={() => navigate('/help')}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Get Support
              </button>
            </div>

            <div className="text-center p-6 bg-slate-50 rounded-lg">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-medium text-slate-900 mb-2">Refund Policy</h3>
              <p className="text-sm text-slate-600 mb-4">Read our complete refund terms</p>
              <button
                onClick={() => navigate('/refund-policy')}
                className="text-green-600 hover:text-green-800 text-sm font-medium"
              >
                View Policy
              </button>
            </div>

            <div className="text-center p-6 bg-slate-50 rounded-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <RefreshCw className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-medium text-slate-900 mb-2">Account Issues</h3>
              <p className="text-sm text-slate-600 mb-4">Problems with your subscription?</p>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-purple-600 hover:text-purple-800 text-sm font-medium"
              >
                Manage Account
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
