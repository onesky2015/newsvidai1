import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { CheckCircle, Download, Mail, Calendar, ArrowRight, Loader2 } from "lucide-react";
import Header from "@/react-app/components/Header";

interface PaymentSuccessData {
  plan: any;
  paymentMethod: string;
  amount: number;
  transactionId: string;
}

export default function PaymentSuccess() {
  const { user, isPending } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [paymentData, setPaymentData] = useState<PaymentSuccessData | null>(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (location.state) {
      setPaymentData(location.state as PaymentSuccessData);
      // Send confirmation email
      sendConfirmationEmail(location.state as PaymentSuccessData);
    } else {
      navigate("/pricing");
    }
  }, [user, isPending, navigate, location.state]);

  const sendConfirmationEmail = async (data: PaymentSuccessData) => {
    setSendingEmail(true);
    try {
      await fetch('/api/send-payment-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transaction_id: data.transactionId,
          plan_name: data.plan.name,
          amount: data.amount,
          payment_method: data.paymentMethod,
          billing_cycle: data.plan.billingCycle
        })
      });
      setEmailSent(true);
    } catch (error) {
      console.error('Failed to send confirmation email:', error);
    } finally {
      setSendingEmail(false);
    }
  };

  const downloadReceipt = async () => {
    if (!paymentData) return;
    
    try {
      const response = await fetch(`/api/download-receipt/${paymentData.transactionId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `receipt-${paymentData.transactionId}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  if (isPending || !paymentData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  const nextBillingDate = new Date();
  nextBillingDate.setDate(nextBillingDate.getDate() + (paymentData.plan.billingCycle === 'yearly' ? 365 : 30));

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Payment Successful!</h1>
          <p className="text-xl text-slate-600">
            Welcome to NewsVid AI {paymentData.plan.name} plan. Your subscription is now active.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Payment Details */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Payment Details</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex justify-between">
                <span className="text-slate-600">Transaction ID</span>
                <span className="font-mono text-slate-900">{paymentData.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Plan</span>
                <span className="font-medium text-slate-900">{paymentData.plan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Billing Cycle</span>
                <span className="font-medium text-slate-900 capitalize">{paymentData.plan.billingCycle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Payment Method</span>
                <span className="font-medium text-slate-900 capitalize">
                  {paymentData.paymentMethod.replace('_', ' ')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Amount Paid</span>
                <span className="font-bold text-slate-900">${paymentData.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Payment Date</span>
                <span className="font-medium text-slate-900">{new Date().toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={downloadReceipt}
                className="flex-1 bg-slate-600 text-white py-3 px-4 rounded-lg hover:bg-slate-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Receipt</span>
              </button>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">What's Next?</h2>
            
            <div className="space-y-4 mb-6">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
                <div>
                  <h3 className="font-medium text-slate-900">Check Your Email</h3>
                  <p className="text-sm text-slate-600">
                    {sendingEmail ? (
                      <span className="flex items-center">
                        <Loader2 className="w-3 h-3 animate-spin mr-1" />
                        Sending confirmation email...
                      </span>
                    ) : emailSent ? (
                      "Confirmation email sent to your inbox"
                    ) : (
                      "You'll receive a confirmation email shortly"
                    )}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
                <div>
                  <h3 className="font-medium text-slate-900">Start Creating</h3>
                  <p className="text-sm text-slate-600">
                    Begin creating AI-powered videos with your new plan limits
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">3</div>
                <div>
                  <h3 className="font-medium text-slate-900">Explore Features</h3>
                  <p className="text-sm text-slate-600">
                    Try trend analysis, visual analysis, and team collaboration tools
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Calendar className="w-4 h-4 text-blue-600" />
                <h4 className="font-medium text-blue-900">Next Billing Date</h4>
              </div>
              <p className="text-sm text-blue-700">
                {nextBillingDate.toLocaleDateString()} - We'll send you a reminder 1 week before
              </p>
            </div>
          </div>
        </div>

        {/* Plan Features */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Your Plan Includes</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paymentData.plan.features.map((feature: string, index: number) => (
              <div key={index} className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                <span className="text-sm text-slate-700">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate('/create')}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <span>Start Creating Videos</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-xl text-lg font-semibold hover:border-slate-300 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
          
          <p className="text-sm text-slate-500">
            Need help getting started? Check our{" "}
            <button 
              onClick={() => navigate('/help')}
              className="text-blue-600 hover:text-blue-800 underline"
            >
              Help Center
            </button>
          </p>
        </div>

        {/* Email Confirmation Status */}
        {emailSent && (
          <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Mail className="w-5 h-5 text-green-600" />
              <h3 className="font-medium text-green-900">Email Confirmation Sent</h3>
            </div>
            <p className="text-sm text-green-700 mt-1">
              Check your email for payment confirmation and next steps. Don't forget to check your spam folder.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
