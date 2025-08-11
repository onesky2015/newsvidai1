import { useState, useEffect, useRef } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { MessageCircle, Bot, Send, Search, Mail, Clock, Loader2, User, Sparkles, HelpCircle, FileText, Video, TrendingUp, CreditCard } from "lucide-react";
import Header from "@/react-app/components/Header";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  tags: string[];
}

interface SupportTicket {
  id: string;
  subject: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_at: string;
  last_updated: string;
}

export default function HelpSupport() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'chat' | 'faq' | 'contact' | 'tickets'>('chat');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hi! I\'m Nova, your AI assistant for NewsVid AI. I can help you with:\n\n• Creating and editing videos\n• Understanding our features\n• Troubleshooting issues\n• Billing and subscription questions\n• Getting started guides\n\nWhat can I help you with today?',
      timestamp: new Date()
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredFAQs, setFilteredFAQs] = useState<FAQItem[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const faqItems: FAQItem[] = [
    {
      id: '1',
      question: 'How do I create my first AI video?',
      answer: 'To create your first video:\n1. Go to the "Create Video" page\n2. Choose between URL or topic input\n3. Select your target platform (YouTube, TikTok, etc.)\n4. Enter your news content or URL\n5. Click "Generate Video" and wait 3-5 minutes\n\nYour video will be ready for download and sharing!',
      category: 'Getting Started',
      tags: ['video', 'create', 'getting started', 'tutorial']
    },
    {
      id: '2',
      question: 'What video formats and qualities are supported?',
      answer: 'We support multiple formats based on your plan:\n\n**Free Plan:** 720p MP4 with watermark\n**Basic Plan:** 1080p and 4K in MP4, MOV formats\n**Pro Plan:** Up to 8K in multiple formats (MP4, MOV, AVI, WebM)\n\nAll videos are optimized for different platforms with proper aspect ratios.',
      category: 'Video Creation',
      tags: ['video', 'quality', 'formats', 'resolution', 'platform']
    },
    {
      id: '3',
      question: 'How does trend analysis work?',
      answer: 'Our trend analysis uses multiple data sources:\n\n• Google Trends for search volume\n• Social media mentions (Twitter, Reddit)\n• News article coverage\n• YouTube and TikTok trending data\n\nYou can select which sources to include and choose from different AI models for analysis depth. Results include viral scores, optimal posting times, and growth predictions.',
      category: 'Features',
      tags: ['trends', 'analysis', 'viral', 'social media', 'data']
    },
    {
      id: '4',
      question: 'Can I upload my own videos for analysis?',
      answer: 'Yes! With our Visual Analysis feature:\n\n1. Go to Visual Analysis page\n2. Switch to "Upload Video" mode\n3. Upload files up to 500MB\n4. Choose your analysis model\n5. Get professional director-level insights\n\nSupported formats: MP4, MOV, AVI. You\'ll receive detailed reports on composition, color theory, technical quality, and platform optimization.',
      category: 'Features',
      tags: ['upload', 'visual analysis', 'video analysis', 'director insights']
    },
    {
      id: '5',
      question: 'How do team collaboration features work?',
      answer: 'Team collaboration includes:\n\n• **Member Management:** Invite up to 3-10 members (plan dependent)\n• **Role-Based Access:** Owner, Admin, Editor, Viewer roles\n• **Project Sharing:** Share projects with specific permissions\n• **Collaboration Links:** Create shareable links with expiry dates\n• **Real-time Updates:** See changes and comments in real-time\n\nYou can manage all team settings from the Team Collaboration page.',
      category: 'Features',
      tags: ['team', 'collaboration', 'sharing', 'permissions', 'members']
    },
    {
      id: '6',
      question: 'What payment methods do you accept?',
      answer: 'We accept multiple payment methods:\n\n• **Credit/Debit Cards:** Visa, MasterCard, American Express\n• **Digital Wallets:** PayPal, Apple Pay, Google Pay\n• **Regional Options:** Alipay, WeChat Pay\n• **Business:** Bank transfers for enterprise plans\n\nAll payments are secure and PCI DSS compliant. Processing fees may apply based on the payment method.',
      category: 'Billing',
      tags: ['payment', 'billing', 'credit card', 'paypal', 'subscription']
    },
    {
      id: '7',
      question: 'How do I request a refund?',
      answer: 'We offer a 30-day money-back guarantee:\n\n1. Go to the Refund page in your account\n2. Select the subscription to refund\n3. Choose your reason\n4. Submit the request\n\nRefunds are processed within 5-7 business days. You\'ll receive email updates on the status. Note that account access ends when the refund is processed.',
      category: 'Billing',
      tags: ['refund', 'money back', 'guarantee', 'billing', 'subscription']
    },
    {
      id: '8',
      question: 'What are the usage limits for each plan?',
      answer: '**Free Plan:**\n• 5 videos total\n• 5 trend analyses\n• 5 visual analyses\n• 1 user only\n\n**Basic Plan:**\n• 50 videos/month\n• 50 trend analyses/month\n• 30 visual analyses/month\n• 3 team members\n\n**Pro Plan:**\n• Unlimited everything\n• 10 team members\n• API access',
      category: 'Plans',
      tags: ['limits', 'usage', 'plans', 'subscription', 'credits']
    },
    {
      id: '9',
      question: 'How do I upgrade or downgrade my plan?',
      answer: 'To change your plan:\n\n1. Go to your Dashboard\n2. Click "Manage Subscription"\n3. Select your new plan\n4. Confirm the change\n\nUpgrades take effect immediately. Downgrades take effect at your next billing cycle. You\'ll receive prorated credits for upgrades.',
      category: 'Plans',
      tags: ['upgrade', 'downgrade', 'plan', 'subscription', 'billing']
    },
    {
      id: '10',
      question: 'Is my data secure and private?',
      answer: 'Yes, we take security seriously:\n\n• **Encryption:** All data encrypted in transit and at rest\n• **Compliance:** GDPR, CCPA, SOC 2 compliant\n• **Access Control:** Role-based permissions\n• **Audit Logs:** Complete activity tracking\n• **Data Residency:** Choose your data location\n\nWe never share your content with third parties. You own all videos you create.',
      category: 'Security',
      tags: ['security', 'privacy', 'data', 'encryption', 'compliance']
    }
  ];

  useEffect(() => {
    // Filter FAQs based on search query
    if (searchQuery.trim()) {
      const filtered = faqItems.filter(item =>
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredFAQs(filtered);
    } else {
      setFilteredFAQs(faqItems);
    }
  }, [searchQuery]);

  useEffect(() => {
    // Scroll to bottom of chat
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (user && activeTab === 'tickets') {
      fetchSupportTickets();
    }
  }, [user, activeTab]);

  const fetchSupportTickets = async () => {
    try {
      const response = await fetch('/api/support/tickets');
      if (response.ok) {
        const data = await response.json();
        setSupportTickets(data.tickets || []);
      }
    } catch (error) {
      console.error('Failed to fetch support tickets:', error);
    }
  };

  const sendMessage = async () => {
    if (!currentMessage.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: currentMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsTyping(true);

    try {
      // Simulate AI response - in production, integrate with your AI service
      const response = await fetch('/api/chat/nova', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: currentMessage,
          history: chatMessages.slice(-10) // Send last 10 messages for context
        })
      });

      let aiResponse = '';
      if (response.ok) {
        const data = await response.json();
        aiResponse = data.response;
      } else {
        aiResponse = getContextualResponse(currentMessage);
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      };

      setChatMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment, or check our FAQ section for immediate help!",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const getContextualResponse = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('create') && lowerMessage.includes('video')) {
      return 'To create a video:\n\n1. Click "Create Video" in the header\n2. Choose between entering a news URL or topic\n3. Select your target platform (YouTube, TikTok, etc.)\n4. Configure advanced settings if needed\n5. Click "Generate Video"\n\nThe process takes 3-5 minutes. You\'ll see a progress bar and can leave the page while it generates. Need help with a specific step?';
    }
    
    if (lowerMessage.includes('trend') || lowerMessage.includes('analysis')) {
      return 'Trend Analysis helps you find viral content opportunities!\n\n**How to use it:**\n1. Go to Trend Analysis page\n2. Select your data sources (Google, Twitter, etc.)\n3. Choose an analysis model\n4. Enter keywords or topics\n5. Get detailed reports with viral scores\n\n**Free users:** 5 analyses\n**Paid users:** 50/month or unlimited\n\nWant to try it out?';
    }
    
    if (lowerMessage.includes('visual') && lowerMessage.includes('analysis')) {
      return 'Visual Analysis gives you professional director-level insights!\n\n**You can analyze:**\n• Your generated videos\n• Uploaded video files (up to 500MB)\n\n**You\'ll get scores on:**\n• Composition & framing\n• Color theory & harmony\n• Technical quality\n• Platform optimization\n• Engagement prediction\n\nIt\'s like having a film school professor review your videos! Ready to analyze something?';
    }
    
    if (lowerMessage.includes('team') || lowerMessage.includes('collaborat')) {
      return 'Team Collaboration lets you work together seamlessly!\n\n**Features:**\n• Invite team members with different roles\n• Share projects with specific permissions\n• Create shareable collaboration links\n• Real-time project updates\n\n**Roles:**\n• **Viewer:** Can only view\n• **Editor:** Can edit and create\n• **Admin:** Full team management\n\nYour plan determines team size limits. Need help inviting someone?';
    }
    
    if (lowerMessage.includes('payment') || lowerMessage.includes('billing') || lowerMessage.includes('subscription')) {
      return 'I can help with billing questions!\n\n**Common topics:**\n• Upgrading/downgrading plans\n• Payment methods and processing\n• Viewing invoices and receipts\n• Managing subscription settings\n• Refund requests\n\n**We accept:** Credit cards, PayPal, Apple Pay, Google Pay, Alipay, WeChat Pay\n\nWhat specific billing question do you have?';
    }
    
    if (lowerMessage.includes('refund')) {
      return 'We offer a 30-day money-back guarantee!\n\n**To request a refund:**\n1. Go to your Account → Refund page\n2. Select the subscription to refund\n3. Choose your reason\n4. Submit the request\n\n**Timeline:**\n• Review: 2-3 business days\n• Processing: 5-7 business days\n• Refund appears: Depends on payment method\n\nYou\'ll get email updates on the status. Need help with the refund process?';
    }
    
    if (lowerMessage.includes('plan') || lowerMessage.includes('limit') || lowerMessage.includes('upgrade')) {
      return 'Here are our current plans:\n\n**Free:** 5 videos total, basic features\n**Basic ($19/month):** 50 videos/month, 1080p quality, 3 team members\n**Pro ($49/month):** Unlimited everything, 4K quality, 10 team members\n\n**Yearly billing:** Save 20%!\n\nYou can upgrade anytime from your dashboard. Upgrades are immediate, downgrades happen at next billing cycle. Which plan interests you?';
    }
    
    if (lowerMessage.includes('security') || lowerMessage.includes('privacy') || lowerMessage.includes('data')) {
      return 'Your data security is our top priority!\n\n**Security measures:**\n• Bank-level encryption (AES-256)\n• SOC 2 Type II compliance\n• GDPR & CCPA compliant\n• Regular security audits\n• Role-based access controls\n\n**Privacy:**\n• You own all content you create\n• We never share your videos\n• Data residency options available\n• Complete audit logs\n\nAny specific security concerns I can address?';
    }
    
    // Default response
    return 'I\'d be happy to help! I can assist with:\n\n🎬 **Video Creation** - How to create and customize videos\n📊 **Feature Guides** - Trend analysis, visual analysis, team tools\n💳 **Billing & Plans** - Subscriptions, payments, refunds\n🔧 **Technical Support** - Troubleshooting and how-to guides\n🔒 **Security & Privacy** - Data protection and compliance\n\nWhat would you like to know more about? Or feel free to ask me anything specific!';
  };

  // Removed unused submitSupportTicket function to fix TypeScript warning

  const categories = ['All', 'Getting Started', 'Video Creation', 'Features', 'Billing', 'Plans', 'Security'];
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredByCategory = selectedCategory === 'All' 
    ? filteredFAQs 
    : filteredFAQs.filter(item => item.category === selectedCategory);

  if (isPending) {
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
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative p-4 bg-white rounded-2xl shadow-lg">
              <Bot className="w-12 h-12 text-blue-600" />
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-white" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            Get{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Help & Support
            </span>
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            Chat with Nova AI, browse our knowledge base, or contact our support team
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-center mb-8">
          <div className="bg-white rounded-xl p-1 shadow-sm border border-slate-200">
            {[
              { id: 'chat', label: 'AI Assistant', icon: MessageCircle },
              { id: 'faq', label: 'FAQ', icon: HelpCircle },
              { id: 'contact', label: 'Contact', icon: Mail },
              { id: 'tickets', label: 'My Tickets', icon: FileText }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                className={`px-6 py-3 rounded-lg transition-all flex items-center space-x-2 ${
                  activeTab === id
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                    <Bot className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Nova AI Assistant</h2>
                    <p className="text-blue-100">I'm here to help 24/7!</p>
                  </div>
                  <div className="ml-auto flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-blue-100 text-sm">Online</span>
                  </div>
                </div>
              </div>

              {/* Chat Messages */}
              <div className="h-96 overflow-y-auto p-6 space-y-4">
                {chatMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-xs lg:max-w-md ${message.role === 'user' ? 'order-1' : 'order-2'}`}>
                      <div
                        className={`rounded-2xl px-4 py-3 ${
                          message.role === 'user'
                            ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                            : 'bg-slate-100 text-slate-900'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 px-2">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mx-3 ${message.role === 'user' ? 'order-2' : 'order-1'}`}>
                      {message.role === 'user' ? (
                        <User className="w-5 h-5 text-slate-400" />
                      ) : (
                        <Bot className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="max-w-xs lg:max-w-md order-2">
                      <div className="rounded-2xl px-4 py-3 bg-slate-100 text-slate-900">
                        <div className="flex items-center space-x-1">
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mx-3 order-1">
                      <Bot className="w-5 h-5 text-blue-600" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input */}
              <div className="border-t border-slate-200 p-6">
                <div className="flex space-x-4">
                  <input
                    type="text"
                    value={currentMessage}
                    onChange={(e) => setCurrentMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type your question here..."
                    className="flex-1 px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={isTyping}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!currentMessage.trim() || isTyping}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2 mt-4">
                  {[
                    'How to create videos?',
                    'Trend analysis guide',
                    'Visual analysis features',
                    'Team collaboration',
                    'Billing questions',
                    'Upgrade my plan'
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setCurrentMessage(suggestion)}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1 rounded-full transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FAQ Tab */}
        {activeTab === 'faq' && (
          <div className="max-w-6xl mx-auto">
            {/* Search */}
            <div className="mb-8">
              <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search frequently asked questions..."
                  className="w-full pl-12 pr-4 py-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                />
              </div>
            </div>

            {/* Categories */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* FAQ Items */}
            <div className="grid md:grid-cols-2 gap-6">
              {filteredByCategory.map((faq) => (
                <div key={faq.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <div className="flex items-start space-x-3 mb-4">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      {faq.category === 'Getting Started' && <Video className="w-4 h-4 text-white" />}
                      {faq.category === 'Features' && <TrendingUp className="w-4 h-4 text-white" />}
                      {faq.category === 'Billing' && <CreditCard className="w-4 h-4 text-white" />}
                      {!['Getting Started', 'Features', 'Billing'].includes(faq.category) && <HelpCircle className="w-4 h-4 text-white" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 mb-2">{faq.question}</h3>
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                        {faq.category}
                      </span>
                    </div>
                  </div>
                  <p className="text-slate-600 whitespace-pre-wrap text-sm leading-relaxed">
                    {faq.answer}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-4">
                    {faq.tags.slice(0, 3).map((tag) => (
                      <span key={tag} className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {filteredByCategory.length === 0 && (
              <div className="text-center py-12">
                <Search className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 mb-2">No results found</h3>
                <p className="text-slate-500">
                  Try different keywords or browse all categories
                </p>
              </div>
            )}
          </div>
        )}

        {/* Contact Tab */}
        {activeTab === 'contact' && (
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Contact Methods */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <MessageCircle className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Live Chat</h3>
                  </div>
                  <p className="text-slate-600 mb-4">
                    Chat with our AI assistant Nova 24/7 for instant help
                  </p>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200"
                  >
                    Start Chat
                  </button>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Mail className="w-5 h-5 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Email Support</h3>
                  </div>
                  <p className="text-slate-600 mb-4">
                    Send us an email and we'll respond within 24 hours
                  </p>
                  <p className="text-sm text-slate-500">
                    support@newsvidai.com
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Clock className="w-5 h-5 text-purple-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">Support Hours</h3>
                  </div>
                  <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex justify-between">
                      <span>AI Assistant:</span>
                      <span className="font-medium text-green-600">24/7 Available</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Human Support:</span>
                      <span>9 AM - 6 PM EST</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Weekends:</span>
                      <span>Limited hours</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Form */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-900 mb-6">Send us a message</h3>
                
                <form className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Subject
                    </label>
                    <input
                      type="text"
                      placeholder="Brief description of your issue"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Priority
                    </label>
                    <select className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Message
                    </label>
                    <textarea
                      rows={6}
                      placeholder="Please describe your issue in detail..."
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    ></textarea>
                  </div>
                  
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition-all duration-200"
                  >
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Tickets Tab */}
        {activeTab === 'tickets' && (
          <div className="max-w-4xl mx-auto">
            {user ? (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
                <div className="p-6 border-b border-slate-200">
                  <h2 className="text-xl font-semibold text-slate-900">My Support Tickets</h2>
                  <p className="text-slate-600">Track your support requests and responses</p>
                </div>
                
                <div className="p-6">
                  {supportTickets.length > 0 ? (
                    <div className="space-y-4">
                      {supportTickets.map((ticket) => (
                        <div key={ticket.id} className="border border-slate-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-medium text-slate-900">{ticket.subject}</h3>
                              <p className="text-sm text-slate-600">
                                Created: {new Date(ticket.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className={`px-3 py-1 rounded-lg text-xs font-medium ${
                                ticket.status === 'open' ? 'bg-yellow-100 text-yellow-800' :
                                ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                ticket.status === 'resolved' ? 'bg-green-100 text-green-800' :
                                'bg-slate-100 text-slate-800'
                              }`}>
                                {ticket.status.replace('_', ' ')}
                              </span>
                              <span className={`px-2 py-1 rounded text-xs ${
                                ticket.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                                ticket.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-slate-100 text-slate-800'
                              }`}>
                                {ticket.priority}
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-slate-500">
                            Last updated: {new Date(ticket.last_updated).toLocaleDateString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-slate-700 mb-2">No support tickets</h3>
                      <p className="text-slate-500 mb-6">You haven't created any support tickets yet</p>
                      <button
                        onClick={() => setActiveTab('contact')}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200"
                      >
                        Contact Support
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-slate-100">
                <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-700 mb-2">Sign in required</h3>
                <p className="text-slate-500 mb-6">Please sign in to view your support tickets</p>
                <button
                  onClick={() => navigate('/login')}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  Sign In
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
