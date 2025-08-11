import Header from "@/react-app/components/Header";
import Footer from "@/react-app/components/Footer";
import { Shield, Lock, Eye, FileText, Users, Server } from "lucide-react";

export default function Privacy() {

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-slate-900 mb-4">Privacy Policy</h1>
            <p className="text-xl text-slate-600">
              Your privacy is important to us. This policy explains how we collect, use, and protect your data.
            </p>
            <div className="text-sm text-slate-500 mt-4">
              Last updated: {new Date().toLocaleDateString()}
            </div>
          </div>

          <div className="space-y-12">
            {/* Information We Collect */}
            <section>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Information We Collect</h2>
              </div>
              
              <div className="space-y-6 text-slate-700">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Account Information</h3>
                  <p>When you create an account, we collect your email address, name, and profile picture from your Google account. This information is used to identify you and provide our services.</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Usage Data</h3>
                  <p>We collect information about how you use our service, including videos created, features used, and interaction patterns. This helps us improve our platform and provide better recommendations.</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-3">Content Data</h3>
                  <p>We store your created videos, scripts, and project metadata to provide the service. Your content remains private unless you choose to share it.</p>
                </div>
              </div>
            </section>

            {/* How We Use Information */}
            <section>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Eye className="w-5 h-5 text-purple-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">How We Use Your Information</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900">Service Provision</h3>
                  <ul className="space-y-2 text-slate-700">
                    <li>• Process your video creation requests</li>
                    <li>• Manage your account and subscriptions</li>
                    <li>• Provide customer support</li>
                    <li>• Send service-related communications</li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900">Platform Improvement</h3>
                  <ul className="space-y-2 text-slate-700">
                    <li>• Analyze usage patterns and preferences</li>
                    <li>• Improve AI models and algorithms</li>
                    <li>• Develop new features and capabilities</li>
                    <li>• Ensure platform security and stability</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Data Protection */}
            <section>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Lock className="w-5 h-5 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Data Protection & Security</h2>
              </div>
              
              <div className="bg-slate-50 rounded-xl p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Encryption</h3>
                  <p className="text-slate-700">All data is encrypted in transit using TLS 1.3 and at rest using AES-256 encryption.</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Access Controls</h3>
                  <p className="text-slate-700">Strict access controls ensure only authorized personnel can access your data for legitimate business purposes.</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Regular Audits</h3>
                  <p className="text-slate-700">We conduct regular security audits and vulnerability assessments to maintain the highest security standards.</p>
                </div>
              </div>
            </section>

            {/* Data Sharing */}
            <section>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Data Sharing</h2>
              </div>
              
              <div className="text-slate-700 space-y-4">
                <p className="font-medium">We do not sell your personal data to third parties. We may share data only in these limited circumstances:</p>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-slate-900">Service Providers</h3>
                    <p>We work with trusted service providers who help us deliver our service, such as cloud hosting and payment processing.</p>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="font-semibold text-slate-900">Legal Requirements</h3>
                    <p>We may disclose data when required by law, court order, or to protect our rights and safety.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Your Rights */}
            <section>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                  <Shield className="w-5 h-5 text-red-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Your Rights</h2>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900">Data Access & Control</h3>
                  <ul className="space-y-2 text-slate-700">
                    <li>• Request a copy of your data</li>
                    <li>• Update or correct your information</li>
                    <li>• Delete your account and data</li>
                    <li>• Export your content</li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-slate-900">Privacy Controls</h3>
                  <ul className="space-y-2 text-slate-700">
                    <li>• Opt out of marketing communications</li>
                    <li>• Control data sharing preferences</li>
                    <li>• Request data processing restrictions</li>
                    <li>• File privacy complaints</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Data Retention */}
            <section>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Server className="w-5 h-5 text-yellow-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Data Retention</h2>
              </div>
              
              <div className="space-y-4 text-slate-700">
                <p>We retain your data only as long as necessary to provide our services and comply with legal obligations:</p>
                
                <div className="bg-slate-50 rounded-xl p-6">
                  <div className="grid md:grid-cols-3 gap-6 text-sm">
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Account Data</h4>
                      <p>Retained while your account is active and for 30 days after deletion</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Content</h4>
                      <p>Videos and projects are deleted immediately upon account deletion</p>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold text-slate-900 mb-2">Usage Logs</h4>
                      <p>Anonymized usage data may be retained for up to 2 years for analytics</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Contact Information */}
            <section className="border-t border-slate-200 pt-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Contact Us</h2>
              <div className="bg-blue-50 rounded-xl p-6">
                <p className="text-slate-700 mb-4">
                  If you have any questions about this Privacy Policy or our data practices, please contact us:
                </p>
                
                <div className="space-y-2 text-slate-700">
                  <p><strong>Email:</strong> privacy@newsvidai.com</p>
                  <p><strong>Address:</strong> NewsVid AI, 123 Privacy Street, San Francisco, CA 94105</p>
                  <p><strong>Data Protection Officer:</strong> dpo@newsvidai.com</p>
                </div>
                
                <p className="text-sm text-slate-600 mt-4">
                  We will respond to your privacy-related requests within 30 days.
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
