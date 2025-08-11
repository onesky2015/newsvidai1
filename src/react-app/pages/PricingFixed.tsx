import { useState } from "react";
import { CheckCircle, Star, Zap, Crown, ArrowRight, Users } from "lucide-react";
import Header from "@/react-app/components/Header";
import Footer from "@/react-app/components/Footer";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { useLanguage } from "@/react-app/contexts/LanguageContext";

export default function PricingFixed() {
  const { user, redirectToLogin } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  const plans = [
    {
      id: 'free',
      name: t('home.pricing.free'),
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
      cta: t('home.pricing.get_started_free'),
      popular: false,
      icon: Users,
      gradient: "from-slate-500 to-slate-600"
    },
    {
      id: 'basic',
      name: t('home.pricing.basic'),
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
      cta: t('home.pricing.start_free_trial'),
      popular: true,
      icon: Star,
      gradient: "from-blue-600 to-purple-600"
    },
    {
      id: 'pro',
      name: t('home.pricing.pro'),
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
      cta: t('home.pricing.start_free_trial'),
      popular: false,
      icon: Crown,
      gradient: "from-purple-600 to-pink-600"
    }
  ];

  const handlePlanSelection = (plan: any) => {
    if (plan.id === "free") {
      if (user) {
        navigate('/dashboard');
      } else {
        redirectToLogin();
      }
      return;
    }

    if (!user) {
      redirectToLogin();
      return;
    }

    // Navigate to payment page with plan details
    const planData = {
      ...plan,
      finalPrice: plan.price[billingCycle],
      billingCycle,
      savings: billingCycle === 'yearly' ? (plan.price.monthly * 12) - (plan.price.yearly * 12) : 0
    };

    navigate('/payment', { 
      state: { 
        plan: planData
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
                key={plan.id}
                className={`bg-white rounded-2xl p-8 shadow-sm border-2 relative ${
                  plan.popular ? "border-blue-600" : "border-slate-100"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-full text-sm font-medium">
                      {t('home.pricing.most_popular')}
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

        {/* CTA Section */}
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-100">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            {t('home.cta.title')}
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            {t('home.cta.subtitle')}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              <Link
                to="/create"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <span>{t('home.cta.create_first_video')}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <button
                  onClick={redirectToLogin}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200"
                >
                  {t('home.pricing.start_free_trial')}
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

      <Footer />
    </div>
  );
}
