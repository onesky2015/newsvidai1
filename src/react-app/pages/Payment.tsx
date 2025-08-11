import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { CreditCard, Lock, CheckCircle, AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import Header from "@/react-app/components/Header";
import Footer from "@/react-app/components/Footer";

interface PaymentMethod {
  id: string;
  name: string;
  icon: string;
  description: string;
  processing_fee?: number;
}

interface Plan {
  name: string;
  finalPrice: number;
  billingCycle: 'monthly' | 'yearly';
  savings: number;
  description: string;
  features: string[];
}

export default function Payment() {
  const { user, isPending } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('stripe');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);

  const paymentMethods: PaymentMethod[] = [
    { 
      id: 'stripe', 
      name: 'Credit/Debit Card', 
      icon: '💳', 
      description: 'Visa, MasterCard, American Express',
      processing_fee: 2.9
    },
    { 
      id: 'paypal', 
      name: 'PayPal', 
      icon: '🅿️', 
      description: 'Pay with your PayPal account',
      processing_fee: 3.49
    },
    { 
      id: 'apple', 
      name: 'Apple Pay', 
      icon: '🍎', 
      description: 'Quick payment with Touch/Face ID',
      processing_fee: 2.9
    },
    { 
      id: 'google', 
      name: 'Google Pay', 
      icon: '🔍', 
      description: 'Pay with your Google account',
      processing_fee: 2.9
    },
    { 
      id: 'alipay', 
      name: 'Alipay', 
      icon: '🇨🇳', 
      description: 'Popular payment method in Asia',
      processing_fee: 3.4
    },
    { 
      id: 'wechat', 
      name: 'WeChat Pay', 
      icon: '💬', 
      description: 'WeChat integrated payment',
      processing_fee: 3.4
    }
  ];

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/pricing");
      return;
    }

    // Get plan details from navigation state
    if (location.state?.plan) {
      setPlan(location.state.plan);
    } else {
      navigate("/pricing");
    }
  }, [user, isPending, navigate, location.state]);

  const calculateTotal = () => {
    if (!plan) return 0;
    const selectedMethod = paymentMethods.find(m => m.id === selectedPaymentMethod);
    const processingFee = selectedMethod?.processing_fee ? (plan.finalPrice * selectedMethod.processing_fee / 100) : 0;
    return plan.finalPrice + processingFee;
  };

  const getProcessingFee = () => {
    if (!plan) return 0;
    const selectedMethod = paymentMethods.find(m => m.id === selectedPaymentMethod);
    return selectedMethod?.processing_fee ? (plan.finalPrice * selectedMethod.processing_fee / 100) : 0;
  };

  const handlePayment = async () => {
    if (!plan || !user) return;

    setProcessing(true);
    setError('');

    try {
      const response = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan_name: plan.name,
          amount: calculateTotal(),
          billing_cycle: plan.billingCycle,
          payment_method: selectedPaymentMethod,
          currency: 'USD'
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Simulate payment processing based on method
        switch (selectedPaymentMethod) {
          case 'stripe':
            // Redirect to Stripe Checkout
            if (data.stripe_session_url) {
              window.location.href = data.stripe_session_url;
            }
            break;
          case 'paypal':
            // Redirect to PayPal
            if (data.paypal_approval_url) {
              window.location.href = data.paypal_approval_url;
            }
            break;
          case 'apple':
            // Handle Apple Pay (would normally use Apple Pay JS API)
            setTimeout(() => {
              navigate('/payment-success', { 
                state: { 
                  plan, 
                  paymentMethod: selectedPaymentMethod,
                  amount: calculateTotal(),
                  transactionId: data.transaction_id || 'ap_' + Date.now()
                }
              });
            }, 2000);
            break;
          case 'google':
            // Handle Google Pay (would normally use Google Pay API)
            setTimeout(() => {
              navigate('/payment-success', { 
                state: { 
                  plan, 
                  paymentMethod: selectedPaymentMethod,
                  amount: calculateTotal(),
                  transactionId: data.transaction_id || 'gp_' + Date.now()
                }
              });
            }, 2000);
            break;
          case 'alipay':
            // Redirect to Alipay
            if (data.alipay_url) {
              window.location.href = data.alipay_url;
            }
            break;
          case 'wechat':
            // Show WeChat QR code (for demo, redirect to success)
            setTimeout(() => {
              navigate('/payment-success', { 
                state: { 
                  plan, 
                  paymentMethod: selectedPaymentMethod,
                  amount: calculateTotal(),
                  transactionId: data.transaction_id || 'wc_' + Date.now()
                }
              });
            }, 2000);
            break;
          default:
            throw new Error('Unsupported payment method');
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Payment failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment processing failed');
      setProcessing(false);
    }
  };

  if (isPending || !plan) {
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
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Pricing</span>
        </button>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Payment Form */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <div className="flex items-center space-x-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Complete Your Purchase</h1>
            </div>

            {/* Payment Methods */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Select Payment Method</h2>
              <div className="grid grid-cols-1 gap-3">
                {paymentMethods.map((method) => (
                  <label key={method.id} className="cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      value={method.id}
                      checked={selectedPaymentMethod === method.id}
                      onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                      className="sr-only peer"
                    />
                    <div className="p-4 border-2 border-slate-200 rounded-xl peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:border-slate-300 transition-all">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{method.icon}</span>
                          <div>
                            <h3 className="font-medium text-slate-900">{method.name}</h3>
                            <p className="text-sm text-slate-600">{method.description}</p>
                          </div>
                        </div>
                        {method.processing_fee && (
                          <div className="text-sm text-slate-500">
                            {method.processing_fee}% fee
                          </div>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Billing Information Note */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start space-x-2">
                <Lock className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-blue-900">Secure Payment</h3>
                  <p className="text-sm text-blue-700">
                    Your payment information is encrypted and secure. We never store your payment details.
                  </p>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 rounded-lg">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-red-900">Payment Error</h3>
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Payment Button */}
            <button
              onClick={handlePayment}
              disabled={processing}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
            >
              {processing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  <span>Complete Payment - ${calculateTotal().toFixed(2)}</span>
                </>
              )}
            </button>

            {/* Terms */}
            <p className="text-xs text-slate-500 text-center mt-4">
              By completing your purchase, you agree to our{" "}
              <a href="/terms" className="text-blue-600 hover:text-blue-800 underline">Terms of Service</a>{" "}
              and{" "}
              <a href="/privacy" className="text-blue-600 hover:text-blue-800 underline">Privacy Policy</a>
            </p>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Order Summary</h2>
            
            {/* Plan Details */}
            <div className="border-b border-slate-200 pb-6 mb-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-slate-900">{plan.name} Plan</h3>
                  <p className="text-sm text-slate-600">{plan.description}</p>
                  <p className="text-sm text-blue-600 capitalize">
                    {plan.billingCycle} billing
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-slate-900">${plan.finalPrice.toFixed(2)}</div>
                  {plan.billingCycle === 'yearly' && plan.savings > 0 && (
                    <div className="text-sm text-green-600">
                      Save ${plan.savings.toFixed(2)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Features Included */}
            <div className="mb-6">
              <h4 className="font-medium text-slate-900 mb-3">What's Included</h4>
              <ul className="space-y-2">
                {plan.features.slice(0, 6).map((feature, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                    <span className="text-sm text-slate-700">{feature}</span>
                  </li>
                ))}
                {plan.features.length > 6 && (
                  <li className="text-sm text-slate-500">+ {plan.features.length - 6} more features</li>
                )}
              </ul>
            </div>

            {/* Pricing Breakdown */}
            <div className="space-y-3 pt-6 border-t border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-600">Plan cost</span>
                <span className="font-medium">${plan.finalPrice.toFixed(2)}</span>
              </div>
              
              {getProcessingFee() > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Processing fee</span>
                  <span className="font-medium">${getProcessingFee().toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between text-lg font-semibold pt-3 border-t border-slate-200">
                <span>Total</span>
                <span>${calculateTotal().toFixed(2)}</span>
              </div>

              {plan.billingCycle === 'yearly' && (
                <div className="text-sm text-slate-600">
                  Billed annually (${(calculateTotal() / 12).toFixed(2)}/month)
                </div>
              )}
            </div>

            {/* Money Back Guarantee */}
            <div className="mt-8 p-4 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h4 className="font-medium text-green-900">30-Day Money Back Guarantee</h4>
              </div>
              <p className="text-sm text-green-700 mt-1">
                Not satisfied? Get a full refund within 30 days, no questions asked.
              </p>
            </div>

            {/* Trial Period */}
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-blue-600" />
                <h4 className="font-medium text-blue-900">14-Day Free Trial</h4>
              </div>
              <p className="text-sm text-blue-700 mt-1">
                Your trial starts immediately. You won't be charged until {new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString()}.
              </p>
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 text-center">
          <div className="flex items-center justify-center space-x-8 mb-4">
            <div className="flex items-center space-x-2">
              <Lock className="w-5 h-5 text-green-600" />
              <span className="text-sm text-slate-600">SSL Encrypted</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-sm text-slate-600">PCI Compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-sm text-slate-600">GDPR Compliant</span>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Payments processed securely by our certified partners. Your data is protected with bank-level security.
          </p>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
