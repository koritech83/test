
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bot, 
  MessageSquare, 
  Search, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Star,
  Lightbulb,
  Target,
  Globe,
  Zap
} from "lucide-react";

// وظيفة تنقية النص
const sanitizeText = (text) => {
  if (typeof text !== 'string') {
    return text;
  }
  return text.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
};

export default function SGEAnalysis({ analysis, language = 'ar' }) {
  const sgeScore = analysis.sge_readiness_score || 0;
  const sgeFeatures = analysis.sge_analysis || {};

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

  const sgeMetrics = [
    {
      title: "قابلية الاقتباس",
      score: sgeFeatures.quotability_score || 0,
      description: "مدى سهولة اقتباس محتواك في إجابات SGE",
      icon: <MessageSquare className="w-5 h-5" />
    },
    {
      title: "البيانات المنظمة", 
      score: sgeFeatures.structured_data_score || 0,
      description: "جودة Schema Markup للظهور في إجابات AI",
      icon: <Bot className="w-5 h-5" />
    },
    {
      title: "المحتوى التفاعلي",
      score: sgeFeatures.interactive_content_score || 0,
      description: "توافق المحتوى مع الأسئلة والاستفسارات",
      icon: <Search className="w-5 h-5" />
    },
    {
      title: "الأسئلة الشائعة",
      score: sgeFeatures.faq_optimization_score || 0,
      description: "تحسين الأسئلة والأجوبة لـ SGE",
      icon: <Lightbulb className="w-5 h-5" />
    }
  ];

  return (
    <Card className="card-hover gcc-border">
      <CardHeader className="bg-gradient-to-l from-purple-600 via-blue-600 to-cyan-600 text-white">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bot className="w-6 h-6" />
            <div>
              <h3 className="text-xl font-bold">تحليل SGE (Search Generative Experience)</h3>
              <p className="text-purple-100 text-sm mt-1">
                تقييم استعداد موقعك للظهور في إجابات الذكاء الاصطناعي
              </p>
            </div>
          </div>
          <div className="text-3xl font-bold">
            {sgeScore}/100
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* نقاط الاستعداد العامة */}
        <div className={`p-6 rounded-xl border-2 mb-6 ${getScoreBg(sgeScore)}`}>
          <div className="flex items-center gap-3 mb-4">
            <Star className={`w-6 h-6 ${getScoreColor(sgeScore)}`} />
            <span className="text-xl font-bold text-gray-900">نقاط استعداد SGE</span>
          </div>
          <div className="space-y-3">
            <div className="text-3xl font-bold text-gray-900">
              {sgeScore}/100
            </div>
            <Progress value={sgeScore} className="h-3" />
            <p className="text-gray-600">
              {sgeScore >= 80 && "ممتاز! موقعك جاهز للظهور بقوة في إجابات SGE"}
              {sgeScore >= 60 && sgeScore < 80 && "جيد، لكن يحتاج لتحسينات إضافية للاستفادة القصوى من SGE"}
              {sgeScore < 60 && "يحتاج موقعك لتحسينات جوهرية ليكون متوافقاً مع SGE"}
            </p>
          </div>
        </div>

        {/* التحليل المفصل */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {sgeMetrics.map((metric, index) => (
            <div key={index} className={`p-4 rounded-xl border-2 ${getScoreBg(metric.score)} transition-all hover:shadow-md`}>
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg ${metric.score >= 80 ? 'bg-green-100 text-green-600' : metric.score >= 60 ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}`}>
                  {metric.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{metric.title}</h4>
                  <p className="text-sm text-gray-600">{metric.description}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Progress value={metric.score} className="flex-1 h-2 ml-3" />
                <span className={`font-bold text-lg ${getScoreColor(metric.score)}`}>
                  {metric.score}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* محاكاة إجابة SGE */}
        {sgeFeatures.simulated_sge_response && (
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-purple-600" />
              كيف قد يظهر موقعك في إجابات SGE:
            </h4>
            <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <Bot className="w-6 h-6 text-purple-600 mt-1" />
                <div className="flex-1">
                  <p className="text-gray-700 leading-relaxed italic">
                    "{sanitizeText(sgeFeatures.simulated_sge_response)}"
                  </p>
                  <div className="mt-3 pt-3 border-t border-purple-200">
                    <span className="text-sm text-purple-700 font-medium">
                      المصدر: {analysis.website_url?.replace(/https?:\/\//, '')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* توصيات SGE مع أكواد عملية */}
        {sgeFeatures.sge_recommendations && sgeFeatures.sge_recommendations.length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-blue-600" />
              توصيات عملية لتحسين الظهور في SGE:
            </h4>
            <div className="space-y-6">
              {sgeFeatures.sge_recommendations.map((rec, index) => (
                <div key={index} className="border border-blue-200 rounded-lg overflow-hidden">
                  <div className="p-4 bg-blue-50">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-blue-900 mb-1">{sanitizeText(rec.title)}</h5>
                        <p className="text-blue-800 text-sm leading-relaxed mb-3">{sanitizeText(rec.description)}</p>
                        {rec.expected_impact && (
                          <Badge className="bg-green-100 text-green-700 border-green-200">
                            التأثير: {sanitizeText(rec.expected_impact)}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* الكود العملي */}
                  {rec.implementation_code && (
                    <div className="p-4 bg-gray-50 border-t border-blue-200">
                      <h6 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-orange-500" />
                        الكود العملي للتنفيذ:
                      </h6>
                      <div className="relative">
                        <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto">
                          <code>{sanitizeText(rec.implementation_code)}</code>
                        </pre>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="absolute top-2 left-2 bg-white"
                          onClick={() => navigator.clipboard.writeText(rec.implementation_code)}
                        >
                          نسخ
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* إرشادات المحتوى */}
                  {rec.content_guidance && (
                    <div className="p-4 bg-yellow-50 border-t border-blue-200">
                      <h6 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-yellow-600" />
                        إرشادات المحتوى والكلمات المفتاحية:
                      </h6>
                      <p className="text-yellow-800 text-sm leading-relaxed">{sanitizeText(rec.content_guidance)}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* تحليل المنافسين في SGE */}
        {sgeFeatures.competitor_sge_analysis && (
          <div className="mb-6">
            <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-orange-600" />
              موقعك مقابل المنافسين في SGE:
            </h4>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  #{sgeFeatures.competitor_sge_analysis.your_rank || 'غير محدد'}
                </div>
                <div className="text-sm text-gray-600">ترتيبك في SGE</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {sgeFeatures.competitor_sge_analysis.quotable_content_advantage || '0'}%
                </div>
                <div className="text-sm text-gray-600">ميزة المحتوى القابل للاقتباس</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">
                  {sgeFeatures.competitor_sge_analysis.structured_data_advantage || '0'}%
                </div>
                <div className="text-sm text-gray-600">ميزة البيانات المنظمة</div>
              </div>
            </div>
          </div>
        )}

        {/* تحذيرات وتنبيهات */}
        {sgeScore < 60 && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
              <div>
                <h5 className="font-medium text-orange-900 mb-2">تحذير: مستوى استعداد SGE منخفض</h5>
                <p className="text-orange-800 text-sm leading-relaxed">
                  مع انتشار SGE، المواقع غير المُحسنة ستفقد ترافيك كبير. من المهم جداً العمل على:
                </p>
                <ul className="mt-2 text-orange-800 text-sm list-disc list-inside space-y-1">
                  <li>تحسين المحتوى ليكون أكثر قابلية للاقتباس</li>
                  <li>إضافة Schema Markup شامل</li>
                  <li>إنشاء قسم أسئلة وأجوبة محسن</li>
                  <li>تنظيم المحتوى بطريقة تفاعلية</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* معلومات إضافية */}
        <div className="mt-6 p-4 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-lg border border-cyan-200">
          <div className="flex items-start gap-3">
            <Globe className="w-5 h-5 text-cyan-600 mt-0.5" />
            <div>
              <h5 className="font-medium text-cyan-900 mb-2">ما هو SGE؟</h5>
              <p className="text-cyan-800 text-sm leading-relaxed">
                SGE (Search Generative Experience) هي ميزة جديدة من جوجل تستخدم الذكاء الاصطناعي لتوليد إجابات شاملة مباشرة في نتائج البحث، 
                مما يقلل الحاجة للنقر على الروابط. المواقع المُحسنة لـ SGE ستحافظ على ترافيكها وقد تكسب المزيد.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
