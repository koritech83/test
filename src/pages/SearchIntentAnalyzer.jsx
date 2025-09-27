import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { SearchIntentAnalysis } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Brain,
  Search,
  Target,
  ShoppingCart,
  Info,
  Navigation,
  TrendingUp,
  Users,
  Globe,
  Lightbulb
} from "lucide-react";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";

// وظيفة تنقية النص - داخلية للصفحة
const sanitizeText = (text) => {
  if (typeof text !== 'string') {
    return text;
  }
  return text.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
};

export default function SearchIntentAnalyzer() {
  const [keywords, setKeywords] = useState('');
  const [targetMarket, setTargetMarket] = useState('UAE');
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
    if (!keywords.trim() || !targetMarket.trim()) {
      alert('يرجى إدخال الكلمات المفتاحية والسوق المستهدف');
      return;
    }

    setIsLoading(true);
    setAnalysis(null);

    try {
      const keywordList = keywords.split('\n').map(k => k.trim()).filter(k => k);

      const analysisPrompt = `
        Analyze search intent for keywords: ${keywordList.join(', ')}
        Market: ${targetMarket}

        For each keyword, provide:
        1. Intent type (Informational/Navigational/Transactional/Commercial)
        2. Customer stage (Awareness/Consideration/Decision)
        3. Best content type

        Also provide overall intent distribution percentages.
        Answer in Arabic.
      `;

      const result = await InvokeLLM({
        prompt: analysisPrompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            intent_distribution: {
              type: "object",
              properties: {
                informational_percentage: { type: "number" },
                navigational_percentage: { type: "number" },
                transactional_percentage: { type: "number" },
                commercial_percentage: { type: "number" }
              }
            },
            keyword_analysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  keyword: { type: "string" },
                  search_intent_type: { type: "string" },
                  customer_journey_stage: { type: "string" },
                  optimal_content_type: { type: "string" }
                }
              }
            }
          },
          required: ["success"]
        }
      });

      if (!result || !result.success) {
        throw new Error('لم يتمكن من إجراء التحليل');
      }

      const analysisData = {
        keywords: keywordList,
        target_market: targetMarket,
        user_email: user?.email,
        analysis_date: new Date().toISOString(),
        ...result
      };

      const savedAnalysis = await SearchIntentAnalysis.create(analysisData);
      setAnalysis(savedAnalysis);

    } catch (error) {
      console.error("Analysis error:", error);
      alert(`حدث خطأ أثناء التحليل: ${error.message || 'خطأ غير محدد'}`);
    }
    setIsLoading(false);
  };

  const getIntentColor = (intent) => {
    switch (intent?.toLowerCase()) {
      case 'informational':
      case 'معلوماتي':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'navigational':
      case 'تنقلي':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'transactional':
      case 'تجاري':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'commercial':
      case 'تسويقي':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const translateIntent = (intent) => {
    switch (intent?.toLowerCase()) {
      case 'informational': return 'معلوماتي';
      case 'navigational': return 'تنقلي';
      case 'transactional': return 'تجاري';
      case 'commercial': return 'تسويقي';
      default: return intent;
    }
  };

  const renderAnalysisResults = () => {
    if (!analysis) return null;

    return (
      <Card className="card-hover mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Brain className="w-6 h-6 text-blue-600" />
            نتائج تحليل النية البحثية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6 grid md:grid-cols-4 gap-4 text-center">
            {Object.entries(analysis.intent_distribution || {}).map(([key, value]) => (
              <div key={key} className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold text-gray-700 capitalize">{translateIntent(key.replace('_percentage', ''))}</h4>
                <p className="text-2xl font-bold text-blue-600 mt-1">{value || 0}%</p>
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>الكلمة المفتاحية</TableHead>
                  <TableHead>نوع النية</TableHead>
                  <TableHead>مرحلة العميل</TableHead>
                  <TableHead>نوع المحتوى الأمثل</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(analysis.keyword_analysis || []).map((item, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{sanitizeText(item.keyword)}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={getIntentColor(item.search_intent_type)}>
                        {sanitizeText(translateIntent(item.search_intent_type))}
                      </Badge>
                    </TableCell>
                    <TableCell>{sanitizeText(item.customer_journey_stage)}</TableCell>
                    <TableCell>{sanitizeText(item.optimal_content_type)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
            محلل النية البحثية المتقدم
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            فهم نوايا الباحثين وتحسين المحتوى لكل مرحلة من رحلة العميل
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Target className="w-6 h-6 text-blue-600" />
              تحليل نوايا البحث
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="keywords">الكلمات المفتاحية (كل كلمة في سطر منفصل)</Label>
              <textarea
                id="keywords"
                placeholder={`أفضل مطعم في دبي\nتصميم مواقع\nشراء جهاز كمبيوتر`}
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full h-32 p-3 border border-gray-300 rounded-md"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="market">السوق المستهدف</Label>
              <select
                id="market"
                value={targetMarket}
                onChange={(e) => setTargetMarket(e.target.value)}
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
                  جاري تحليل النوايا البحثية...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  بدء تحليل نوايا البحث
                </div>
              )}
            </Button>
          </CardContent>
        </Card>

        {!isLoading && renderAnalysisResults()}
      </div>
    </div>
  );
}