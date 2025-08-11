import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'zh';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation data
const translations = {
  en: {
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.cancel': 'Cancel',
    'common.confirm': 'Confirm',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.back': 'Back',
    
    // Header
    'header.features': 'Features',
    'header.pricing': 'Pricing',
    'header.about': 'About',
    'header.help': 'Help',
    'header.dashboard': 'Dashboard',
    'header.create_video': 'Create Video',
    'header.sign_in': 'Sign In',
    'header.logout': 'Logout',
    
    // Home page
    'home.hero.title': 'Transform News into Viral Videos',
    'home.hero.subtitle': 'Create professional short-form videos from trending news with AI. Perfect for TikTok, YouTube Shorts, and social media in minutes.',
    'home.hero.start_creating': 'Start Creating Videos',
    'home.hero.watch_demo': 'Watch Demo',
    'home.hero.go_to_dashboard': 'Go to Dashboard',
    
    'home.features.title': 'Why Choose NewsVid AI?',
    'home.features.subtitle': 'Save up to 62% of your video production time with our AI-powered automation',
    'home.features.fast.title': 'Lightning Fast Creation',
    'home.features.fast.description': 'Transform news articles into engaging videos in under 5 minutes. No editing skills required.',
    'home.features.ai.title': 'AI-Powered Intelligence',
    'home.features.ai.description': 'Our AI analyzes sentiment, extracts key points, and creates compelling narratives automatically.',
    'home.features.platform.title': 'Multi-Platform Ready',
    'home.features.platform.description': 'Export optimized videos for TikTok, YouTube Shorts, Instagram Reels, and more platforms.',
    
    'home.how_it_works.title': 'How It Works',
    'home.how_it_works.subtitle': 'From news to video in three simple steps',
    'home.how_it_works.step1.title': 'Input News Source',
    'home.how_it_works.step1.description': 'Paste a news URL or describe the topic you want to cover. Our AI will find and analyze the content.',
    'home.how_it_works.step2.title': 'AI Processing Magic',
    'home.how_it_works.step2.description': 'Our AI extracts key information, creates a compelling script, and generates visuals that match the story\'s sentiment.',
    'home.how_it_works.step3.title': 'Download & Share',
    'home.how_it_works.step3.description': 'Get your professional video ready for any platform. Share directly or download for further customization.',
    
    'home.pricing.title': 'Simple, Transparent Pricing',
    'home.pricing.subtitle': 'Choose the plan that fits your content creation needs',
    'home.pricing.free': 'Free',
    'home.pricing.basic': 'Basic',
    'home.pricing.pro': 'Pro',
    'home.pricing.most_popular': 'Most Popular',
    'home.pricing.get_started_free': 'Get Started Free',
    'home.pricing.start_free_trial': 'Start Free Trial',
    'home.pricing.contact_sales': 'Contact Sales',
    
    'home.cta.title': 'Ready to Transform Your Content Creation?',
    'home.cta.subtitle': 'Join thousands of creators who are already using NewsVid AI to create viral content',
    'home.cta.create_first_video': 'Create Your First Video',
    
    // CreateProject specific translations
    'please_enter_news_link_or_topic': 'Please enter a news link or topic',
    'initializing_task': 'Initializing task...',
    'failed_to_create_project': 'Failed to create project',
    'failed_to_check_status': 'Failed to check task status',
    'video_generation_failed': 'Video generation failed',
    'unknown_error': 'Unknown error occurred',
    'create_your': 'Create Your',
    'ai_video': 'AI Video',
    'transform_news_description': 'Transform news into engaging short-form videos in minutes',
    'video_configuration': 'Video Configuration',
    'content_source': 'Content Source',
    'news_url': 'News URL',
    'specific_article': 'Use specific article',
    'topic_keywords': 'Topic/Keywords',
    'let_ai_find': 'Let AI find the news',
    'news_article_url': 'News Article URL',
    'news_topic_keywords': 'News Topic or Keywords',
    'topic_placeholder': 'e.g., artificial intelligence, climate change, tech earnings',
    'video_style': 'Video Style',
    'news_report': 'News Report',
    'documentary': 'Documentary',
    'casual': 'Casual',
    'professional': 'Professional',
    'voice_selection': 'Voice Selection',
    'male_calm': 'Male - Calm',
    'female_energetic': 'Female - Energetic',
    'male_authoritative': 'Male - Authoritative',
    'female_friendly': 'Female - Friendly',
    'generating': 'Generating...',
    'start_generating_video': 'Start Generating Video',
    'video_credit_usage': 'This will use 1 video credit. You have',
    'credits_remaining': 'credits remaining',
    'ready_to_generate': 'Ready to Generate',
    'ready_description': 'Configure your video settings on the left and click "Start Generating Video" to begin creating your AI-powered video content.',
    'generation_progress': 'Generation Progress',
    'processing': 'Processing...',
    'initializing': 'Initializing',
    'analyzing_content': 'Analyzing content',
    'generating_script': 'Generating script',
    'creating_visuals': 'Creating visuals',
    'adding_audio': 'Adding audio',
    'finalizing': 'Finalizing',
    'generation_time_notice': 'Video generation typically takes 3-5 minutes. You can leave this page and return later.',
    'video_generated': 'Video Generated Successfully!',
    'video_not_supported': 'Your browser does not support the video tag.',
    'regenerate': 'Regenerate',
    'download_video': 'Download Video',
    'generation_failed': 'Generation Failed',
    'retry': 'Retry',
    
    // Payment
    'payment.title': 'Complete Your Purchase',
    'payment.back_to_pricing': 'Back to Pricing',
    'payment.select_payment': 'Select Payment Method',
    'payment.secure_payment': 'Secure Payment',
    'payment.secure_description': 'Your payment information is encrypted and secure. We never store your payment details.',
    'payment.complete_payment': 'Complete Payment',
    'payment.processing': 'Processing Payment...',
    'payment.order_summary': 'Order Summary',
    'payment.whats_included': 'What\'s Included',
    'payment.total': 'Total',
    'payment.money_back': '30-Day Money Back Guarantee',
    'payment.money_back_desc': 'Not satisfied? Get a full refund within 30 days, no questions asked.',
    'payment.free_trial': '14-Day Free Trial',
    
    // Admin
    'admin.login': 'Admin Login',
    'admin.email': 'Email',
    'admin.password': 'Password',
    'admin.login_button': 'Login to Admin Panel',
    'admin.dashboard': 'Admin Dashboard',
    'admin.total_users': 'Total Users',
    'admin.active_subs': 'Active Subs',
    'admin.pending_refunds': 'Pending Refunds',
    'admin.monthly_revenue': 'Monthly Revenue',
    'admin.videos_generated': 'Videos Generated',
    'admin.api_keys_active': 'API Keys Active',
    
    // Features
    'features.title': 'Powerful Features for Content Creators',
    'features.subtitle': 'Everything you need to create viral news videos',
    
    // Trend Analysis
    'trends.title': 'Trend Analysis',
    'trends.subtitle': 'Analyze trending topics and optimize your content strategy',
    'trends.search_placeholder': 'Enter keywords to analyze trends...',
    'trends.analyze_button': 'Analyze Trends',
    'trends.report_ready': 'Trend Analysis Report Ready',
    'trends.download_report': 'Download Report',
    'trends.viral_score': 'Viral Score',
    'trends.growth': 'Growth',
    'trends.volume': 'Volume',
    'trends.sentiment': 'Sentiment',
    'trends.optimal_timing': 'Optimal Timing',
    'trends.platforms': 'Platforms',
    'trends.competitors': 'Competitors',
    
    // Visual Analysis
    'visual.title': 'Visual Analysis',
    'visual.subtitle': 'Get professional insights on your video content',
    'visual.upload_video': 'Upload Video for Analysis',
    'visual.analyze_button': 'Analyze Video',
    'visual.composition': 'Composition',
    'visual.color': 'Color',
    'visual.technical': 'Technical',
    'visual.engagement': 'Engagement',
    'visual.overall_score': 'Overall Score',
    'visual.director_insights': 'Director Insights',
    'visual.recommendations': 'Recommendations',
    
    // Team
    'team.title': 'Team Collaboration',
    'team.subtitle': 'Work together on video projects',
    'team.invite_member': 'Invite Team Member',
    'team.share_project': 'Share Project',
    'team.members': 'Team Members',
    'team.projects': 'Shared Projects',
    'team.invites': 'Pending Invites',
    
    // Security
    'security.title': 'Enterprise Security',
    'security.subtitle': 'Bank-level security for your content',
    'security.features': 'Security Features',
    'security.audit_log': 'Security Audit Log',
    'security.settings': 'Security Settings',
    
    // Help
    'help.title': 'Help & Support',
    'help.subtitle': 'Get help with NewsVid AI',
    'help.search_placeholder': 'Search for help...',
    'help.faq': 'Frequently Asked Questions',
    'help.contact_support': 'Contact Support',
    'help.create_ticket': 'Create Support Ticket',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.welcome': 'Welcome back',
    'dashboard.create_video': 'Create New Video',
    'dashboard.recent_videos': 'Recent Videos',
    'dashboard.usage_stats': 'Usage Statistics',
    'dashboard.videos_created': 'Videos Created',
    'dashboard.credits_remaining': 'Credits Remaining',
    'dashboard.subscription': 'Subscription',
    
    // Footer
    'footer.product': 'Product',
    'footer.support': 'Support',
    'footer.help_center': 'Help Center',
    'footer.contact': 'Contact',
    'footer.about_us': 'About Us',
    'footer.privacy': 'Privacy Policy',
    'footer.rights': 'All rights reserved.',
  },
  zh: {
    // Common
    'common.loading': '加载中...',
    'common.error': '错误',
    'common.success': '成功',
    'common.cancel': '取消',
    'common.confirm': '确认',
    'common.save': '保存',
    'common.delete': '删除',
    'common.edit': '编辑',
    'common.back': '返回',
    
    // Header
    'header.features': '功能特色',
    'header.pricing': '价格方案',
    'header.about': '关于我们',
    'header.help': '帮助中心',
    'header.dashboard': '控制台',
    'header.create_video': '创建视频',
    'header.sign_in': '登录',
    'header.logout': '退出登录',
    
    // Home page
    'home.hero.title': '将新闻转化为热门视频',
    'home.hero.subtitle': '使用AI从热点新闻中创建专业短视频，完美适配抖音、YouTube Shorts等社交媒体平台，仅需几分钟。',
    'home.hero.start_creating': '开始创建视频',
    'home.hero.watch_demo': '观看演示',
    'home.hero.go_to_dashboard': '进入控制台',
    
    'home.features.title': '为什么选择NewsVid AI？',
    'home.features.subtitle': '使用我们的AI驱动自动化技术，节省高达62%的视频制作时间',
    'home.features.fast.title': '闪电般快速创作',
    'home.features.fast.description': '在5分钟内将新闻文章转换为引人入胜的视频，无需编辑技能。',
    'home.features.ai.title': 'AI智能分析',
    'home.features.ai.description': '我们的AI分析情感，提取关键要点，并自动创建引人注目的叙事。',
    'home.features.platform.title': '多平台适配',
    'home.features.platform.description': '为抖音、YouTube Shorts、Instagram Reels等多个平台导出优化的视频。',
    
    'home.how_it_works.title': '工作原理',
    'home.how_it_works.subtitle': '三个简单步骤，从新闻到视频',
    'home.how_it_works.step1.title': '输入新闻来源',
    'home.how_it_works.step1.description': '粘贴新闻链接或描述您想要报道的主题，我们的AI将查找并分析内容。',
    'home.how_it_works.step2.title': 'AI处理魔法',
    'home.how_it_works.step2.description': '我们的AI提取关键信息，创建引人注目的脚本，并生成与故事情感匹配的视觉效果。',
    'home.how_it_works.step3.title': '下载分享',
    'home.how_it_works.step3.description': '获得适用于任何平台的专业视频。直接分享或下载以进行进一步定制。',
    
    'home.pricing.title': '简单透明的定价',
    'home.pricing.subtitle': '选择适合您内容创作需求的方案',
    'home.pricing.free': '免费版',
    'home.pricing.basic': '基础版',
    'home.pricing.pro': '专业版',
    'home.pricing.most_popular': '最受欢迎',
    'home.pricing.get_started_free': '免费开始',
    'home.pricing.start_free_trial': '开始免费试用',
    'home.pricing.contact_sales': '联系销售',
    
    'home.cta.title': '准备好转变您的内容创作了吗？',
    'home.cta.subtitle': '加入数千名已在使用NewsVid AI创建热门内容的创作者',
    'home.cta.create_first_video': '创建您的第一个视频',
    
    // CreateProject specific translations
    'please_enter_news_link_or_topic': '请输入新闻链接或主题',
    'initializing_task': '初始化任务中...',
    'failed_to_create_project': '创建项目失败',
    'failed_to_check_status': '检查任务状态失败',
    'video_generation_failed': '视频生成失败',
    'unknown_error': '发生未知错误',
    'create_your': '创建您的',
    'ai_video': 'AI视频',
    'transform_news_description': '几分钟内将新闻转化为引人入胜的短视频',
    'video_configuration': '视频配置',
    'content_source': '内容来源',
    'news_url': '新闻链接',
    'specific_article': '使用特定文章',
    'topic_keywords': '主题/关键词',
    'let_ai_find': '让AI寻找新闻',
    'news_article_url': '新闻文章链接',
    'news_topic_keywords': '新闻主题或关键词',
    'topic_placeholder': '例如：人工智能、气候变化、科技财报',
    'video_style': '视频风格',
    'news_report': '新闻报道',
    'documentary': '纪录片',
    'casual': '休闲',
    'professional': '专业',
    'voice_selection': '语音选择',
    'male_calm': '男声 - 沉稳',
    'female_energetic': '女声 - 充满活力',
    'male_authoritative': '男声 - 权威',
    'female_friendly': '女声 - 友好',
    'generating': '生成中...',
    'start_generating_video': '开始生成视频',
    'video_credit_usage': '这将使用1个视频积分。您还有',
    'credits_remaining': '个积分剩余',
    'ready_to_generate': '准备生成',
    'ready_description': '在左侧配置视频设置，然后点击"开始生成视频"开始创建您的AI驱动视频内容。',
    'generation_progress': '生成进度',
    'processing': '处理中...',
    'initializing': '初始化中',
    'analyzing_content': '分析内容中',
    'generating_script': '生成脚本中',
    'creating_visuals': '创建视觉效果中',
    'adding_audio': '添加音频中',
    'finalizing': '完成中',
    'generation_time_notice': '视频生成通常需要3-5分钟。您可以离开此页面稍后再回来查看。',
    'video_generated': '视频生成成功！',
    'video_not_supported': '您的浏览器不支持视频标签。',
    'regenerate': '重新生成',
    'download_video': '下载视频',
    'generation_failed': '生成失败',
    'retry': '重试',
    
    // Payment
    'payment.title': '完成购买',
    'payment.back_to_pricing': '返回定价页面',
    'payment.select_payment': '选择支付方式',
    'payment.secure_payment': '安全支付',
    'payment.secure_description': '您的支付信息经过加密保护。我们绝不存储您的支付详情。',
    'payment.complete_payment': '完成支付',
    'payment.processing': '正在处理支付...',
    'payment.order_summary': '订单摘要',
    'payment.whats_included': '包含内容',
    'payment.total': '总计',
    'payment.money_back': '30天退款保证',
    'payment.money_back_desc': '不满意？30天内无条件全额退款。',
    'payment.free_trial': '14天免费试用',
    
    // Admin
    'admin.login': '管理员登录',
    'admin.email': '邮箱',
    'admin.password': '密码',
    'admin.login_button': '登录管理后台',
    'admin.dashboard': '管理后台',
    'admin.total_users': '总用户数',
    'admin.active_subs': '活跃订阅',
    'admin.pending_refunds': '待处理退款',
    'admin.monthly_revenue': '月收入',
    'admin.videos_generated': '生成视频数',
    'admin.api_keys_active': '活跃API密钥',
    
    // Features
    'features.title': '为内容创作者提供强大功能',
    'features.subtitle': '创建热门新闻视频所需的一切',
    
    // Trend Analysis
    'trends.title': '趋势分析',
    'trends.subtitle': '分析热门话题并优化您的内容策略',
    'trends.search_placeholder': '输入关键词分析趋势...',
    'trends.analyze_button': '分析趋势',
    'trends.report_ready': '趋势分析报告已完成',
    'trends.download_report': '下载报告',
    'trends.viral_score': '病毒传播分数',
    'trends.growth': '增长率',
    'trends.volume': '搜索量',
    'trends.sentiment': '情感分析',
    'trends.optimal_timing': '最佳发布时间',
    'trends.platforms': '推荐平台',
    'trends.competitors': '竞争对手',
    
    // Visual Analysis
    'visual.title': '视觉分析',
    'visual.subtitle': '获得专业的视频内容洞察',
    'visual.upload_video': '上传视频进行分析',
    'visual.analyze_button': '分析视频',
    'visual.composition': '构图',
    'visual.color': '色彩',
    'visual.technical': '技术参数',
    'visual.engagement': '参与度',
    'visual.overall_score': '综合评分',
    'visual.director_insights': '导演建议',
    'visual.recommendations': '优化建议',
    
    // Team
    'team.title': '团队协作',
    'team.subtitle': '在视频项目上协同工作',
    'team.invite_member': '邀请团队成员',
    'team.share_project': '分享项目',
    'team.members': '团队成员',
    'team.projects': '共享项目',
    'team.invites': '待处理邀请',
    
    // Security
    'security.title': '企业安全',
    'security.subtitle': '银行级别的内容安全保护',
    'security.features': '安全功能',
    'security.audit_log': '安全审计日志',
    'security.settings': '安全设置',
    
    // Help
    'help.title': '帮助与支持',
    'help.subtitle': '获得NewsVid AI帮助',
    'help.search_placeholder': '搜索帮助内容...',
    'help.faq': '常见问题',
    'help.contact_support': '联系支持',
    'help.create_ticket': '创建支持工单',
    
    // Dashboard
    'dashboard.title': '控制台',
    'dashboard.welcome': '欢迎回来',
    'dashboard.create_video': '创建新视频',
    'dashboard.recent_videos': '最近的视频',
    'dashboard.usage_stats': '使用统计',
    'dashboard.videos_created': '创建的视频',
    'dashboard.credits_remaining': '剩余额度',
    'dashboard.subscription': '订阅计划',
    
    // Footer
    'footer.product': '产品',
    'footer.support': '支持',
    'footer.help_center': '帮助中心',
    'footer.contact': '联系我们',
    'footer.about_us': '关于我们',
    'footer.privacy': '隐私政策',
    'footer.rights': '保留所有权利。',
  }
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && ['en', 'zh'].includes(savedLanguage)) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations['en']] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
