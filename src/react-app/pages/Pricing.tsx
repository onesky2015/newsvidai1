import { CheckCircle, Star, Zap, Crown, ArrowRight, Users } from "lucide-react";
import Header from "@/react-app/components/Header";
import { Link } from "react-router";
import { useAuth } from "@getmocha/users-service/react";

export default function PricingPage() {
  const { user, redirectToLogin } = useAuth();

  const plans = [
    {
      name: "Free",
      price: 0,
      period: "month",
      description: "Perfect for trying out NewsVid AI",
      features: [
        "5 videos per month",
        "720p video quality", 
        "Watermarked videos",
        "Basic templates",
        "Community support"
      ],
      limitations: [
        "Watermark on videos",
        "Limited quality options",
        "Basic support only"
      ],
      cta: "Get Started Free",
      popular: false,
      icon: Users,
      gradient: "from-slate-500 to-slate-600"
    },
    {
      name: "Basic",
      price: 19,
      period: "month",
      description: "For regular content creators",
      features: [
        "50 videos per month",
        "1080p video quality",
        "No watermarks",
        "Advanced templates",
        "Priority support",
        "Custom thumbnails",
        "Multiple export formats"
      ],
      limitations: [],
      cta: "Start Free Trial",
      popular: true,
      icon: Star,
      gradient: "from-blue-600 to-purple-600"
    },
    {
      name: "Pro",
      price: 49,
      period: "month", 
      description: "For professional creators and agencies",
      features: [
        "Unlimited videos",
        "4K video quality",
        "Custom branding",
        "Advanced AI features",
        "API access",
        "Dedicated support",
        "Team collaboration",
        "White-label solution",
        "Custom integrations"
      ],
      limitations: [],
      cta: "Contact Sales",
      popular: false,
      icon: Crown,
      gradient: "from-purple-600 to-pink-600"
    }
  ];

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
          
          <div className="inline-flex items-center bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
            <CheckCircle className="w-4 h-4 mr-2" />
            14-day free trial on all paid plans
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {plans.map((plan) => {
            const IconComponent = plan.icon;
            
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
                  
                  <div className="flex items-baseline justify-center">
                    <span className="text-5xl font-bold text-slate-900">${plan.price}</span>
                    <span className="text-slate-600 ml-1">/{plan.period}</span>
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
                  onClick={plan.name === "Free" && !user ? redirectToLogin : undefined}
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

        {/* FAQ Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">
                Can I change my plan anytime?
              </h3>
              <p className="text-slate-600">
                Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle, and you'll receive prorated credits for any unused time.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">
                What happens to my videos if I downgrade?
              </h3>
              <p className="text-slate-600">
                All your existing videos will remain accessible. However, your monthly video creation limit will adjust to your new plan starting the next billing cycle.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">
                Is there a free trial?
              </h3>
              <p className="text-slate-600">
                Yes! We offer a 14-day free trial on all paid plans. You can cancel anytime during the trial period without being charged.
              </p>
            </div>
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">
                Do you offer refunds?
              </h3>
              <p className="text-slate-600">
                We offer a 30-day money-back guarantee for all paid plans. If you're not satisfied, contact our support team for a full refund.
              </p>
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
          
          <button className="bg-white text-slate-900 px-8 py-4 rounded-xl font-semibold hover:bg-slate-100 transition-colors">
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
