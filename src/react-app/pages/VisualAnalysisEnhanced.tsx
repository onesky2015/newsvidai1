import { useState, useEffect, useRef } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { Eye, Camera, Palette, Download, Loader2, BarChart3, Target, Award, Zap, Upload, X, Settings, Lock } from "lucide-react";
import Header from "@/react-app/components/Header";

interface VisualMetrics {
  composition: {
    rule_of_thirds: number;
    balance: number;
    leading_lines: number;
    symmetry: number;
    framing: number;
    depth_of_field: number;
  };
  color: {
    harmony: number;
    contrast: number;
    saturation: number;
    temperature: string;
    palette_coherence: number;
    color_psychology: number;
  };
  technical: {
    sharpness: number;
    exposure: number;
    noise: number;
    resolution: string;
    dynamic_range: number;
    white_balance: number;
  };
  engagement: {
    attention_zones: number[];
    visual_flow: number;
    emotional_impact: number;
    viewer_retention_prediction: number;
    platform_optimization: {
      youtube: number;
      tiktok: number;
      instagram: number;
      twitter: number;
      linkedin: number;
    };
  };
  cinematography: {
    camera_movement: number;
    shot_variety: number;
    pacing: number;
    transitions: number;
    storytelling: number;
  };
}

interface AnalysisReport {
  id: string;
  video_id?: string;
  video_name: string;
  title: string;
  metrics: VisualMetrics;
  director_insights: string[];
  technical_recommendations: string[];
  creative_suggestions: string[];
  platform_specific_advice: Record<string, string[]>;
  overall_score: number;
  category_scores: {
    composition: number;
    color: number;
    technical: number;
    engagement: number;
    cinematography: number;
  };
  created_at: string;
  analysis_model: string;
  thumbnail_url?: string;
}

export default function VisualAnalysisEnhanced() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedVideo, setSelectedVideo] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [userVideos, setUserVideos] = useState<any[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [currentReport, setCurrentReport] = useState<AnalysisReport | null>(null);
  const [reports, setReports] = useState<AnalysisReport[]>([]);
  const [selectedModel, setSelectedModel] = useState('comprehensive');
  const [analysisMode, setAnalysisMode] = useState<'existing' | 'upload'>('existing');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [userCredits, setUserCredits] = useState(5);
  const [trialUsed, setTrialUsed] = useState(0);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }
    if (user) {
      fetchUserVideos();
      fetchReports();
      fetchUserStats();
    }
  }, [user, isPending, navigate]);

  const fetchUserStats = async () => {
    try {
      const response = await fetch('/api/users/me');
      if (response.ok) {
        const data = await response.json();
        setUserCredits(data.visual_analysis_credits || 5);
        setTrialUsed(data.visual_analysis_used || 0);
      }
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    }
  };

  const fetchUserVideos = async () => {
    try {
      const response = await fetch('/api/my-videos');
      if (response.ok) {
        const data = await response.json();
        setUserVideos(data.videos || []);
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error);
    }
  };

  const fetchReports = async () => {
    try {
      const response = await fetch('/api/visual-analysis-reports');
      if (response.ok) {
        const data = await response.json();
        setReports(data.reports || []);
      }
    } catch (error) {
      console.error('Failed to fetch reports:', error);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      if (file.size > 500 * 1024 * 1024) { // 500MB limit
        alert('File size must be less than 500MB');
        return;
      }
      setUploadedFile(file);
    } else {
      alert('Please select a valid video file');
    }
  };

  const uploadVideo = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('video', file);
      
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100;
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          const response = JSON.parse(xhr.responseText);
          resolve(response.video_id);
        } else {
          reject(new Error('Upload failed'));
        }
      });

      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });

      xhr.open('POST', '/api/upload-video');
      xhr.send(formData);
    });
  };

  const analyzeVideo = async () => {
    if (trialUsed >= 5 && userCredits <= 0) {
      alert('You have used all your free analyses. Please upgrade to continue using visual analysis.');
      navigate('/pricing');
      return;
    }

    if (analysisMode === 'existing' && !selectedVideo) return;
    if (analysisMode === 'upload' && !uploadedFile) return;
    
    setAnalyzing(true);
    setUploadProgress(0);
    
    try {
      let videoId = selectedVideo;
      
      if (analysisMode === 'upload' && uploadedFile) {
        videoId = await uploadVideo(uploadedFile);
      }

      const response = await fetch('/api/analyze-visuals-enhanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          video_id: videoId,
          model: selectedModel,
          video_name: analysisMode === 'upload' ? uploadedFile?.name : userVideos.find(v => v.id === videoId)?.title
        })
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentReport(data.report);
        fetchReports();
        if (userCredits > 0) {
          setTrialUsed(prev => prev + 1);
          setUserCredits(prev => prev - 1);
        }
      } else if (response.status === 403) {
        navigate('/pricing');
      }
    } catch (error) {
      console.error('Failed to analyze video:', error);
      alert('Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
      setUploadProgress(0);
    }
  };

  const downloadReport = async (reportId: string, format: 'pdf' | 'json' | 'xlsx' = 'pdf') => {
    try {
      const response = await fetch(`/api/visual-analysis-reports/${reportId}/download?format=${format}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `visual-analysis-${reportId}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const analysisModels = [
    { 
      id: 'basic', 
      name: 'Basic Analysis', 
      description: 'Quick composition and technical quality check',
      features: ['Basic composition rules', 'Technical quality', 'Color analysis']
    },
    { 
      id: 'comprehensive', 
      name: 'Comprehensive', 
      description: 'Professional filmmaker analysis with detailed insights',
      features: ['All basic features', 'Cinematography analysis', 'Platform optimization', 'Director insights']
    },
    { 
      id: 'ai_director', 
      name: 'AI Director', 
      description: 'Advanced AI with cinematography expertise',
      features: ['All comprehensive features', 'Storytelling analysis', 'Advanced shot analysis', 'Creative suggestions']
    },
    { 
      id: 'commercial', 
      name: 'Commercial Focus', 
      description: 'Optimized for marketing and commercial content',
      features: ['Brand consistency', 'Engagement prediction', 'Conversion optimization', 'A/B testing insights']
    }
  ];

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-blue-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBackground = (score: number) => {
    if (score >= 90) return 'bg-green-100';
    if (score >= 70) return 'bg-blue-100';
    if (score >= 50) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const ScoreCard = ({ title, score, description }: { title: string; score: number; description: string }) => (
    <div className="bg-white rounded-xl p-4 border border-slate-200">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium text-slate-900">{title}</h4>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getScoreBackground(score)}`}>
          <span className={`font-bold ${getScoreColor(score)}`}>{score}</span>
        </div>
      </div>
      <p className="text-sm text-slate-600">{description}</p>
    </div>
  );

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
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl flex items-center justify-center">
              <Eye className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Visual Analysis</h1>
              <p className="text-slate-600">Professional video analysis from a director's perspective</p>
            </div>
          </div>

          {/* Trial Status */}
          <div className={`p-4 rounded-xl ${isTrialLimited ? 'bg-red-50 border border-red-200' : 'bg-purple-50 border border-purple-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {isTrialLimited ? <Lock className="w-5 h-5 text-red-600" /> : <Eye className="w-5 h-5 text-purple-600" />}
                <span className={`font-medium ${isTrialLimited ? 'text-red-800' : 'text-purple-800'}`}>
                  {isTrialLimited ? 'Free trials used up' : `${userCredits} free analyses remaining`}
                </span>
              </div>
              {isTrialLimited && (
                <button
                  onClick={() => navigate('/pricing')}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Upgrade Now
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Analysis Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Selection & Upload */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Select Video for Analysis</h2>
              
              <div className="space-y-6">
                {/* Analysis Mode Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Analysis Mode</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => setAnalysisMode('existing')}
                      disabled={isTrialLimited}
                      className={`p-4 border-2 rounded-xl transition-all ${
                        analysisMode === 'existing' 
                          ? 'border-purple-500 bg-purple-50' 
                          : 'border-slate-200 hover:border-slate-300'
                      } ${isTrialLimited ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <BarChart3 className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                      <div className="font-medium">Existing Videos</div>
                      <div className="text-sm text-slate-500">Analyze your generated videos</div>
                    </button>
                    <button
                      onClick={() => setAnalysisMode('upload')}
                      disabled={isTrialLimited}
                      className={`p-4 border-2 rounded-xl transition-all ${
                        analysisMode === 'upload' 
                          ? 'border-purple-500 bg-purple-50' 
                          : 'border-slate-200 hover:border-slate-300'
                      } ${isTrialLimited ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Upload className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                      <div className="font-medium">Upload Video</div>
                      <div className="text-sm text-slate-500">Upload your own video files</div>
                    </button>
                  </div>
                </div>

                {/* Analysis Model Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Analysis Model</label>
                  <div className="space-y-3">
                    {analysisModels.map((model) => (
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
                        <div className="p-4 border-2 border-slate-200 rounded-lg peer-checked:border-purple-500 peer-checked:bg-purple-50 hover:border-slate-300 transition-all">
                          <div className="flex items-start space-x-3">
                            <Settings className="w-5 h-5 text-purple-600 mt-1" />
                            <div className="flex-1">
                              <h4 className="font-medium text-slate-900">{model.name}</h4>
                              <p className="text-sm text-slate-600 mb-2">{model.description}</p>
                              <div className="flex flex-wrap gap-1">
                                {model.features.map((feature, index) => (
                                  <span key={index} className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                    {feature}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Video Selection/Upload */}
                {analysisMode === 'existing' ? (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Choose from your videos
                    </label>
                    <select
                      value={selectedVideo}
                      onChange={(e) => setSelectedVideo(e.target.value)}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      disabled={isTrialLimited}
                    >
                      <option value="">Select a video to analyze</option>
                      {userVideos.filter(v => v.status === 'completed').map((video) => (
                        <option key={video.id} value={video.id}>
                          {video.title}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Upload Video File
                    </label>
                    <div 
                      className={`border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-purple-400 transition-colors ${
                        uploadedFile ? 'border-purple-400 bg-purple-50' : ''
                      } ${isTrialLimited ? 'opacity-50 cursor-not-allowed' : ''}`}
                      onClick={() => !isTrialLimited && fileInputRef.current?.click()}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        disabled={isTrialLimited}
                      />
                      {uploadedFile ? (
                        <div className="flex items-center justify-center space-x-3">
                          <Camera className="w-8 h-8 text-purple-600" />
                          <div>
                            <p className="font-medium text-purple-900">{uploadedFile.name}</p>
                            <p className="text-sm text-purple-600">
                              {(uploadedFile.size / 1024 / 1024).toFixed(1)} MB
                            </p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setUploadedFile(null);
                            }}
                            className="text-red-600 hover:text-red-800"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <div>
                          <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                          <p className="text-slate-600 mb-2">Click to upload video file</p>
                          <p className="text-sm text-slate-500">
                            Supports MP4, MOV, AVI up to 500MB
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Upload Progress */}
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm text-slate-600">
                      <span>Uploading...</span>
                      <span>{Math.round(uploadProgress)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                <button
                  onClick={analyzeVideo}
                  disabled={analyzing || isTrialLimited || 
                    (analysisMode === 'existing' && !selectedVideo) || 
                    (analysisMode === 'upload' && !uploadedFile)}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 w-full justify-center"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-5 h-5" />
                      <span>Analyze Video</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Analysis Results */}
            {currentReport && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">Professional Analysis Report</h2>
                    <p className="text-sm text-slate-600">{currentReport.video_name}</p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center ${getScoreBackground(currentReport.overall_score)}`}>
                        <span className={`text-2xl font-bold ${getScoreColor(currentReport.overall_score)}`}>
                          {currentReport.overall_score}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">Overall Score</p>
                    </div>
                  </div>
                </div>

                {/* Category Scores */}
                <div className="grid md:grid-cols-5 gap-4 mb-8">
                  <div className="text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${getScoreBackground(currentReport.category_scores.composition)}`}>
                      <span className={`text-lg font-bold ${getScoreColor(currentReport.category_scores.composition)}`}>
                        {currentReport.category_scores.composition}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">Composition</p>
                  </div>
                  <div className="text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${getScoreBackground(currentReport.category_scores.color)}`}>
                      <span className={`text-lg font-bold ${getScoreColor(currentReport.category_scores.color)}`}>
                        {currentReport.category_scores.color}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">Color</p>
                  </div>
                  <div className="text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${getScoreBackground(currentReport.category_scores.technical)}`}>
                      <span className={`text-lg font-bold ${getScoreColor(currentReport.category_scores.technical)}`}>
                        {currentReport.category_scores.technical}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">Technical</p>
                  </div>
                  <div className="text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${getScoreBackground(currentReport.category_scores.engagement)}`}>
                      <span className={`text-lg font-bold ${getScoreColor(currentReport.category_scores.engagement)}`}>
                        {currentReport.category_scores.engagement}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">Engagement</p>
                  </div>
                  <div className="text-center">
                    <div className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${getScoreBackground(currentReport.category_scores.cinematography)}`}>
                      <span className={`text-lg font-bold ${getScoreColor(currentReport.category_scores.cinematography)}`}>
                        {currentReport.category_scores.cinematography}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mt-2">Cinematography</p>
                  </div>
                </div>

                {/* Detailed Metrics Grid */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  {/* Composition Metrics */}
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
                      <Target className="w-5 h-5 mr-2 text-purple-600" />
                      Composition Analysis
                    </h3>
                    <div className="space-y-3">
                      <ScoreCard
                        title="Rule of Thirds"
                        score={currentReport.metrics.composition.rule_of_thirds}
                        description="How well key elements align with composition guidelines"
                      />
                      <ScoreCard
                        title="Visual Balance"
                        score={currentReport.metrics.composition.balance}
                        description="Distribution of visual weight across the frame"
                      />
                      <ScoreCard
                        title="Depth of Field"
                        score={currentReport.metrics.composition.depth_of_field}
                        description="Use of focus to guide viewer attention"
                      />
                    </div>
                  </div>

                  {/* Color Metrics */}
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
                      <Palette className="w-5 h-5 mr-2 text-pink-600" />
                      Color Analysis
                    </h3>
                    <div className="space-y-3">
                      <ScoreCard
                        title="Color Harmony"
                        score={currentReport.metrics.color.harmony}
                        description="How well colors work together aesthetically"
                      />
                      <ScoreCard
                        title="Contrast"
                        score={currentReport.metrics.color.contrast}
                        description="Visual separation between elements"
                      />
                      <ScoreCard
                        title="Psychology Score"
                        score={currentReport.metrics.color.color_psychology}
                        description="Emotional impact of color choices"
                      />
                    </div>
                  </div>

                  {/* Technical Quality */}
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
                      <Zap className="w-5 h-5 mr-2 text-blue-600" />
                      Technical Quality
                    </h3>
                    <div className="space-y-3">
                      <ScoreCard
                        title="Sharpness"
                        score={currentReport.metrics.technical.sharpness}
                        description="Image clarity and focus quality"
                      />
                      <ScoreCard
                        title="Dynamic Range"
                        score={currentReport.metrics.technical.dynamic_range}
                        description="Detail in highlights and shadows"
                      />
                      <ScoreCard
                        title="White Balance"
                        score={currentReport.metrics.technical.white_balance}
                        description="Color temperature accuracy"
                      />
                    </div>
                  </div>

                  {/* Cinematography */}
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
                      <Award className="w-5 h-5 mr-2 text-green-600" />
                      Cinematography
                    </h3>
                    <div className="space-y-3">
                      <ScoreCard
                        title="Camera Movement"
                        score={currentReport.metrics.cinematography.camera_movement}
                        description="Effectiveness of camera movements"
                      />
                      <ScoreCard
                        title="Shot Variety"
                        score={currentReport.metrics.cinematography.shot_variety}
                        description="Diversity of shot types and angles"
                      />
                      <ScoreCard
                        title="Storytelling"
                        score={currentReport.metrics.cinematography.storytelling}
                        description="How visuals support the narrative"
                      />
                    </div>
                  </div>
                </div>

                {/* Platform Optimization */}
                <div className="mb-8">
                  <h3 className="font-semibold text-slate-900 mb-4">Platform Optimization Scores</h3>
                  <div className="grid md:grid-cols-5 gap-4">
                    <div className="bg-red-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-red-900">YouTube</span>
                        <span className={`font-bold ${getScoreColor(currentReport.metrics.engagement.platform_optimization.youtube)}`}>
                          {currentReport.metrics.engagement.platform_optimization.youtube}
                        </span>
                      </div>
                      <p className="text-sm text-red-700">Long-form content optimization</p>
                    </div>
                    <div className="bg-pink-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-pink-900">TikTok</span>
                        <span className={`font-bold ${getScoreColor(currentReport.metrics.engagement.platform_optimization.tiktok)}`}>
                          {currentReport.metrics.engagement.platform_optimization.tiktok}
                        </span>
                      </div>
                      <p className="text-sm text-pink-700">Vertical format and quick-cut optimization</p>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-purple-900">Instagram</span>
                        <span className={`font-bold ${getScoreColor(currentReport.metrics.engagement.platform_optimization.instagram)}`}>
                          {currentReport.metrics.engagement.platform_optimization.instagram}
                        </span>
                      </div>
                      <p className="text-sm text-purple-700">Stories and Reels format optimization</p>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-blue-900">Twitter</span>
                        <span className={`font-bold ${getScoreColor(currentReport.metrics.engagement.platform_optimization.twitter)}`}>
                          {currentReport.metrics.engagement.platform_optimization.twitter}
                        </span>
                      </div>
                      <p className="text-sm text-blue-700">Short video format optimization</p>
                    </div>
                    <div className="bg-indigo-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-indigo-900">LinkedIn</span>
                        <span className={`font-bold ${getScoreColor(currentReport.metrics.engagement.platform_optimization.linkedin)}`}>
                          {currentReport.metrics.engagement.platform_optimization.linkedin}
                        </span>
                      </div>
                      <p className="text-sm text-indigo-700">Professional content optimization</p>
                    </div>
                  </div>
                </div>

                {/* Director Insights */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Professional Director's Insights</h3>
                  <div className="bg-slate-50 rounded-xl p-4">
                    <ul className="space-y-2">
                      {currentReport.director_insights.map((insight, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></span>
                          <span className="text-slate-700">{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Technical Recommendations */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Technical Recommendations</h3>
                  <div className="bg-blue-50 rounded-xl p-4">
                    <ul className="space-y-2">
                      {currentReport.technical_recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                          <span className="text-blue-900">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Creative Suggestions */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Creative Suggestions</h3>
                  <div className="bg-green-50 rounded-xl p-4">
                    <ul className="space-y-2">
                      {currentReport.creative_suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></span>
                          <span className="text-green-900">{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Platform Specific Advice */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Platform-Specific Optimization</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {Object.entries(currentReport.platform_specific_advice).map(([platform, advice]) => (
                      <div key={platform} className="bg-yellow-50 rounded-xl p-4">
                        <h4 className="font-medium text-yellow-900 capitalize mb-2">{platform}</h4>
                        <ul className="space-y-1">
                          {advice.map((item, index) => (
                            <li key={index} className="text-sm text-yellow-800 flex items-start">
                              <span className="w-1 h-1 bg-yellow-600 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Download Options */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => downloadReport(currentReport.id, 'pdf')}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF Report</span>
                  </button>
                  <button
                    onClick={() => downloadReport(currentReport.id, 'xlsx')}
                    className="border-2 border-purple-600 text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-50 transition-colors flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Excel</span>
                  </button>
                  <button
                    onClick={() => downloadReport(currentReport.id, 'json')}
                    className="border-2 border-slate-200 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Raw Data (JSON)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!currentReport && !analyzing && (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
                {isTrialLimited ? (
                  <>
                    <Lock className="w-16 h-16 text-red-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-red-700 mb-2">Upgrade to Continue</h3>
                    <p className="text-red-600 mb-4">
                      You have used all your free visual analyses. Upgrade to continue getting professional insights.
                    </p>
                    <button
                      onClick={() => navigate('/pricing')}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                    >
                      View Pricing Plans
                    </button>
                  </>
                ) : (
                  <>
                    <Camera className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-slate-700 mb-2">Professional Visual Analysis</h3>
                    <p className="text-slate-500">
                      Select an existing video or upload your own file to get detailed visual analysis from a professional director's perspective
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* User Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Analysis Statistics</h3>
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
                  <span className="font-semibold text-green-600">98%</span>
                </div>
              </div>
            </div>

            {/* Recent Reports */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Reports</h3>
              
              {reports.length > 0 ? (
                <div className="space-y-3">
                  {reports.slice(0, 5).map((report) => (
                    <div key={report.id} className="border border-slate-200 rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-slate-900 text-sm line-clamp-1">
                          {report.video_name}
                        </h4>
                        <div className="flex items-center space-x-1">
                          <span className={`text-sm font-bold ${getScoreColor(report.overall_score)}`}>
                            {report.overall_score}
                          </span>
                          <div className="relative group">
                            <button className="text-slate-400 hover:text-slate-600 transition-colors ml-2">
                              <Download className="w-4 h-4" />
                            </button>
                            <div className="absolute top-6 right-0 mt-1 w-24 bg-white rounded-lg shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                              <div className="py-1">
                                <button
                                  onClick={() => downloadReport(report.id, 'pdf')}
                                  className="block w-full text-left px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  PDF
                                </button>
                                <button
                                  onClick={() => downloadReport(report.id, 'xlsx')}
                                  className="block w-full text-left px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                >
                                  Excel
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{new Date(report.created_at).toLocaleDateString()}</span>
                        <span className="capitalize">{report.analysis_model}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <BarChart3 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm">No reports yet</p>
                </div>
              )}
            </div>

            {/* Analysis Features */}
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-3">Professional Analysis</h3>
              <ul className="space-y-2 text-sm text-purple-100">
                <li>• Director-level composition analysis</li>
                <li>• Advanced color theory evaluation</li>
                <li>• Cinematography scoring</li>
                <li>• Platform-specific optimization</li>
                <li>• Technical quality assessment</li>
                <li>• Creative improvement suggestions</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
