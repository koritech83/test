
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search, BarChart3, Target, TrendingUp, Globe, Languages, Menu, Zap, Settings, Hash, Instagram, Bot, Brain, Mic, Shield, Star, AlertTriangle, ChevronsUp, ChevronsDown, Package, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SEOAnalysis } from "@/api/entities";
import { User } from "@/api/entities";
import RegistrationModal from '../components/auth/RegistrationModal';

const CANONICAL_NAVIGATION_ITEMS = [
  { id: "dashboard", icon: Search, url: "Dashboard" },
  { id: "keywordResearch", icon: Hash, url: "KeywordResearch" },
  { id: "autoOptimizer", icon: Zap, url: "AutoOptimizer" },
  { id: "sgeOptimizer", icon: Bot, url: "SGEOptimizer" },
  { id: "improvementPlan", icon: Target, url: "ImprovementPlan" },
  { id: "competitorAnalysis", icon: BarChart3, url: "Competitors" },
  { id: "socialMediaHub", icon: Instagram, url: "SocialMediaHub" },
  { id: "searchIntentAnalyzer", icon: Brain, url: "SearchIntentAnalyzer" },
  { id: "voiceSearchAnalyzer", icon: Mic, url: "VoiceSearchAnalyzer" },
  { id: "uxAnalyzer", icon: Zap, url: "UXAnalyzer" }, 
  { id: "serpTracker", icon: Target, url: "SERPTracker" },
  { id: "pricing", icon: Package, url: "Pricing" },
  { id: "settings", icon: Settings, url: "Settings" },
];

const translations = {
  ar: {
    appName: "IgniteSERP",
    subtitle: "أطلق العنان لأداء SEO الخاص بك",
    navigation: "القوائم الرئيسية",
    quickStats: "إحصائيات سريعة",
    completedAnalyses: "التحليلات المكتملة",
    averageScore: "متوسط النقاط",
    navTitles: {
      dashboard: "تحليل الموقع",
      pricing: "باقات الاشتراك",
      keywordResearch: "البحث عن الكلمات المفتاحية",
      sgeOptimizer: "محسن SGE",
      socialMediaHub: "مركز التحليلات الاجتماعية",
      searchIntentAnalyzer: "تحليل النية البحثية",
      voiceSearchAnalyzer: "محلل البحث الصوتي",
      uxAnalyzer: "تحليل تجربة المستخدم",
      serpTracker: "مراقب ميزات SERP",
      competitorAnalysis: "تحليل المنافسين",
      improvementPlan: "خطة التحسين",
      autoOptimizer: "التحسين التلقائي",
      settings: "الإعدادات",
    }
  },
  en: {
    appName: "IgniteSERP",
    subtitle: "Ignite Your SEO Performance",
    navigation: "Navigation",
    quickStats: "Quick Stats",
    completedAnalyses: "Completed Analyses",
    averageScore: "Average Score",
    navTitles: {
      dashboard: "Website Analysis",
      pricing: "Pricing Plans",
      keywordResearch: "Keyword Research",
      sgeOptimizer: "SGE Optimizer",
      socialMediaHub: "Social Media Hub",
      searchIntentAnalyzer: "Search Intent Analyzer",
      voiceSearchAnalyzer: "Voice Search Analyzer",
      uxAnalyzer: "UX Experience Analyzer",
      serpTracker: "SERP Features Tracker",
      competitorAnalysis: "Competitor Analysis",
      improvementPlan: "Improvement Plan",
      autoOptimizer: "Auto Optimizer",
      settings: "Settings",
    }
  }
};

const getNavigationItems = (lang) => {
  const t = translations[lang];
  return CANONICAL_NAVIGATION_ITEMS.map(item => ({
    title: t.navTitles[item.id],
    url: createPageUrl(item.url),
    icon: item.icon,
  }));
};

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [language, setLanguage] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('language') || 'ar';
    }
    return 'ar';
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // إضافة حالة جديدة للطي والفتح
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const [currentUser, setCurrentUser] = useState(null);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);

  const [sidebarStats, setSidebarStats] = useState({
    totalAnalyses: 0,
    avgScore: 0,
    improvementsNeeded: 0,
    avgSgeScore: 0,
    monthlyGoalProgress: 0,
    bestSite: null,
    worstSite: null,
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await User.me();
        setCurrentUser(user);
        if (user && !user.terms_accepted) {
          setShowRegistrationModal(true);
        }
      } catch (error) {
        setCurrentUser(null);
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const loadSidebarData = async () => {
      setIsLoadingStats(true);
      try {
        const analyses = await SEOAnalysis.list("-created_date");

        if (analyses && analyses.length > 0) {
          let bestSite = null;
          let worstSite = null;
          let totalScore = 0;
          let totalSgeScore = 0;
          let sgeCount = 0;
          let improvementsCount = 0;

          const validAnalyses = analyses.filter(a => typeof a.seo_score === 'number');

          if (validAnalyses.length > 0) {
              bestSite = validAnalyses.reduce((max, p) => (p.seo_score > max.seo_score ? p : max), validAnalyses[0]);
              worstSite = validAnalyses.reduce((min, p) => (p.seo_score < min.seo_score ? p : min), validAnalyses[0]);
          }

          validAnalyses.forEach(a => {
            totalScore += a.seo_score;
            if (typeof a.sge_readiness_score === 'number' && a.sge_readiness_score > 0) {
                totalSgeScore += a.sge_readiness_score;
                sgeCount++;
            }
            improvementsCount += (Array.isArray(a.improvement_recommendations) ? a.improvement_recommendations.length : 0) +
                                 (Array.isArray(a.technical_issues_found) ? a.technical_issues_found.length : 0);
          });

          const totalAnalyses = validAnalyses.length;
          const avgScore = totalAnalyses > 0 ? Math.round(totalScore / totalAnalyses) : 0;
          const avgSgeScore = sgeCount > 0 ? Math.round(totalSgeScore / sgeCount) : 0;
          const monthlyGoalProgress = Math.min(100, (totalAnalyses / 10) * 100);

          setSidebarStats({
            totalAnalyses,
            avgScore,
            improvementsNeeded: improvementsCount,
            avgSgeScore,
            monthlyGoalProgress,
            bestSite,
            worstSite,
          });
        } else {
            setSidebarStats({
                totalAnalyses: 0, avgScore: 0, improvementsNeeded: 0,
                avgSgeScore: 0, monthlyGoalProgress: 0, bestSite: null, worstSite: null,
            });
        }
      } catch (error) {
        console.error("Error loading sidebar stats:", error);
        setSidebarStats({
            totalAnalyses: 0, avgScore: 0, improvementsNeeded: 0,
            avgSgeScore: 0, monthlyGoalProgress: 0, bestSite: null, worstSite: null,
        });
      } finally {
        setIsLoadingStats(false);
      }
    };

    loadSidebarData();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('language', language);
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = translations[language];
  const navItems = getNavigationItems(language);

  const adminNavItems = currentUser?.role === 'admin' ? [
    {
      title: language === 'ar' ? "لوحة التحكم الإدارية" : "Admin Dashboard",
      url: createPageUrl("Admin"),
      icon: Shield,
      adminOnly: true
    }
  ] : [];

  const allNavItems = [...navItems, ...adminNavItems];

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'ar' ? 'en' : 'ar');
  };

  const handleRegistrationComplete = () => {
    setCurrentUser(prev => prev ? {...prev, terms_accepted: true} : null);
    setShowRegistrationModal(false);
  }

  const handleLogin = async () => {
    try {
      await User.login(); 
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className={`min-h-screen flex w-full bg-gradient-to-br from-slate-50 to-blue-50`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <style>
      {`
        :root {
          --primary-gold: #D4AF37;
          --royal-blue: #1e40af;
          --text-primary: #1f2937;
          --text-secondary: #6b7280;
        }
        .animate-fade-in { animation: fadeIn 0.6s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .gradient-text {
          background: linear-gradient(135deg, var(--primary-gold), var(--royal-blue));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-4px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04); }
        .emirates-gradient { background: linear-gradient(135deg, #D4AF37, #1e40af, #FF0000); }
        .gcc-border { border: 2px solid transparent; background: linear-gradient(white, white) padding-box, linear-gradient(135deg, #D4AF37, #1e40af) border-box; }
      `}
      </style>

      {showRegistrationModal && currentUser && (
        <RegistrationModal user={currentUser} onCompleted={handleRegistrationComplete} />
      )}

      <div className={showRegistrationModal ? 'blur-sm pointer-events-none' : ''}>
        {/* Sidebar - مع التحديث للطي والفتح */}
        <div className={`
          fixed inset-y-0 ${language === 'ar' ? 'right-0' : 'left-0'} z-50 
          bg-white shadow-xl transform transition-all duration-300 ease-in-out 
          lg:static lg:inset-0
          ${sidebarOpen ? 'translate-x-0' : (language === 'ar' ? 'translate-x-full' : '-translate-x-full')}
          lg:translate-x-0 
          ${isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}
        `}>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="border-b border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 emirates-gradient rounded-xl flex items-center justify-center flex-shrink-0">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div className={`flex-1 transition-opacity duration-200 ${isSidebarCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'}`}>
                  <h2 className="font-bold text-xl gradient-text">{t.appName}</h2>
                  <p className="text-xs text-gray-500">{t.subtitle}</p>
                </div>
              </div>
            </div>

            {/* Navigation and Stats (Scrollable area) */}
            <div className="flex-1 p-3 overflow-y-auto">
              <div className="mb-4">
                <h3 className={`text-sm font-semibold text-gray-600 px-3 py-2 transition-opacity duration-200 ${isSidebarCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'}`}>
                  {t.navigation}
                </h3>
                <nav className="space-y-1">
                  {allNavItems.map((item) => (
                    <Link
                      key={item.title}
                      to={item.url}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-gradient-to-r hover:from-yellow-50 hover:to-blue-50 hover:text-blue-700 ${
                        location.pathname === item.url ? 'bg-gradient-to-r from-yellow-50 to-blue-50 text-blue-700' : 'text-gray-700'
                      } ${isSidebarCollapsed ? 'justify-center' : ''}`}
                      onClick={() => setSidebarOpen(false)}
                      title={item.title}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      <span className={`font-medium transition-all duration-200 ${isSidebarCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'}`}>{item.title}</span>
                      {item.adminOnly && (
                        <Badge className={`bg-red-100 text-red-700 text-xs mr-auto transition-all duration-200 ${isSidebarCollapsed ? 'lg:opacity-0 lg:hidden' : 'opacity-100'}`}>
                          {language === 'ar' ? 'مدير' : 'Admin'}
                        </Badge>
                      )}
                    </Link>
                  ))}
                </nav>
              </div>

              {/* Quick Stats - مخفية عند الطي */}
              <div className={`mb-4 transition-all duration-200 ${isSidebarCollapsed ? 'lg:opacity-0 lg:h-0 lg:invisible' : 'opacity-100 h-auto'}`}>
                <h3 className="text-sm font-semibold text-gray-600 px-3 py-2">{t.quickStats}</h3>
                <div className="px-4 py-3 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><TrendingUp className="w-4 h-4 text-green-500" /><span className="text-gray-600">{t.completedAnalyses}</span></span>
                    <span className="font-bold text-green-600">{isLoadingStats ? '...' : sidebarStats.totalAnalyses}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{t.averageScore}</span>
                    <span className="font-bold text-blue-600">{isLoadingStats ? '...' : `${sidebarStats.avgScore}/100`}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><Target className="w-4 h-4 text-orange-500" /><span className="text-gray-600">{language === 'ar' ? 'تحسينات مطلوبة' : 'Improvements'}</span></span>
                    <span className="font-bold text-orange-600">{isLoadingStats ? '...' : sidebarStats.improvementsNeeded}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2"><Zap className="w-4 h-4 text-purple-500" /><span className="text-gray-600">{language === 'ar' ? 'متوسط SGE' : 'Avg. SGE'}</span></span>
                    <span className="font-bold text-purple-600">{isLoadingStats ? '...' : sidebarStats.avgSgeScore}</span>
                  </div>
                </div>
                <div className="px-4 py-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                    <span>{language === 'ar' ? 'هدف التحليلات' : 'Analysis Goal'}</span>
                    <span>{isLoadingStats ? '...' : `${sidebarStats.totalAnalyses}/10`}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-yellow-400 to-blue-500 h-2 rounded-full transition-all" style={{ width: `${isLoadingStats ? 0 : sidebarStats.monthlyGoalProgress}%` }}></div>
                  </div>
                </div>
              </div>

              {/* Site Performance Indicator - مخفية عند الطي */}
              <div className={`mb-4 transition-all duration-200 ${isSidebarCollapsed ? 'lg:opacity-0 lg:h-0 lg:invisible' : 'opacity-100 h-auto'}`}>
                <h3 className="text-sm font-semibold text-gray-600 px-3 py-2">{language === 'ar' ? 'مؤشر الأداء' : 'Performance'}</h3>
                {isLoadingStats ? (
                  <div className="px-4 py-3 text-center text-xs">...</div>
                ) : sidebarStats.bestSite ? (
                  <div className="px-4 py-3 space-y-4">
                    <div className="text-sm">
                      <p className="flex items-center gap-2 font-medium text-gray-700 mb-1"><ChevronsUp className="w-4 h-4 text-green-500" />{language === 'ar' ? 'الأفضل' : 'Top'}</p>
                      <div className="flex justify-between items-center bg-green-50 p-2 rounded-md">
                        <span className="truncate text-green-800">{sidebarStats.bestSite.website_url.replace(/https?:\/\//, '')}</span>
                        <Badge className="bg-green-100 text-green-800">{sidebarStats.bestSite.seo_score}/100</Badge>
                      </div>
                    </div>
                    <div className="text-sm">
                      <p className="flex items-center gap-2 font-medium text-gray-700 mb-1"><ChevronsDown className="w-4 h-4 text-red-500" />{language === 'ar' ? 'الأقل' : 'Focus'}</p>
                      <div className="flex justify-between items-center bg-red-50 p-2 rounded-md">
                        <span className="truncate text-red-800">{sidebarStats.worstSite.website_url.replace(/https?:\/\//, '')}</span>
                        <Badge className="bg-red-100 text-red-800">{sidebarStats.worstSite.seo_score}/100</Badge>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="px-4 py-3 text-center text-xs text-gray-500">{language === 'ar' ? 'قم بتحليل للبدء' : 'Run analysis'}</div>
                )}
              </div>

            </div>

            {/* Footer and Collapse Button */}
            <div className="border-t border-gray-200 p-4">
              
              {/* زر الطي والفتح - جديد */}
              <Button 
                variant="ghost" 
                className="w-full justify-center hidden lg:flex mb-4 hover:bg-gray-100"
                onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                title={isSidebarCollapsed ? 'توسيع القائمة' : 'طي القائمة'}
              >
                {language === 'ar' ? 
                  (isSidebarCollapsed ? <ChevronsLeft className="w-5 h-5" /> : <ChevronsRight className="w-5 h-5" />) 
                  : 
                  (isSidebarCollapsed ? <ChevronsRight className="w-5 h-5" /> : <ChevronsLeft className="w-5 h-5" />)
                }
              </Button>
              
              <div className={isSidebarCollapsed ? 'lg:hidden' : ''}>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={toggleLanguage} className="flex items-center gap-2">
                      <Languages className="w-4 h-4" />{language === 'ar' ? 'English' : 'العربية'}
                    </Button>
                  </div>
                  {currentUser ? (
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentUser.role === 'admin' ? 'bg-gradient-to-r from-red-500 to-red-600' : 'bg-gradient-to-r from-blue-500 to-blue-600'}`}>
                          <span className="text-white font-medium text-sm">{currentUser.full_name?.charAt(0).toUpperCase() || 'U'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-sm">{currentUser.full_name}</p>
                          <p className="text-xs text-gray-500">{currentUser.email}</p>
                          {currentUser.role === 'admin' && <Badge className="bg-red-100 text-red-700 text-xs mt-1">{language === 'ar' ? 'مدير النظام' : 'Admin'}</Badge>}
                          {currentUser.subscription_plan_id && <Badge className="bg-green-100 text-green-700 text-xs mt-1">{currentUser.subscription_plan_id}</Badge>}
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={User.logout} className="w-full flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Shield className="w-4 h-4" />{language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Button variant="outline" size="sm" onClick={handleLogin} className="w-full flex items-center gap-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                        <Shield className="w-4 h-4" />{language === 'ar' ? 'تسجيل الدخول' : 'Sign In'}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overlay */}
        {sidebarOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Main Content - مع التحديث للتكيف مع الطي */}
        <main className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          isSidebarCollapsed ? 
            (language === 'ar' ? 'lg:mr-20' : 'lg:ml-20') : 
            (language === 'ar' ? 'lg:mr-64' : 'lg:ml-64')
        }`}>
          {/* Mobile Header */}
          <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-6 py-4 lg:hidden">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(true)} className="hover:bg-gray-100 p-2 rounded-lg"><Menu className="w-5 h-5" /></Button>
              <h1 className="text-xl font-bold gradient-text">{t.appName}</h1>
            </div>
          </header>

          {/* Page Content */}
          <div className="flex-1 overflow-auto"><div data-language={language}>{children}</div></div>

          {/* Footer */}
          <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 px-6 py-4 text-center text-sm text-gray-500">
            <div className="flex items-center justify-center gap-4">
              <span>© {new Date().getFullYear()} IgniteSERP. جميع الحقوق محفوظة.</span>
              <Link to={createPageUrl("TermsAndConditions")} className="hover:text-blue-600 transition-colors">الشروط والأحكام</Link>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
