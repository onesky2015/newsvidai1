import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { Eye, Camera, Palette, Download, Loader2, BarChart3, Target, Award, Zap, Upload, Play, FileVideo } from "lucide-react";
import { useDropzone } from "react-dropzone";
import Header from "@/react-app/components/Header";

interface VisualMetrics {
  composition: {
    rule_of_thirds: number;
    balance: number;
    leading_lines: number;
    symmetry: number;
  };
  color: {
    harmony: number;
    contrast: number;
    saturation: number;
    temperature: string;
  };
  technical: {
    sharpness: number;
    exposure: number;
    noise: number;
    resolution: string;
  };
  engagement: {
    attention_zones: number[];
    visual_flow: number;
    emotional_impact: number;
    platform_optimization: {
      youtube: number;
      tiktok: number;
      instagram: number;
    };
  };
}

interface SceneSegment {
  id: string;
  start_time: number;
  end_time: number;
  description: string;
  dominant_colors: string[];
  composition_score: number;
  objects_detected: string[];
}

interface ObjectRecognition {
  object: string;
  confidence: number;
  bounding_box: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  frame_time: number;
}

interface AnalysisResult {
  scene_segmentation: SceneSegment[];
  object_recognition: ObjectRecognition[];
  visual_metrics: VisualMetrics;
  technical_analysis: {
    frame_rate: number;
    duration: number;
    resolution: string;
    bitrate: number;
    codec: string;
  };
  recommendations: string[];
  overall_score: number;
}

interface AnalysisReport {
  id: string;
  video_id: string;
  title: string;
  metrics: VisualMetrics;
  director_insights: string[];
  recommendations: string[];
  overall_score: number;
  created_at: string;
  thumbnail_url?: string;
  analysis_result?: AnalysisResult;
}

export default function VisualAnalysis() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [selectedVideo, setSelectedVideo] = useState<string>('');
  const [userVideos, setUserVideos] = useState<any[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentReport, setCurrentReport] = useState<AnalysisReport | null>(null);
  const [reports, setReports] = useState<AnalysisReport[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }
    if (user) {
      fetchUserVideos();
      fetchReports();
    }
  }, [user, isPending, navigate]);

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

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('video/')) {
        alert('Please select a video file');
        return;
      }
      
      // Check file size (limit to 100MB)
      if (file.size > 100 * 1024 * 1024) {
        alert('File size must be less than 100MB');
        return;
      }
      
      setSelectedFile(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'video/*': ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm']
    },
    multiple: false
  });

  const uploadAndAnalyzeVideo = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);
    
    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 10;
        });
      }, 200);

      // Create FormData for file upload
      const formData = new FormData();
      formData.append('video', selectedFile);
      formData.append('analysis_type', 'comprehensive');
      formData.append('model_selection', 'advanced');

      const response = await fetch('/api/visuals/analyze', {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (response.ok) {
        const data = await response.json();
        
        // Mock comprehensive analysis result
        const mockAnalysisResult: AnalysisResult = {
          scene_segmentation: [
            {
              id: '1',
              start_time: 0,
              end_time: 5.2,
              description: 'Opening scene with wide establishing shot',
              dominant_colors: ['#3B82F6', '#1E40AF', '#F3F4F6'],
              composition_score: 87,
              objects_detected: ['person', 'building', 'sky', 'car']
            },
            {
              id: '2', 
              start_time: 5.2,
              end_time: 12.8,
              description: 'Close-up dialogue scene with shallow depth of field',
              dominant_colors: ['#FCD34D', '#F59E0B', '#78716C'],
              composition_score: 92,
              objects_detected: ['person', 'face', 'microphone', 'background']
            },
            {
              id: '3',
              start_time: 12.8,
              end_time: 20.1,
              description: 'Action sequence with dynamic camera movement',
              dominant_colors: ['#EF4444', '#DC2626', '#374151'],
              composition_score: 78,
              objects_detected: ['person', 'vehicle', 'explosion', 'debris']
            }
          ],
          object_recognition: [
            { object: 'person', confidence: 0.95, bounding_box: { x: 100, y: 50, width: 200, height: 400 }, frame_time: 2.5 },
            { object: 'car', confidence: 0.88, bounding_box: { x: 300, y: 200, width: 150, height: 100 }, frame_time: 3.2 },
            { object: 'building', confidence: 0.92, bounding_box: { x: 0, y: 0, width: 800, height: 300 }, frame_time: 1.8 },
            { object: 'face', confidence: 0.97, bounding_box: { x: 150, y: 80, width: 80, height: 100 }, frame_time: 7.4 }
          ],
          visual_metrics: data.report?.metrics || {
            composition: {
              rule_of_thirds: Math.floor(Math.random() * 40) + 60,
              balance: Math.floor(Math.random() * 30) + 70,
              leading_lines: Math.floor(Math.random() * 35) + 65,
              symmetry: Math.floor(Math.random() * 25) + 75
            },
            color: {
              harmony: Math.floor(Math.random() * 30) + 70,
              contrast: Math.floor(Math.random() * 25) + 75,
              saturation: Math.floor(Math.random() * 35) + 65,
              temperature: ['warm', 'cool', 'neutral'][Math.floor(Math.random() * 3)]
            },
            technical: {
              sharpness: Math.floor(Math.random() * 20) + 80,
              exposure: Math.floor(Math.random() * 25) + 75,
              noise: Math.floor(Math.random() * 30) + 70,
              resolution: '1080p'
            },
            engagement: {
              attention_zones: [85, 72, 68, 91],
              visual_flow: Math.floor(Math.random() * 25) + 75,
              emotional_impact: Math.floor(Math.random() * 30) + 70,
              platform_optimization: {
                youtube: Math.floor(Math.random() * 25) + 75,
                tiktok: Math.floor(Math.random() * 30) + 70,
                instagram: Math.floor(Math.random() * 35) + 65
              }
            }
          },
          technical_analysis: {
            frame_rate: 30,
            duration: 20.1,
            resolution: '1920x1080',
            bitrate: 5000,
            codec: 'H.264'
          },
          recommendations: [
            'Increase contrast by 15% for better mobile readability',
            'Add more dynamic camera movements for TikTok optimization',
            'Consider warmer color temperature for emotional connection',
            'Optimize text size for vertical viewing formats',
            'Improve audio synchronization in dialogue scenes'
          ],
          overall_score: Math.floor(Math.random() * 30) + 70
        };

        setAnalysisResult(mockAnalysisResult);
        
        const report: AnalysisReport = {
          id: `analysis_${Date.now()}`,
          video_id: 'uploaded_video',
          title: selectedFile.name,
          metrics: mockAnalysisResult.visual_metrics,
          director_insights: [
            'Strong use of the rule of thirds creates balanced composition',
            'Color harmony enhances visual appeal and brand consistency',
            'Consider adjusting contrast for better mobile viewing',
            'Visual flow guides viewer attention effectively through the narrative'
          ],
          recommendations: mockAnalysisResult.recommendations,
          overall_score: mockAnalysisResult.overall_score,
          created_at: new Date().toISOString(),
          analysis_result: mockAnalysisResult
        };
        
        setCurrentReport(report);
        fetchReports();
      } else {
        throw new Error('Analysis failed');
      }
    } catch (error) {
      console.error('Failed to upload and analyze video:', error);
      alert('Analysis failed. Please try again.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const analyzeExistingVideo = async () => {
    if (!selectedVideo) return;
    
    setAnalyzing(true);
    try {
      const response = await fetch('/api/analyze-visuals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video_id: selectedVideo })
      });

      if (response.ok) {
        const data = await response.json();
        setCurrentReport(data.report);
        fetchReports();
      }
    } catch (error) {
      console.error('Failed to analyze video:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const downloadReport = async (reportId: string, format: 'pdf' | 'json' = 'pdf') => {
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
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Analysis Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Upload Component */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Upload Video for Analysis</h2>
              
              {!selectedFile ? (
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                    isDragActive 
                      ? 'border-purple-500 bg-purple-50' 
                      : 'border-slate-300 hover:border-purple-400 hover:bg-slate-50'
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">
                    {isDragActive ? 'Drop your video here' : 'Drag & drop your video file'}
                  </h3>
                  <p className="text-slate-500 mb-4">
                    Or click to browse and select a video file
                  </p>
                  <div className="text-xs text-slate-400">
                    Supported formats: MP4, AVI, MOV, WMV, FLV, WebM • Max size: 100MB
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-lg">
                    <FileVideo className="w-8 h-8 text-purple-600" />
                    <div className="flex-1">
                      <h4 className="font-medium text-slate-900">{selectedFile.name}</h4>
                      <p className="text-sm text-slate-600">
                        {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedFile(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      ×
                    </button>
                  </div>

                  {uploading && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Uploading and analyzing...</span>
                        <span className="text-slate-600">{Math.round(uploadProgress)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <button
                    onClick={uploadAndAnalyzeVideo}
                    disabled={uploading}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center space-x-2"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <Camera className="w-5 h-5" />
                        <span>Start Analysis</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Existing Video Selection */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Or Select from Your Videos</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Choose from your videos
                  </label>
                  <select
                    value={selectedVideo}
                    onChange={(e) => setSelectedVideo(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="">Select a video to analyze</option>
                    {userVideos.filter(v => v.status === 'completed').map((video) => (
                      <option key={video.id} value={video.id}>
                        {video.title}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={analyzeExistingVideo}
                  disabled={analyzing || !selectedVideo}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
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
            {(currentReport || analysisResult) && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-slate-900">Analysis Results</h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-slate-600">Overall Score:</span>
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center ${getScoreBackground(currentReport?.overall_score || analysisResult?.overall_score || 75)}`}>
                      <span className={`text-xl font-bold ${getScoreColor(currentReport?.overall_score || analysisResult?.overall_score || 75)}`}>
                        {currentReport?.overall_score || analysisResult?.overall_score || 75}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Scene Segmentation */}
                {analysisResult?.scene_segmentation && (
                  <div className="mb-8">
                    <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                      <Play className="w-5 h-5 mr-2 text-purple-600" />
                      Scene Segmentation
                    </h3>
                    <div className="space-y-4">
                      {analysisResult.scene_segmentation.map((scene) => (
                        <div key={scene.id} className="border border-slate-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-medium text-slate-900">
                                Scene {scene.id} ({scene.start_time}s - {scene.end_time}s)
                              </h4>
                              <p className="text-sm text-slate-600">{scene.description}</p>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreBackground(scene.composition_score)} ${getScoreColor(scene.composition_score)}`}>
                              {scene.composition_score}%
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 mt-3">
                            <div>
                              <span className="text-xs font-medium text-slate-700">Dominant Colors:</span>
                              <div className="flex items-center space-x-1 mt-1">
                                {scene.dominant_colors.map((color, index) => (
                                  <div
                                    key={index}
                                    className="w-4 h-4 rounded border border-slate-300"
                                    style={{ backgroundColor: color }}
                                    title={color}
                                  />
                                ))}
                              </div>
                            </div>
                            <div>
                              <span className="text-xs font-medium text-slate-700">Objects Detected:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {scene.objects_detected.map((object, index) => (
                                  <span key={index} className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs">
                                    {object}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Object Recognition */}
                {analysisResult?.object_recognition && (
                  <div className="mb-8">
                    <h3 className="font-semibold text-slate-900 mb-4 flex items-center">
                      <Target className="w-5 h-5 mr-2 text-green-600" />
                      Object Recognition
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysisResult.object_recognition.slice(0, 6).map((obj, index) => (
                        <div key={index} className="border border-slate-200 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-slate-900 capitalize">{obj.object}</span>
                            <div className="flex items-center space-x-2">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                obj.confidence >= 0.9 ? 'bg-green-100 text-green-800' :
                                obj.confidence >= 0.7 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {Math.round(obj.confidence * 100)}%
                              </span>
                            </div>
                          </div>
                          <div className="text-xs text-slate-600">
                            Frame: {obj.frame_time}s • Position: ({obj.bounding_box.x}, {obj.bounding_box.y})
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Visual Metrics Grid */}
                <div className="grid md:grid-cols-2 gap-6 mb-8">
                  {/* Composition Metrics */}
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
                      <Target className="w-5 h-5 mr-2 text-purple-600" />
                      Composition
                    </h3>
                    <div className="space-y-3">
                      <ScoreCard
                        title="Rule of Thirds"
                        score={currentReport?.metrics.composition.rule_of_thirds || analysisResult?.visual_metrics.composition.rule_of_thirds || 75}
                        description="How well key elements align with composition guidelines"
                      />
                      <ScoreCard
                        title="Visual Balance"
                        score={currentReport?.metrics.composition.balance || analysisResult?.visual_metrics.composition.balance || 80}
                        description="Distribution of visual weight across the frame"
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
                        score={currentReport?.metrics.color.harmony || analysisResult?.visual_metrics.color.harmony || 82}
                        description="How well colors work together aesthetically"
                      />
                      <ScoreCard
                        title="Contrast"
                        score={currentReport?.metrics.color.contrast || analysisResult?.visual_metrics.color.contrast || 88}
                        description="Visual separation between elements"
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
                        score={currentReport?.metrics.technical.sharpness || analysisResult?.visual_metrics.technical.sharpness || 85}
                        description="Image clarity and focus quality"
                      />
                      <ScoreCard
                        title="Exposure"
                        score={currentReport?.metrics.technical.exposure || analysisResult?.visual_metrics.technical.exposure || 78}
                        description="Brightness and lighting optimization"
                      />
                    </div>
                  </div>

                  {/* Engagement Metrics */}
                  <div>
                    <h3 className="font-semibold text-slate-900 mb-3 flex items-center">
                      <Award className="w-5 h-5 mr-2 text-green-600" />
                      Engagement Potential
                    </h3>
                    <div className="space-y-3">
                      <ScoreCard
                        title="Visual Flow"
                        score={currentReport?.metrics.engagement.visual_flow || analysisResult?.visual_metrics.engagement.visual_flow || 79}
                        description="How smoothly the eye moves through the video"
                      />
                      <ScoreCard
                        title="Emotional Impact"
                        score={currentReport?.metrics.engagement.emotional_impact || analysisResult?.visual_metrics.engagement.emotional_impact || 74}
                        description="Predicted viewer emotional response"
                      />
                    </div>
                  </div>
                </div>

                {/* Technical Analysis */}
                {analysisResult?.technical_analysis && (
                  <div className="mb-8">
                    <h3 className="font-semibold text-slate-900 mb-4">Technical Analysis</h3>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-sm text-slate-600">Duration</div>
                        <div className="font-semibold text-slate-900">{analysisResult.technical_analysis.duration}s</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-sm text-slate-600">Resolution</div>
                        <div className="font-semibold text-slate-900">{analysisResult.technical_analysis.resolution}</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-sm text-slate-600">Frame Rate</div>
                        <div className="font-semibold text-slate-900">{analysisResult.technical_analysis.frame_rate} fps</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-sm text-slate-600">Bitrate</div>
                        <div className="font-semibold text-slate-900">{analysisResult.technical_analysis.bitrate} kbps</div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <div className="text-sm text-slate-600">Codec</div>
                        <div className="font-semibold text-slate-900">{analysisResult.technical_analysis.codec}</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Platform Optimization */}
                <div className="mb-8">
                  <h3 className="font-semibold text-slate-900 mb-4">Platform Optimization</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-red-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-red-900">YouTube</span>
                        <span className={`font-bold ${getScoreColor(currentReport?.metrics.engagement.platform_optimization.youtube || analysisResult?.visual_metrics.engagement.platform_optimization.youtube || 75)}`}>
                          {currentReport?.metrics.engagement.platform_optimization.youtube || analysisResult?.visual_metrics.engagement.platform_optimization.youtube || 75}
                        </span>
                      </div>
                      <p className="text-sm text-red-700">Optimization for YouTube's algorithm and viewer behavior</p>
                    </div>
                    <div className="bg-pink-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-pink-900">TikTok</span>
                        <span className={`font-bold ${getScoreColor(currentReport?.metrics.engagement.platform_optimization.tiktok || analysisResult?.visual_metrics.engagement.platform_optimization.tiktok || 68)}`}>
                          {currentReport?.metrics.engagement.platform_optimization.tiktok || analysisResult?.visual_metrics.engagement.platform_optimization.tiktok || 68}
                        </span>
                      </div>
                      <p className="text-sm text-pink-700">Vertical format and quick-cut optimization</p>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-purple-900">Instagram</span>
                        <span className={`font-bold ${getScoreColor(currentReport?.metrics.engagement.platform_optimization.instagram || analysisResult?.visual_metrics.engagement.platform_optimization.instagram || 71)}`}>
                          {currentReport?.metrics.engagement.platform_optimization.instagram || analysisResult?.visual_metrics.engagement.platform_optimization.instagram || 71}
                        </span>
                      </div>
                      <p className="text-sm text-purple-700">Stories and Reels format optimization</p>
                    </div>
                  </div>
                </div>

                {/* Director Insights */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Director's Professional Insights</h3>
                  <div className="bg-slate-50 rounded-xl p-4">
                    <ul className="space-y-2">
                      {(currentReport?.director_insights || [
                        'Strong use of the rule of thirds creates balanced composition',
                        'Color harmony enhances visual appeal and brand consistency',
                        'Consider adjusting contrast for better mobile viewing',
                        'Visual flow guides viewer attention effectively through the narrative'
                      ]).map((insight, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></span>
                          <span className="text-slate-700">{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="mb-6">
                  <h3 className="font-semibold text-slate-900 mb-4">Improvement Recommendations</h3>
                  <div className="bg-blue-50 rounded-xl p-4">
                    <ul className="space-y-2">
                      {(currentReport?.recommendations || analysisResult?.recommendations || [
                        'Increase contrast by 15% for better mobile readability',
                        'Add more dynamic camera movements for TikTok optimization',
                        'Consider warmer color temperature for emotional connection',
                        'Optimize text size for vertical viewing formats'
                      ]).map((rec, index) => (
                        <li key={index} className="flex items-start space-x-2">
                          <span className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></span>
                          <span className="text-blue-900">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Download Options */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => downloadReport(currentReport?.id || 'current', 'pdf')}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PDF Report</span>
                  </button>
                  <button
                    onClick={() => downloadReport(currentReport?.id || 'current', 'json')}
                    className="border-2 border-purple-600 text-purple-600 px-4 py-2 rounded-lg hover:bg-purple-50 transition-colors flex items-center space-x-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Data (JSON)</span>
                  </button>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!currentReport && !analysisResult && !analyzing && !uploading && (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
                <Camera className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 mb-2">Professional Visual Analysis</h3>
                <p className="text-slate-500">
                  Upload a video file or select from your existing videos to get detailed visual analysis from a professional director's perspective
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Recent Reports */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Reports</h3>
              
              {reports.length > 0 ? (
                <div className="space-y-3">
                  {reports.slice(0, 5).map((report) => (
                    <div key={report.id} className="border border-slate-200 rounded-lg p-3">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium text-slate-900 text-sm line-clamp-1">
                          {report.title}
                        </h4>
                        <span className={`text-sm font-bold ${getScoreColor(report.overall_score)}`}>
                          {report.overall_score}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>{new Date(report.created_at).toLocaleDateString()}</span>
                        <button
                          onClick={() => downloadReport(report.id)}
                          className="text-purple-600 hover:text-purple-800 transition-colors"
                        >
                          <Download className="w-3 h-3" />
                        </button>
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
              <h3 className="text-lg font-semibold mb-3">What We Analyze</h3>
              <ul className="space-y-2 text-sm text-purple-100">
                <li>• Scene segmentation & composition</li>
                <li>• Object recognition & tracking</li>
                <li>• Color theory & visual harmony</li>
                <li>• Technical quality metrics</li>
                <li>• Audience engagement prediction</li>
                <li>• Platform-specific optimization</li>
                <li>• Professional director insights</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
