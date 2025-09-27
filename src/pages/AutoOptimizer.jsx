
import React, { useState, useEffect } from "react";
import { SEOAnalysis } from "@/api/entities";
import { UserSettings } from "@/api/entities"; // Import UserSettings
import { User } from "@/api/entities"; // Import User
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Zap,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  Copy,
  FileText,
  Code2,
  Globe,
  Search,
  Settings,
  Eye,
  XCircle,
  Puzzle, // Import Puzzle Icon
  RefreshCw, // Import RefreshCw Icon
} from "lucide-react";
import { useLocation, Link } from "react-router-dom"; // Import Link
import { createPageUrl } from "@/utils"; // Import createPageUrl

export default function AutoOptimizer() {
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResults, setOptimizationResults] = useState(null);
  const [showImplementationChoice, setShowImplementationChoice] = useState(false);
  const [websiteType, setWebsiteType] = useState('');
  const [hasFileAccess, setHasFileAccess] = useState(false);
  const [targetKeywords, setTargetKeywords] = useState(''); // <-- New state for keywords

  // New states for Staging/Preview
  const [previewMode, setPreviewMode] = useState(false);
  const [stagedHtml, setStagedHtml] = useState(null);

  const [user, setUser] = useState(null); // New state for user
  const [userSettings, setUserSettings] = useState(null); // New state for user settings
  const [isApplying, setIsApplying] = useState(false); // New state for applying to WP

  const location = useLocation();

  useEffect(() => {
    const initialize = async () => {
        loadAnalyses();
        try {
            const currentUser = await User.me();
            setUser(currentUser);
            loadUserSettings(currentUser.email);
        } catch(e) {
            console.log("User not logged in or failed to load user:", e);
            setUser(null); // Ensure user is null if not logged in
        }
    };
    initialize();

    // قراءة الكلمات المفتاحية من state المرسل من صفحة البحث
    if (location.state && location.state.targetKeywords) {
      setTargetKeywords(location.state.targetKeywords);
      // إظهار رسالة تأكيد للمستخدم
      setTimeout(() => {
        alert("تم استيراد الكلمات المفتاحية بنجاح! يمكنك الآن بدء عملية التحسين.");
      }, 500);
    }
    // التحقق من وجود كلمات مفتاحية مرسلة من localStorage كبديل احتياطي
    else {
      const savedKeywords = localStorage.getItem('keywordsForOptimizer');
      if (savedKeywords) {
        setTargetKeywords(savedKeywords);
        // حذف الكلمات من التخزين بعد استخدامها لمنع إعادة التعبئة غير المقصودة
        localStorage.removeItem('keywordsForOptimizer');
      }
    }
  }, [location.state]); // Added location.state to dependency array

  const loadAnalyses = async () => {
    const data = await SEOAnalysis.list("-created_date");
    setAnalyses(data);
    if (data.length > 0) {
      setSelectedAnalysis(data[0]);
    }
  };

  const loadUserSettings = async (email) => {
    try {
        const settings = await UserSettings.filter({ user_email: email });
        if (settings.length > 0) {
            setUserSettings(settings[0]);
        } else {
            setUserSettings(null); // No settings found
        }
    } catch (error) {
        console.error("Failed to load user settings:", error);
        setUserSettings(null); // Handle error by clearing settings
    }
  };

  const detectWebsiteType = async (websiteUrl) => {
    try {
      const prompt = `
        تحليل سريع لموقع: ${websiteUrl}
        
        أريد معرفة:
        1. نوع المنصة (WordPress, Shopify, Wix, موقع مخصص)
        2. هل يمكن تطبيق تحسينات تلقائية؟
      `;

      const result = await InvokeLLM({
        prompt: prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            platform_type: {
              type: "string",
              enum: ["WordPress", "Shopify", "Wix", "Squarespace", "Custom", "Static", "React", "Unknown"]
            },
            can_auto_optimize: {
              type: "boolean",
              description: "هل يمكن تطبيق تحسينات تلقائية"
            },
            access_method: {
              type: "string",
              description: "طريقة الوصول المطلوبة (API, FTP, Manual)"
            },
            optimization_level: {
              type: "string",
              enum: ["Full", "Partial", "Manual_Only"]
            },
            supported_optimizations: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      return result;
    } catch (error) {
      console.error("خطأ في تحديد نوع الموقع:", error);
      return {
        platform_type: "Unknown",
        can_auto_optimize: false,
        access_method: "Manual",
        optimization_level: "Manual_Only",
        supported_optimizations: []
      };
    }
  };

  const generateOptimizationCode = async (analysis, keywords) => { // <-- Accept keywords as argument
    try {
      const prompt = `
        أريد إنشاء تحسينات SEO للموقع: ${analysis.website_url}
        
        **أهم خطوة: استخدم هذه الكلمات المفتاحية المستهدفة كأساس لكل التحسينات.**
        الكلمات المستهدفة: ${keywords || 'لم يتم تحديد كلمات، قم باختيار أفضل الكلمات بناءً على التحليل العام'}

        المطلوب (مع دمج الكلمات المستهدفة):
        1. Meta Title محسن وجذاب (60 حرف أو أقل)
        2. Meta Description تسويقية ومقنعة (160 حرف أو أقل)  
        3. Meta Keywords (10 كلمات أو أقل بناءً على الكلمات المستهدفة)
        4. Schema markup بسيط لنوع العمل
        5. Open Graph tags أساسية
        6. robots.txt محسن
        7. خطوات التطبيق البسيطة

        معلومات إضافية للمساعدة:
        - المنطقة: ${analysis.target_region}
        - اللغة: ${analysis.target_language}
        - العنوان الحالي: ${analysis.current_meta_title || 'غير محدد'}
        - الوصف الحالي: ${analysis.current_meta_description || 'غير محدد'}
        
        لا تحاول قراءة الموقع أو إنشاء HTML كامل، فقط أنشئ التحسينات الأساسية مع التركيز على دمج الكلمات المفتاحية المستهدفة.
      `;

      const result = await InvokeLLM({
        prompt: prompt,
        add_context_from_internet: false, // Changed to false to avoid external calls
        response_json_schema: {
          type: "object",
          properties: {
            optimized_html_head: {
              type: "string",
              description: "كود HTML محسن لقسم <head>"
            },
            meta_tags: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                keywords: { type: "string" }
              }
            },
            schema_markup: {
              type: "string",
              description: "كود JSON-LD للبيانات المنظمة"
            },
            open_graph_tags: {
              type: "string",
              description: "كود Open Graph tags"
            },
            robots_txt: {
              type: "string",
              description: "محتوى ملف robots.txt المحسن"
            },
            sitemap_xml_structure: {
              type: "string",
              description: "هيكل ملف sitemap.xml"
            },
            css_optimizations: {
              type: "string",
              description: "كود CSS للتحسينات البصرية"
            },
            implementation_instructions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  step: { type: "string" },
                  code: { type: "string" },
                  file_location: { type: "string" },
                  backup_required: { type: "boolean" }
                }
              }
            }
          },
          required: ["optimized_html_head", "meta_tags"]
        }
      });

      return result;
    } catch (error) {
      console.error("خطأ في إنشاء كود التحسين:", error);
      throw new Error("فشل في إنشاء التحسينات. يرجى المحاولة مرة أخرى.");
    }
  };

  const handleAutoOptimize = async () => {
    if (!selectedAnalysis) {
      alert('يرجى اختيار تحليل للتحسين');
      return;
    }

    setIsOptimizing(true);
    setPreviewMode(false);
    setOptimizationResults(null);
    setShowImplementationChoice(false);
    setStagedHtml(null);

    try {
      console.log("جاري إنشاء الكود المحسن...");
      const optimizationCode = await generateOptimizationCode(selectedAnalysis, targetKeywords); // <-- Pass keywords here

      setOptimizationResults({
        optimizationCode,
        timestamp: new Date().toISOString()
      });

      alert("تم إنشاء التحسينات بنجاح! يمكنك الآن مراجعة الكود وتطبيقه يدوياً.");

    } catch (error) {
      console.error("خطأ في التحسين التلقائي:", error);
      alert(`حدث خطأ: ${error.message || 'خطأ غير معروف'}. يرجى المحاولة مرة أخرى أو التواصل مع الدعم الفني.`);
    }
    setIsOptimizing(false);
  };

  const handleApplyToWordPress = async () => {
    if (!userSettings || !userSettings.wordpress_url || !userSettings.wordpress_secret) {
        alert("إعدادات جسر ووردبريس غير مكتملة. يرجى مراجعة صفحة الإعدادات.");
        return;
    }
    if (!optimizationResults || !optimizationResults.optimizationCode) {
      alert("لا توجد تحسينات لتطبيقها بعد. يرجى إنشاء التحسينات أولاً.");
      return;
    }

    setIsApplying(true);
    try {
        const endpoint = `${userSettings.wordpress_url.replace(/\/$/, "")}/wp-json/seo-agent/v1/apply-optimizations`;
        
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                secret: userSettings.wordpress_secret,
                optimizations: optimizationResults.optimizationCode,
            }),
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || `خطأ في الخادم: ${response.status}`);
        }

        if (result.success) {
            alert('تم تطبيق التحسينات على موقعك الووردبريس بنجاح!');
        } else {
            throw new Error(result.message || 'فشل تطبيق التحسينات من جهة ووردبريس.');
        }

    } catch (error) {
        console.error("Error applying to WordPress:", error);
        alert(`فشل الاتصال بموقع ووردبريس: ${error.message}`);
    } finally {
        setIsApplying(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('تم نسخ الكود إلى الحافظة!');
  };

  const downloadFile = (content, filename) => {
    const element = document.createElement("a");
    const file = new Blob([content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            التحسين التلقائي للموقع
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            دع الذكاء الاصطناعي ينشئ التحسينات، ثم طبقها بنفسك بأمان وثقة
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* اختيار التحليل */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Settings className="w-6 h-6 text-blue-600" />
                  اختر تحليلاً وقم بتوجيه التحسين
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">
                      1. اختر موقعاً من التحليلات السابقة:
                    </Label>
                    <select
                      className="w-full p-3 border border-gray-300 rounded-lg"
                      value={selectedAnalysis?.id || ''}
                      onChange={(e) => {
                        const analysis = analyses.find(a => a.id === e.target.value);
                        setSelectedAnalysis(analysis);
                      }}
                    >
                      <option value="">اختر تحليلاً...</option>
                      {analyses.map((analysis) => (
                        <option key={analysis.id} value={analysis.id}>
                          {analysis.website_url?.replace(/https?:\/\//, '')} -
                          {analysis.seo_score}/100 نقطة
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="keywords" className="text-sm font-semibold text-gray-700">
                      2. الكلمات المفتاحية المستهدفة (اختياري)
                    </Label>
                    <textarea
                      id="keywords"
                      placeholder="مثال: تصميم داخلي, ديكور منازل, مقاولات بناء"
                      value={targetKeywords}
                      onChange={(e) => setTargetKeywords(e.target.value)}
                      className="w-full h-24 p-3 border border-gray-300 rounded-lg resize-none"
                      rows={3}
                    />
                    <p className="text-xs text-gray-500">
                      الصق هنا أفضل الكلمات التي وجدتها أو استخدم زر "إرسال إلى التحسين" من صفحة البحث عن الكلمات المفتاحية.
                    </p>
                    {location.state?.targetKeywords && (
                      <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-700 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" />
                          تم استيراد الكلمات المفتاحية من صفحة البحث تلقائياً
                        </p>
                      </div>
                    )}
                  </div>

                  {selectedAnalysis && (
                    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-2">معلومات الموقع المختار:</h4>
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-blue-700">الرابط: </span>
                          {selectedAnalysis.website_url}
                        </div>
                        <div>
                          <span className="font-medium text-blue-700">نقاط SEO: </span>
                          {selectedAnalysis.seo_score}/100
                        </div>
                        <div>
                          <span className="font-medium text-blue-700">المنطقة: </span>
                          {selectedAnalysis.target_region}
                        </div>
                        <div>
                          <span className="font-medium text-blue-700">اللغة: </span>
                          {selectedAnalysis.target_language}
                        </div>
                      </div>
                    </div>
                  )}

                  <Button
                    onClick={handleAutoOptimize}
                    disabled={!selectedAnalysis || isOptimizing}
                    className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                  >
                    {isOptimizing ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                        جاري إنشاء التحسينات...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5" />
                        إنشاء كود التحسينات
                      </div>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Loading Indicator */}
            {isOptimizing && (
              <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-yellow-50">
                <CardContent className="p-6 text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-blue-700 font-medium">جاري إنشاء التحسينات...</p>
                  <p className="text-sm text-blue-600 mt-2">قد يستغرق هذا دقيقة أو دقيقتين</p>
                </CardContent>
              </Card>
            )}

            {/* نتائج التحسين */}
            {!isOptimizing && optimizationResults && (
              <div className="space-y-6">
                {/* معلومات الموقع */}
                <Card className="card-hover border-2 border-green-200 bg-green-50">
                  <CardHeader>
                    <CardTitle className="text-green-800 flex items-center justify-between">
                      <span>تم إنشاء التحسينات بنجاح!</span>
                    </CardTitle>
                     <p className="text-sm text-green-700 pt-2">
                        الخطوة التالية: قم بنسخ الأكواد وتطبيقها يدوياً على موقعك حسب التعليمات أدناه.
                      </p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-white rounded-lg">
                        <CheckCircle2 className="w-8 h-8 text-green-600 mx-auto mb-2" />
                        <p className="font-semibold text-green-800">الكود جاهز</p>
                        <p className="text-sm text-green-600">تم إنشاء جميع الملفات</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-lg">
                        <FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                        <p className="font-semibold text-blue-800">التعليمات متوفرة</p>
                        <p className="text-sm text-blue-600">خطوة بخطوة مفصلة</p>
                      </div>
                      <div className="text-center p-4 bg-white rounded-lg">
                        <Clock className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                        <p className="font-semibold text-orange-800">جاهز للتطبيق</p>
                        <p className="text-sm text-orange-600">
                          {new Date(optimizationResults.timestamp).toLocaleString('ar')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-white rounded-lg border border-green-200">
                      <p className="text-sm text-green-700">
                        <strong>التحسينات المتوفرة:</strong> Meta Tags محسنة، Schema Markup،
                        robots.txt، Open Graph Tags، وملفات أخرى جاهزة للتطبيق.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* قسم التطبيق */}
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Zap className="w-6 h-6 text-blue-600" />
                            تطبيق التحسينات
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid md:grid-cols-2 gap-6">
                        {/* التطبيق التلقائي */}
                        <div className={`p-4 rounded-lg border-2 ${userSettings && userSettings.wordpress_url ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50'}`}>
                            <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <Puzzle className="w-5 h-5 text-blue-600" />
                                التطبيق التلقائي (WordPress)
                            </h4>
                            {userSettings && userSettings.wordpress_url ? (
                                <>
                                    <p className="text-sm text-gray-600 mb-4">
                                        تم العثور على إعدادات جسر ووردبريس. يمكنك الآن محاولة تطبيق التحسينات مباشرة.
                                    </p>
                                    <Button onClick={handleApplyToWordPress} disabled={isApplying} className="w-full">
                                        {isApplying ? (
                                            <>
                                                <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                                                جاري التطبيق...
                                            </>
                                        ) : (
                                            "تطبيق التحسينات تلقائياً"
                                        )}
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <p className="text-sm text-gray-600 mb-4">
                                        لتمكين هذه الميزة، قم بإعداد جسر ووردبريس في صفحة الإعدادات.
                                    </p>
                                    <Button asChild variant="outline" className="w-full">
                                        <Link to={createPageUrl('Settings')}>
                                            <Settings className="w-4 h-4 ml-2" />
                                            الانتقال إلى الإعدادات
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                        {/* التطبيق اليدوي */}
                        <div className="p-4 rounded-lg border-2 border-gray-200 bg-gray-50">
                            <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <Code2 className="w-5 h-5 text-gray-600" />
                                التطبيق اليدوي (آمن وموصى به)
                            </h4>
                             <p className="text-sm text-gray-600 mb-4">
                                قم بنسخ الأكواد أدناه وأعطها للمطور الخاص بك، أو طبقها بنفسك إذا كنت تملك الخبرة الكافية.
                            </p>
                            <Button variant="outline" className="w-full" onClick={() => document.getElementById('manual-code-section')?.scrollIntoView({ behavior: 'smooth' })}>
                                <Eye className="w-4 h-4 ml-2" />
                                عرض الأكواد
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* الكود المحسن */}
                <div id="manual-code-section">
                    <Card className="card-hover">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                          <Code2 className="w-6 h-6 text-blue-600" />
                          الكود المحسن الجاهز للتطبيق اليدوي
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Meta Tags */}
                        <div className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                              <Search className="w-4 h-4 text-blue-500" />
                              Meta Tags المحسنة
                            </h4>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline"
                                onClick={() => copyToClipboard(optimizationResults.optimizationCode.optimized_html_head)}>
                                <Copy className="w-3 h-3 mr-1" />
                                نسخ
                              </Button>
                              <Button size="sm" variant="outline"
                                onClick={() => downloadFile(optimizationResults.optimizationCode.optimized_html_head, 'meta-tags.html')}>
                                <Download className="w-3 h-3 mr-1" />
                                تحميل
                              </Button>
                            </div>
                          </div>
                          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg text-sm overflow-x-auto">
                            <code>{optimizationResults.optimizationCode.optimized_html_head}</code>
                          </pre>
                        </div>

                        {/* Schema Markup */}
                        {optimizationResults.optimizationCode.schema_markup && (
                          <div className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                                <Globe className="w-4 h-4 text-purple-500" />
                                Schema Markup (البيانات المنظمة)
                              </h4>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline"
                                  onClick={() => copyToClipboard(optimizationResults.optimizationCode.schema_markup)}>
                                  <Copy className="w-3 h-3 mr-1" />
                                  نسخ
                                </Button>
                                <Button size="sm" variant="outline"
                                  onClick={() => downloadFile(optimizationResults.optimizationCode.schema_markup, 'schema-markup.json')}>
                                  <Download className="w-3 h-3 mr-1" />
                                  تحميل
                                </Button>
                              </div>
                            </div>
                            <pre className="bg-gray-900 text-yellow-400 p-4 rounded-lg text-sm overflow-x-auto">
                              <code>{optimizationResults.optimizationCode.schema_markup}</code>
                            </pre>
                          </div>
                        )}

                        {/* Robots.txt */}
                        {optimizationResults.optimizationCode.robots_txt && (
                          <div className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-orange-500" />
                                ملف robots.txt محسن
                              </h4>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline"
                                  onClick={() => copyToClipboard(optimizationResults.optimizationCode.robots_txt)}>
                                  <Copy className="w-3 h-3 mr-1" />
                                  نسخ
                                </Button>
                                <Button size="sm" variant="outline"
                                  onClick={() => downloadFile(optimizationResults.optimizationCode.robots_txt, 'robots.txt')}>
                                  <Download className="w-3 h-3 mr-1" />
                                  تحميل
                                </Button>
                              </div>
                            </div>
                            <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-x-auto">
                              <code>{optimizationResults.optimizationCode.robots_txt}</code>
                            </pre>
                          </div>
                        )}

                        {/* تعليمات التطبيق */}
                        {optimizationResults.optimizationCode.implementation_instructions && (
                          <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
                            <h4 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4" />
                              خطوات التطبيق
                            </h4>
                            <div className="space-y-3">
                              {optimizationResults.optimizationCode.implementation_instructions.map((instruction, index) => (
                                <div key={index} className="p-3 bg-white rounded-lg border border-blue-200">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                      {index + 1}
                                    </span>
                                    <span className="font-medium text-blue-900">{instruction.step}</span>
                                    {instruction.backup_required && (
                                      <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                                        نسخ احتياطي مطلوب
                                      </Badge>
                                    )}
                                  </div>
                                  {instruction.file_location && (
                                    <p className="text-sm text-blue-700 mb-2">
                                      <strong>الملف:</strong> {instruction.file_location}
                                    </p>
                                  )}
                                  {instruction.code && (
                                    <div className="relative">
                                      <pre className="bg-gray-900 text-green-400 p-3 rounded text-xs overflow-x-auto">
                                        <code>{instruction.code}</code>
                                      </pre>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="absolute top-2 right-2"
                                        onClick={() => copyToClipboard(instruction.code)}
                                      >
                                        <Copy className="w-3 h-3" />
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                </div>
              </div>
            )}
          </div>

          {/* الشريط الجانبي */}
          <div className="space-y-6">
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-green-600" />
                  التحسينات المتاحة
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    تحسين Meta Tags
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    إضافة Schema Markup
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    Open Graph Tags
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ملف robots.txt محسن
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" />
                    بنية sitemap.xml
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    تحسين السرعة (قريباً)
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-yellow-500" />
                    تحسين الصور (قريباً)
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200">
              <CardHeader>
                <CardTitle className="text-yellow-800 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  تنبيه مهم
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-yellow-700 leading-relaxed">
                  <strong>احرص على:</strong><br />
                  • إنشاء نسخة احتياطية قبل التطبيق<br />
                  • مراجعة الكود قبل رفعه<br />
                  • اختبار الموقع بعد التحسينات<br />
                  • مراقبة الأداء لبضعة أيام
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
