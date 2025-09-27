import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Code, Tag, FileText, CheckCircle2, AlertCircle, XCircle, MapPin, Type } from "lucide-react";

const translations = {
  en: {
    technicalOptimization: "Technical Optimization",
    metaTags: "Meta Tags",
    contentQuality: "Content Quality",
    localSEOGCC: "Local SEO (GCC)",
    arabicContent: "Arabic Content",
    mobileCompatibility: "Mobile Compatibility",
    fullyCompatible: "Fully Compatible",
    needsImprovement: "Needs Improvement",
    siteResponsive: "Site is responsive across all screen sizes",
    siteNeedsWork: "Site needs improvements for mobile compatibility",
    metaDescription: "Title, Description, Keywords",
    contentLength: "Content length, formatting, keywords",
    gccOptimization: "Local business listings, regional keywords",
    arabicOptimization: "Arabic language optimization, RTL support"
  },
  ar: {
    technicalOptimization: "التحسين التقني",
    metaTags: "عناصر الميتا",
    contentQuality: "جودة المحتوى",
    localSEOGCC: "SEO المحلي (الخليج)",
    arabicContent: "المحتوى العربي",
    mobileCompatibility: "التوافق مع الجوال",
    fullyCompatible: "متوافق تماماً",
    needsImprovement: "يحتاج تحسين",
    siteResponsive: "الموقع متجاوب مع جميع أحجام الشاشات",
    siteNeedsWork: "يحتاج الموقع لتحسينات للتوافق مع الجوال",
    metaDescription: "العنوان، الوصف، الكلمات المفتاحية",
    contentLength: "طول المحتوى، التنسيق، الكلمات المفتاحية",
    gccOptimization: "القوائم التجارية المحلية، الكلمات الإقليمية",
    arabicOptimization: "تحسين اللغة العربية، دعم RTL"
  }
};

export default function TechnicalSEO({ analysis, language = 'ar' }) {
  const t = translations[language];

  const getScoreIcon = (score) => {
    if (score >= 80) return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    if (score >= 60) return <AlertCircle className="w-5 h-5 text-yellow-600" />;
    return <XCircle className="w-5 h-5 text-red-600" />;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const metrics = [
    {
      title: t.metaTags,
      score: analysis.meta_tags_score || 0,
      icon: <Tag className="w-5 h-5 text-blue-600" />,
      description: t.metaDescription
    },
    {
      title: t.contentQuality,
      score: analysis.content_quality || 0,
      icon: <FileText className="w-5 h-5 text-purple-600" />,
      description: t.contentLength
    },
    {
      title: t.localSEOGCC,
      score: analysis.local_seo_score || 0,
      icon: <MapPin className="w-5 h-5 text-green-600" />,
      description: t.gccOptimization
    },
    {
      title: t.arabicContent,
      score: analysis.arabic_content_score || 0,
      icon: <Type className="w-5 h-5 text-orange-600" />,
      description: t.arabicOptimization
    }
  ];

  return (
    <Card className="card-hover gcc-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Code className="w-6 h-6 text-blue-600" />
          {t.technicalOptimization}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          {metrics.map((metric, index) => (
            <div key={index} className="p-4 rounded-xl border-2 border-gray-100 hover:border-blue-200 transition-all duration-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {metric.icon}
                  <span className="font-semibold">{metric.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  {getScoreIcon(metric.score)}
                  <span className={`font-bold ${getScoreColor(metric.score)}`}>
                    {metric.score}/100
                  </span>
                </div>
              </div>
              
              <Progress value={metric.score} className="h-3 mb-2" />
              
              <p className="text-sm text-gray-600">{metric.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-yellow-50 rounded-xl border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" />
            {t.mobileCompatibility}
          </h4>
          <div className="flex items-center gap-3">
            <Badge
              className={`${
                analysis.mobile_friendly
                  ? 'bg-green-100 text-green-700 border-green-200'
                  : 'bg-red-100 text-red-700 border-red-200'
              } border`}
            >
              {analysis.mobile_friendly ? t.fullyCompatible : t.needsImprovement}
            </Badge>
            <span className="text-sm text-gray-600">
              {analysis.mobile_friendly 
                ? t.siteResponsive
                : t.siteNeedsWork
              }
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}