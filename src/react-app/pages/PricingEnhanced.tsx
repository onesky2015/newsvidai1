import { useState } from "react";
import { CheckCircle, Star, Zap, Crown, ArrowRight, Users, Clock, Shield } from "lucide-react";
import Header from "@/react-app/components/Header";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";

export default function PricingEnhanced() {
  const { user, redirectToLogin } = useAuth();
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      name: "Free",
      price: { monthly: 0, yearly: 0 },
      period: billingCycle,
      description: "Perfect for trying out NewsVid AI",
      limits: {
        videos: "5 videos total",
        quality: "720p",
        watermark: true,
        trends: "5 analyses",
        visual: "5 analyses",
        team: "1 user only"
      },
      features: [
        "5 AI-generated videos",
        "720p video quality", 
        "Watermarked videos",
        "Basic templates",
        "5 trend analyses",
        "5 visual analyses",
        "Community support",
        "Basic export formats"
      ],
      limitations: [
        "Watermark on videos",
        "Limited quality options",
        "Basic support only",
        "No team collaboration"
      ],
      cta: "Get Started Free",
      popular: false,
      icon: Users,
      gradient: "from-slate-500 to-slate-600"
    },
    {
      name: "Basic",
      price: { monthly: 19, yearly: 15 },
      period: billingCycle,
      description: "For regular content creators",
      limits: {
        videos: "50 videos/month",
        quality: "1080p/4K",
        watermark: false,
        trends: "50 analyses/month",
        visual: "30 analyses/month",
        team: "3 team members"
      },
      features: [
        "50 videos per month",
        "1080p & 4K video quality",
        "No watermarks",
        "Advanced templates",
        "50 trend analyses/month",
        "30 visual analyses/month",
        "3 team members",
        "Priority support",
        "Custom thumbnails",
        "Multiple export formats",
        "Advanced AI models",
        "Platform optimization"
      ],
      limitations: [],
      cta: "Start Free Trial",
      popular: true,
      icon: Star,
      gradient: "from-blue-600 to-purple-600"
    },
    {
      name: "Pro",
      price: { monthly: 49, yearly: 39 },
      period: billingCycle, 
      description: "For professional creators and agencies",
      limits: {
        videos: "Unlimited",
        quality: "4K/8K",
        watermark: false,
        trends: "Unlimited",
        visual: "Unlimited",
        team: "10 team members"
      },
      features: [
        "Unlimited videos",
        "4K & 8K video quality",
        "Custom branding",
        "Unlimited trend analysis",
        "Unlimited visual analysis",
        "Advanced AI models",
        "10 team members",
        "API access",
        "Dedicated support",
        "Team collaboration tools",
        "White-label solution",
        "Custom integrations",
        "Advanced analytics",
        "Export automation"
      ],
      limitations: [],
      cta: "Start Free Trial",
      popular: false,
      icon: Crown,
      gradient: "from-purple-600 to-pink-600"
    }
  ];

  const paymentMethods = [
    { id: 'stripe', name: 'Credit/Debit Card', icon: '💳', description: 'Visa, MasterCard, American Express' },
    { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'Pay with your PayPal account' },
    { id: 'alipay', name: 'Alipay', icon: '🇨🇳', description: 'Popular in China and Asia' },
    { id: 'wechat', name: 'WeChat Pay', icon: '💬', description: 'WeChat integrated payment' },
    { id: 'apple', name: 'Apple Pay', icon: '🍎', description: 'Quick payment with Touch/Face ID' },
    { id: 'google', name: 'Google Pay', icon: '🔍', description: 'Pay with your Google account' }
  ];

  const handlePlanSelection = (plan: any) => {
    if (!user && plan.name !== "Free") {
      redirectToLogin();
      return;
    }

    if (plan.name === "Free") {
      if (user) {
        navigate('/dashboard');
      } else {
        redirectToLogin();
      }
      return;
    }

    // Navigate to payment page with plan details
    navigate('/payment', { 
      state: { 
        plan: {
          ...plan,
          finalPrice: plan.price[billingCycle],
          billingCycle,
          savings: billingCycle === 'yearly' ? (plan.price.monthly * 12) - (plan.price.yearly * 12) : 0
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-8">
            <div className="relative p-4 bg-white rounded-2xl shadow-lg">
              <Zap className="w-12 h-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Simple,{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Transparent Pricing
            </span>
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-8">
            Choose the perfect plan for your content creation needs. Upgrade or downgrade at any time.
          </p>
          
          {/* Billing Toggle */}
          <div className="inline-flex items-center bg-white border border-slate-200 rounded-xl p-1 mb-8">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-lg transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('yearly')}
              className={`px-6 py-2 rounded-lg transition-all relative ${
                billingCycle === 'yearly'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Yearly
              <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                Save 20%
              </span>
            </button>
          </div>
          
          <div className="inline-flex items-center bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
            <CheckCircle className="w-4 h-4 mr-2" />
            14-day free trial on all paid plans
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan) => {
            const IconComponent = plan.icon;
            const price = plan.price[billingCycle];
            const savings = billingCycle === 'yearly' ? (plan.price.monthly * 12) - (plan.price.yearly * 12) : 0;
            
            return (
              <div
                key={plan.name}
                className={`bg-white rounded-2xl p-8 shadow-sm border-2 relative ${
                  plan.popular ? "border-blue-600" : "border-slate-100"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <div className={`w-16 h-16 bg-gradient-to-r ${plan.gradient} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className="w-8 h-8 text-white" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                  <p className="text-slate-600 mb-4">{plan.description}</p>
                  
                  <div className="flex items-baseline justify-center mb-2">
                    <span className="text-5xl font-bold text-slate-900">${price}</span>
                    <span className="text-slate-600 ml-1">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                  </div>
                  
                  {billingCycle === 'yearly' && savings > 0 && (
                    <div className="text-sm text-green-600 font-medium">
                      Save ${savings}/year compared to monthly
                    </div>
                  )}
                </div>

                {/* Usage Limits */}
                <div className="mb-6 p-4 bg-slate-50 rounded-lg">
                  <h4 className="font-medium text-slate-900 mb-3">Usage Limits</h4>
                  <div className="space-y-2 text-sm text-slate-700">
                    <div className="flex justify-between">
                      <span>Videos:</span>
                      <span className="font-medium">{plan.limits.videos}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Quality:</span>
                      <span className="font-medium">{plan.limits.quality}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Trend Analysis:</span>
                      <span className="font-medium">{plan.limits.trends}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Visual Analysis:</span>
                      <span className="font-medium">{plan.limits.visual}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Team Size:</span>
                      <span className="font-medium">{plan.limits.team}</span>
                    </div>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handlePlanSelection(plan)}
                  className={`w-full py-4 rounded-xl font-semibold transition-all duration-200 ${
                    plan.popular
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg"
                      : "border-2 border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {plan.cta}
                </button>

                {plan.limitations.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <p className="text-xs text-slate-500 font-medium mb-2">LIMITATIONS:</p>
                    <ul className="space-y-1">
                      {plan.limitations.map((limitation, index) => (
                        <li key={index} className="text-xs text-slate-500">• {limitation}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Payment Methods */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Supported Payment Methods</h2>
            <p className="text-slate-600">We support multiple payment options for your convenience</p>
          </div>

          <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4">
            {paymentMethods.map((method) => (
              <div key={method.id} className="bg-white rounded-xl p-6 text-center border border-slate-200 hover:border-blue-300 hover:shadow-md transition-all">
                <div className="text-3xl mb-3">{method.icon}</div>
                <h3 className="font-medium text-slate-900 mb-1">{method.name}</h3>
                <p className="text-xs text-slate-600">{method.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Features Comparison */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Feature Comparison</h2>
            <p className="text-slate-600">Compare features across all plans</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left py-4 px-6 font-semibold text-slate-900">Features</th>
                    <th className="text-center py-4 px-6 font-semibold text-slate-900">Free</th>
                    <th className="text-center py-4 px-6 font-semibold text-slate-900 bg-blue-50">Basic</th>
                    <th className="text-center py-4 px-6 font-semibold text-slate-900">Pro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { feature: "AI Video Generation", free: "5 videos", basic: "50/month", pro: "Unlimited" },
                    { feature: "Video Quality", free: "720p", basic: "1080p/4K", pro: "4K/8K" },
                    { feature: "Watermark", free: "Yes", basic: "No", pro: "No" },
                    { feature: "Trend Analysis", free: "5 total", basic: "50/month", pro: "Unlimited" },
                    { feature: "Visual Analysis", free: "5 total", basic: "30/month", pro: "Unlimited" },
                    { feature: "Team Members", free: "1 user", basic: "3 users", pro: "10 users" },
                    { feature: "API Access", free: "No", basic: "Limited", pro: "Full" },
                    { feature: "Priority Support", free: "No", basic: "Yes", pro: "Dedicated" },
                    { feature: "Custom Branding", free: "No", basic: "Limited", pro: "Full" },
                    { feature: "Advanced AI Models", free: "No", basic: "Yes", pro: "All Models" }
                  ].map((row, index) => (
                    <tr key={index}>
                      <td className="py-4 px-6 font-medium text-slate-900">{row.feature}</td>
                      <td className="text-center py-4 px-6 text-slate-600">{row.free}</td>
                      <td className="text-center py-4 px-6 text-slate-600 bg-blue-50">{row.basic}</td>
                      <td className="text-center py-4 px-6 text-slate-600">{row.pro}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                question: "Can I change my plan anytime?",
                answer: "Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle, and you'll receive prorated credits for any unused time."
              },
              {
                question: "What payment methods do you accept?",
                answer: "We accept all major credit cards, PayPal, Apple Pay, Google Pay, Alipay, and WeChat Pay. All payments are processed securely through our certified payment partners."
              },
              {
                question: "Is there a free trial?",
                answer: "Yes! We offer a 14-day free trial on all paid plans. You can cancel anytime during the trial period without being charged."
              },
              {
                question: "Do you offer refunds?",
                answer: "We offer a 30-day money-back guarantee for all paid plans. If you're not satisfied, contact our support team for a full refund."
              },
              {
                question: "What happens when I reach my usage limits?",
                answer: "When you approach your limits, we'll notify you via email. You can upgrade your plan or purchase additional credits to continue using the service."
              },
              {
                question: "Can I cancel my subscription?",
                answer: "Yes, you can cancel your subscription at any time from your account settings. You'll continue to have access until the end of your current billing period."
              },
              {
                question: "Do you offer volume discounts?",
                answer: "Yes, we offer custom enterprise plans with volume discounts for larger organizations. Contact our sales team to discuss your specific needs."
              },
              {
                question: "Are there any setup fees?",
                answer: "No, there are no setup fees or hidden charges. You only pay the monthly or yearly subscription fee for the plan you choose."
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  {faq.question}
                </h3>
                <p className="text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Renewal Notifications */}
        <div className="mb-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white text-center">
            <Clock className="w-16 h-16 mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-4">Never Miss a Renewal</h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              We'll remind you before your subscription expires with notifications 3 weeks, 2 weeks, and 1 week in advance. 
              You can also manage your renewal preferences in your account settings.
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white/10 rounded-xl p-4">
                <h3 className="font-semibold mb-2">3 Weeks Before</h3>
                <p className="text-blue-100 text-sm">Early reminder email with renewal options</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <h3 className="font-semibold mb-2">1 Week Before</h3>
                <p className="text-blue-100 text-sm">Final reminder with easy renewal link</p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Auto-Renewal</h3>
                <p className="text-blue-100 text-sm">Seamless continuation (can be disabled)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Trust */}
        <div className="mb-16">
          <div className="bg-white rounded-2xl p-8 border border-slate-100">
            <div className="flex items-center justify-center mb-6">
              <Shield className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-900 mb-6">Secure & Trusted</h2>
            
            <div className="grid md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-3xl mb-2">🔒</div>
                <h3 className="font-semibold text-slate-900 mb-2">SSL Encrypted</h3>
                <p className="text-sm text-slate-600">All data transmitted securely</p>
              </div>
              <div>
                <div className="text-3xl mb-2">🏦</div>
                <h3 className="font-semibold text-slate-900 mb-2">Bank-Level Security</h3>
                <p className="text-sm text-slate-600">PCI DSS compliant payments</p>
              </div>
              <div>
                <div className="text-3xl mb-2">🛡️</div>
                <h3 className="font-semibold text-slate-900 mb-2">Privacy Protected</h3>
                <p className="text-sm text-slate-600">GDPR & CCPA compliant</p>
              </div>
              <div>
                <div className="text-3xl mb-2">⚡</div>
                <h3 className="font-semibold text-slate-900 mb-2">99.9% Uptime</h3>
                <p className="text-sm text-slate-600">Reliable service guarantee</p>
              </div>
            </div>
          </div>
        </div>

        {/* Enterprise Section */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-12 text-white text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Need Something Custom?</h2>
          <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
            For large organizations, we offer custom plans with dedicated infrastructure, advanced security, and personalized support.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white/5 rounded-xl p-4">
              <h3 className="font-semibold mb-2">Volume Discounts</h3>
              <p className="text-slate-300 text-sm">Special pricing for high-volume usage</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <h3 className="font-semibold mb-2">Dedicated Support</h3>
              <p className="text-slate-300 text-sm">Direct line to our engineering team</p>
            </div>
            <div className="bg-white/5 rounded-xl p-4">
              <h3 className="font-semibold mb-2">Custom Features</h3>
              <p className="text-slate-300 text-sm">Tailored solutions for your needs</p>
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/contact')}
            className="bg-white text-slate-900 px-8 py-4 rounded-xl font-semibold hover:bg-slate-100 transition-colors"
          >
            Contact Enterprise Sales
          </button>
        </div>

        {/* CTA Section */}
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-100">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Ready to Start Creating?
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            Join thousands of creators who are already using NewsVid AI to grow their audience
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link
                to="/create"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <span>Start Creating Videos</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <button
                  onClick={redirectToLogin}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200"
                >
                  Start Free Trial
                </button>
                <Link
                  to="/"
                  className="border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-xl text-lg font-semibold hover:border-slate-300 transition-colors"
                >
                  Learn More
                </Link>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
