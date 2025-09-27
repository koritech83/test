
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2, XCircle, Wrench, Code, Copy, Info, ChevronDown, ChevronUp, Eye, Lightbulb } from "lucide-react";

// وظيفة تنقية النص
const sanitizeText = (text) => {
  if (typeof text !== 'string') {
    return text;
  }
  // This regex replaces ASCII control characters (0x00-0x1F) and the DELETE character (0x7F)
  // along with extended ASCII control characters (0x80-0x9F) that might cause issues.
  return text.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
};

export default function TechnicalIssues({ analysis, language = 'ar' }) {
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const issues = analysis.technical_issues_found || [];
  const recommendations = analysis.improvement_recommendations || [];

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('تم نسخ الكود إلى الحافظة');
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'High':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'Medium':
        return <XCircle className="w-4 h-4 text-yellow-600" />;
      case 'Low':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      default:
        return <Wrench className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPriorityText = (priority) => {
    if (language === 'ar') {
        switch (priority) {
            case 'High': return 'عالية';
            case 'Medium': return 'متوسطة';
            case 'Low': return 'منخفضة';
            default: return priority;
        }
    }
    return priority;
  };

  return (
    <div className="space-y-6">
      {/* قسم البيانات الحقيقية من Google */}
      {analysis.has_real_pagespeed_data && (
        <Card className="card-hover border-2 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-green-800">
              <img src="https://www.google.com/s2/favicons?domain=pagespeed.web.dev" alt="Google PageSpeed" className="w-6 h-6" />
              بيانات حقيقية من Google PageSpeed
            </CardTitle>
          </CardHeader>
          <CardContent className="grid md:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-lg text-center">
              <h4 className="font-semibold text-gray-600">أداء الموقع</h4>
              <p className="text-3xl font-bold text-green-700">{analysis.real_performance_score}/100</p>
            </div>
            <div className="p-4 bg-white rounded-lg text-center">
              <h4 className="font-semibold text-gray-600">إمكانية الوصول</h4>
              <p className="text-3xl font-bold text-green-700">{analysis.real_accessibility_score}/100</p>
            </div>
            <div className="p-4 bg-white rounded-lg text-center">
              <h4 className="font-semibold text-gray-600">سرعة التحميل</h4>
              <p className="text-3xl font-bold text-green-700">{analysis.page_speed}s</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* زر التبديل بين العرض المبسط والتقني */}
      <Card className="card-hover border-2 border-blue-200 bg-blue-50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Eye className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-900">
                {showTechnicalDetails ? 'العرض التقني المفصل' : 'العرض المبسط للمستخدم'}
              </span>
            </div>
            <Button
              variant="outline"
              onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
              className="flex items-center gap-2"
            >
              {showTechnicalDetails ? (
                <>
                  <Eye className="w-4 h-4" />
                  عرض مبسط
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <Code className="w-4 h-4" />
                  عرض تقني
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
          
          <div className="mt-3 p-3 bg-white rounded-lg">
            <p className="text-sm text-blue-700">
              {showTechnicalDetails 
                ? '🔧 العرض التقني: يعرض الأكواد والخطوات التفصيلية للمطورين'
                : '👤 العرض المبسط: يشرح المشاكل والحلول بطريقة سهلة الفهم'
              }
            </p>
          </div>
        </CardContent>
      </Card>

      {/* المشاكل التقنية مع الحلول */}
      {issues.length > 0 && (
        <Card className="card-hover border-2 border-red-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-red-700">
              <AlertTriangle className="w-6 h-6" />
              {showTechnicalDetails ? 'المشاكل التقنية والحلول العملية' : 'مشاكل الموقع وكيفية حلها'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {issues.map((issue, index) => (
                <div key={index} className="border border-red-200 rounded-lg overflow-hidden">
                  {/* الشرح المبسط */}
                  <div className="p-6 bg-red-50">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <h4 className="font-semibold text-red-900 text-lg">{sanitizeText(issue.issue)}</h4>
                        <p className="text-red-700 text-sm mt-1">{sanitizeText(issue.location)}</p>
                      </div>
                    </div>
                    
                    {/* شرح مبسط دائماً مرئي */}
                    <div className="bg-white rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Lightbulb className="w-5 h-5 text-blue-600" />
                        <h5 className="font-semibold text-gray-900">ما هذه المشكلة؟</h5>
                      </div>
                      <p className="text-gray-700 leading-relaxed mb-4">
                        هذه المشكلة تؤثر على قدرة محركات البحث على فهم وترتيب موقعك. 
                        {issue.issue.includes('Meta') && 'العناوين والأوصاف غير محسنة تقلل من ظهور موقعك في نتائج البحث.'}
                        {issue.issue.includes('Schema') && 'البيانات المنظمة مفقودة، مما يقلل من ظهور موقعك بشكل مميز في النتائج.'}
                        {issue.issue.includes('robots') && 'ملف robots.txt غير محسن، مما قد يمنع محركات البحث من فهرسة صفحاتك المهمة.'}
                      </p>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="p-3 bg-yellow-50 rounded-lg">
                          <h6 className="font-medium text-yellow-800 mb-1">التأثير:</h6>
                          <p className="text-sm text-yellow-700">انخفاض في ترتيب الموقع وقلة الزوار من محركات البحث</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg">
                          <h6 className="font-medium text-green-800 mb-1">بعد الحل:</h6>
                          <p className="text-sm text-green-700">تحسن في الترتيب وزيادة في عدد الزوار والنقرات</p>
                        </div>
                      </div>
                    </div>

                    {/* لمن هذا الحل؟ */}
                    <div className="bg-blue-50 rounded-lg p-4 mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Info className="w-4 h-4 text-blue-600" />
                        <h6 className="font-medium text-blue-800">من يستطيع تطبيق هذا الحل؟</h6>
                      </div>
                      <p className="text-sm text-blue-700">
                        {showTechnicalDetails 
                          ? 'هذا الحل يتطلب معرفة تقنية أساسية أو مساعدة مطور مواقع'
                          : 'يمكنك إرسال الكود المطلوب لمطور موقعك، أو إذا كنت تستخدم ووردبريس، يمكنك استخدام إضافات SEO'
                        }
                      </p>
                    </div>
                  </div>

                  {/* الكود والتفاصيل التقنية - يظهر فقط عند التبديل */}
                  {showTechnicalDetails && (
                    <div className="p-4 border-t border-red-200">
                      {/* الكود الحالي */}
                      {issue.current_code && (
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                            <XCircle className="w-4 h-4 text-red-500" />
                            الكود الحالي (المشكلة):
                          </h5>
                          <div className="relative">
                            <pre className="bg-gray-900 text-green-400 p-3 rounded-lg text-sm overflow-x-auto border-r-4 border-red-400">
                              <code>{sanitizeText(issue.current_code)}</code>
                            </pre>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="absolute top-2 left-2"
                              onClick={() => copyToClipboard(issue.current_code)}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* الكود المصحح */}
                      {issue.fixed_code && (
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                            الكود المصحح:
                          </h5>
                          <div className="relative">
                            <pre className="bg-gray-900 text-yellow-400 p-3 rounded-lg text-sm overflow-x-auto border-r-4 border-green-400">
                              <code>{sanitizeText(issue.fixed_code)}</code>
                            </pre>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="absolute top-2 left-2"
                              onClick={() => copyToClipboard(issue.fixed_code)}
                            >
                              <Copy className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      )}

                      {/* خطوات التنفيذ التقنية */}
                      {issue.implementation_steps && issue.implementation_steps.length > 0 && (
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-800 mb-3 flex items-center gap-2">
                            <Wrench className="w-4 h-4 text-blue-500" />
                            خطوات التنفيذ التقنية:
                          </h5>
                          <div className="space-y-2">
                            {issue.implementation_steps.map((step, stepIndex) => (
                              <div key={stepIndex} className="flex gap-3 p-3 bg-blue-50 rounded-lg">
                                <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                                  {stepIndex + 1}
                                </span>
                                <p className="text-blue-800 text-sm flex-1">{sanitizeText(step)}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* توصيات التحسين */}
      {recommendations.length > 0 && (
        <Card className="card-hover border-2 border-blue-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-blue-700">
              <Code className="w-6 h-6" />
              {showTechnicalDetails ? 'دليل التحسين خطوة بخطوة' : 'توصيات تحسين موقعك'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-8">
              {recommendations.map((rec, index) => (
                <div key={index} className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-yellow-50 border-b">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                        <div>
                          <h4 className="font-semibold text-gray-900">{sanitizeText(rec.title)}</h4>
                          <p className="text-gray-600 text-sm mt-1">{sanitizeText(rec.description)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getPriorityIcon(rec.priority)}
                        <Badge className={`${getPriorityColor(rec.priority)} border`}>
                          {getPriorityText(rec.priority)}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  {/* الشرح المبسط */}
                  <div className="p-4 bg-gray-50">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-3 bg-white rounded-lg text-center">
                        <h6 className="font-semibold text-gray-700 text-sm">الوقت المطلوب</h6>
                        <p className="text-blue-600 font-medium">{rec.timeframe || 'غير محدد'}</p>
                      </div>
                      <div className="p-3 bg-white rounded-lg text-center">
                        <h6 className="font-semibold text-gray-700 text-sm">التأثير المتوقع</h6>
                        <p className="text-green-600 font-medium">{rec.estimated_impact || 'متوسط'}</p>
                      </div>
                      {rec.cost_aed > 0 && (
                        <div className="p-3 bg-white rounded-lg text-center">
                          <h6 className="font-semibold text-gray-700 text-sm">التكلفة المقدرة</h6>
                          <p className="text-orange-600 font-medium">
                            {rec.cost_aed?.toLocaleString('ar')} درهم
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* التفاصيل التقنية */}
                  {showTechnicalDetails && rec.step_by_step_guide && rec.step_by_step_guide.length > 0 && (
                    <div className="p-4">
                      <div className="space-y-6">
                        <h5 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                          <Wrench className="w-5 h-5 text-blue-600" />
                          الخطوات العملية للتنفيذ:
                        </h5>
                        
                        {rec.step_by_step_guide.map((step, stepIndex) => (
                          <div key={stepIndex} className="border border-gray-100 rounded-lg p-4">
                            <div className="flex items-center gap-3 mb-3">
                              <span className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                {step.step_number || stepIndex + 1}
                              </span>
                              <h6 className="font-medium text-gray-900">{sanitizeText(step.action)}</h6>
                            </div>
                            
                            {step.where_to_apply && (
                              <div className="mb-3 p-2 bg-yellow-50 rounded-lg">
                                <p className="text-sm text-yellow-800">
                                  <strong>مكان التطبيق:</strong> {sanitizeText(step.where_to_apply)}
                                </p>
                              </div>
                            )}
                            
                            {step.code_example && (
                              <div className="mb-3">
                                <h6 className="font-medium text-gray-700 mb-2">مثال الكود:</h6>
                                <div className="relative">
                                  <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto">
                                    <code>{sanitizeText(step.code_example)}</code>
                                  </pre>
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="absolute top-2 left-2 bg-white"
                                    onClick={() => copyToClipboard(step.code_example)}
                                  >
                                    <Copy className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            )}
                            
                            {step.expected_result && (
                              <div className="p-2 bg-green-50 rounded-lg">
                                <p className="text-sm text-green-800">
                                  <strong>النتيجة المتوقعة:</strong> {sanitizeText(step.expected_result)}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* إذا لم توجد مشاكل */}
      {issues.length === 0 && recommendations.length === 0 && (
        <Card className="card-hover border-2 border-green-100">
          <CardContent className="p-8 text-center">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-green-700 mb-2">
              ممتاز! لم يتم العثور على مشاكل تقنية كبيرة
            </h3>
            <p className="text-green-600">
              موقعك يبدو في حالة جيدة من الناحية التقنية. استمر في المراقبة المنتظمة.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
