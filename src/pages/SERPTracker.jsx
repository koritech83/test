
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { SERPTracking } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { 
  Search, 
  Target, 
  Award, 
  MapPin, 
  TrendingUp
} from "lucide-react";

// وظيفة تنقية النص - تم نقلها هنا مباشرة
const sanitizeText = (text) => {
  if (typeof text !== 'string') {
    return text;
  }
  // This regex removes non-printable ASCII characters and some other control characters.
  return text.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
};

export default function SERPTracker() {
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [targetKeywords, setTargetKeywords] = useState('');
  const [analysis, setAnalysis] = useState(null); // Renamed from 'analysisResult'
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
    if (!websiteUrl.trim() || !targetKeywords.trim()) {
      alert('يرجى إدخال رابط الموقع والكلمات المفتاحية');
      return;
    }

    setIsLoading(true);
    setAnalysis(null); // Reset previous results
    try {
      const keywords = targetKeywords.split('\n').map(k => k.trim()).filter(k => k);
      
      // تبسيط شديد للـ prompt
      const analysisPrompt = `
        Analyze SERP features opportunities for website: ${websiteUrl}
        Keywords: ${keywords.join(', ')}

        Provide:
        1. Overall SERP potential score (0-100)
        2. Available SERP features for each keyword
        3. Specific recommendations

        Keep response simple and actionable. Answer in Arabic.
      `;

      const result = await InvokeLLM({
        prompt: analysisPrompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              description: "هل نجح التحليل"
            },
            website_accessible: {
              type: "boolean",
              description: "هل الموقع متاح للتحليل"
            },
            overall_serp_potential: {
              type: "number",
              description: "الإمكانيات العامة لـ SERP من 0-100"
            },
            serp_features_analysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  feature_name: { type: "string" },
                  current_presence: { type: "boolean" },
                  potential_score: { type: "number" },
                  competition_level: { 
                    type: "string",
                    enum: ["Low", "Medium", "High"]
                  },
                  recommendations: {
                    type: "array",
                    items: { type: "string" }
                  }
                }
              }
            },
            keyword_opportunities: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  keyword: { type: "string" },
                  current_rank: { type: "number" },
                  featured_snippet_opportunity: { type: "boolean" },
                  local_pack_opportunity: { type: "boolean" },
                  paa_opportunity: { type: "boolean" }
                }
              }
            }
          },
          required: ["success", "overall_serp_potential"]
        }
      });

      if (!result || !result.success) {
        throw new Error('لم يتمكن من إجراء التحليل');
      }

      const analysisData = {
        website_url: websiteUrl,
        target_keywords: keywords,
        user_email: user?.email,
        analysis_date: new Date().toISOString(),
        ...result
      };

      const savedAnalysis = await SERPTracking.create(analysisData);
      setAnalysis(savedAnalysis); // Updated state setter

    } catch (error) {
      console.error("Analysis error:", error);
      alert(`حدث خطأ أثناء التحليل: ${error.message || 'خطأ غير محدد'}. يرجى التأكد من صحة رابط الموقع والمحاولة مرة أخرى.`);
    }
    setIsLoading(false);
  };
  
  const renderAnalysisResults = () => {
    if (!analysis) return null;

    return (
      <Card className="card-hover mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Target className="w-6 h-6 text-blue-600" />
            نتائج مراقبة ميزات SERP
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6 p-4 bg-blue-50 rounded-lg text-center">
            <h4 className="font-semibold text-gray-700">إجمالي إمكانيات الظهور في SERP</h4>
            <p className="text-3xl font-bold text-blue-600 mt-1">
              {analysis.overall_serp_potential || 0}%
            </p>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-semibold mb-4">تحليل ميزات SERP</h3>
              <div className="grid md:grid-cols-2 gap-4">
                {(analysis.serp_features_analysis || []).map((feature, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <h4 className="font-semibold">{sanitizeText(feature.feature_name)}</h4>
                    <div className="flex items-center justify-between mt-2">
                      <Badge variant={feature.current_presence ? 'default' : 'secondary'}>
                        {feature.current_presence ? "موجود حالياً" : "غير موجود"}
                      </Badge>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">فرصة الظهور</p>
                        <p className="font-bold">{feature.potential_score || 0}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* فرص الكلمات المفتاحية */}
            {analysis.keyword_opportunities && analysis.keyword_opportunities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Search className="w-6 h-6 text-green-600" />
                    فرص الكلمات المفتاحية
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.keyword_opportunities.map((opportunity, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{sanitizeText(opportunity.keyword)}</h4>
                          <Badge className="bg-blue-100 text-blue-700">
                            الترتيب الحالي: #{opportunity.current_rank || 'غير معروف'}
                          </Badge>
                        </div>
                        <div className="grid md:grid-cols-3 gap-3">
                          <div className={`p-3 rounded-lg text-center ${
                            opportunity.featured_snippet_opportunity 
                              ? 'bg-green-50 border border-green-200' 
                              : 'bg-gray-50 border border-gray-200'
                          }`}>
                            <h6 className="font-medium text-sm">المقطع المميز</h6>
                            <p className={`text-xs mt-1 ${
                              opportunity.featured_snippet_opportunity ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {opportunity.featured_snippet_opportunity ? 'فرصة متاحة' : 'غير متاح'}
                            </p>
                          </div>
                          <div className={`p-3 rounded-lg text-center ${
                            opportunity.local_pack_opportunity 
                              ? 'bg-green-50 border border-green-200' 
                              : 'bg-gray-50 border border-gray-200'
                          }`}>
                            <h6 className="font-medium text-sm">النتائج المحلية</h6>
                            <p className={`text-xs mt-1 ${
                              opportunity.local_pack_opportunity ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {opportunity.local_pack_opportunity ? 'فرصة متاحة' : 'غير متاح'}
                            </p>
                          </div>
                          <div className={`p-3 rounded-lg text-center ${
                            opportunity.paa_opportunity 
                              ? 'bg-green-50 border border-green-200' 
                              : 'bg-gray-50 border border-gray-200'
                          }`}>
                            <h6 className="font-medium text-sm">الأسئلة الشائعة</h6>
                            <p className={`text-xs mt-1 ${
                              opportunity.paa_opportunity ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {opportunity.paa_opportunity ? 'فرصة متاحة' : 'غير متاح'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            مراقب ميزات نتائج البحث (SERP)
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            اكتشف فرص الظهور في المقاطع المميزة، النتائج المحلية، وميزات جوجل المتقدمة
          </p>
        </div>

        {/* نموذج التحليل */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Target className="w-6 h-6 text-blue-600" />
              تحليل ميزات SERP
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="website">رابط الموقع</Label>
              <Input
                id="website"
                type="url"
                placeholder="https://example.com"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="h-12"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="keywords">الكلمات المفتاحية المستهدفة (كل كلمة في سطر منفصل)</Label>
              <Textarea
                id="keywords"
                placeholder={`مطعم في دبي\nأفضل مطاعم الإمارات\nتوصيل طعام أبوظبي`}
                value={targetKeywords}
                onChange={(e) => setTargetKeywords(e.target.value)}
                className="h-32"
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
                  جاري تحليل SERP...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  بدء تحليل ميزات SERP
                </div>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* نتائج التحليل */}
        {!isLoading && renderAnalysisResults()}
      </div>
    </div>
  );
}
