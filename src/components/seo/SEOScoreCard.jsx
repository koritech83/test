
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Globe, Smartphone, Zap, Star, MapPin, Type, Coins, Bot } from "lucide-react"; // Added Bot icon

const translations = {
  en: {
    comprehensiveAnalysis: "Comprehensive SEO Analysis",
    overallScore: "Overall Score",
    pageSpeed: "Page Speed",
    mobile: "Mobile",
    contentQuality: "Content Quality",
    compatible: "Compatible",
    incompatible: "Incompatible",
    backlinks: "Backlinks",
    localSEO: "Local SEO (GCC)",
    arabicContent: "Arabic Content",
    estimatedCost: "Est. Implementation Cost (AED)", // Updated
    actualAnalysis: "✓ Actual Analysis",
    estimated: "⚠ Estimated",
    technicalIssuesFound: "Technical Issues Found:",
    estimatedDataDisclaimer: "⚠ This data is estimated. For accurate analysis, it is recommended to use specialized SEO tools.",
    // New PageSpeed Insights specific translations
    performanceScore: "Performance Score",
    accessibilityScore: "Accessibility Score",
    bestPracticesScore: "Best Practices Score",
    seoScorePSI: "SEO Score (PSI)",
    coreWebVitals: "Core Web Vitals",
    fcp: "First Contentful Paint (FCP)",
    lcp: "Largest Contentful Paint (LCP)",
    cls: "Cumulative Layout Shift (CLS)",
    tbt: "Total Blocking Time (TBT)",
    // New SGE specific translations
    sgeReadiness: "SGE Readiness",
    sgeReadyBadge: "✨ SGE Ready",
  },
  ar: {
    comprehensiveAnalysis: "تحليل SEO الشامل",
    overallScore: "النقاط العامة", 
    pageSpeed: "سرعة التحميل",
    mobile: "الجوال",
    contentQuality: "جودة المحتوى",
    compatible: "متوافق",
    incompatible: "غير متوافق",
    backlinks: "الروابط الخلفية",
    localSEO: "SEO المحلي (الخليج)",
    arabicContent: "المحتوى العربي",
    estimatedCost: "التكلفة التقديرية المتوقعة (درهم)", // Updated
    actualAnalysis: "✓ تحليل حقيقي",
    estimated: "⚠ تقديري",
    technicalIssuesFound: "مشاكل تقنية موجودة:",
    estimatedDataDisclaimer: "⚠ هذه البيانات تقديرية. للحصول على تحليل دقيق، يُنصح باستخدام أدوات تحليل SEO متخصصة.",
    // New PageSpeed Insights specific translations
    performanceScore: "نقاط الأداء",
    accessibilityScore: "نقاط إمكانية الوصول",
    bestPracticesScore: "نقاط أفضل الممارسات",
    seoScorePSI: "نقاط SEO (PSI)",
    coreWebVitals: "مقاييس الويب الأساسية",
    fcp: "أول عرض للمحتوى (FCP)",
    lcp: "أكبر عرض للمحتوى (LCP)",
    cls: "تراكم تحول التخطيط (CLS)",
    tbt: "إجمالي وقت الحظر (TBT)",
    // New SGE specific translations
    sgeReadiness: "استعداد SGE",
    sgeReadyBadge: "✨ جاهز لـ SGE",
  }
};

export default function SEOScoreCard({ analysis, language = 'ar' }) {
  const t = translations[language] || translations.ar;

  // حساب نقاط SGE الجديدة
  const sgeScore = analysis.sge_readiness_score || 0;

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBg = (score) => {
    if (score >= 80) return "bg-green-50 border-green-200";
    if (score >= 60) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

  return (
    <Card className="card-hover overflow-hidden gcc-border">
      <CardHeader className="bg-gradient-to-l from-blue-600 via-blue-700 to-yellow-600 text-white">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Star className="w-6 h-6" />
            <div>
              <h3 className="text-xl font-bold">{t.comprehensiveAnalysis}</h3>
              <p className="text-blue-100 text-sm">
                {analysis.website_url?.replace(/https?:\/\//, '')}
              </p>
              <div className="flex items-center gap-2 mt-1">
                {analysis.target_region && (
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    {analysis.target_region}
                  </Badge>
                )}
                {analysis.target_language && (
                  <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                    {analysis.target_language}
                  </Badge>
                )}
                <Badge variant="secondary" className={`${
                  analysis.actual_analysis 
                    ? 'bg-green-500/20 text-green-100 border-green-300' 
                    : 'bg-yellow-500/20 text-yellow-100 border-yellow-300'
                }`}>
                  {analysis.actual_analysis ? t.actualAnalysis : t.estimated}
                </Badge>
                {/* جديد: مؤشر SGE */}
                {sgeScore > 0 && (
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-100 border-purple-300">
                    {t.sgeReadyBadge}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <div className={`text-3xl font-bold`}>
            {analysis.seo_score || 0}/100
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-6">
        {!analysis.actual_analysis && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              {t.estimatedDataDisclaimer}
            </p>
          </div>
        )}

        {analysis.technical_issues_found && analysis.technical_issues_found.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <h4 className="font-semibold text-red-800 mb-2">{t.technicalIssuesFound}</h4>
            <ul className="text-sm text-red-700 list-disc list-inside">
              {analysis.technical_issues_found.map((issue, index) => (
                <li key={index}>{issue}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.seo_score || 0)}`}>
            <div className="flex items-center gap-3 mb-2">
              <TrendingUp className={`w-5 h-5 ${getScoreColor(analysis.seo_score || 0)}`} />
              <span className="font-semibold text-gray-700">{t.overallScore}</span>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-900">
                {analysis.seo_score || 0}/100
              </div>
              <Progress 
                value={analysis.seo_score || 0} 
                className="h-2"
              />
            </div>
          </div>

          {/* جديد: SGE Score Card */}
          {sgeScore > 0 && (
            <div className={`p-4 rounded-xl border-2 ${getScoreBg(sgeScore)}`}>
              <div className="flex items-center gap-3 mb-2">
                <Bot className={`w-5 h-5 ${getScoreColor(sgeScore)}`} />
                <span className="font-semibold text-gray-700">{t.sgeReadiness}</span>
              </div>
              <div className="space-y-2">
                <div className="text-2xl font-bold text-gray-900">
                  {sgeScore}/100
                </div>
                <Progress 
                  value={sgeScore} 
                  className="h-2"
                />
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl border-2 bg-blue-50 border-blue-200">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-gray-700">{t.pageSpeed}</span>
            </div>
            {analysis.actual_analysis && analysis.psi_scores ? (
              <div className="space-y-3">
                {/* Performance Score */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-600">{t.performanceScore}</span>
                    <span className={`text-lg font-bold ${getScoreColor(analysis.psi_scores.performance)}`}>
                      {analysis.psi_scores.performance || 0}/100
                    </span>
                  </div>
                  <Progress value={analysis.psi_scores.performance || 0} className="h-2" />
                </div>

                {/* Accessibility Score */}
                {analysis.psi_scores.accessibility !== undefined && (
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">{t.accessibilityScore}</span>
                      <span className={`text-lg font-bold ${getScoreColor(analysis.psi_scores.accessibility)}`}>
                        {analysis.psi_scores.accessibility || 0}/100
                      </span>
                    </div>
                    <Progress value={analysis.psi_scores.accessibility || 0} className="h-2" />
                  </div>
                )}

                {/* Best Practices Score */}
                {analysis.psi_scores.best_practices !== undefined && (
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">{t.bestPracticesScore}</span>
                      <span className={`text-lg font-bold ${getScoreColor(analysis.psi_scores.best_practices)}`}>
                        {analysis.psi_scores.best_practices || 0}/100
                      </span>
                    </div>
                    <Progress value={analysis.psi_scores.best_practices || 0} className="h-2" />
                  </div>
                )}

                {/* SEO Score (PSI) */}
                {analysis.psi_scores.seo !== undefined && (
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600">{t.seoScorePSI}</span>
                      <span className={`text-lg font-bold ${getScoreColor(analysis.psi_scores.seo)}`}>
                        {analysis.psi_scores.seo || 0}/100
                      </span>
                    </div>
                    <Progress value={analysis.psi_scores.seo || 0} className="h-2" />
                  </div>
                )}

                {/* Core Web Vitals */}
                {analysis.psi_scores.core_web_vitals && (
                  <div className="mt-2 pt-3 border-t border-blue-100">
                    <h5 className="font-semibold text-gray-700 mb-2">{t.coreWebVitals}</h5>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {analysis.psi_scores.core_web_vitals.fcp && <li>{t.fcp}: <span className="font-medium text-blue-700">{analysis.psi_scores.core_web_vitals.fcp}</span></li>}
                      {analysis.psi_scores.core_web_vitals.lcp && <li>{t.lcp}: <span className="font-medium text-blue-700">{analysis.psi_scores.core_web_vitals.lcp}</span></li>}
                      {analysis.psi_scores.core_web_vitals.cls && <li>{t.cls}: <span className="font-medium text-blue-700">{analysis.psi_scores.core_web_vitals.cls}</span></li>}
                      {analysis.psi_scores.core_web_vitals.tbt && <li>{t.tbt}: <span className="font-medium text-blue-700">{analysis.psi_scores.core_web_vitals.tbt}</span></li>}
                    </ul>
                  </div>
                )}
              </div>
            ) : ( 
              <div className="space-y-2">
                <div className="text-2xl font-bold text-blue-600">
                  {analysis.page_speed || 0}s
                </div>
                <Progress 
                  value={Math.max(0, 100 - (analysis.page_speed || 0) * 20)} 
                  className="h-2"
                />
              </div>
            )}
          </div>

          <div className={`p-4 rounded-xl border-2 ${
            analysis.mobile_friendly 
              ? 'bg-green-50 border-green-200' 
              : 'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center gap-3 mb-2">
              <Smartphone className={`w-5 h-5 ${
                analysis.mobile_friendly ? 'text-green-600' : 'text-red-600'
              }`} />
              <span className="font-semibold text-gray-700">{t.mobile}</span>
            </div>
            <div className="space-y-2">
              <Badge
                className={`${
                  analysis.mobile_friendly
                    ? 'bg-green-100 text-green-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {analysis.mobile_friendly ? t.compatible : t.incompatible}
              </Badge>
            </div>
          </div>

          <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.content_quality || 0)}`}>
            <div className="flex items-center gap-3 mb-2">
              <Globe className={`w-5 h-5 ${getScoreColor(analysis.content_quality || 0)}`} />
              <span className="font-semibold text-gray-700">{t.contentQuality}</span>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-900">
                {analysis.content_quality || 0}/100
              </div>
              <Progress 
                value={analysis.content_quality || 0} 
                className="h-2"
              />
            </div>
          </div>

          <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.local_seo_score || 0)}`}>
            <div className="flex items-center gap-3 mb-2">
              <MapPin className={`w-5 h-5 ${getScoreColor(analysis.local_seo_score || 0)}`} />
              <span className="font-semibold text-gray-700">{t.localSEO}</span>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-900">
                {analysis.local_seo_score || 0}/100
              </div>
              <Progress 
                value={analysis.local_seo_score || 0} 
                className="h-2"
              />
            </div>
          </div>

          <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.arabic_content_score || 0)}`}>
            <div className="flex items-center gap-3 mb-2">
              <Type className={`w-5 h-5 ${getScoreColor(analysis.arabic_content_score || 0)}`} />
              <span className="font-semibold text-gray-700">{t.arabicContent}</span>
            </div>
            <div className="space-y-2">
              <div className="text-2xl font-bold text-gray-900">
                {analysis.arabic_content_score || 0}/100
              </div>
              <Progress 
                value={analysis.arabic_content_score || 0} 
                className="h-2"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-700">{t.backlinks}</span>
              <span className="text-2xl font-bold text-blue-600">
                {analysis.backlinks_count?.toLocaleString(language === 'ar' ? 'ar' : 'en') || 0}
              </span>
            </div>
          </div>

          {analysis.estimated_cost_aed && (
            <div className="p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-yellow-600" />
                  <span className="font-semibold text-gray-700">{t.estimatedCost}</span>
                </div>
                <span className="text-2xl font-bold text-yellow-600">
                  {analysis.estimated_cost_aed?.toLocaleString(language === 'ar' ? 'ar' : 'en') || 0}
                </span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
