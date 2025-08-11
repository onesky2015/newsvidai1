import { CheckCircle, Sparkles, Clock, Users, TrendingUp, Zap, Globe, Shield, Video, Brain, Camera, Download } from "lucide-react";
import Header from "@/react-app/components/Header";
import Footer from "@/react-app/components/Footer";
import { Link } from "react-router";

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-8">
            <div className="relative p-4 bg-white rounded-2xl shadow-lg">
              <Sparkles className="w-12 h-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Powerful{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Features
            </span>
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto">
            Discover all the advanced features that make NewsVid AI the ultimate platform for creating viral news videos
          </p>
        </div>

        {/* Core Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
              <Brain className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-4">AI Content Analysis</h3>
            <p className="text-slate-600 mb-4">
              Our advanced AI analyzes news articles to extract key information, sentiment, and create compelling narratives automatically.
            </p>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Sentiment analysis
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Key point extraction
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Auto summarization
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
              <Video className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-4">Automated Video Generation</h3>
            <p className="text-slate-600 mb-4">
              Transform text content into engaging videos with AI-generated visuals, transitions, and professional editing.
            </p>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Dynamic visual creation
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Smart transitions
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Multiple formats
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-6">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-4">Lightning Fast Processing</h3>
            <p className="text-slate-600 mb-4">
              Generate professional-quality videos in under 5 minutes with our optimized AI processing pipeline.
            </p>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Sub-5 minute generation
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Real-time progress tracking
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Queue management
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-6">
              <Globe className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-4">Multi-Platform Optimization</h3>
            <p className="text-slate-600 mb-4">
              Videos optimized for TikTok, YouTube Shorts, Instagram Reels, and other social media platforms.
            </p>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Platform-specific ratios
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Optimal length timing
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Export presets
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center mb-6">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-4">Trend Analysis</h3>
            <p className="text-slate-600 mb-4">
              Stay ahead of the curve with AI that identifies trending topics and suggests optimal posting times.
            </p>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Trending topic detection
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Viral prediction scoring
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Optimal timing suggestions
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-6">
              <Shield className="w-6 h-6 text-indigo-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-4">Enterprise Security</h3>
            <p className="text-slate-600 mb-4">
              Bank-grade security with encrypted data processing and secure API integrations for all AI services.
            </p>
            <ul className="space-y-2">
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                End-to-end encryption
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Secure API handling
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <CheckCircle className="w-4 h-4 text-green-600 mr-2" />
                Data privacy compliance
              </li>
            </ul>
          </div>
        </div>

        {/* Advanced Features */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 mb-16 text-white">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Advanced AI Capabilities</h2>
            <p className="text-xl text-blue-100 mb-8">
              Powered by cutting-edge artificial intelligence and machine learning technologies
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
                <Camera className="w-8 h-8 text-white mb-4" />
                <h3 className="text-lg font-semibold mb-2">Smart Visual Selection</h3>
                <p className="text-blue-100">
                  AI automatically selects and generates relevant visuals that match your news content's tone and context.
                </p>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
                <Zap className="w-8 h-8 text-white mb-4" />
                <h3 className="text-lg font-semibold mb-2">Dynamic Script Generation</h3>
                <p className="text-blue-100">
                  Create engaging, natural-sounding scripts that maintain viewer attention throughout the video.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Integration Features */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Seamless Integrations</h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-slate-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="font-bold text-slate-700">API</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">RESTful API</h3>
              <p className="text-sm text-slate-600">Integrate with your existing workflow</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-slate-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Download className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Multiple Formats</h3>
              <p className="text-sm text-slate-600">MP4, WebM, and more export options</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-slate-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Users className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Team Collaboration</h3>
              <p className="text-sm text-slate-600">Share and collaborate on projects</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 text-center shadow-sm border border-slate-100">
              <div className="w-12 h-12 bg-slate-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Globe className="w-6 h-6 text-slate-700" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Global CDN</h3>
              <p className="text-sm text-slate-600">Fast delivery worldwide</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-slate-100">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Ready to Experience These Features?
          </h2>
          <p className="text-xl text-slate-600 mb-8">
            Start creating amazing news videos with our advanced AI technology today
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/create"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200"
            >
              Start Creating Videos
            </Link>
            <Link
              to="/dashboard"
              className="border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-xl text-lg font-semibold hover:border-slate-300 transition-colors"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
