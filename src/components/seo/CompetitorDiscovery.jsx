import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, X, Lightbulb, AlertTriangle, Info } from 'lucide-react';
import { InvokeLLM } from '@/api/integrations';

export default function CompetitorDiscovery({ websiteUrl, targetRegion, onClose, onCompetitorsFound }) {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestedCompetitors, setSuggestedCompetitors] = useState([]);
  const [selectedCompetitors, setSelectedCompetitors] = useState([]);
  const [error, setError] = useState(null);
  const [searchStage, setSearchStage] = useState("");
  const [manualCompetitorUrl, setManualCompetitorUrl] = useState('');
  const [hasStartedSearch, setHasStartedSearch] = useState(false);
  const [analysisWarning, setAnalysisWarning] = useState(null);

  const discover = async () => {
    if (!websiteUrl) {
      setError('يرجى إدخال رابط موقعك أولاً');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisWarning(null);
    setHasStartedSearch(true);
    
    let finalBusinessIdentity;

    try {
      // المرحلة 1: تحليل البصمة التجارية
      setSearchStage("المرحلة 1/3: تحليل ذكي للموقع والتحقق من هويته التجارية");
      
      const analysisPrompt = `
        أنت محلل أعمال ذكي متقدم. مهمتك تحليل الموقع: ${websiteUrl} بذكاء لتحديد هويته التجارية الحقيقية.

        **خطوات التحليل الذكي المطلوبة:**
        1. **تحليل النطاق (Domain Analysis)**: استخرج النطاق الرئيسي وحلل نشاطه التجاري الأساسي.
        2. **تحليل الصفحة المحددة (Page Content Analysis)**: ما هو موضوع الصفحة تحديداً وما نوعها (خدمة، مقالة، دليل)؟
        3. **المقارنة والقرار الذكي (Smart Decision)**: قرر الهوية التجارية الحقيقية بناءً على المقارنة بين النطاق والصفحة.
        4. **التحذير إذا لزم الأمر**: إذا كان هناك تضارب، اكتب رسالة تحذير واضحة.

        **مهم جداً:** ركز على النشاط التجاري الحقيقي لصاحب الموقع، وليس على المحتوى العابر.
      `;

      const businessProfile = await InvokeLLM({
        prompt: analysisPrompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            final_business_identity: {
              type: "object",
              properties: {
                actual_niche: { type: "string", description: "التخصص الحقيقي للموقع" },
                core_services: { type: "array", items: { type: "string" }, description: "الخدمات الأساسية الحقيقية" },
                has_conflict: { type: "boolean", description: "هل يوجد تضارب بين النطاق والصفحة" },
                warning_message: { type: "string", description: "رسالة تحذير إذا كان هناك تضارب" }
              },
              required: ["actual_niche", "core_services", "has_conflict"]
            }
          },
          required: ["final_business_identity"]
        }
      });

      if (!businessProfile || !businessProfile.final_business_identity?.actual_niche) {
        throw new Error("فشل في تحليل الموقع بدقة. تأكد من صحة الرابط وأن محتواه واضح.");
      }

      if (businessProfile.final_business_identity.has_conflict && businessProfile.final_business_identity.warning_message) {
        setAnalysisWarning(businessProfile.final_business_identity.warning_message);
      }
      
      finalBusinessIdentity = businessProfile.final_business_identity;

      // المرحلة 2: توليد قائمة أولية واسعة
      setSearchStage("المرحلة 2/3: تجميع قائمة أولية للمنافسين المحتملين...");

      const candidatePrompt = `
        أنت باحث سوق متخصص. بناءً على الهوية التجارية المؤكدة التالية:
        - التخصص: ${finalBusinessIdentity.actual_niche}
        - المنطقة: ${targetRegion}
        
        مهمتك: ابحث في الإنترنت عن 8 شركات **حقيقية** في ${targetRegion} تعمل في نفس التخصص.
        أعطني قائمة بأسماء الشركات ومواقعها الإلكترونية فقط.
        إذا لم تجد أي شركات، أرجع قائمة فارغة.
      `;
      
      const candidateResults = await InvokeLLM({
        prompt: candidatePrompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            candidates: {
              type: "array",
              items: {
                type: "object",
                properties: { 
                  name: { type: "string" }, 
                  url: { type: "string" }
                },
                required: ["name", "url"]
              }
            }
          },
          required: ["candidates"]
        }
      });

      const candidates = candidateResults.candidates || [];
      if (candidates.length === 0) {
        throw new Error(`بعد بحث شامل، لم نتمكن من العثور على شركات تعمل في تخصص '${finalBusinessIdentity.actual_niche}' في منطقة ${targetRegion}. قد يكون نشاطك فريداً جداً أو يحتاج إلى منافس يدوي للمساعدة في تحديد البصمة التجارية بدقة أكبر.`);
      }

      // المرحلة 3: فحص وتدقيق القائمة
      setSearchStage("المرحلة 3/3: فحص وتدقيق القائمة من قبل محلل خبير...");

      const vettingPrompt = `
        أنت محلل أعمال خبير. مهمتك فحص القائمة التالية وتحديد المنافسين **المباشرين فقط** بناءً على الملف التجاري التالي:
        - التخصص المطلوب: ${finalBusinessIdentity.actual_niche}
        - المنطقة: ${targetRegion}
        
        قائمة المرشحين: ${JSON.stringify(candidates, null, 2)}
        
        لكل مرشح، قرر: هل هو منافس مباشر؟ وأعطِ نقاط تطابق من 0-100 مع ذكر سبب مبرر ومختصر.
        كن صارماً جداً.
      `;
      
      const vettingResults = await InvokeLLM({
        prompt: vettingPrompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            vetted_results: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  url: { type: "string" },
                  is_direct_competitor: { type: "boolean" },
                  relevance_score: { type: "number" },
                  justification: { type: "string" }
                },
                required: ["name", "url", "is_direct_competitor", "relevance_score", "justification"]
              }
            }
          },
          required: ["vetted_results"]
        }
      });

      if (!vettingResults.vetted_results) {
        throw new Error("فشل في عملية فحص وتدقيق المنافسين. يرجى المحاولة مرة أخرى.");
      }

      const directCompetitors = (vettingResults.vetted_results || [])
        .filter(c => c.is_direct_competitor === true && c.relevance_score >= 70) // تم تخفيض الحد الأدنى قليلاً لزيادة المرونة
        .sort((a, b) => b.relevance_score - a.relevance_score)
        .map(comp => ({
          ...comp,
          displayName: comp.name,
          shortReason: comp.justification,
          location: targetRegion
        }))
        .slice(0, 6);

      if (directCompetitors.length > 0) {
        setSuggestedCompetitors(directCompetitors);
      } else {
        setError(`بعد فحص دقيق لـ ${candidates.length} شركة محتملة، لم نجد منافسين مباشرين مطابقين بنسبة عالية. قد يكون نشاطك فريداً جداً في ${targetRegion}.`);
      }

    } catch (e) {
      console.error("Failed to discover competitors:", e);
      // استخدام رسالة الخطأ المخصصة من كل مرحلة
      setError(e.message || `حدث خطأ غير متوقع في ${searchStage}. يمكنك إضافة المنافسين يدوياً.`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (url) => {
    setSelectedCompetitors(prev => {
      const isSelected = prev.some(c => c.url === url);
      if (isSelected) {
        return prev.filter(c => c.url !== url);
      } else {
        const competitor = suggestedCompetitors.find(c => c.url === url);
        return [...prev, competitor];
      }
    });
  };

  const handleAddSelected = () => {
    onCompetitorsFound(selectedCompetitors);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl animate-fade-in max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            اكتشاف المنافسين (منهجية محسنة ثلاثية المراحل)
          </CardTitle>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {analysisWarning && (
            <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-orange-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-orange-800 mb-1">تنبيه هام حول التحليل:</h4>
                  <p className="text-sm text-orange-700 leading-relaxed">{analysisWarning}</p>

                </div>
              </div>
            </div>
          )}

          {!hasStartedSearch && (
            <div className="space-y-4 mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                <Label htmlFor="manual-competitor" className="font-semibold text-blue-800">
                  لنتائج أفضل، أدخل رابط منافس مباشر تعرفه (اختياري)
                </Label>
              </div>
              <Input
                id="manual-competitor"
                type="url"
                placeholder="https://known-competitor.com"
                value={manualCompetitorUrl}
                onChange={(e) => setManualCompetitorUrl(e.target.value)}
                disabled={isLoading}
                className="bg-white"
              />
              <p className="text-xs text-blue-600">
                هذا سيساعد الذكاء الاصطناعي على فهم تخصصك الدقيق وإيجاد منافسين أكثر صلة.
              </p>
              <Button 
                onClick={discover}
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={isLoading || !websiteUrl}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    جاري البحث...
                  </div>
                ) : (
                  "ابدأ البحث الذكي عن المنافسين"
                )}
              </Button>
            </div>
          )}

          {isLoading && (
            <div className="flex flex-col items-center justify-center h-48">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-3" />
              <p className="text-gray-600 text-center font-medium">{searchStage}</p>
              <p className="text-xs text-gray-500 mt-2 text-center">
                التحليل الذكي يستغرق وقتاً أطول لضمان الدقة
              </p>
            </div>
          )}
          
          {error && !isLoading && (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <AlertTriangle className="w-12 h-12 text-yellow-500 mb-3" />
              <p className="text-red-600 max-w-md mb-4 leading-relaxed">{error}</p>
              <Button 
                onClick={() => {
                  setHasStartedSearch(false);
                  setError(null);
                  setSuggestedCompetitors([]);
                  setAnalysisWarning(null);
                }}
                variant="outline"
              >
                إعادة المحاولة
              </Button>
            </div>
          )}
          
          {!isLoading && !error && suggestedCompetitors.length > 0 && (
            <div className="space-y-4">
               <div className="space-y-3 max-h-80 overflow-y-auto p-2 border rounded-lg">
                {suggestedCompetitors.map((comp, index) => (
                  <div key={index} className="flex items-start gap-4 p-4 rounded-lg border hover:bg-gray-50 transition-colors">
                    <Checkbox
                      id={`comp-${index}`}
                      onCheckedChange={() => handleSelect(comp.url)}
                      checked={selectedCompetitors.some(c => c.url === comp.url)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <label htmlFor={`comp-${index}`} className="font-semibold text-gray-800 cursor-pointer text-base">
                          {comp.displayName || comp.name}
                        </label>
                        <Badge className="bg-green-100 text-green-700">
                          تطابق {comp.relevance_score}%
                        </Badge>
                      </div>
                      <p className="text-xs text-blue-600 mb-2 font-mono">{comp.url.replace(/https?:\/\//, '')}</p>
                      <p className="text-sm text-gray-700 leading-relaxed mb-2">
                        <strong>سبب التطابق:</strong> {comp.shortReason || comp.justification}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex gap-2">
          {suggestedCompetitors.length > 0 && !isLoading && (
            <Button 
              onClick={handleAddSelected} 
              disabled={selectedCompetitors.length === 0} 
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              إضافة المحدد ({selectedCompetitors.length})
            </Button>
          )}
          <Button variant="outline" onClick={onClose} className="flex-1">
            إغلاق
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}