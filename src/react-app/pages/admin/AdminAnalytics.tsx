import { useState, useEffect } from "react";
import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { 
  BarChart, 
  TrendingUp, 
  Download, 
  Users,
  CreditCard,
  Video,
  DollarSign,
  RefreshCw,
  Eye,
  Loader2,
  FileText,
  Save
} from "lucide-react";
import AdminHeader from "@/react-app/components/AdminHeader";

interface AnalyticsData {
  dailyStats: Array<{
    date: string;
    users: number;
    videos: number;
    revenue: number;
    subscriptions: number;
  }>;
  monthlyStats: Array<{
    month: string;
    users: number;
    videos: number;
    revenue: number;
    subscriptions: number;
  }>;
  topMetrics: {
    totalUsers: number;
    totalVideos: number;
    totalRevenue: number;
    activeSubscriptions: number;
    averageSessionTime: number;
    conversionRate: number;
  };
  userGrowth: Array<{
    date: string;
    newUsers: number;
    totalUsers: number;
  }>;
  revenueBreakdown: Array<{
    plan: string;
    revenue: number;
    users: number;
  }>;
}

export default function AdminAnalytics() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState('7d');
  const [exportLoading, setExportLoading] = useState('');

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/admin/login");
      return;
    }

    if (user) {
      checkAdminAccess();
    }
  }, [user, isPending, navigate]);

  const checkAdminAccess = async () => {
    try {
      const response = await fetch('/api/admin/check');
      if (!response.ok) {
        navigate("/admin/login");
        return;
      }
      
      fetchAnalytics();
    } catch (error) {
      console.error('Admin access check failed:', error);
      navigate("/admin/login");
    }
  };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/admin/analytics?range=${dateRange}`);
      if (response.ok) {
        const analytics = await response.json();
        setData(analytics);
      } else {
        setError('Failed to load analytics data');
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [dateRange, user]);

  const exportData = async (format: 'pdf' | 'csv' | 'excel') => {
    setExportLoading(format);
    try {
      const response = await fetch('/api/admin/analytics/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          format,
          range: dateRange,
          includeCharts: format === 'pdf'
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `newsvidai-analytics-${dateRange}.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        throw new Error('Export failed');
      }
    } catch (error) {
      console.error('Export failed:', error);
      setError('Failed to export data');
    } finally {
      setExportLoading('');
    }
  };

  if (isPending || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <AdminHeader />
        <div className="flex items-center justify-center pt-20">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <AdminHeader />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">
              Analytics Dashboard
            </h1>
            <p className="text-slate-600">
              Comprehensive insights and performance metrics
            </p>
          </div>

          <div className="flex items-center space-x-4">
            {/* Date Range Selector */}
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </select>

            {/* Export Options */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => exportData('pdf')}
                disabled={exportLoading === 'pdf'}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {exportLoading === 'pdf' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                <span>PDF</span>
              </button>
              
              <button
                onClick={() => exportData('csv')}
                disabled={exportLoading === 'csv'}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {exportLoading === 'csv' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                <span>CSV</span>
              </button>
              
              <button
                onClick={() => exportData('excel')}
                disabled={exportLoading === 'excel'}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {exportLoading === 'excel' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Excel</span>
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {data && (
          <>
            {/* Key Metrics */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Total Users</p>
                    <p className="text-2xl font-bold text-slate-900">{data.topMetrics.totalUsers.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Total Videos</p>
                    <p className="text-2xl font-bold text-slate-900">{data.topMetrics.totalVideos.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                    <Video className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Total Revenue</p>
                    <p className="text-2xl font-bold text-slate-900">${data.topMetrics.totalRevenue.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Active Subscriptions</p>
                    <p className="text-2xl font-bold text-slate-900">{data.topMetrics.activeSubscriptions.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Avg Session Time</p>
                    <p className="text-2xl font-bold text-slate-900">{data.topMetrics.averageSessionTime}m</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                    <Eye className="w-6 h-6 text-yellow-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">Conversion Rate</p>
                    <p className="text-2xl font-bold text-slate-900">{data.topMetrics.conversionRate}%</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid lg:grid-cols-2 gap-8 mb-12">
              {/* Daily Stats Chart */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                  <BarChart className="w-5 h-5 mr-2 text-blue-600" />
                  Daily Performance
                </h3>
                <div className="h-64 bg-gradient-to-t from-blue-50 to-white rounded-lg flex items-end justify-between px-4 py-4">
                  {data.dailyStats.slice(-7).map((day, index) => (
                    <div key={index} className="flex flex-col items-center space-y-2">
                      <div 
                        className="w-8 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t"
                        style={{ height: `${Math.max(day.users / Math.max(...data.dailyStats.map(d => d.users)) * 200, 10)}px` }}
                      ></div>
                      <span className="text-xs text-slate-600 transform -rotate-45 origin-bottom-left">
                        {new Date(day.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revenue Breakdown */}
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2 text-green-600" />
                  Revenue by Plan
                </h3>
                <div className="space-y-4">
                  {data.revenueBreakdown.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded ${
                          index === 0 ? 'bg-blue-500' : 
                          index === 1 ? 'bg-green-500' : 'bg-purple-500'
                        }`}></div>
                        <span className="font-medium text-slate-900">{item.plan}</span>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-slate-900">${item.revenue.toLocaleString()}</div>
                        <div className="text-sm text-slate-600">{item.users} users</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* User Growth Table */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 mb-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                User Growth Analysis
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="text-left py-3 px-4 font-semibold text-slate-900">Date</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-900">New Users</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-900">Total Users</th>
                      <th className="text-left py-3 px-4 font-semibold text-slate-900">Growth Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.userGrowth.slice(-10).map((row, index) => {
                      const prevTotal = index > 0 ? data.userGrowth[data.userGrowth.length - 10 + index - 1].totalUsers : row.totalUsers;
                      const growthRate = prevTotal > 0 ? ((row.totalUsers - prevTotal) / prevTotal * 100).toFixed(1) : '0.0';
                      
                      return (
                        <tr key={index}>
                          <td className="py-3 px-4 text-slate-700">
                            {new Date(row.date).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-slate-700">{row.newUsers}</td>
                          <td className="py-3 px-4 text-slate-700">{row.totalUsers}</td>
                          <td className="py-3 px-4">
                            <span className={`text-sm font-medium ${
                              parseFloat(growthRate) >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {parseFloat(growthRate) >= 0 ? '+' : ''}{growthRate}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* System Health */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
            <RefreshCw className="w-5 h-5 mr-2 text-green-600" />
            System Health
          </h3>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <div>
                <p className="font-medium text-slate-900">Database</p>
                <p className="text-sm text-slate-600">Operational - 99.9% uptime</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <div>
                <p className="font-medium text-slate-900">API Services</p>
                <p className="text-sm text-slate-600">All endpoints responding</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
              <div>
                <p className="font-medium text-slate-900">AI Processing</p>
                <p className="text-sm text-slate-600">Queue: 12 pending jobs</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
