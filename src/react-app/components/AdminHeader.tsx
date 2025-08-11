import { useAuth } from "@getmocha/users-service/react";
import { Shield, User, LogOut, Home } from "lucide-react";
import { Link } from "react-router";

export default function AdminHeader() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/admin" className="flex items-center space-x-2">
            <div className="relative">
              <Shield className="w-8 h-8 text-red-600" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
              Admin Panel
            </span>
          </Link>

          <nav className="hidden md:flex items-center space-x-8">
            <Link
              to="/admin"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/admin/users"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              Users
            </Link>
            <Link
              to="/admin/subscriptions"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              Subscriptions
            </Link>
            <Link
              to="/admin/api-keys"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              API Keys
            </Link>
            <Link
              to="/admin/refunds"
              className="text-slate-600 hover:text-slate-900 transition-colors"
            >
              Refunds
            </Link>
          </nav>

          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="hidden sm:block">Main Site</span>
            </Link>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                {user?.google_user_data?.picture ? (
                  <img
                    src={user.google_user_data.picture}
                    alt={user.google_user_data.name || user.email}
                    className="w-8 h-8 rounded-full border-2 border-red-200"
                  />
                ) : (
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-red-600" />
                  </div>
                )}
                <div className="hidden sm:block">
                  <span className="text-sm font-medium text-slate-700">
                    {user?.google_user_data?.name || user?.email}
                  </span>
                  <div className="text-xs text-red-600 font-medium">Administrator</div>
                </div>
              </div>
              <button
                onClick={logout}
                className="text-slate-400 hover:text-slate-600 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
