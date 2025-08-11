import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { TrendingUp, Search, Download, Calendar, BarChart3, ArrowUp, ArrowDown, Minus, Loader2, RefreshCw, Eye, Lock, Target } from "lucide-react";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import Header from "@/react-app/components/Header";

interface TrendData {
  topic: string;
  volume: number;
  growth: number;
  sentiment: 'positive' | 'negative' | 'neutral';
  viralScore: number;
  optimalTiming: string;
  platforms: string[];
  relatedKeywords: string[];
  competitorsCount: number;
  sources: {
    google_trends: number;
    twitter: number;
    reddit: number;
    news: number;
  };
}

interface TimelineData {
  date: string;
  volume: number;
  engagement: number;
  mentions: number;
}

interface ContentSuggestion {
  id: string;
  title: string;
  type: 'video' | 'article' | 'social';
  platform: string;
  engagement_score: number;
  trending_keywords: string[];
  optimal_timing: string;
  estimated_reach: number;
}

interface AnalysisResult {
  trends: TrendData[];
  timelineData: TimelineData[];
  relatedKeywords: string[];
  contentSuggestions: ContentSuggestion[];
}

interface TrendAnalysisReport {
  id: string;
  title: string;
  topics: TrendData[];
  generatedAt: string;
  summary: string;
  recommendations: string[];
  metadata: {
    model_used: string;
    data_sources: string[];
    analysis_depth: string;
  };
}

export default function TrendAnalysis() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [reports, setReports] = useState<TrendAnalysisReport[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('7d');
  const [selectedModel, setSelectedModel] = useState('comprehensive');
  const [selectedSources, setSelectedSources] = useState<string[]>(['google_trends', 'twitter', 'news']);
  const [showPreview, setShowPreview] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<TrendAnalysisReport | null>(null);
  const [userCredits, setUserCredits] = useState(5);
  const [trialUsed, setTrialUsed] = useState(0);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }
    if (user) {
      fetchReports();
      fetchUserStats();
    }
  }, [user, isPending, navigate]);

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/users/me');
      if (response.ok) {
        const data = await response.json();
        setUserCredits(data.trend_analysis_credits || 5);
        setTrialUsed(data.trend_analysis_used || 0);
      }
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    }
  };

  const fetchReports = async () => {
    try {
      const response = await fetch('/api/trend-reports');
      if (response.ok) {
        const data = await response.json();
        setReports(data.reports || []);
      }
    } catch (error) {
      console.error('Failed to fetch trend reports:', error);
    }
  };

  const analyzeTrends = async () => {
    if (!searchTerm.trim()) {
      alert('Please enter keywords or topics to analyze');
      return;
    }
    
    if (trialUsed >= 5 && userCredits <= 0) {
      alert('You have used all your free trials. Please upgrade to continue using trend analysis.');
      navigate('/pricing');
      return;
    }
    
    setAnalyzing(true);
    try {
      const response = await fetch('/api/trends/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keywords: searchTerm,
          timeframe: selectedTimeframe,
          model: selectedModel,
          sources: selectedSources
        })
      });

      if (response.ok) {
        const data = await response.json();
        
        // Mock enhanced data structure with timeline and suggestions
        const mockTimelineData: TimelineData[] = Array.from({ length: 30 }, (_, i) => ({
          date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          volume: Math.floor(Math.random() * 1000) + 500,
          engagement: Math.floor(Math.random() * 100) + 50,
          mentions: Math.floor(Math.random() * 500) + 100
        }));

        const mockKeywords = searchTerm.split(' ').concat([
          'trending', 'viral', 'breaking', 'analysis', 'insights',
          'latest', 'update', 'news', 'discussion', 'review'
        ]).slice(0, 15);

        const mockContentSuggestions: ContentSuggestion[] = [
          {
            id: '1',
            title: `${searchTerm} - Complete Analysis & Future Predictions`,
            type: 'video',
            platform: 'YouTube',
            engagement_score: 85,
            trending_keywords: mockKeywords.slice(0, 5),
            optimal_timing: '2:00 PM EST',
            estimated_reach: 25000
          },
          {
            id: '2',
            title: `Breaking: ${searchTerm} Latest Developments`,
            type: 'video',
            platform: 'TikTok',
            engagement_score: 92,
            trending_keywords: mockKeywords.slice(2, 7),
            optimal_timing: '7:00 PM EST',
            estimated_reach: 50000
          },
          {
            id: '3',
            title: `${searchTerm} Weekly Roundup & Industry Impact`,
            type: 'article',
            platform: 'LinkedIn',
            engagement_score: 78,
            trending_keywords: mockKeywords.slice(1, 6),
            optimal_timing: '9:00 AM EST',
            estimated_reach: 15000
          }
        ];

        setAnalysisResult({
          trends: data.trends || [],
          timelineData: mockTimelineData,
          relatedKeywords: mockKeywords,
          contentSuggestions: mockContentSuggestions
        });

        if (userCredits > 0) {
          setTrialUsed(prev => prev + 1);
          setUserCredits(prev => prev - 1);
        }
      } else if (response.status === 403) {
        navigate('/pricing');
      }
    } catch (error) {
      console.error('Failed to analyze trends:', error);
      alert('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const generateReport = async () => {
    if (!analysisResult?.trends?.length) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/generate-trend-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trends: analysisResult.trends,
          timeframe: selectedTimeframe,
          keywords: searchTerm,
          model: selectedModel,
          sources: selectedSources
        })
      });

      if (response.ok) {
        await response.json();
        fetchReports();
      }
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setLoading(false);
    }
  };

  const previewReport = async (reportId: string) => {
    try {
      const response = await fetch(`/api/trend-reports/${reportId}`);
      if (response.ok) {
        const data = await response.json();
        setPreviewData(data.report);
        setShowPreview(reportId);
      }
    } catch (error) {
      console.error('Preview failed:', error);
    }
  };

  const downloadReport = async (reportId: string, format: 'pdf' | 'csv' | 'xlsx' | 'docx' = 'pdf') => {
    try {
      const response = await fetch(`/api/trend-reports/${reportId}/download?format=${format}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `trend-analysis-${reportId}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const sourceOptions = [
    { id: 'google_trends', name: 'Google Trends', icon: '🔍', description: 'Search volume trends' },
    { id: 'twitter', name: 'X (Twitter)', icon: '🐦', description: 'Social media mentions' },
    { id: 'reddit', name: 'Reddit', icon: '🤖', description: 'Community discussions' },
    { id: 'news', name: 'News Articles', icon: '📰', description: 'News coverage analysis' },
    { id: 'tiktok', name: 'TikTok', icon: '🎵', description: 'Short-form content trends' },
    { id: 'youtube', name: 'YouTube', icon: '📺', description: 'Video content trends' }
  ];

  const modelOptions = [
    { id: 'basic', name: 'Basic Analysis', description: 'Quick trend overview', icon: '⚡' },
    { id: 'comprehensive', name: 'Comprehensive', description: 'Detailed multi-platform analysis', icon: '🔬' },
    { id: 'predictive', name: 'Predictive', description: 'AI-powered trend forecasting', icon: '🔮' },
    { id: 'competitive', name: 'Competitive', description: 'Competitor analysis focused', icon: '🏆' }
  ];

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <ArrowUp className="w-4 h-4 text-green-600" />;
      case 'negative': return <ArrowDown className="w-4 h-4 text-red-600" />;
      default: return <Minus className="w-4 h-4 text-slate-600" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-100 text-green-800';
      case 'negative': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const getViralScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-600';
    if (score >= 60) return 'text-orange-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-slate-600';
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'youtube': return '📺';
      case 'tiktok': return '🎵';
      case 'instagram': return '📸';
      case 'linkedin': return '💼';
      case 'twitter': return '🐦';
      default: return '📱';
    }
  };

  const getEngagementColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-blue-600 bg-blue-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const isTrialLimited = trialUsed >= 5 && userCredits <= 0;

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
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Trend Analysis</h1>
              <p className="text-slate-600">Discover trending topics and optimize your content strategy</p>
            </div>
          </div>

          {/* Trial Status */}
          <div className={`p-4 rounded-xl ${isTrialLimited ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {isTrialLimited ? <Lock className="w-5 h-5 text-red-600" /> : <TrendingUp className="w-5 h-5 text-blue-600" />}
                <span className={`font-medium ${isTrialLimited ? 'text-red-800' : 'text-blue-800'}`}>
                  {isTrialLimited ? 'Free trials used up' : `${userCredits} free analyses remaining`}
                </span>
              </div>
              {isTrialLimited && (
                <button
                  onClick={() => navigate('/pricing')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Upgrade Now
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Analysis Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Search and Analysis Input */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Start Analysis</h2>
              
              <div className="space-y-6">
                {/* Main Search Input */}
                <div className="flex space-x-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Keywords or Topics
                    </label>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder="e.g., artificial intelligence, climate change, tech earnings"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      onKeyPress={(e) => e.key === 'Enter' && analyzeTrends()}
                      disabled={isTrialLimited}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Timeframe
                    </label>
                    <select
                      value={selectedTimeframe}
                      onChange={(e) => setSelectedTimeframe(e.target.value)}
                      className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={isTrialLimited}
                    >
                      <option value="24h">Last 24 Hours</option>
                      <option value="7d">Last 7 Days</option>
                      <option value="30d">Last 30 Days</option>
                      <option value="90d">Last 90 Days</option>
                    </select>
                  </div>
                </div>

                {/* Start Analysis Button */}
                <button
                  onClick={analyzeTrends}
                  disabled={analyzing || !searchTerm.trim() || isTrialLimited || selectedSources.length === 0}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-xl font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>Analyzing, please wait...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-6 h-6" />
                      <span>Start Analysis</span>
                    </>
                  )}
                </button>

                {/* Analysis Model Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Analysis Model
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {modelOptions.map((model) => (
                      <label key={model.id} className="cursor-pointer">
                        <input
                          type="radio"
                          name="model"
                          value={model.id}
                          checked={selectedModel === model.id}
                          onChange={(e) => setSelectedModel(e.target.value)}
                          className="sr-only peer"
                          disabled={isTrialLimited}
                        />
                        <div className="p-3 border-2 border-slate-200 rounded-lg peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:border-slate-300 transition-all">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-lg">{model.icon}</span>
                            <span className="font-medium text-slate-900">{model.name}</span>
                          </div>
                          <p className="text-xs text-slate-600">{model.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Data Sources Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">
                    Data Sources (select multiple)
                  </label>
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {sourceOptions.map((source) => (
                      <label key={source.id} className="cursor-pointer">
                        <input
                          type="checkbox"
                          value={source.id}
                          checked={selectedSources.includes(source.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedSources([...selectedSources, source.id]);
                            } else {
                              setSelectedSources(selectedSources.filter(s => s !== source.id));
                            }
                          }}
                          className="sr-only peer"
                          disabled={isTrialLimited}
                        />
                        <div className="p-3 border-2 border-slate-200 rounded-lg peer-checked:border-blue-500 peer-checked:bg-blue-50 hover:border-slate-300 transition-all">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="text-lg">{source.icon}</span>
                            <span className="font-medium text-slate-900 text-sm">{source.name}</span>
                          </div>
                          <p className="text-xs text-slate-600">{source.description}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Analysis Results */}
            {analysisResult && (
              <>
                {/* Trend Timeline Chart */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900 mb-6">Trend Timeline</h2>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analysisResult.timelineData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="volume" stackId="1" stroke="#3B82F6" fill="#DBEAFE" />
                        <Area type="monotone" dataKey="engagement" stackId="1" stroke="#8B5CF6" fill="#EDE9FE" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Related Keywords */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900 mb-6">Related Keywords</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {analysisResult.relatedKeywords.map((keyword, index) => (
                      <div key={index} className="flex items-center justify-between bg-slate-50 rounded-lg p-3 hover:bg-slate-100 transition-colors">
                        <span className="text-slate-800 font-medium">{keyword}</span>
                        <div className="flex items-center space-x-1">
                          <span className="text-xs text-slate-500">#{index + 1}</span>
                          <TrendingUp className="w-3 h-3 text-green-600" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Content Suggestions */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-900 mb-6">Content Suggestions</h2>
                  <div className="grid gap-4">
                    {analysisResult.contentSuggestions.map((suggestion) => (
                      <div key={suggestion.id} className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="text-lg">{getPlatformIcon(suggestion.platform)}</span>
                              <h3 className="font-semibold text-slate-900">{suggestion.title}</h3>
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-slate-600">
                              <span className="flex items-center space-x-1">
                                <Target className="w-4 h-4" />
                                <span>{suggestion.platform}</span>
                              </span>
                              <span className="flex items-center space-x-1">
                                <Eye className="w-4 h-4" />
                                <span>{suggestion.estimated_reach.toLocaleString()} reach</span>
                              </span>
                              <span>⏰ {suggestion.optimal_timing}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getEngagementColor(suggestion.engagement_score)}`}>
                              {suggestion.engagement_score}% engagement
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          {suggestion.trending_keywords.map((keyword, index) => (
                            <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-lg text-xs">
                              #{keyword}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Trend Analysis Results */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-slate-900">Detailed Trend Analysis</h2>
                    {analysisResult.trends.length > 0 && (
                      <button
                        onClick={generateReport}
                        disabled={loading}
                        className="border-2 border-blue-600 text-blue-600 px-4 py-2 rounded-xl font-medium hover:bg-blue-50 transition-colors flex items-center space-x-2"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Generating...</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4" />
                            <span>Generate Report</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    {analysisResult.trends.map((trend, index) => (
                      <div key={index} className="border border-slate-200 rounded-xl p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-slate-900">{trend.topic}</h3>
                            <div className="flex items-center space-x-4 mt-1">
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium flex items-center space-x-1 ${getSentimentColor(trend.sentiment)}`}>
                                {getSentimentIcon(trend.sentiment)}
                                <span className="capitalize">{trend.sentiment}</span>
                              </span>
                              <span className="text-sm text-slate-600">
                                {trend.volume.toLocaleString()} mentions
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className={`text-2xl font-bold ${getViralScoreColor(trend.viralScore)}`}>
                              {trend.viralScore}
                            </div>
                            <div className="text-xs text-slate-500">Viral Score</div>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
                          <div>
                            <span className="font-medium text-slate-700">Growth:</span>
                            <span className={`ml-2 ${trend.growth > 0 ? 'text-green-600' : trend.growth < 0 ? 'text-red-600' : 'text-slate-600'}`}>
                              {trend.growth > 0 ? '+' : ''}{trend.growth}%
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Optimal Time:</span>
                            <span className="ml-2 text-slate-600">{trend.optimalTiming}</span>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Best Platforms:</span>
                            <span className="ml-2 text-slate-600">{trend.platforms.join(', ')}</span>
                          </div>
                          <div>
                            <span className="font-medium text-slate-700">Competition:</span>
                            <span className="ml-2 text-slate-600">{trend.competitorsCount} creators</span>
                          </div>
                        </div>

                        {/* Source Breakdown */}
                        <div className="mb-4">
                          <span className="font-medium text-slate-700 text-sm">Data Sources:</span>
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-2">
                            <div className="bg-red-50 px-2 py-1 rounded text-xs">
                              Google: {trend.sources.google_trends}%
                            </div>
                            <div className="bg-blue-50 px-2 py-1 rounded text-xs">
                              Twitter: {trend.sources.twitter}%
                            </div>
                            <div className="bg-orange-50 px-2 py-1 rounded text-xs">
                              Reddit: {trend.sources.reddit}%
                            </div>
                            <div className="bg-green-50 px-2 py-1 rounded text-xs">
                              News: {trend.sources.news}%
                            </div>
                          </div>
                        </div>

                        {trend.relatedKeywords.length > 0 && (
                          <div>
                            <span className="font-medium text-slate-700 text-sm">Related Keywords:</span>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {trend.relatedKeywords.map((keyword, i) => (
                                <span key={i} className="px-2 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs">
                                  {keyword}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Empty State */}
            {!analysisResult && !analyzing && (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
                <BarChart3 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 mb-2">
                  {isTrialLimited ? 'Upgrade to Continue' : 'Start Your Trend Analysis'}
                </h3>
                <p className="text-slate-500 mb-4">
                  {isTrialLimited 
                    ? 'You have used all your free analyses. Upgrade to continue discovering trending content opportunities.'
                    : 'Configure your analysis settings and enter keywords above to discover trending content opportunities and optimize your video strategy.'
                  }
                </p>
                {isTrialLimited && (
                  <button
                    onClick={() => navigate('/pricing')}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                  >
                    View Pricing Plans
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Analysis Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Reports Generated</span>
                  <span className="font-semibold">{reports.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Free Analyses Left</span>
                  <span className={`font-semibold ${userCredits > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {userCredits}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Success Rate</span>
                  <span className="font-semibold text-green-600">94%</span>
                </div>
              </div>
            </div>

            {/* Recent Reports */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">Recent Reports</h3>
                <button
                  onClick={fetchReports}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {reports.length > 0 ? (
                <div className="space-y-3">
                  {reports.slice(0, 5).map((report) => (
                    <div key={report.id} className="border border-slate-200 rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-slate-900 text-sm line-clamp-1">
                          {report.title}
                        </h4>
                        <div className="flex items-center space-x-1 ml-2">
                          <button
                            onClick={() => previewReport(report.id)}
                            className="text-slate-400 hover:text-slate-600 transition-colors"
                            title="Preview report"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <div className="relative group">
                            <button className="text-slate-400 hover:text-slate-600 transition-colors">
                              <Download className="w-4 h-4" />
                            </button>
                            <div className="absolute top-6 right-0 mt-1 w-32 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                              <div className="py-1">
                                <button
                                  onClick={() => downloadReport(report.id, 'pdf')}
                                  className="block w-full text-left px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  PDF
                                </button>
                                <button
                                  onClick={() => downloadReport(report.id, 'csv')}
                                  className="block w-full text-left px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  CSV
                                </button>
                                <button
                                  onClick={() => downloadReport(report.id, 'xlsx')}
                                  className="block w-full text-left px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  Excel
                                </button>
                                <button
                                  onClick={() => downloadReport(report.id, 'docx')}
                                  className="block w-full text-left px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  Word
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{new Date(report.generatedAt).toLocaleDateString()}</span>
                        <span>{report.topics.length} topics</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <Calendar className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">No reports yet</p>
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-3">Pro Tips</h3>
              <ul className="space-y-2 text-sm text-blue-100">
                <li>• Combine multiple data sources for accuracy</li>
                <li>• Use predictive model for future planning</li>
                <li>• Check competitor analysis for market gaps</li>
                <li>• Time your content with optimal posting windows</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Report Preview Modal */}
        {showPreview && previewData && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Report Preview</h2>
                <button
                  onClick={() => setShowPreview(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">{previewData.title}</h3>
                  <p className="text-slate-600 mb-4">{previewData.summary}</p>
                  <div className="text-sm text-slate-500">
                    Generated: {new Date(previewData.generatedAt).toLocaleString()} | 
                    Model: {previewData.metadata.model_used} | 
                    Sources: {previewData.metadata.data_sources.join(', ')}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Key Findings</h4>
                  <div className="grid gap-4">
                    {previewData.topics.slice(0, 3).map((topic, index) => (
                      <div key={index} className="border border-slate-200 rounded-lg p-4">
                        <h5 className="font-medium">{topic.topic}</h5>
                        <div className="grid grid-cols-2 gap-4 mt-2 text-sm">
                          <span>Volume: {topic.volume.toLocaleString()}</span>
                          <span>Growth: {topic.growth}%</span>
                          <span>Viral Score: {topic.viralScore}</span>
                          <span>Competition: {topic.competitorsCount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">Recommendations</h4>
                  <ul className="space-y-2">
                    {previewData.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 mr-3 flex-shrink-0"></span>
                        <span className="text-slate-700">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex space-x-3 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => downloadReport(showPreview, 'pdf')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Download PDF
                  </button>
                  <button
                    onClick={() => downloadReport(showPreview, 'xlsx')}
                    className="border border-blue-600 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    Download Excel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
