import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useParams, useNavigate, Link } from "react-router";
import { ArrowLeft, Download, Share2, Play, Clock, CheckCircle, AlertCircle, Loader2, ExternalLink, Calendar, Video as VideoIcon } from "lucide-react";
import Header from "@/react-app/components/Header";

interface VideoDetails {
  id: string;
  title: string;
  video_url?: string;
  thumbnail_url?: string;
  summary?: string;
  script?: string;
  duration?: number;
  created_at: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  news_url?: string;
  sentiment?: string;
  progress?: number;
  message?: string;
}

export default function ProjectPage() {
  const { id } = useParams();
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState<VideoDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user && id) {
      fetchProject();
    }
  }, [user, isPending, navigate, id]);

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/video/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Video not found");
        }
        throw new Error("Failed to load video details");
      }
      const projectData = await response.json();
      setProject(projectData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load video");
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return { icon: Clock, color: 'text-slate-600 bg-slate-100', text: 'Pending' };
      case 'processing':
        return { icon: Loader2, color: 'text-blue-600 bg-blue-100', text: 'Processing...' };
      case 'completed':
        return { icon: CheckCircle, color: 'text-green-600 bg-green-100', text: 'Completed' };
      case 'failed':
        return { icon: AlertCircle, color: 'text-red-600 bg-red-100', text: 'Failed' };
      default:
        return { icon: Clock, color: 'text-slate-600 bg-slate-100', text: status };
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return minutes > 0 ? `${minutes}m ${remainingSeconds}s` : `${remainingSeconds}s`;
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-100 text-green-800';
      case 'negative': return 'bg-red-100 text-red-800';
      case 'neutral': return 'bg-slate-100 text-slate-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const handleShare = async () => {
    if (!project?.video_url) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: project.title,
          text: project.summary || 'Check out this AI-generated news video',
          url: window.location.href,
        });
      } catch (err) {
        // Fallback to clipboard
        navigator.clipboard.writeText(window.location.href);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleDownload = async () => {
    if (!project?.video_url) return;
    
    try {
      const response = await fetch(project.video_url);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `${project.title}.mp4`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback to direct link
      window.open(project.video_url, '_blank');
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <Header />
        <div className="flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Video Not Found</h2>
            <p className="text-slate-600 mb-8">{error || "The video you're looking for doesn't exist."}</p>
            <Link
              to="/dashboard"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 inline-flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusInfo = getStatusInfo(project.status);
  const StatusIcon = statusInfo.icon;
  const isProcessing = project.status === 'processing';
  const isCompleted = project.status === 'completed';

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/dashboard"
            className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </Link>
          
          {isCompleted && project.video_url && (
            <div className="flex items-center space-x-4">
              <button 
                onClick={handleShare}
                className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors"
              >
                <Share2 className="w-5 h-5" />
                <span>Share</span>
              </button>
              <button
                onClick={handleDownload}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Video Player */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-start justify-between mb-6">
                <h1 className="text-2xl font-bold text-slate-900 pr-4">{project.title}</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center space-x-2 flex-shrink-0 ${statusInfo.color}`}>
                  <StatusIcon className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
                  <span>{statusInfo.text}</span>
                </span>
              </div>
              
              <div className="aspect-video bg-slate-100 rounded-lg overflow-hidden relative mb-4">
                {project.video_url && isCompleted ? (
                  <video
                    controls
                    className="w-full h-full object-cover"
                    poster={project.thumbnail_url}
                  >
                    <source src={project.video_url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                ) : project.thumbnail_url ? (
                  <div className="relative w-full h-full">
                    <img
                      src={project.thumbnail_url}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="bg-white rounded-full p-3 shadow-lg">
                        {isProcessing ? (
                          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                        ) : (
                          <Play className="w-8 h-8 text-slate-600" />
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    {isProcessing ? (
                      <div className="text-center">
                        <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
                        <p className="text-slate-600">
                          {project.message || 'Generating your video...'}
                        </p>
                        {project.progress && (
                          <div className="mt-4 max-w-xs mx-auto">
                            <div className="bg-slate-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${project.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center">
                        <VideoIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                        <p className="text-slate-600">Video will appear here once generated</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {isCompleted && project.video_url && (
                <div className="flex items-center justify-between text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <span>Ready for download</span>
                    <span>•</span>
                    <span>MP4 format</span>
                    {project.duration && (
                      <>
                        <span>•</span>
                        <span>{formatDuration(project.duration)}</span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* AI Summary */}
            {project.summary && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">AI-Generated Summary</h2>
                <p className="text-slate-600 leading-relaxed">{project.summary}</p>
              </div>
            )}

            {/* Video Script */}
            {project.script && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Video Script</h2>
                <div className="bg-slate-50 rounded-lg p-4">
                  <pre className="whitespace-pre-wrap text-slate-700 font-sans text-sm leading-relaxed">
                    {project.script}
                  </pre>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Video Details */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Video Details</h2>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3 text-sm">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <div>
                    <span className="font-medium text-slate-700">Created</span>
                    <p className="text-slate-600">{new Date(project.created_at).toLocaleString()}</p>
                  </div>
                </div>

                {project.news_url && (
                  <div className="flex items-start space-x-3 text-sm">
                    <ExternalLink className="w-4 h-4 text-slate-400 mt-0.5" />
                    <div>
                      <span className="font-medium text-slate-700">News Source</span>
                      <a
                        href={project.news_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-blue-600 hover:text-blue-800 transition-colors truncate"
                      >
                        {new URL(project.news_url).hostname}
                      </a>
                    </div>
                  </div>
                )}

                {project.duration && (
                  <div className="flex items-center space-x-3 text-sm">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <div>
                      <span className="font-medium text-slate-700">Duration</span>
                      <p className="text-slate-600">{formatDuration(project.duration)}</p>
                    </div>
                  </div>
                )}

                {project.sentiment && (
                  <div className="flex items-center space-x-3 text-sm">
                    <div className="w-4 h-4 rounded-full bg-slate-300"></div>
                    <div>
                      <span className="font-medium text-slate-700">Sentiment</span>
                      <span className={`ml-2 inline-block px-2 py-1 rounded-md text-xs capitalize ${getSentimentColor(project.sentiment)}`}>
                        {project.sentiment}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Processing Status */}
            {isProcessing && (
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">
                  AI Processing In Progress
                </h3>
                <p className="text-blue-700 mb-4">
                  {project.message || 'Your video is being generated. This usually takes 3-5 minutes.'}
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{project.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-blue-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${project.progress || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}

            {/* Failed Status */}
            {project.status === 'failed' && (
              <div className="bg-red-50 rounded-2xl p-6 border border-red-100">
                <h3 className="text-lg font-semibold text-red-900 mb-2">
                  Processing Failed
                </h3>
                <p className="text-red-700 mb-4">
                  {project.message || 'We encountered an error while generating your video. Please try creating a new project or contact support if the issue persists.'}
                </p>
                <Link
                  to="/create"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 inline-flex items-center space-x-2"
                >
                  <span>Create New Video</span>
                </Link>
              </div>
            )}

            {/* Actions */}
            {isCompleted && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Actions</h3>
                <div className="space-y-3">
                  {project.video_url && (
                    <button
                      onClick={handleDownload}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-lg font-medium text-center hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Video</span>
                    </button>
                  )}
                  <button
                    onClick={handleShare}
                    className="w-full border-2 border-slate-200 text-slate-600 py-3 px-4 rounded-lg font-medium hover:border-slate-300 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share Video</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
