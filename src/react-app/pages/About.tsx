import { Users, Target, Award, ArrowRight, Sparkles, Video, Globe } from "lucide-react";
import Header from "@/react-app/components/Header";
import Footer from "@/react-app/components/Footer";
import { Link } from "react-router";

export default function AboutPage() {
  const team = [
    {
      name: "Alex Chen",
      role: "CEO & Founder",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
      bio: "Former VP of AI at TechCorp with 10+ years in machine learning and video technology."
    },
    {
      name: "Sarah Johnson",
      role: "CTO",
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b1d0?w=400&h=400&fit=crop&crop=face", 
      bio: "Ex-Google engineer specializing in computer vision and natural language processing."
    },
    {
      name: "Marcus Rodriguez",
      role: "Head of Product",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face",
      bio: "Product leader with experience at Netflix and Adobe, passionate about creator tools."
    },
    {
      name: "Emily Zhang",
      role: "Head of AI Research",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face",
      bio: "PhD in AI from Stanford, published researcher in generative models and video synthesis."
    }
  ];

  const values = [
    {
      icon: Target,
      title: "Innovation First",
      description: "We push the boundaries of what's possible with AI and video technology."
    },
    {
      icon: Users,
      title: "Creator Focused",
      description: "Every feature is designed with content creators and their needs in mind."
    },
    {
      icon: Globe,
      title: "Accessible to All",
      description: "Making professional video creation accessible regardless of technical skill."
    },
    {
      icon: Award,
      title: "Quality Driven",
      description: "We never compromise on the quality of our AI models and output."
    }
  ];

  const milestones = [
    {
      year: "2023",
      title: "Company Founded",
      description: "Started with a vision to democratize video content creation using AI."
    },
    {
      year: "2023",
      title: "First AI Model",
      description: "Launched our proprietary news analysis and video generation AI."
    },
    {
      year: "2024",
      title: "10K+ Users",
      description: "Reached 10,000 active users creating viral content on our platform."
    },
    {
      year: "2024",
      title: "Series A Funding",
      description: "Raised $15M to accelerate product development and team growth."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <div className="flex items-center justify-center mb-8">
            <div className="relative p-4 bg-white rounded-2xl shadow-lg">
              <Sparkles className="w-12 h-12 text-blue-600" />
            </div>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            We're{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              NewsVid AI
            </span>
          </h1>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto mb-12">
            We believe that everyone should be able to create compelling video content, regardless of their technical expertise or budget. That's why we built the most advanced AI platform for transforming news into viral videos.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">100K+</div>
              <div className="text-slate-600">Videos Generated</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">50K+</div>
              <div className="text-slate-600">Active Creators</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">98%</div>
              <div className="text-slate-600">Customer Satisfaction</div>
            </div>
          </div>
        </div>

        {/* Mission Section */}
        <div className="mb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-slate-600 mb-6">
                We're on a mission to democratize content creation by making professional-quality video production accessible to everyone. Our AI-powered platform transforms complex video editing into a simple, intuitive process.
              </p>
              <p className="text-lg text-slate-600 mb-8">
                In today's digital world, video content is king. But creating engaging videos shouldn't require expensive tools, technical expertise, or hours of manual work. We believe AI can bridge this gap and empower creators worldwide.
              </p>
              <Link
                to="/create"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:shadow-lg transition-all duration-200 inline-flex items-center space-x-2"
              >
                <span>Start Creating</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
            
            <div className="relative">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 text-white">
                <Video className="w-16 h-16 mb-6" />
                <h3 className="text-2xl font-bold mb-4">The Vision</h3>
                <p className="text-blue-100 mb-6">
                  A world where anyone can transform their ideas into compelling video content, regardless of their technical background or resources.
                </p>
                <div className="bg-white/10 rounded-xl p-4">
                  <p className="text-sm text-blue-100">
                    "Great ideas deserve great presentation. We're here to make that happen with the power of AI."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value) => {
              const IconComponent = value.icon;
              return (
                <div key={value.title} className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <IconComponent className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-4">{value.title}</h3>
                  <p className="text-slate-600">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Section */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Meet Our Team</h2>
            <p className="text-xl text-slate-600">
              The passionate people behind NewsVid AI
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member) => (
              <div key={member.name} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 text-center">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                />
                <h3 className="text-lg font-semibold text-slate-900 mb-1">{member.name}</h3>
                <p className="text-blue-600 font-medium mb-3">{member.role}</p>
                <p className="text-sm text-slate-600">{member.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Section */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Our Journey</h2>
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-1/2 transform -translate-x-px h-full w-0.5 bg-slate-200"></div>
              
              {milestones.map((milestone, index) => (
                <div key={milestone.year} className={`relative flex items-center mb-12 ${
                  index % 2 === 0 ? 'justify-start' : 'justify-end'
                }`}>
                  <div className={`w-5/12 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8'}`}>
                    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                      <div className="text-2xl font-bold text-blue-600 mb-2">{milestone.year}</div>
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">{milestone.title}</h3>
                      <p className="text-slate-600">{milestone.description}</p>
                    </div>
                  </div>
                  
                  {/* Timeline dot */}
                  <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-lg"></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            Ready to Join Our Journey?
          </h2>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            Whether you're a content creator, marketer, or journalist, we'd love to help you tell your story through the power of AI.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/create"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:shadow-lg transition-all duration-200"
            >
              Start Creating Today
            </Link>
            <Link
              to="/contact"
              className="border-2 border-slate-200 text-slate-600 px-8 py-4 rounded-xl text-lg font-semibold hover:border-slate-300 transition-colors"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
