import { useState, useEffect, useRef } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { Link2, Hash, Sparkles, ArrowRight, AlertCircle, Loader2, Play, CheckCircle, RotateCcw, Download } from "lucide-react";
import { useLanguage } from "@/react-app/contexts/LanguageContext";
import Header from "@/react-app/components/Header";
import Footer from "@/react-app/components/Footer";
import type { User } from "@/shared/types";

interface InputConfig {
  mode: 'url' | 'topic';
  source: string;
  style: string;
  voice: string;
}

interface Progress {
  step: number;
  message: string;
}

interface Result {
  videoUrl: string | null;
  errorMessage: string | null;
}

export default function CreateProject() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  
  // State Management - The memory and brain of the components
  const [inputConfig, setInputConfig] = useState<InputConfig>({
    mode: 'url',
    source: '',
    style: 'news_report',
    voice: 'male_calm'
  });
  
  const [generationStatus, setGenerationStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  
  const [progress, setProgress] = useState<Progress>({
    step: 0,
    message: ''
  });
  
  const [result, setResult] = useState<Result>({
    videoUrl: null,
    errorMessage: null
  });

  const [userProfile, setUserProfile] = useState<User | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchUserProfile();
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
        pollingRef.current = null;
      }
    };
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/users/me');
      if (response.ok) {
        const userData = await response.json();
        setUserProfile(userData);
      }
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
    }
  };

  // Reset logic - When the user modifies input, reset to idle
  const handleInputChange = (field: keyof InputConfig, value: string) => {
    setInputConfig(prev => ({ ...prev, [field]: value }));
    
    // Reset to idle when user makes changes after success/error
    if (generationStatus === 'success' || generationStatus === 'error') {
      setGenerationStatus('idle');
      setProgress({ step: 0, message: '' });
      setResult({ videoUrl: null, errorMessage: null });
    }
  };

  // The handleGenerateVideo Function - the executor of the instruction
  const handleGenerateVideo = async () => {
    // Activation and Verification
    if (!inputConfig.source.trim()) {
      alert(t('please_enter_news_link_or_topic') || 'Please enter a news link or topic');
      return;
    }

    // Set processing state
    setGenerationStatus('processing');
    setProgress({ step: 0, message: t('initializing_task') || 'Initializing task...' });
    setResult({ videoUrl: null, errorMessage: null });

    try {
      // Start the backend task (API Call 1)
      const projectResponse = await fetch('/api/v1/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputConfig)
      });

      if (!projectResponse.ok) {
        const errorData = await projectResponse.json();
        throw new Error(errorData.error || t('failed_to_create_project') || 'Failed to create project');
      }

      const projectData = await projectResponse.json();
      const projectId = projectData.project_id;

      // Progress Polling (API Call 2)
      pollingRef.current = setInterval(async () => {
        try {
          const statusResponse = await fetch(`/api/v1/tasks/${projectId}/status`);
          
          if (!statusResponse.ok) {
            throw new Error(t('failed_to_check_status') || 'Failed to check task status');
          }

          const statusData = await statusResponse.json();

          // Update UI based on response
          if (statusData.step !== undefined && statusData.message) {
            setProgress({ step: statusData.step, message: statusData.message });
          }

          if (statusData.status === 'completed') {
            // Clear timer
            if (pollingRef.current) {
              clearInterval(pollingRef.current);
              pollingRef.current = null;
            }
            
            // Set success state
            setGenerationStatus('success');
            setResult({ videoUrl: statusData.video_url, errorMessage: null });
          } else if (statusData.status === 'failed') {
            // Clear timer
            if (pollingRef.current) {
              clearInterval(pollingRef.current);
              pollingRef.current = null;
            }
            
            // Set error state
            setGenerationStatus('error');
            setResult({ 
              videoUrl: null, 
              errorMessage: statusData.error_message || t('video_generation_failed') || 'Video generation failed' 
            });
          }
        } catch (error) {
          // Clear timer
          if (pollingRef.current) {
            clearInterval(pollingRef.current);
            pollingRef.current = null;
          }
          
          // Set error state
          setGenerationStatus('error');
          setResult({ 
            videoUrl: null, 
            errorMessage: error instanceof Error ? error.message : t('unknown_error') || 'Unknown error occurred'
          });
        }
      }, 4000); // Poll every 4 seconds as specified

    } catch (error) {
      setGenerationStatus('error');
      setResult({ 
        videoUrl: null, 
        errorMessage: error instanceof Error ? error.message : t('unknown_error') || 'Unknown error occurred'
      });
    }
  };

  const handleDownload = async () => {
    if (!result.videoUrl) return;
    
    try {
      const response = await fetch(result.videoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `video_${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
      window.open(result.videoUrl, '_blank');
    }
  };

  

  if (!isPending && !user) {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="relative p-4 bg-white rounded-2xl shadow-lg">
              <Sparkles className="w-12 h-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">
            {t('create_your') || 'Create Your'}{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {t('ai_video') || 'AI Video'}
            </span>
          </h1>
          <p className="text-xl text-slate-600">
            {t('transform_news_description') || 'Transform news into engaging short-form videos in minutes'}
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Configuration Panel */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
            <h2 className="text-2xl font-semibold mb-6">{t('video_configuration') || 'Video Configuration'}</h2>
            
            {/* Input Mode Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-4">
                {t('content_source') || 'Content Source'}
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleInputChange('mode', 'url')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    inputConfig.mode === 'url'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  disabled={generationStatus === 'processing'}
                >
                  <Link2 className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                  <div className="font-medium">{t('news_url') || 'News URL'}</div>
                  <div className="text-sm text-slate-500">{t('specific_article') || 'Use specific article'}</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleInputChange('mode', 'topic')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    inputConfig.mode === 'topic'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                  disabled={generationStatus === 'processing'}
                >
                  <Hash className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                  <div className="font-medium">{t('topic_keywords') || 'Topic/Keywords'}</div>
                  <div className="text-sm text-slate-500">{t('let_ai_find') || 'Let AI find the news'}</div>
                </button>
              </div>
            </div>

            {/* Source Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {inputConfig.mode === 'url' ? t('news_article_url') || 'News Article URL' : t('news_topic_keywords') || 'News Topic or Keywords'}
              </label>
              <textarea
                value={inputConfig.source}
                onChange={(e) => handleInputChange('source', e.target.value)}
                placeholder={
                  inputConfig.mode === 'url' 
                    ? "https://example.com/news-article"
                    : t('topic_placeholder') || 'e.g., artificial intelligence, climate change, tech earnings'
                }
                rows={4}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-none"
                disabled={generationStatus === 'processing'}
              />
            </div>

            {/* Video Style */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('video_style') || 'Video Style'}
              </label>
              <select
                value={inputConfig.style}
                onChange={(e) => handleInputChange('style', e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={generationStatus === 'processing'}
              >
                <option value="news_report">{t('news_report') || 'News Report'}</option>
                <option value="documentary">{t('documentary') || 'Documentary'}</option>
                <option value="casual">{t('casual') || 'Casual'}</option>
                <option value="professional">{t('professional') || 'Professional'}</option>
              </select>
            </div>

            {/* Voice Selection */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                {t('voice_selection') || 'Voice Selection'}
              </label>
              <select
                value={inputConfig.voice}
                onChange={(e) => handleInputChange('voice', e.target.value)}
                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={generationStatus === 'processing'}
              >
                <option value="male_calm">{t('male_calm') || 'Male - Calm'}</option>
                <option value="female_energetic">{t('female_energetic') || 'Female - Energetic'}</option>
                <option value="male_authoritative">{t('male_authoritative') || 'Male - Authoritative'}</option>
                <option value="female_friendly">{t('female_friendly') || 'Female - Friendly'}</option>
              </select>
            </div>

            {/* Generate Button */}
            <button
              onClick={handleGenerateVideo}
              disabled={!inputConfig.source.trim() || generationStatus === 'processing'}
              className={`w-full py-4 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2 ${
                generationStatus === 'processing'
                  ? 'bg-slate-400 text-white cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed'
              }`}
            >
              {generationStatus === 'processing' ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{t('generating') || 'Generating...'}</span>
                </>
              ) : (
                <>
                  <span>{t('start_generating_video') || 'Start Generating Video'}</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Credits Info */}
            {userProfile && (
              <div className="mt-6 p-4 bg-slate-50 rounded-xl">
                <p className="text-sm text-slate-600 text-center">
                  {t('video_credit_usage') || 'This will use 1 video credit. You have'}{" "}
                  <span className="font-medium">{userProfile.video_credits_remaining || 0}</span> {t('credits_remaining') || 'credits remaining'}.
                </p>
              </div>
            )}
          </div>

          {/* Status and Results Panel */}
          <div className="space-y-6">
            {/* Conditional Rendering based on generationStatus */}
            
            {generationStatus === 'idle' && (
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8 text-center">
                <Play className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-700 mb-2">{t('ready_to_generate') || 'Ready to Generate'}</h3>
                <p className="text-slate-500">
                  {t('ready_description') || 'Configure your video settings on the left and click "Start Generating Video" to begin creating your AI-powered video content.'}
                </p>
              </div>
            )}

            {generationStatus === 'processing' && (
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">{t('generation_progress') || 'Generation Progress'}</h3>
                
                {/* Progress Display */}
                <div className="flex items-center space-x-3 mb-6">
                  <Loader2 className="w-6 h-6 text-blue-600 animate-spin flex-shrink-0" />
                  <span className="text-sm font-medium text-blue-600">
                    {progress.message || t('processing') || 'Processing...'}
                  </span>
                </div>

                {/* Progress Steps */}
                <div className="space-y-3 mb-6">
                  {[
                    { step: 0, label: t('initializing') || 'Initializing' },
                    { step: 1, label: t('analyzing_content') || 'Analyzing content' },
                    { step: 2, label: t('generating_script') || 'Generating script' },
                    { step: 3, label: t('creating_visuals') || 'Creating visuals' },
                    { step: 4, label: t('adding_audio') || 'Adding audio' },
                    { step: 5, label: t('finalizing') || 'Finalizing' }
                  ].map((item) => (
                    <div
                      key={item.step}
                      className={`flex items-center space-x-3 p-3 rounded-lg transition-all ${
                        progress.step >= item.step
                          ? 'bg-blue-50 border border-blue-200'
                          : 'bg-slate-50 border border-slate-200'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                        progress.step > item.step
                          ? 'bg-green-500 text-white'
                          : progress.step === item.step
                          ? 'bg-blue-500 text-white animate-pulse'
                          : 'bg-slate-300 text-slate-600'
                      }`}>
                        {progress.step > item.step ? '✓' : item.step + 1}
                      </div>
                      <span className={`text-sm ${
                        progress.step >= item.step ? 'text-blue-700 font-medium' : 'text-slate-600'
                      }`}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-slate-500 text-center">
                  {t('generation_time_notice') || 'Video generation typically takes 3-5 minutes. You can leave this page and return later.'}
                </p>
              </div>
            )}

            {generationStatus === 'success' && result.videoUrl && (
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
                <div className="flex items-center space-x-2 mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <h3 className="text-lg font-semibold text-slate-900">{t('video_generated') || 'Video Generated Successfully!'}</h3>
                </div>
                
                {/* Video Player */}
                <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden mb-6">
                  <video
                    controls
                    className="w-full h-full object-cover"
                    preload="metadata"
                    src={result.videoUrl}
                  >
                    {t('video_not_supported') || 'Your browser does not support the video tag.'}
                  </video>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={handleGenerateVideo}
                    className="flex-1 border-2 border-blue-500 text-blue-600 py-3 px-4 rounded-lg font-medium hover:bg-blue-50 transition-colors flex items-center justify-center space-x-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t('regenerate') || 'Regenerate'}</span>
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t('download_video') || 'Download Video'}</span>
                  </button>
                </div>
              </div>
            )}

            {generationStatus === 'error' && result.errorMessage && (
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
                <div className="flex items-center space-x-2 mb-4">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                  <h3 className="text-lg font-semibold text-slate-900">{t('generation_failed') || 'Generation Failed'}</h3>
                </div>
                
                {/* Error Message */}
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-800 text-sm">{result.errorMessage}</p>
                </div>

                {/* Retry Button */}
                <button
                  onClick={handleGenerateVideo}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('retry') || 'Retry'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
