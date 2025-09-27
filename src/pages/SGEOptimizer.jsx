
import React, { useState, useEffect } from "react";
import { SEOAnalysis } from "@/api/entities";
import { InvokeLLM, SendEmail } from "@/api/integrations"; // Added SendEmail
import { User } from "@/api/entities"; // Added User import
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useLocation } from "react-router-dom";
import {
  Bot,
  MessageSquare,
  Search,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Download,
  Copy,
  FileText,
  Target,
  Lightbulb,
  Globe,
  Star,
  TrendingUp,
  Hash,
  Sparkles,
  Code,
  Eye,
  Send, // Added Send icon
  RefreshCw // Added RefreshCw icon
} from "lucide-react";

export default function SGEOptimizer() {
  const location = useLocation();
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [sgeAnalysis, setSgeAnalysis] = useState(null);
  const [keywordsFromResearch, setKeywordsFromResearch] = useState(null);
  const [user, setUser] = useState(null); // New state for user
  const [isSendingEmail, setIsSendingEmail] = useState(false); // New state for email sending

  // استقبال الكلمات المفتاحية من صفحة البحث
  useEffect(() => {
    if (location.state && location.state.keywordsData) {
      setKeywordsFromResearch(location.state.keywordsData);
    }
    // A placeholder for user loading logic, assuming it might be implemented elsewhere or comes from context
    // For this implementation, user will remain null unless explicitly set by other means.
    // setUser(someUserContextOrData); 
  }, [location]);

  const handleSGEOptimization = async () => {
    if (!websiteUrl.trim()) {
      alert('يرجى إدخال رابط موقعك');
      return;
    }

    setIsAnalyzing(true);
    
    try {
      // بناء البرومت الذكي باستخدام الكلمات المفتاحية المستلمة
      let keywordsContext = "";
      if (keywordsFromResearch) {
        const keywordsList = keywordsFromResearch.keywords.map(kw => 
          `- ${kw.keyword} ${kw.keyword_ar ? `(${kw.keyword_ar})` : ''} - حجم البحث: ${kw.search_volume || 'غير محدد'} - المنافسة: ${kw.competition}`
        ).join('\n');
        
        keywordsContext = `
        **الكلمات المفتاحية المستهدفة (من البحث المتقدم):**
        النشاط التجاري: ${keywordsFromResearch.activity}
        المنطقة المستهدفة: ${keywordsFromResearch.target_region}
        اللغة المستهدفة: ${keywordsFromResearch.target_language}
        
        الكلمات المفتاحية المحددة:
        ${keywordsList}
        `;
      }

      const prompt = `
        أنت خبير SGE (Search Generative Experience) وتحسين المواقع للذكاء الاصطناعي.
        
        **المهمة:** تحليل الموقع ${websiteUrl} وتطويره ليصبح مثالياً للظهور في إجابات Google SGE.
        
        ${keywordsContext}
        
        **التحليل المطلوب:**
        
        1. **تحليل SGE الشامل:**
           - قابلية الاقتباس: مدى سهولة اقتباس محتوى الموقع في إجابات SGE
           - جودة البيانات المنظمة (Schema) الحالية
           - توافق المحتوى مع أسئلة المستخدمين الشائعة
           - تقييم الأسئلة والأجوبة الموجودة
        
        2. **محاكاة إجابات SGE:**
           - كيف سيظهر الموقع حالياً في إجابات SGE؟
           - ما هي الأسئلة التي قد يجيب عليها SGE باستخدام محتوى هذا الموقع؟
           ${keywordsFromResearch ? '- كيف يمكن استغلال الكلمات المفتاحية المحددة للظهور في المزيد من إجابات SGE؟' : ''}
        
        3. **خطة التطوير الذكية:**
           - محتوى جديد مقترح (فقرات قابلة للاقتباس)
           - Schema Markup محسن يشمل الكلمات المفتاحية المستهدفة
           - تحسينات على المحتوى الحالي
           - اقتراحات لصفحات FAQ محسنة لـ SGE
           - استراتيجية المحتوى التفاعلي (قوائم، جداول، إحصائيات)
        
        4. **الأكواد الجاهزة:**
           - JSON-LD Schema Markup كامل
           - HTML مُحسّن للمحتوى القابل للاقتباس
           - Meta Tags محسنة لـ SGE
           - Structured Data للأسئلة والأجوبة
        
        5. **تحليل المنافسة في SGE:**
           - كيف يظهر المنافسون في إجابات SGE؟
           - الفرص المتاحة للتفوق عليهم
        
        **يرجى التركيز على الحلول العملية والقابلة للتطبيق فوراً.**
      `;

      const response = await InvokeLLM({
        prompt: prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            current_sge_readiness: {
              type: "object",
              properties: {
                quotability_score: { type: "number", description: "نقاط قابلية الاقتباس من 0-100" },
                schema_quality_score: { type: "number", description: "نقاط جودة البيانات المنظمة من 0-100" },
                content_structure_score: { type: "number", description: "نقاط هيكلة المحتوى من 0-100" },
                faq_optimization_score: { type: "number", description: "نقاط تحسين الأسئلة والأجوبة من 0-100" },
                overall_sge_score: { type: "number", description: "النقاط الإجمالية لـ SGE من 0-100" }
              }
            },
            sge_simulation: {
              type: "object",
              properties: {
                current_sge_responses: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      question: { type: "string", description: "السؤال الذي قد يطرحه المستخدم" },
                      simulated_answer: { type: "string", description: "الإجابة المحاكاة من SGE" },
                      source_content: { type: "string", description: "المحتوى من الموقع المستخدم في الإجابة" },
                      confidence_level: { type: "string", description: "مستوى الثقة في ظهور هذه الإجابة" }
                    }
                  }
                },
                keyword_opportunities: {
                  type: "array",
                  items: {
                    type: "object", 
                    properties: {
                      keyword: { type: "string" },
                      potential_questions: { type: "array", items: { type: "string" } },
                      suggested_content: { type: "string" },
                      sge_potential: { type: "string" }
                    }
                  }
                }
              }
            },
            optimization_plan: {
              type: "object",
              properties: {
                immediate_improvements: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      description: { type: "string" },
                      impact_level: { type: "string", enum: ["عالي", "متوسط", "منخفض"] },
                      implementation_time: { type: "string" },
                      code_example: { type: "string" },
                      expected_result: { type: "string" }
                    }
                  }
                },
                content_recommendations: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      content_type: { type: "string" },
                      title: { type: "string" },
                      suggested_content: { type: "string" },
                      target_keywords: { type: "array", items: { type: "string" } },
                      sge_optimization_tips: { type: "string" }
                    }
                  }
                },
                schema_improvements: {
                  type: "object",
                  properties: {
                    current_schema_issues: { type: "array", items: { type: "string" } },
                    recommended_schema_types: { type: "array", items: { type: "string" } },
                    complete_schema_code: { type: "string", description: "كود JSON-LD كامل" },
                    implementation_guide: { type: "string" }
                  }
                }
              }
            },
            competitor_sge_analysis: {
              type: "object",
              properties: {
                competitor_advantages: { type: "array", items: { type: "string" } },
                opportunities_to_exploit: { type: "array", items: { type: "string" } },
                recommended_differentiation: { type: "string" }
              }
            },
            success_metrics: {
              type: "object",
              properties: {
                kpis_to_track: { type: "array", items: { type: "string" } },
                expected_timeline: { type: "string" },
                success_indicators: { type: "array", items: { type: "string" } }
              }
            }
          }
        }
      });

      setSgeAnalysis(response);

    } catch (error) {
      console.error("خطأ في تحليل SGE:", error);
      alert("حدث خطأ أثناء تحليل SGE. يرجى المحاولة مرة أخرى.");
    }
    
    setIsAnalyzing(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('تم نسخ المحتوى إلى الحافظة!');
  };

  // Function to generate the report in Markdown format
  const generateReportAsMarkdown = () => {
    if (!sgeAnalysis) return "";

    let md = `# تقرير تحسين Google SGE للموقع: ${websiteUrl}\n\n`;

    // 1. Current SGE Readiness
    if (sgeAnalysis.current_sge_readiness) {
      md += `## 📊 تقييم استعداد SGE الحالي\n\n`;
      md += `- **النقاط الإجمالية:** ${sgeAnalysis.current_sge_readiness.overall_sge_score || 0}/100\n`;
      md += `- **قابلية الاقتباس:** ${sgeAnalysis.current_sge_readiness.quotability_score || 0}/100\n`;
      md += `- **جودة البيانات المنظمة (Schema):** ${sgeAnalysis.current_sge_readiness.schema_quality_score || 0}/100\n`;
      md += `- **هيكلة المحتوى:** ${sgeAnalysis.current_sge_readiness.content_structure_score || 0}/100\n`;
      md += `- **تحسين الأسئلة والأجوبة (FAQ):** ${sgeAnalysis.current_sge_readiness.faq_optimization_score || 0}/100\n\n`;
    }

    // 2. SGE Simulation
    if (sgeAnalysis.sge_simulation?.current_sge_responses?.length > 0) {
      md += `## 🤖 محاكاة إجابات SGE لموقعك\n\n`;
      sgeAnalysis.sge_simulation.current_sge_responses.forEach((response, index) => {
        md += `### ${index + 1}. سؤال: ${response.question}\n`;
        md += `- **الإجابة المحاكاة:** "${response.simulated_answer}"\n`;
        md += `- **المحتوى المستخدم:** ${response.source_content}\n`;
        md += `- **احتمالية الظهور:** ${response.confidence_level}\n\n`;
      });
    }

    if (sgeAnalysis.sge_simulation?.keyword_opportunities?.length > 0) {
      md += `## 🎯 فرص الكلمات المفتاحية في SGE\n\n`;
      sgeAnalysis.sge_simulation.keyword_opportunities.forEach((opp, index) => {
        md += `### ${index + 1}. الكلمة المفتاحية: ${opp.keyword}\n`;
        md += `- **الأسئلة المحتملة:** ${opp.potential_questions?.join(', ') || 'لا يوجد'}\n`;
        md += `- **المحتوى المقترح:** ${opp.suggested_content || 'لا يوجد'}\n`;
        md += `- **إمكانات SGE:** ${opp.sge_potential || 'غير محدد'}\n\n`;
      });
    }

    // 3. Optimization Plan
    if (sgeAnalysis.optimization_plan) {
      md += `## 🚀 خطة التطوير الذكية\n\n`;

      if (sgeAnalysis.optimization_plan.immediate_improvements?.length > 0) {
        md += `### تحسينات فورية\n\n`;
        sgeAnalysis.optimization_plan.immediate_improvements.forEach((improvement, index) => {
          md += `#### ${index + 1}. ${improvement.title}\n`;
          md += `- **الوصف:** ${improvement.description}\n`;
          md += `- **مستوى التأثير:** ${improvement.impact_level}\n`;
          md += `- **وقت التطبيق:** ${improvement.implementation_time}\n`;
          md += `- **النتيجة المتوقعة:** ${improvement.expected_result}\n`;
          if (improvement.code_example) {
            md += `\`\`\`\n${improvement.code_example}\n\`\`\`\n`;
          }
          md += `\n`;
        });
      }

      if (sgeAnalysis.optimization_plan.schema_improvements) {
        md += `### تحسينات Schema Markup\n\n`;
        const schema = sgeAnalysis.optimization_plan.schema_improvements;
        if (schema.current_schema_issues?.length > 0) {
          md += `- **المشاكل الحالية في Schema:** ${schema.current_schema_issues.join(', ')}\n`;
        }
        md += `- **دليل التطبيق:** ${schema.implementation_guide || 'لا يوجد'}\n`;
        if (schema.complete_schema_code) {
          md += `\`\`\`json\n${schema.complete_schema_code}\n\`\`\`\n`;
        }
        md += `\n`;
      }

      if (sgeAnalysis.optimization_plan.content_recommendations?.length > 0) {
        md += `### توصيات المحتوى\n\n`;
        sgeAnalysis.optimization_plan.content_recommendations.forEach((rec, index) => {
          md += `#### ${index + 1}. ${rec.title} (${rec.content_type})\n`;
          md += `- **المحتوى المقترح:** ${rec.suggested_content}\n`;
          md += `- **الكلمات المفتاحية المستهدفة:** ${rec.target_keywords?.join(', ') || 'لا يوجد'}\n`;
          md += `- **نصائح تحسين SGE:** ${rec.sge_optimization_tips}\n\n`;
        });
      }
    }

    // 4. Competitor SGE Analysis
    if (sgeAnalysis.competitor_sge_analysis) {
      md += `## 📈 تحليل المنافسة في SGE\n\n`;
      const comp = sgeAnalysis.competitor_sge_analysis;
      if (comp.competitor_advantages?.length > 0) {
        md += `- **مزايا المنافسين حالياً:** ${comp.competitor_advantages.join(', ')}\n`;
      }
      if (comp.opportunities_to_exploit?.length > 0) {
        md += `- **الفرص المتاحة للاستغلال:** ${comp.opportunities_to_exploit.join(', ')}\n`;
      }
      if (comp.recommended_differentiation) {
        md += `- **استراتيجية التميز المقترحة:** ${comp.recommended_differentiation}\n`;
      }
      md += `\n`;
    }

    // 5. Success Metrics
    if (sgeAnalysis.success_metrics) {
      md += `## ✅ مؤشرات النجاح والمتابعة\n\n`;
      const metrics = sgeAnalysis.success_metrics;
      if (metrics.kpis_to_track?.length > 0) {
        md += `- **مؤشرات الأداء للمتابعة (KPIs):** ${metrics.kpis_to_track.join(', ')}\n`;
      }
      if (metrics.success_indicators?.length > 0) {
        md += `- **علامات النجاح المتوقعة:** ${metrics.success_indicators.join(', ')}\n`;
      }
      if (metrics.expected_timeline) {
        md += `- **الإطار الزمني المتوقع:** ${metrics.expected_timeline}\n`;
      }
      md += `\n`;
    }

    md += `---
تم إنشاء هذا التقرير تلقائيًا بواسطة محسن SGE الذكي.
`;

    return md;
  };

  const handleDownloadReport = () => {
    const markdownContent = generateReportAsMarkdown();
    if (!markdownContent) {
      alert("لا توجد بيانات لتحميلها. يرجى إجراء التحليل أولاً.");
      return;
    }

    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SGE-Analysis-Report-${websiteUrl.replace(/[^a-zA-Z0-9]/g, '_')}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleShareWithDeveloper = async () => {
    const developerEmail = prompt('أدخل بريد المطور الإلكتروني:');
    if (!developerEmail) return;

    // التحقق من صحة الإيميل
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(developerEmail)) {
      alert('يرجى إدخال بريد إلكتروني صحيح');
      return;
    }
    
    const reportContentMarkdown = generateReportAsMarkdown();
    if (!reportContentMarkdown) {
      alert("لا توجد بيانات لمشاركتها. يرجى إجراء التحليل أولاً.");
      return;
    }

    // Simple text formatting for email body, converting markdown to plain text paragraphs.
    const emailBody = reportContentMarkdown
      .replace(/^(#+)\s*(.*)$/gm, (match, p1, p2) => '\n' + p2.toUpperCase() + '\n') // Headings
      .replace(/^- (.*)$/gm, (match, p1) => `* ${p1}\n`) // Lists
      .replace(/```.*?```/gs, '`[محتوى الكود]`') // Replace code blocks with a placeholder
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
      .replace(/_(.*?)_/g, '$1') // Remove italic markdown
      .replace(/[\n]{2,}/g, '\n\n') // Normalize multiple newlines
      .trim();

    setIsSendingEmail(true);
    try {
      const result = await SendEmail({
        to: developerEmail,
        from_name: 'محلل SEO الخليجي', // Updated from outline
        subject: `خطة تحسين SGE لموقعك: ${websiteUrl}`, 
        body: `
          مرحباً،

          تم إعداد تقرير تحسين تجربة البحث التوليدية (SGE) التالي للمراجعة والتنفيذ لموقع ${websiteUrl}.
          
          ${emailBody}
          
          ---
          شكراً،
          ${user?.full_name || 'فريق العمل'}
          
          *ملاحظة: هذا التقرير تم إنشاؤه آلياً وقد يتطلب مراجعة بشرية قبل التطبيق.*
        `
      });

      // التحقق من نجاح الإرسال
      if (result && (result.success !== false)) {
        alert(`تم إرسال التقرير بنجاح إلى ${developerEmail}`);
      } else {
        throw new Error(result?.error || 'فشل في إرسال البريد الإلكتروني');
      }

    } catch (error) {
      console.error('خطأ في إرسال البريد:', error);
      alert(`حدث خطأ في إرسال البريد الإلكتروني: ${error.message || 'خطأ غير محدد'}`);
    } finally {
      setIsSendingEmail(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{
            background: 'linear-gradient(135deg, #8B5CF6, #06B6D4)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent'
          }}>
            محسن SGE الذكي
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            استخدم الذكاء الاصطناعي لتطوير موقعك ليظهر بقوة في إجابات Google SGE الجديدة
          </p>
        </div>

        {/* عرض الكلمات المفتاحية المستلمة */}
        {keywordsFromResearch && (
          <Card className="mb-8 border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-purple-800">
                <Sparkles className="w-6 h-6" />
                الكلمات المفتاحية المستلمة من البحث
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">معلومات النشاط:</h4>
                  <div className="space-y-2 text-sm">
                    <p><strong>النشاط:</strong> {keywordsFromResearch.activity}</p>
                    <p><strong>المنطقة:</strong> {keywordsFromResearch.target_region}</p>
                    <p><strong>اللغة:</strong> {keywordsFromResearch.target_language}</p>
                    <p><strong>عدد الكلمات:</strong> {keywordsFromResearch.keywords.length} كلمة مفتاحية</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">نماذج من الكلمات المستهدفة:</h4>
                  <div className="flex flex-wrap gap-2">
                    {keywordsFromResearch.keywords.slice(0, 6).map((kw, index) => (
                      <Badge key={index} variant="outline" className="bg-purple-100 text-purple-800">
                        <Hash className="w-3 h-3 mr-1" />
                        {kw.keyword}
                      </Badge>
                    ))}
                    {keywordsFromResearch.keywords.length > 6 && (
                      <Badge variant="outline" className="bg-gray-100 text-gray-600">
                        +{keywordsFromResearch.keywords.length - 6} المزيد
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* نموذج إدخال الموقع */}
        <Card className="mb-8 border-2 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-3 text-blue-800">
              <Globe className="w-6 h-6" />
              ابدأ تحليل وتطوير SGE لموقعك
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="website" className="text-sm font-semibold text-gray-700">
                رابط موقعك الإلكتروني *
              </Label>
              <Input
                id="website"
                type="url"
                placeholder="https://example.com"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="h-12 text-lg mt-2"
              />
            </div>
            
            <Button
              onClick={handleSGEOptimization}
              disabled={isAnalyzing || !websiteUrl.trim()}
              className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-purple-600 to-blue-600"
            >
              {isAnalyzing ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  جاري التحليل الذكي لـ SGE...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5" />
                  {keywordsFromResearch ? 'تطوير الموقع للـ SGE باستخدام الكلمات المحددة' : 'بدء تحليل وتطوير SGE'}
                </div>
              )}
            </Button>
            
            {keywordsFromResearch && (
              <p className="text-xs text-purple-700 bg-purple-100 p-2 rounded-lg">
                ✨ سيتم استخدام الكلمات المفتاحية المحددة مسبقاً لتخصيص التحليل والتطوير
              </p>
            )}
          </CardContent>
        </Card>

        {/* نتائج التحليل */}
        {sgeAnalysis && (
          <div className="space-y-8">
            
            {/* نظرة عامة على النقاط */}
            <Card className="border-2 border-green-200 bg-gradient-to-r from-green-50 to-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-green-800">
                  <Star className="w-6 h-6" />
                  تقييم استعداد SGE الحالي
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-green-600 mb-2">
                      {sgeAnalysis.current_sge_readiness?.overall_sge_score || 0}/100
                    </div>
                    <div className="text-sm text-gray-600">النقاط الإجمالية</div>
                    <Progress value={sgeAnalysis.current_sge_readiness?.overall_sge_score || 0} className="mt-2" />
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-blue-600 mb-2">
                      {sgeAnalysis.current_sge_readiness?.quotability_score || 0}/100
                    </div>
                    <div className="text-sm text-gray-600">قابلية الاقتباس</div>
                    <Progress value={sgeAnalysis.current_sge_readiness?.quotability_score || 0} className="mt-2" />
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 mb-2">
                      {sgeAnalysis.current_sge_readiness?.schema_quality_score || 0}/100
                    </div>
                    <div className="text-sm text-gray-600">جودة البيانات المنظمة</div>
                    <Progress value={sgeAnalysis.current_sge_readiness?.schema_quality_score || 0} className="mt-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* محاكاة إجابات SGE */}
            {sgeAnalysis.sge_simulation?.current_sge_responses && (
              <Card className="border-2 border-blue-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-blue-800">
                    <MessageSquare className="w-6 h-6" />
                    محاكاة إجابات SGE لموقعك
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sgeAnalysis.sge_simulation.current_sge_responses.map((response, index) => (
                    <div key={index} className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-start gap-3">
                        <Bot className="w-6 h-6 text-blue-600 mt-1" />
                        <div className="flex-1">
                          <h5 className="font-semibold text-blue-900 mb-2">{response.question}</h5>
                          <p className="text-gray-700 italic mb-3">"{response.simulated_answer}"</p>
                          <div className="text-xs text-blue-600 bg-white p-2 rounded border">
                            <strong>المصدر:</strong> {response.source_content}
                          </div>
                          <Badge className={`mt-2 ${
                            response.confidence_level === 'عالي' ? 'bg-green-100 text-green-800' :
                            response.confidence_level === 'متوسط' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            احتمالية الظهور: {response.confidence_level}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* فرص الكلمات المفتاحية */}
            {sgeAnalysis.sge_simulation?.keyword_opportunities && (
              <Card className="border-2 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-purple-800">
                    <Target className="w-6 h-6" />
                    فرص الكلمات المفتاحية في SGE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sgeAnalysis.sge_simulation.keyword_opportunities.map((opp, index) => (
                    <div key={index} className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="flex items-center gap-2 mb-3">
                        <Hash className="w-4 h-4 text-purple-600" />
                        <span className="font-semibold text-purple-900">{opp.keyword}</span>
                        <Badge className="bg-purple-100 text-purple-800 text-xs">
                          {opp.sge_potential}
                        </Badge>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <h6 className="font-medium text-gray-700 mb-1">الأسئلة المحتملة:</h6>
                          <ul className="text-sm text-gray-600 list-disc list-inside">
                            {opp.potential_questions.map((question, qIndex) => (
                              <li key={qIndex}>{question}</li>
                            ))}
                          </ul>
                        </div>
                        
                        <div>
                          <h6 className="font-medium text-gray-700 mb-1">المحتوى المقترح:</h6>
                          <p className="text-sm text-gray-600 bg-white p-3 rounded border">
                            {opp.suggested_content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* خطة التحسينات الفورية */}
            {sgeAnalysis.optimization_plan?.immediate_improvements && (
              <Card className="border-2 border-orange-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-orange-800">
                    <Zap className="w-6 h-6" />
                    التحسينات الفورية المطلوبة
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {sgeAnalysis.optimization_plan.immediate_improvements.map((improvement, index) => (
                    <div key={index} className="border border-orange-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-semibold text-gray-900">{improvement.title}</h5>
                        <div className="flex items-center gap-2">
                          <Badge className={`${
                            improvement.impact_level === 'عالي' ? 'bg-red-100 text-red-800' :
                            improvement.impact_level === 'متوسط' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            تأثير {improvement.impact_level}
                          </Badge>
                          <Badge variant="outline" className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {improvement.implementation_time}
                          </Badge>
                        </div>
                      </div>
                      
                      <p className="text-gray-700 mb-4">{improvement.description}</p>
                      
                      {improvement.code_example && (
                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-2">
                            <h6 className="font-medium text-gray-700">الكود المطلوب:</h6>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => copyToClipboard(improvement.code_example)}
                            >
                              <Copy className="w-3 h-3 ml-1" />
                              نسخ
                            </Button>
                          </div>
                          <pre className="bg-gray-900 text-green-400 p-3 rounded text-sm overflow-x-auto">
                            <code>{improvement.code_example}</code>
                          </pre>
                        </div>
                      )}
                      
                      <div className="bg-green-50 p-3 rounded border border-green-200">
                        <p className="text-sm text-green-800">
                          <strong>النتيجة المتوقعة:</strong> {improvement.expected_result}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Schema Markup المحسن */}
            {sgeAnalysis.optimization_plan?.schema_improvements?.complete_schema_code && (
              <Card className="border-2 border-indigo-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-indigo-800">
                    <Code className="w-6 h-6" />
                    Schema Markup المحسن لـ SGE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sgeAnalysis.optimization_plan.schema_improvements.current_schema_issues && (
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <h6 className="font-medium text-red-800 mb-2">المشاكل الحالية في Schema:</h6>
                      <ul className="text-sm text-red-700 list-disc list-inside">
                        {sgeAnalysis.optimization_plan.schema_improvements.current_schema_issues.map((issue, index) => (
                          <li key={index}>{issue}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h6 className="font-medium text-gray-700">كود JSON-LD الكامل المحسن:</h6>
                      <Button 
                        variant="outline"
                        onClick={() => copyToClipboard(sgeAnalysis.optimization_plan.schema_improvements.complete_schema_code)}
                      >
                        <Copy className="w-4 h-4 ml-1" />
                        نسخ Schema
                      </Button>
                    </div>
                    <pre className="bg-gray-900 text-yellow-400 p-4 rounded text-sm overflow-x-auto max-h-96">
                      <code>{sgeAnalysis.optimization_plan.schema_improvements.complete_schema_code}</code>
                    </pre>
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h6 className="font-medium text-blue-800 mb-2">دليل التطبيق:</h6>
                    <p className="text-sm text-blue-700">
                      {sgeAnalysis.optimization_plan.schema_improvements.implementation_guide}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* توصيات المحتوى */}
            {sgeAnalysis.optimization_plan?.content_recommendations && (
              <Card className="border-2 border-teal-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-teal-800">
                    <FileText className="w-6 h-6" />
                    توصيات المحتوى المحسن لـ SGE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {sgeAnalysis.optimization_plan.content_recommendations.map((rec, index) => (
                    <div key={index} className="bg-teal-50 p-4 rounded-lg border border-teal-200">
                      <div className="flex items-center gap-2 mb-3">
                        <Badge className="bg-teal-100 text-teal-800">
                          {rec.content_type}
                        </Badge>
                        <h5 className="font-semibold text-teal-900">{rec.title}</h5>
                      </div>
                      
                      <p className="text-gray-700 mb-4">{rec.suggested_content}</p>
                      
                      {rec.target_keywords && rec.target_keywords.length > 0 && (
                        <div className="mb-3">
                          <h6 className="font-medium text-gray-700 mb-2">الكلمات المفتاحية المستهدفة:</h6>
                          <div className="flex flex-wrap gap-2">
                            {rec.target_keywords.map((keyword, kIndex) => (
                              <Badge key={kIndex} variant="outline" className="bg-white text-teal-700">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="bg-white p-3 rounded border border-teal-200">
                        <h6 className="font-medium text-teal-800 mb-1">نصائح تحسين SGE:</h6>
                        <p className="text-sm text-teal-700">{rec.sge_optimization_tips}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* تحليل المنافسة */}
            {sgeAnalysis.competitor_sge_analysis && (
              <Card className="border-2 border-gray-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-gray-800">
                    <TrendingUp className="w-6 h-6" />
                    تحليل المنافسة في SGE
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sgeAnalysis.competitor_sge_analysis.competitor_advantages && (
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <h6 className="font-medium text-red-800 mb-2">مزايا المنافسين حالياً:</h6>
                      <ul className="text-sm text-red-700 list-disc list-inside">
                        {sgeAnalysis.competitor_sge_analysis.competitor_advantages.map((advantage, index) => (
                          <li key={index}>{advantage}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {sgeAnalysis.competitor_sge_analysis.opportunities_to_exploit && (
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h6 className="font-medium text-green-800 mb-2">الفرص المتاحة للاستغلال:</h6>
                      <ul className="text-sm text-green-700 list-disc list-inside">
                        {sgeAnalysis.competitor_sge_analysis.opportunities_to_exploit.map((opportunity, index) => (
                          <li key={index}>{opportunity}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {sgeAnalysis.competitor_sge_analysis.recommended_differentiation && (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h6 className="font-medium text-blue-800 mb-2">استراتيجية التميز المقترحة:</h6>
                      <p className="text-sm text-blue-700">
                        {sgeAnalysis.competitor_sge_analysis.recommended_differentiation}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* مؤشرات النجاح */}
            {sgeAnalysis.success_metrics && (
              <Card className="border-2 border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-green-800">
                    <CheckCircle2 className="w-6 h-6" />
                    مؤشرات النجاح والمتابعة
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-6">
                    {sgeAnalysis.success_metrics.kpis_to_track && (
                      <div>
                        <h6 className="font-medium text-gray-700 mb-2">مؤشرات الأداء للمتابعة:</h6>
                        <ul className="text-sm text-gray-600 list-disc list-inside">
                          {sgeAnalysis.success_metrics.kpis_to_track.map((kpi, index) => (
                            <li key={index}>{kpi}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    
                    {sgeAnalysis.success_metrics.success_indicators && (
                      <div>
                        <h6 className="font-medium text-gray-700 mb-2">علامات النجاح المتوقعة:</h6>
                        <ul className="text-sm text-gray-600 list-disc list-inside">
                          {sgeAnalysis.success_metrics.success_indicators.map((indicator, index) => (
                            <li key={index}>{indicator}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  
                  {sgeAnalysis.success_metrics.expected_timeline && (
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h6 className="font-medium text-green-800 mb-1">الإطار الزمني المتوقع:</h6>
                      <p className="text-sm text-green-700">{sgeAnalysis.success_metrics.expected_timeline}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* رسالة ختامية و أزرار الإجراءات */}
        {sgeAnalysis && (
          <Card className="border-2 border-purple-200 bg-gradient-to-r from-purple-50 to-blue-50 mt-8">
            <CardContent className="p-8 text-center">
              <Bot className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-purple-800 mb-4">
                🎉 تم إنشاء خطة SGE المخصصة لموقعك!
              </h3>
              <p className="text-purple-700 mb-6 max-w-2xl mx-auto">
                {keywordsFromResearch ? 
                  `تم استخدام ${keywordsFromResearch.keywords.length} كلمة مفتاحية مُحددة لتخصيص التحليل والتوصيات. ` : ''
                }
                يمكنك الآن البدء في تطبيق التحسينات المقترحة لتحسين ظهور موقعك في إجابات Google SGE.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button 
                  onClick={handleDownloadReport} 
                  className="bg-purple-600 hover:bg-purple-700"
                >
                  <Download className="w-4 h-4 ml-2" />
                  تحميل التقرير كاملاً (Markdown)
                </Button>
                <Button 
                  onClick={handleShareWithDeveloper} 
                  variant="outline" 
                  className="border-purple-300 text-purple-700 hover:bg-purple-100"
                  disabled={isSendingEmail}
                >
                  {isSendingEmail ? (
                      <>
                        <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                        جاري الإرسال...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 ml-2" />
                        مشاركة مع المطور
                      </>
                    )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

      </div>
    </div>
  );
}
