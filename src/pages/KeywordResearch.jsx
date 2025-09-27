import React, { useState, useEffect } from "react";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  TrendingUp,
  Hash,
  BarChart3,
  Zap,
  Lightbulb,
  Settings,
  AlertTriangle,
  Bot,
  Globe
} from "lucide-react";
import { GoogleAPISettings } from "@/api/entities";
import { GoogleKeywordPlannerAPI } from "../components/GoogleKeywordPlannerAPI";
import { User } from "@/api/entities";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function KeywordResearch() {
  const [activity, setActivity] = useState("");
  const [targetRegion, setTargetRegion] = useState("UAE");
  const [targetLanguage, setTargetLanguage] = useState("Both");
  const [difficulty, setDifficulty] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [keywordResults, setKeywordResults] = useState(null);
  const [googleAPISettings, setGoogleAPISettings] = useState(null);
  const [error, setError] = useState(null);
  const [googleApiStatus, setGoogleApiStatus] = useState('unavailable');
  const [selectedKeywords, setSelectedKeywords] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    loadGoogleAPISettings();
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const keywordsFromUrl = urlParams.get('keywords');
      const sourceFromUrl = urlParams.get('source');
      
      if (keywordsFromUrl && sourceFromUrl === 'analysis') {
        setActivity(decodeURIComponent(keywordsFromUrl));
        
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-blue-100 border border-blue-300 text-blue-800 px-4 py-2 rounded-lg shadow-lg z-50';
        notification.innerHTML = '✓ تم تحميل الكلمات المفتاحية من تحليل موقعك';
        document.body.appendChild(notification);
        
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 4000);
      }
    }
  }, []);

  const loadGoogleAPISettings = async () => {
    try {
      const user = await User.me();
      if (!user || !user.email) {
        console.warn("User email not found, cannot load Google API settings.");
        setGoogleAPISettings(null);
        setGoogleApiStatus('unavailable');
        return;
      }
      const settings = await GoogleAPISettings.filter({ user_email: user.email });
      if (settings.length > 0 && settings[0].api_status === "verified") {
        setGoogleAPISettings(settings[0]);
        setGoogleApiStatus('verified');
        console.log("تم العثور على إعدادات Google API مفعلة");
      } else {
        setGoogleAPISettings(null);
        setGoogleApiStatus('unverified');
        console.log("لم يتم العثور على إعدادات Google API مفعلة");
      }
    } catch (error) {
      console.error("خطأ في تحميل إعدادات Google API:", error);
      setGoogleAPISettings(null);
      setGoogleApiStatus('error');
    }
  };

  const getLocationCode = (region) => {
    const codes = {
      "UAE": "AE",
      "Saudi Arabia": "SA",
      "Kuwait": "KW",
      "Qatar": "QA",
      "Bahrain": "BH",
      "Oman": "OM"
    };
    return codes[region] || "AE";
  };

  const mapGoogleCompetitionToAIDifficulty = (competition) => {
    switch (competition?.toLowerCase()) {
      case "low": return "سهل";
      case "medium": return "متوسط";
      case "high": return "صعب";
      default: return "غير محدد";
    }
  };

  const handleSearch = async () => {
    if (!activity.trim()) {
      alert("يرجى إدخال وصف لنشاطك التجاري");
      return;
    }

    setIsLoading(true);
    setKeywordResults(null);
    setError(null);
    setSelectedKeywords([]);
    console.log("بدء البحث المتقدم...");

    try {
      const businessDescription = activity;
      let results = [];
      const isConnectedToGoogleAPI = googleAPISettings && googleAPISettings.api_status === "verified";
      let dataSource = 'AI Estimation';

      const promptForCandidates = `
        لنشاط تجاري من نوع: ${businessDescription}
        في منطقة: ${targetRegion}
        باللغة: ${targetLanguage}
        
        أعطني 15 كلمة مفتاحية مرشحة (بدون تحليل مفصل) فقط الكلمات.
        لا تقم بتضمين نص تفسيري، فقط الـ JSON المطلوب.
      `;

      const candidateKeywordsResult = await InvokeLLM({
        prompt: promptForCandidates,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            keywords: {
              type: "array",
              items: { type: "string" }
            }
          }
        }
      });

      const candidateKeywords = Array.isArray(candidateKeywordsResult?.keywords)
        ? candidateKeywordsResult.keywords.filter(k => typeof k === 'string' && k.trim() !== '')
        : [];

      if (candidateKeywords.length === 0) {
        candidateKeywords.push(businessDescription, `${businessDescription} خدمات`, `أفضل ${businessDescription}`, `${businessDescription} في ${targetRegion}`);
      }

      console.log("الكلمات المرشحة:", candidateKeywords);

      if (isConnectedToGoogleAPI) {
        console.log("محاولة استخدام Google Keyword Planner API...");
        try {
          const googleAPI = new GoogleKeywordPlannerAPI(googleAPISettings);
          const realData = await googleAPI.searchKeywords(
            candidateKeywords,
            getLocationCode(targetRegion)
          );

          if (realData.success && realData.data && realData.data.length > 0) {
            console.log("تم الحصول على بيانات حقيقية من Google!");
            results = realData.data.map(item => ({
              keyword: item.keyword || "",
              keyword_ar: "",
              search_volume: item.search_volume || 0,
              competition: mapGoogleCompetitionToAIDifficulty(item.competition || "Unknown"),
              cpc_estimate_aed: item.cpc_estimate_aed || 0,
              keyword_type: "عام",
              source: 'Google API'
            }));
            dataSource = 'Google API';

            const newQuotaUsed = (googleAPISettings.monthly_quota_used || 0) + (realData.quota_used || 0);
            await GoogleAPISettings.update(googleAPISettings.id, {
              monthly_quota_used: newQuotaUsed
            });
            setGoogleAPISettings(prev => ({ ...prev, monthly_quota_used: newQuotaUsed }));

          } else {
            console.log("Google API returned no data or failed, falling back to AI for full analysis.");
            setError("Google API returned no data. Using AI estimations.");
          }
        } catch (googleError) {
          console.error("خطأ في Google API، سيتم التحول للوضع التقديري:", googleError);
          setError("خطأ في الاتصال بواجهة برمجة تطبيقات Google. سيتم استخدام تقديرات الذكاء الاصطناعي.");
        }
      }

      if (results.length === 0 || !isConnectedToGoogleAPI) {
        console.log("استخدام الذكاء الاصطناعي للتحليل المتقدم...");
        const aiPrompt = `
          أنت خبير SEO متخصص في سوق الخليج. أريد قائمة كلمات مفتاحية لنشاط تجاري.
          
          - النشاط التجاري: ${businessDescription}
          - المنطقة المستهدفة: ${targetRegion}
          - اللغة المستهدفة: ${targetLanguage}
          - مستوى المنافسة المطلوب: ${difficulty}

          **تعليمات هامة:**
          - إذا كانت اللغة "كلاهما" (Both)، يجب عليك توفير مزيج متوازن من الكلمات المفتاحية باللغة العربية والإنجليزية. لا تفضل لغة على أخرى.
          - قدم على الأقل 10 كلمات مفتاحية عربية و10 إنجليزية عند اختيار "كلاهما"
          - قدم حجم بحث شهري تقديري في منطقة الخليج (GCC) كرقم.
          - قدم ترجمة عربية لكل كلمة مفتاحية إنجليزية والعكس، أو اجعلها فارغة إذا لم تكن هناك ترجمة منطقية (مثل الكلمة هي نفسها باللغتين).
          - قدم مستوى صعوبة (سهل، متوسط، صعب).
          - اجعل الكلمات المفتاحية متنوعة بين (عام "عام", طويل "طويل", محلي "محلي")
          - لا تقم بتضمين نص تفسيري، فقط الـ JSON المطلوب.
        `;

        const aiResponse = await InvokeLLM({
          prompt: aiPrompt,
          add_context_from_internet: true,
          response_json_schema: {
            type: "object",
            properties: {
              keywords: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    keyword: { type: "string" },
                    keyword_ar: { type: "string" },
                    search_volume_gcc: { type: "number" },
                    difficulty: { type: "string", enum: ["سهل", "متوسط", "صعب"] },
                    keyword_type: { type: "string", enum: ["عام", "طويل", "محلي"] }
                  },
                  required: ["keyword", "search_volume_gcc", "difficulty", "keyword_type"]
                }
              }
            },
            required: ["keywords"]
          }
        });

        results = Array.isArray(aiResponse?.keywords)
          ? aiResponse.keywords.map(kw => ({
            keyword: kw.keyword || "كلمة غير محددة",
            keyword_ar: kw.keyword_ar || '',
            search_volume: Number(kw.search_volume_gcc) || 0,
            competition: kw.difficulty || "غير محدد",
            keyword_type: kw.keyword_type || "عام",
            source: 'AI Estimation'
          })).filter(k => k.keyword !== "كلمة غير محددة")
          : [];

        dataSource = 'AI Estimation';
      }

      if (results.length > 0) {
        setKeywordResults({ data: results, source: dataSource });
        alert(dataSource === 'Google API' ? "🎉 تم الحصول على بيانات حقيقية من Google Keyword Planner!" : "تم إنشاء تحليل متقدم للكلمات المفتاحية. للحصول على بيانات حقيقية، قم بإعداد Google API من صفحة الإعدادات.");
      } else {
        setKeywordResults({ data: [], source: dataSource });
        alert("لم يتم العثور على أي كلمات مفتاحية. حاول تغيير معايير البحث.");
      }

    } catch (error) {
      console.error("خطأ فادح في البحث عن الكلمات المفتاحية:", error);
      setError("حدث خطأ أثناء البحث. يرجى المحاولة مرة أخرى.");
      setKeywordResults({ data: [], source: "Error" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendAllToOptimizer = () => {
    if (!keywordResults || !keywordResults.data || keywordResults.data.length === 0) {
      alert("لا توجد كلمات مفتاحية لإرسالها.");
      return;
    }

    const keywordsString = keywordResults.data.map(kw => kw.keyword).join(', ');

    navigate(createPageUrl("AutoOptimizer"), {
      state: { targetKeywords: keywordsString }
    });
  };

  const handleSendSelectedToOptimizer = () => {
    if (selectedKeywords.length === 0) {
      alert("يرجى تحديد كلمات مفتاحية أولاً.");
      return;
    }

    const keywordsString = selectedKeywords.join(', ');

    navigate(createPageUrl("AutoOptimizer"), {
      state: { targetKeywords: keywordsString }
    });
  };

  const handleSendAllToSGE = () => {
    if (!keywordResults || !keywordResults.data || keywordResults.data.length === 0) {
      alert("لا توجد كلمات مفتاحية لإرسالها.");
      return;
    }

    const keywordsData = {
      keywords: keywordResults.data.map(kw => ({
        keyword: kw.keyword,
        keyword_ar: kw.keyword_ar,
        search_volume: kw.search_volume,
        competition: kw.competition,
        keyword_type: kw.keyword_type
      })),
      activity: activity,
      target_region: targetRegion,
      target_language: targetLanguage
    };

    navigate(createPageUrl("SGEOptimizer"), {
      state: { keywordsData: keywordsData }
    });
  };

  const handleSendSelectedToSGE = () => {
    if (selectedKeywords.length === 0) {
      alert("يرجى تحديد كلمات مفتاحية أولاً.");
      return;
    }

    const selectedKeywordData = keywordResults.data.filter(kw =>
      selectedKeywords.includes(kw.keyword)
    );

    const keywordsData = {
      keywords: selectedKeywordData,
      activity: activity,
      target_region: targetRegion,
      target_language: targetLanguage
    };

    navigate(createPageUrl("SGEOptimizer"), {
      state: { keywordsData: keywordsData }
    });
  };

  const handleKeywordToggle = (keyword) => {
    setSelectedKeywords(prev => {
      if (prev.includes(keyword)) {
        return prev.filter(k => k !== keyword);
      } else {
        return [...prev, keyword];
      }
    });
  };

  const handleSelectAll = () => {
    if (!keywordResults || !keywordResults.data) return;

    if (selectedKeywords.length === keywordResults.data.length) {
      setSelectedKeywords([]);
    } else {
      setSelectedKeywords(keywordResults.data.map(kw => kw.keyword));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            البحث عن الكلمات المفتاحية
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            اكتشف أفضل الكلمات المفتاحية لنشاطك التجاري في دول الخليج واستخدمها لتحسين موقعك
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {/* Search Form */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Search className="w-6 h-6 text-blue-600" />
                  ابحث عن الكلمات المفتاحية لنشاطك
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="activity" className="text-lg font-semibold text-gray-700">
                      وصف نشاطك التجاري (ماذا تبيع أو تقدم؟)
                    </Label>
                    <Input
                      id="activity"
                      type="text"
                      placeholder="مثال: تصميم داخلي للمنازل في دبي"
                      value={activity}
                      onChange={(e) => setActivity(e.target.value)}
                      className="h-12 text-lg"
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        المنطقة المستهدفة
                      </Label>
                      <Select value={targetRegion} onValueChange={setTargetRegion}>
                        <SelectTrigger className="h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="UAE">الإمارات العربية المتحدة</SelectItem>
                          <SelectItem value="Saudi Arabia">المملكة العربية السعودية</SelectItem>
                          <SelectItem value="Kuwait">دولة الكويت</SelectItem>
                          <SelectItem value="Qatar">دولة قطر</SelectItem>
                          <SelectItem value="Bahrain">مملكة البحرين</SelectItem>
                          <SelectItem value="Oman">سلطنة عُمان</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">
                        اللغة المستهدفة
                      </Label>
                      <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                        <SelectTrigger className="h-12">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Arabic">العربية فقط</SelectItem>
                          <SelectItem value="English">الإنجليزية فقط</SelectItem>
                          <SelectItem value="Both">كلاهما (موصى به)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">مستوى المنافسة المطلوب (للذكاء الاصطناعي)</Label>
                    <Select value={difficulty} onValueChange={setDifficulty}>
                      <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">كل المستويات</SelectItem>
                        <SelectItem value="Low">منخفضة</SelectItem>
                        <SelectItem value="Moderate">متوسطة</SelectItem>
                        <SelectItem value="High">مرتفعة</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    onClick={handleSearch}
                    disabled={isLoading || !activity.trim()}
                    className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                        جاري البحث...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Search className="w-5 h-5" />
                        البحث عن الكلمات المفتاحية
                      </div>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Loading State */}
            {isLoading && (
              <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-purple-50">
                <CardContent className="p-6 text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-blue-700 font-medium">جاري البحث عن الكلمات المفتاحية...</p>
                </CardContent>
              </Card>
            )}

            {/* Error State */}
            {error && (
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-6 text-center">
                  <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-4" />
                  <p className="text-red-700">{error}</p>
                </CardContent>
              </Card>
            )}

            {/* Results */}
            {!isLoading && !error && keywordResults && keywordResults.data.length > 0 && (
              <Card className="card-hover">
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <BarChart3 className="w-6 h-6 text-blue-600" />
                      نتائج الكلمات المفتاحية
                    </div>
                    <Badge className={keywordResults.source === 'Google API' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                      {keywordResults.source === 'Google API' ? 'بيانات Google API حقيقية' : 'تقديرات الذكاء الاصطناعي'}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {/* تحديد الكل */}
                  <div className="flex items-center gap-4 mb-4 p-3 bg-blue-50 rounded-lg">
                    <input
                      type="checkbox"
                      id="select-all"
                      checked={selectedKeywords.length === keywordResults.data.length}
                      onChange={handleSelectAll}
                      className="w-5 h-5 text-blue-600 rounded"
                    />
                    <Label htmlFor="select-all" className="font-medium text-blue-900">
                      تحديد جميع الكلمات المفتاحية ({keywordResults.data.length} كلمة)
                    </Label>
                    <Badge variant="outline" className="bg-blue-100 text-blue-800">
                      محدد: {selectedKeywords.length}
                    </Badge>
                  </div>

                  {/* الجدول */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-gradient-to-r from-gray-50 to-blue-50">
                          <th className="text-right p-3 border-b font-semibold"></th>
                          <th className="text-right p-3 border-b font-semibold">الكلمة المفتاحية</th>
                          <th className="text-right p-3 border-b font-semibold">باللغة الأخرى</th>
                          <th className="text-right p-3 border-b font-semibold">حجم البحث الشهري</th>
                          <th className="text-right p-3 border-b font-semibold">المنافسة</th>
                          <th className="text-right p-3 border-b font-semibold">نوع الكلمة</th>
                        </tr>
                      </thead>
                      <tbody>
                        {keywordResults.data.map((keyword, index) => (
                          <tr key={index} className="hover:bg-blue-50 transition-colors">
                            <td className="p-3 border-b">
                              <input
                                type="checkbox"
                                checked={selectedKeywords.includes(keyword.keyword)}
                                onChange={() => handleKeywordToggle(keyword.keyword)}
                                className="w-4 h-4 text-blue-600 rounded"
                              />
                            </td>
                            <td className="p-3 border-b">
                              <div className="flex items-center gap-2">
                                <Hash className="w-4 h-4 text-gray-400" />
                                <span className="font-medium">{keyword.keyword}</span>
                              </div>
                            </td>
                            <td className="p-3 border-b">
                              {keyword.keyword_ar && (
                                <div className="flex items-center gap-2">
                                  <Globe className="w-4 h-4 text-green-500" />
                                  <span className="text-green-700">{keyword.keyword_ar}</span>
                                </div>
                              )}
                            </td>
                            <td className="p-3 border-b">
                              <div className="flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-blue-500" />
                                <span className="font-medium">
                                  {keyword.search_volume?.toLocaleString('ar') || 'غير متاح'}
                                </span>
                              </div>
                            </td>
                            <td className="p-3 border-b">
                              <Badge className={`${
                                keyword.competition === 'سهل' || keyword.competition === 'Low'
                                  ? 'bg-green-100 text-green-800'
                                  : keyword.competition === 'متوسط' || keyword.competition === 'Medium'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {keyword.competition}
                              </Badge>
                            </td>
                            <td className="p-3 border-b">
                              {keyword.keyword_type && (
                                <Badge variant="outline" className="text-purple-700 border-purple-200">
                                  {keyword.keyword_type}
                                </Badge>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>

                {/* أزرار الإجراءات */}
                <div className="p-6 border-t bg-gray-50">
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* الأزرار الخاصة بالتحسين التلقائي */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-600" />
                        التحسين التلقائي للموقع
                      </h4>
                      <div className="flex gap-2">
                        <Button onClick={handleSendAllToOptimizer} className="flex-1">
                          إرسال جميع الكلمات
                        </Button>
                        <Button
                          onClick={handleSendSelectedToOptimizer}
                          variant="outline"
                          disabled={selectedKeywords.length === 0}
                          className="flex-1"
                        >
                          إرسال المحدد ({selectedKeywords.length})
                        </Button>
                      </div>
                    </div>

                    {/* الأزرار الجديدة الخاصة بـ SGE */}
                    <div className="space-y-3">
                      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                        <Bot className="w-4 h-4 text-purple-600" />
                        تحسين SGE الذكي
                      </h4>
                      <div className="flex gap-2">
                        <Button onClick={handleSendAllToSGE} className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600">
                          تطوير للـ SGE (الكل)
                        </Button>
                        <Button
                          onClick={handleSendSelectedToSGE}
                          variant="outline"
                          disabled={selectedKeywords.length === 0}
                          className="flex-1 border-purple-300 text-purple-700 hover:bg-purple-50"
                        >
                          تطوير للـ SGE ({selectedKeywords.length})
                        </Button>
                      </div>
                      <p className="text-xs text-gray-600 bg-purple-50 p-2 rounded-lg">
                        ✨ سيقوم الذكاء الاصطناعي بتحليل الكلمات المفتاحية وتطوير محتوى محسن خصيصاً للظهور في إجابات Google SGE
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* No Results Found */}
            {!isLoading && !error && keywordResults && keywordResults.data.length === 0 && (
              <Card className="card-hover">
                <CardContent className="p-12 text-center">
                  <h3 className="text-xl font-semibold text-gray-700">لم يتم العثور على كلمات مفتاحية</h3>
                  <p className="text-gray-500">حاول تغيير معايير البحث</p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-600" />
                  نصائح للبحث الفعال
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <p><strong>• كن محدداً:</strong> "مطعم شاورما في دبي" أفضل من "مطعم"</p>
                  <p><strong>• استخدم الموقع:</strong> أضف اسم المدينة أو المنطقة</p>
                  <p><strong>• فكر كعميل:</strong> ما الذي يبحث عنه عملاؤك؟</p>
                  <p><strong>• نوع الكلمات:</strong> امزج بين الكلمات القصيرة والطويلة</p>
                </div>
              </CardContent>
            </Card>

            {/* Google API Status */}
            <Card className="card-hover">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-600" />
                  حالة Google API
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${
                      googleApiStatus === 'verified' ? 'bg-green-500' : 'bg-yellow-500'
                    }`}></div>
                    <span className="text-sm">
                      {googleApiStatus === 'verified' ? 'متصل - بيانات حقيقية' : 'غير متصل - تقديرات ذكية'}
                    </span>
                  </div>
                  {googleApiStatus !== 'verified' && (
                    <p className="text-xs text-gray-600">
                      لبيانات حقيقية، قم بإعداد Google API في <a href="/pages/GoogleAPISettings" className="text-blue-600 hover:underline">الإعدادات</a>
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}