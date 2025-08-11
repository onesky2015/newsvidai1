import { useAuth } from "@getmocha/users-service/react";
import { Video, User, LogOut, Sparkles } from "lucide-react";
import { Link } from "react-router";
import { useLanguage } from "@/react-app/contexts/LanguageContext";
import LanguageSelector from "./LanguageSelector";

const useTranslatedText = (language: string) => {
  const texts = {
    en: {
      features: 'Features',
      allFeatures: 'All Features',
      trendAnalysis: 'Trend Analysis', 
      visualAnalysis: 'Visual Analysis',
      teamCollaboration: 'Team Collaboration',
      enterpriseSecurity: 'Enterprise Security'
    },
    zh: {
      features: '功能特色',
      allFeatures: '所有功能',
      trendAnalysis: '趋势分析',
      visualAnalysis: '视觉分析', 
      teamCollaboration: '团队协作',
      enterpriseSecurity: '企业安全'
    }
  };
  return texts[language as keyof typeof texts] || texts.en;
};

export default function Header() {
  const { user, logout, redirectToLogin } = useAuth();
  const { t, language } = useLanguage();
  const translatedText = useTranslatedText(language);

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <div className="relative">
              <Video className="w-8 h-8 text-blue-600" />
              <Sparkles className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              NewsVid AI
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <div className="relative group">
              <button className="text-slate-600 hover:text-slate-900 transition-colors flex items-center space-x-1">
                <span>{t('header.features')}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-slate-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="py-2">
                  <Link to="/features" className="block px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50">{translatedText.allFeatures}</Link>
                  <Link to="/trends" className="block px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50">{translatedText.trendAnalysis}</Link>
                  <Link to="/visual-analysis" className="block px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50">{translatedText.visualAnalysis}</Link>
                  <Link to="/team" className="block px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50">{translatedText.teamCollaboration}</Link>
                  <Link to="/security" className="block px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50">{translatedText.enterpriseSecurity}</Link>
                </div>
              </div>
            </div>
            <Link
              to="/pricing"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              {t('header.pricing')}
            </Link>
            <Link
              to="/about"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              {t('header.about')}
            </Link>
            <Link
              to="/help"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              {t('header.help')}
            </Link>
          </nav>

          <div className="flex items-center space-x-4">
            <LanguageSelector />
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="text-slate-600 hover:text-slate-900 transition-colors"
                >
                  {t('header.dashboard')}
                </Link>
                <Link
                  to="/create"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-200 font-medium"
                >
                  {t('header.create_video')}
                </Link>
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    {user.google_user_data?.picture ? (
                      <img
                        src={user.google_user_data.picture}
                        alt={user.google_user_data.name || user.email}
                        className="w-8 h-8 rounded-full border-2 border-slate-200"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-slate-500" />
                      </div>
                    )}
                    <span className="text-sm text-slate-600 hidden sm:block">
                      {user.google_user_data?.name || user.email}
                    </span>
                  </div>
                  <button
                    onClick={logout}
                    className="text-slate-400 hover:text-slate-600 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={redirectToLogin}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-200 font-medium"
              >
                {t('header.sign_in')}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
