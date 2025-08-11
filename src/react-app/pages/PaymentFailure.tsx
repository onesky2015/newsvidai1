import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { AlertCircle, RefreshCw, ArrowLeft, Mail, HelpCircle, Loader2 } from "lucide-react";
import Header from "@/react-app/components/Header";

interface PaymentFailureData {
  plan: any;
  paymentMethod: string;
  amount: number;
  error: string;
  transactionId?: string;
}

export default function PaymentFailure() {
  const { user, isPending } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [failureData, setFailureData] = useState<PaymentFailureData | null>(null);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (location.state) {
      setFailureData(location.state as PaymentFailureData);
    } else {
      navigate("/pricing");
    }
  }, [user, isPending, navigate, location.state]);

  const retryPayment = () => {
    if (!failureData) return;
    navigate('/payment', { 
      state: { 
        plan: failureData.plan
      }
    });
  };

  const contactSupport = () => {
    navigate('/help', { 
      state: { 
        issue: 'payment_failed',
        details: failureData
      }
    });
  };

  if (isPending || !failureData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  const commonIssues = [
    {
      issue: "Insufficient funds",
      solution: "Check your account balance or try a different card",
      icon: "💳"
    },
    {
      issue: "Card declined",
      solution: "Contact your bank or try a different payment method",
      icon: "🚫"
    },
    {
      issue: "Expired card",
      solution: "Update your card information and try again",
      icon: "📅"
    },
    {
      issue: "International payment",
      solution: "Ensure international transactions are enabled",
      icon: "🌍"
    },
    {
      issue: "Security check",
      solution: "Verify with your bank and retry the payment",
      icon: "🔒"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Payment</span>
        </button>

        {/* Failure Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Payment Failed</h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            We couldn't process your payment. Don't worry, you haven't been charged.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Payment Details & Error */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Payment Details</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between">
                <span className="text-slate-600">Plan</span>
                <span className="font-medium text-slate-900">{failureData.plan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Amount</span>
                <span className="font-medium text-slate-900">${failureData.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Payment Method</span>
                <span className="font-medium text-slate-900 capitalize">
                  {failureData.paymentMethod.replace('_', ' ')}
                </span>
              </div>
              {failureData.transactionId && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Reference</span>
                  <span className="font-mono text-slate-900 text-sm">{failureData.transactionId}</span>
                </div>
              )}
            </div>

            {/* Error Details */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-2">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-red-900">Payment Error</h3>
                  <p className="text-sm text-red-700 mt-1">{failureData.error}</p>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={retryPayment}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
              <button
                onClick={contactSupport}
                className="flex-1 border-2 border-slate-200 text-slate-600 py-3 px-4 rounded-lg hover:border-slate-300 transition-colors flex items-center justify-center space-x-2"
              >
                <Mail className="w-4 h-4" />
                <span>Get Help</span>
              </button>
            </div>
          </div>

          {/* Troubleshooting */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Common Issues & Solutions</h2>
            
            <div className="space-y-4 mb-6">
              {commonIssues.map((item, index) => (
                <div key={index} className="border border-slate-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <h3 className="font-medium text-slate-900 mb-1">{item.issue}</h3>
                      <p className="text-sm text-slate-600">{item.solution}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <HelpCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-900">Still Having Issues?</h3>
                  <p className="text-sm text-blue-700 mt-1">
                    Our support team is here to help 24/7. Contact us with your payment details for personalized assistance.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Alternative Options */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Alternative Options</h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 border border-slate-200 rounded-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <RefreshCw className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-medium text-slate-900 mb-2">Try Different Payment</h3>
              <p className="text-sm text-slate-600 mb-4">Use a different card or payment method</p>
              <button
                onClick={retryPayment}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Change Payment Method
              </button>
            </div>

            <div className="text-center p-6 border border-slate-200 rounded-lg">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🆓</span>
              </div>
              <h3 className="font-medium text-slate-900 mb-2">Start with Free Plan</h3>
              <p className="text-sm text-slate-600 mb-4">Begin with our free tier while resolving payment issues</p>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-green-600 hover:text-green-800 text-sm font-medium"
              >
                Use Free Plan
              </button>
            </div>

            <div className="text-center p-6 border border-slate-200 rounded-lg">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Mail className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-medium text-slate-900 mb-2">Contact Sales</h3>
              <p className="text-sm text-slate-600 mb-4">Speak with our team about payment options</p>
              <button
                onClick={() => navigate('/contact')}
                className="text-purple-600 hover:text-purple-800 text-sm font-medium"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={retryPayment}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <RefreshCw className="w-5 h-5" />
              <span>Retry Payment</span>
            </button>
            <button
              onClick={() => navigate('/pricing')}
              className="border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-xl text-lg font-semibold hover:border-slate-300 transition-colors"
            >
              Back to Pricing
            </button>
          </div>
          
          <p className="text-sm text-slate-500">
            Need immediate assistance?{" "}
            <button 
              onClick={contactSupport}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              Contact Support
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
