import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import { LanguageProvider } from "@/react-app/contexts/LanguageContext";
import HomePage from "@/react-app/pages/Home";
import DashboardPage from "@/react-app/pages/Dashboard";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import CreateProjectPage from "@/react-app/pages/CreateProject";
import ProjectPage from "@/react-app/pages/Project";
import AdminDashboard from "@/react-app/pages/admin/AdminDashboard";
import UserManagement from "@/react-app/pages/admin/UserManagement";
import SubscriptionManagement from "@/react-app/pages/admin/SubscriptionManagement";
import ApiKeyManagement from "@/react-app/pages/admin/ApiKeyManagement";
import RefundManagement from "@/react-app/pages/admin/RefundManagement";
import FeaturesPage from "@/react-app/pages/Features";
import ContactPage from "@/react-app/pages/Contact";
import AboutPage from "@/react-app/pages/About";
import Privacy from "@/react-app/pages/Privacy";
import TrendAnalysis from "@/react-app/pages/TrendAnalysis";
import VisualAnalysisEnhanced from "@/react-app/pages/VisualAnalysisEnhanced";
import TeamCollaboration from "@/react-app/pages/TeamCollaboration";
import EnterpriseSecure from "@/react-app/pages/EnterpriseSecure";
import HelpSupport from "@/react-app/pages/HelpSupport";
import PricingFixed from "@/react-app/pages/PricingFixed";
import Payment from "@/react-app/pages/Payment";
import PaymentSuccess from "@/react-app/pages/PaymentSuccess";
import PaymentFailure from "@/react-app/pages/PaymentFailure";
import Refund from "@/react-app/pages/Refund";
import AdminLogin from "@/react-app/pages/AdminLogin";
import AdminAnalytics from "@/react-app/pages/admin/AdminAnalytics";
import DatabaseManagement from "@/react-app/pages/admin/DatabaseManagement";

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/create" element={<CreateProjectPage />} />
          <Route path="/project/:id" element={<ProjectPage />} />
          
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<UserManagement />} />
          <Route path="/admin/subscriptions" element={<SubscriptionManagement />} />
          <Route path="/admin/api-keys" element={<ApiKeyManagement />} />
          <Route path="/admin/refunds" element={<RefundManagement />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/database" element={<DatabaseManagement />} />
          
          {/* Additional Pages */}
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/pricing" element={<PricingFixed />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/payment-failure" element={<PaymentFailure />} />
          <Route path="/refund" element={<Refund />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<Privacy />} />
          
          {/* Advanced Features */}
          <Route path="/trends" element={<TrendAnalysis />} />
          <Route path="/visual-analysis" element={<VisualAnalysisEnhanced />} />
          <Route path="/team" element={<TeamCollaboration />} />
          <Route path="/security" element={<EnterpriseSecure />} />
          <Route path="/help" element={<HelpSupport />} />
        </Routes>
        </Router>
      </LanguageProvider>
    </AuthProvider>
  );
}
