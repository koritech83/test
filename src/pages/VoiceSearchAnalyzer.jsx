
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { VoiceSearchAnalysis } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  MessageSquare, 
  Smartphone, 
  Volume2,
  Brain,
  Lightbulb,
  TrendingUp,
  Globe,
  Users,
  Clock
} from "lucide-react";

// وظيفة تنقية النص من الأحرف الخاصة أو غير الصالحة للعرض
const sanitizeText = (text) => {
  if (typeof text !== 'undefined' && typeof text !== 'string') {
    return String(text); // Convert non-string types to string
  }
  if (typeof text === 'string') {
    // Remove control characters (0x00-0x1F and 0x7F-0x9F)
    return text.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
  }
  return text || ''; // Return empty string for null/undefined or original if not string
};

export default function VoiceSearchAnalyzer() {
  const [businessType, setBusinessType] = useState('');
  const [targetKeywords, setTargetKeywords] = useState('');
  const [targetRegion, setTargetRegion] = useState('UAE');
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
    if (!businessType.trim() || !targetKeywords.trim() || !targetRegion.trim()) {
      alert('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setIsLoading(true);
    try {
      const keywords = targetKeywords.split('\n').map(k => k.trim()).filter(k => k);
      
      // تبسيط الـ prompt بشكل كبير
      const analysisPrompt = `
        Analyze voice search readiness for business: "${businessType}" 
        Keywords: ${keywords.join(', ')}
        Region: ${targetRegion}

        Provide:
        1. Voice search readiness score (0-100)
        2. Common voice queries (5-10 examples)
        3. Traditional keywords converted to conversational format
        4. Local voice search opportunities
        5. Arabic language considerations for voice search

        Keep the response practical and actionable. Answer in Arabic.
      `;

      const result = await InvokeLLM({
        prompt: analysisPrompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            voice_search_readiness_score: { type: "number" },
            common_voice_queries: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  query: { type: "string" },
                  query_ar: { type: "string" },
                  frequency_level: { type: "string" },
                  optimal_response: { type: "string" }
                },
                required: ["query", "frequency_level", "optimal_response"]
              }
            },
            conversational_keywords: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  traditional_keyword: { type: "string" },
                  voice_variations: { type: "array", items: { type: "string" } },
                  optimization_priority: { type: "string" }
                },
                required: ["traditional_keyword", "voice_variations"]
              }
            },
            local_voice_opportunities: {
              type: "array",
              items: {
                type: "object", 
                properties: {
                  opportunity: { type: "string" },
                  implementation: { type: "string" },
                  expected_impact: { type: "string" }
                },
                required: ["opportunity", "implementation", "expected_impact"]
              }
            },
            arabic_voice_considerations: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["success", "voice_search_readiness_score"]
        }
      });

      if (!result || !result.success) {
        throw new Error('لم يتمكن من إجراء التحليل');
      }

      const analysisData = {
        business_type: businessType,
        target_keywords: keywords,
        target_region: targetRegion,
        user_email: user?.email,
        analysis_date: new Date().toISOString(),
        ...result
      };

      const savedAnalysis = await VoiceSearchAnalysis.create(analysisData);
      setAnalysis(savedAnalysis);

    } catch (error) {
      console.error("Analysis error:", error);
      alert(`حدث خطأ أثناء التحليل: ${error.message || 'خطأ غير محدد'}`);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            محلل البحث الصوتي والذكي
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            تحسين موقعك للبحث الصوتي ومساعدي الذكاء الاصطناعي مثل جوجل وSiri وAlexa
          </p>
        </div>

        {/* نموذج التحليل */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Mic className="w-6 h-6 text-purple-600" />
              تحليل البحث الصوتي والمحادثي
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="businessType">نوع النشاط التجاري</Label>
              <Input
                id="businessType"
                placeholder="مطعم، عيادة أسنان، شركة تصميم مواقع، إلخ..."
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="keywords">الكلمات المفتاحية الحالية (كل كلمة في سطر منفصل)</Label>
              <textarea
                id="keywords"
                placeholder={`طبيب أسنان دبي\nتصميم مواقع\nأفضل مطعم إيطالي`}
                value={targetKeywords}
                onChange={(e) => setTargetKeywords(e.target.value)}
                className="w-full h-32 p-3 border border-gray-300 rounded-md"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="region">المنطقة المستهدفة</Label>
              <select
                id="region"
                value={targetRegion}
                onChange={(e) => setTargetRegion(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-md"
              >
                <option value="UAE">الإمارات العربية المتحدة</option>
                <option value="Saudi Arabia">المملكة العربية السعودية</option>
                <option value="Kuwait">الكويت</option>
                <option value="Qatar">قطر</option>
                <option value="Bahrain">البحرين</option>
                <option value="Oman">عُمان</option>
              </select>
            </div>
            
            <Button 
              onClick={handleAnalysis} 
              disabled={isLoading}
              className="w-full h-12"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  جاري تحليل البحث الصوتي...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Volume2 className="w-5 h-5" />
                  بدء تحليل البحث الصوتي
                </div>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* نتائج التحليل */}
        {analysis && !isLoading && (
          <div className="space-y-6">
            {/* نقاط الاستعداد */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  مستوى الاستعداد للبحث الصوتي
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                  <div className="text-5xl font-bold text-blue-600 mb-2">
                    {analysis.voice_search_readiness_score || 0}/100
                  </div>
                  <p className="text-gray-700">
                    {analysis.voice_search_readiness_score >= 80 ? 'ممتاز! موقعك جاهز للبحث الصوتي' :
                     analysis.voice_search_readiness_score >= 60 ? 'جيد، يحتاج لتحسينات' :
                     'يحتاج لتحسينات كبيرة للاستعداد للبحث الصوتي'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* الاستعلامات الصوتية الشائعة */}
            {analysis.common_voice_queries && analysis.common_voice_queries.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <MessageSquare className="w-6 h-6 text-green-600" />
                    الاستعلامات الصوتية الشائعة
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.common_voice_queries.map((query, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-semibold text-gray-900">{sanitizeText(query.query)}</p>
                            {query.query_ar && (
                              <p className="text-sm text-gray-600 mt-1">بالعربية: "{sanitizeText(query.query_ar)}"</p>
                            )}
                          </div>
                          <Badge className={
                            query.frequency_level === 'High' ? 'bg-red-100 text-red-700' :
                            query.frequency_level === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }>
                            تكرار {query.frequency_level === 'High' ? 'عالي' : query.frequency_level === 'Medium' ? 'متوسط' : 'منخفض'}
                          </Badge>
                        </div>
                        {query.optimal_response && (
                          <div className="p-3 bg-blue-50 rounded-lg">
                            <p className="text-sm text-blue-800">
                              <strong>الإجابة المثلى:</strong> {sanitizeText(query.optimal_response)}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* الكلمات المحادثية */}
            {analysis.conversational_keywords && analysis.conversational_keywords.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Brain className="w-6 h-6 text-purple-600" />
                    تحويل الكلمات التقليدية للبحث المحادثي
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.conversational_keywords.map((kw, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">{sanitizeText(kw.traditional_keyword)}</h4>
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium text-gray-700">التنويعات الصوتية:</h5>
                          <div className="flex flex-wrap gap-2">
                            {kw.voice_variations && kw.voice_variations.map((variation, vIndex) => (
                              <Badge key={vIndex} variant="outline" className="text-xs">
                                "{sanitizeText(variation)}"
                              </Badge>
                            ))}
                          </div>
                          {kw.optimization_priority && (
                            <p className="text-sm text-blue-600">
                              <strong>أولوية التحسين:</strong> {sanitizeText(kw.optimization_priority)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* فرص البحث المحلي الصوتي */}
            {analysis.local_voice_opportunities && analysis.local_voice_opportunities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Globe className="w-6 h-6 text-orange-600" />
                    فرص البحث المحلي الصوتي
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.local_voice_opportunities.map((opp, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">{sanitizeText(opp.opportunity)}</h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-1">طريقة التنفيذ:</h5>
                            <p className="text-sm text-gray-600">{sanitizeText(opp.implementation)}</p>
                          </div>
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-1">التأثير المتوقع:</h5>
                            <p className="text-sm text-green-700 font-medium">{sanitizeText(opp.expected_impact)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* اعتبارات اللغة العربية */}
            {analysis.arabic_voice_considerations && analysis.arabic_voice_considerations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Globe className="w-6 h-6 text-green-600" />
                    اعتبارات خاصة باللغة العربية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {analysis.arabic_voice_considerations.map((consideration, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        <span className="text-gray-700">{sanitizeText(consideration)}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* تحسين المساعدين الأذكياء */}
            {/* Note: This section remains, but its data will likely be undefined as per the simplified LLM prompt/schema */}
            {analysis.smart_speaker_optimization && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Smartphone className="w-6 h-6 text-blue-600" />
                    تحسين المساعدين الأذكياء
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold text-blue-900 mb-3">Google Assistant</h4>
                      <ul className="space-y-1 text-sm">
                        {analysis.smart_speaker_optimization.google_assistant_tips && 
                         analysis.smart_speaker_optimization.google_assistant_tips.map((tip, index) => (
                          <li key={index} className="text-blue-700">• {sanitizeText(tip)}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-3">Siri</h4>
                      <ul className="space-y-1 text-sm">
                        {analysis.smart_speaker_optimization.siri_optimization &&
                         analysis.smart_speaker_optimization.siri_optimization.map((tip, index) => (
                          <li key={index} className="text-gray-700">• {sanitizeText(tip)}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-4 bg-orange-50 rounded-lg">
                      <h4 className="font-semibold text-orange-900 mb-3">Alexa</h4>
                      <ul className="space-y-1 text-sm">
                        {analysis.smart_speaker_optimization.alexa_considerations &&
                         analysis.smart_speaker_optimization.alexa_considerations.map((tip, index) => (
                          <li key={index} className="text-orange-700">• {sanitizeText(tip)}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* الاستعداد لمستقبل الذكاء الاصطناعي */}
            {/* Note: This section remains, but its data will likely be undefined as per the simplified LLM prompt/schema */}
            {analysis.future_ai_preparation && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Brain className="w-6 h-6 text-purple-600" />
                    الاستعداد لمستقبل البحث بالذكاء الاصطناعي
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {analysis.future_ai_preparation.map((prep, index) => (
                      <div key={index} className="p-4 border border-purple-200 rounded-lg">
                        <h4 className="font-semibold text-purple-900 mb-3">{sanitizeText(prep.trend)}</h4>
                        <div className="space-y-2">
                          <h5 className="text-sm font-medium text-gray-700">خطوات الاستعداد:</h5>
                          <ul className="space-y-1">
                            {prep.preparation_steps && prep.preparation_steps.map((step, stepIndex) => (
                              <li key={stepIndex} className="flex items-start gap-2 text-sm text-gray-600">
                                <span className="text-purple-500 mt-1">•</span>
                                {sanitizeText(step)}
                              </li>
                            ))}
                          </ul>
                        </div>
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
