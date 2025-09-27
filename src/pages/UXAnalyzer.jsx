import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { UXAnalysis } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  Smartphone, 
  Clock, 
  Eye, 
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Globe
} from "lucide-react";

export default function UXAnalyzer() {
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
      } catch (error) {
        console.error("User not logged in:", error);
      }
    };
    fetchUser();
  }, []);

  const handleAnalysis = async () => {
    if (!websiteUrl.trim()) {
      alert('يرجى إدخال رابط الموقع');
      return;
    }

    setIsLoading(true);
    try {
      const analysisPrompt = `
        أريد تحليل شامل لتجربة المستخدم والأداء للموقع: ${websiteUrl}

        ركز على:
        1. Core Web Vitals (LCP, FID, CLS)
        2. سرعة التحميل على الجوال والحاسوب
        3. إمكانية الوصول (Accessibility)
        4. أفضل الممارسات
        5. تجربة المستخدم العامة
        6. توصيات محددة للتحسين

        أعطني تحليل عملي مع أرقام ونقاط واضحة.
      `;

      const result = await InvokeLLM({
        prompt: analysisPrompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            website_accessible: { type: "boolean" },
            performance_score: { type: "number" },
            accessibility_score: { type: "number" },
            best_practices_score: { type: "number" },
            seo_score: { type: "number" },
            core_web_vitals: {
              type: "object",
              properties: {
                lcp: { type: "string" },
                fid: { type: "string" },
                cls: { type: "string" },
                fcp: { type: "string" }
              }
            },
            mobile_score: { type: "number" },
            desktop_score: { type: "number" },
            recommendations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  impact: { type: "string" },
                  difficulty: { type: "string" }
                }
              }
            }
          }
        }
      });

      const analysisData = {
        website_url: websiteUrl,
        user_email: user?.email,
        analysis_date: new Date().toISOString(),
        ...result
      };

      const savedAnalysis = await UXAnalysis.create(analysisData);
      setAnalysis(savedAnalysis);

    } catch (error) {
      console.error("Analysis error:", error);
      alert("حدث خطأ أثناء التحليل");
    }
    setIsLoading(false);
  };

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            محلل تجربة المستخدم (UX)
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            تحليل شامل لأداء موقعك وتجربة المستخدم مع Core Web Vitals وتوصيات التحسين
          </p>
        </div>

        {/* نموذج التحليل */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-blue-600" />
              تحليل الأداء وتجربة المستخدم
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="website">رابط الموقع</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://example.com"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  className="h-12 text-lg"
                />
              </div>
              <Button 
                onClick={handleAnalysis} 
                disabled={isLoading}
                className="w-full h-12"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                    جاري التحليل...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    بدء تحليل UX
                  </div>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* نتائج التحليل */}
        {analysis && !isLoading && (
          <div className="space-y-6">
            {/* النقاط العامة */}
            <Card>
              <CardHeader>
                <CardTitle>نتائج التحليل الشامل</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.performance_score || 0)}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Zap className={`w-5 h-5 ${getScoreColor(analysis.performance_score || 0)}`} />
                      <span className="font-semibold">الأداء</span>
                    </div>
                    <div className="text-2xl font-bold mb-2">{analysis.performance_score || 0}/100</div>
                    <Progress value={analysis.performance_score || 0} className="h-2" />
                  </div>

                  <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.accessibility_score || 0)}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Eye className={`w-5 h-5 ${getScoreColor(analysis.accessibility_score || 0)}`} />
                      <span className="font-semibold">إمكانية الوصول</span>
                    </div>
                    <div className="text-2xl font-bold mb-2">{analysis.accessibility_score || 0}/100</div>
                    <Progress value={analysis.accessibility_score || 0} className="h-2" />
                  </div>

                  <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.mobile_score || 0)}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Smartphone className={`w-5 h-5 ${getScoreColor(analysis.mobile_score || 0)}`} />
                      <span className="font-semibold">الجوال</span>
                    </div>
                    <div className="text-2xl font-bold mb-2">{analysis.mobile_score || 0}/100</div>
                    <Progress value={analysis.mobile_score || 0} className="h-2" />
                  </div>

                  <div className={`p-4 rounded-xl border-2 ${getScoreBg(analysis.desktop_score || 0)}`}>
                    <div className="flex items-center gap-3 mb-2">
                      <Globe className={`w-5 h-5 ${getScoreColor(analysis.desktop_score || 0)}`} />
                      <span className="font-semibold">سطح المكتب</span>
                    </div>
                    <div className="text-2xl font-bold mb-2">{analysis.desktop_score || 0}/100</div>
                    <Progress value={analysis.desktop_score || 0} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Core Web Vitals */}
            {analysis.core_web_vitals && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Clock className="w-6 h-6 text-purple-600" />
                    Core Web Vitals
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <h4 className="font-semibold text-blue-900 mb-2">LCP</h4>
                      <p className="text-2xl font-bold text-blue-700">{analysis.core_web_vitals.lcp || 'غير متاح'}</p>
                      <p className="text-xs text-blue-600">Largest Contentful Paint</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <h4 className="font-semibold text-green-900 mb-2">FID</h4>
                      <p className="text-2xl font-bold text-green-700">{analysis.core_web_vitals.fid || 'غير متاح'}</p>
                      <p className="text-xs text-green-600">First Input Delay</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg text-center">
                      <h4 className="font-semibold text-yellow-900 mb-2">CLS</h4>
                      <p className="text-2xl font-bold text-yellow-700">{analysis.core_web_vitals.cls || 'غير متاح'}</p>
                      <p className="text-xs text-yellow-600">Cumulative Layout Shift</p>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-lg text-center">
                      <h4 className="font-semibold text-purple-900 mb-2">FCP</h4>
                      <p className="text-2xl font-bold text-purple-700">{analysis.core_web_vitals.fcp || 'غير متاح'}</p>
                      <p className="text-xs text-purple-600">First Contentful Paint</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* التوصيات */}
            {analysis.recommendations && analysis.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                    توصيات التحسين
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.recommendations.map((rec, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{rec.title}</h4>
                          <div className="flex gap-2">
                            <Badge className={rec.impact === 'High' ? 'bg-red-100 text-red-700' : 
                                           rec.impact === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 
                                           'bg-green-100 text-green-700'}>
                              تأثير {rec.impact}
                            </Badge>
                            <Badge variant="outline">
                              {rec.difficulty === 'Easy' ? 'سهل' : 
                               rec.difficulty === 'Medium' ? 'متوسط' : 'صعب'}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-700">{rec.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}