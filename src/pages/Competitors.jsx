import React, { useState, useEffect } from "react";
import { SEOAnalysis } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart3, TrendingUp, Globe, Zap, Star, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import CompetitorCard from "../components/competitors/CompetitorCard";
import CompetitorChart from "../components/competitors/CompetitorChart";

export default function Competitors() {
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = async () => {
    const data = await SEOAnalysis.list("-created_date");
    const analysesWithCompetitors = data.filter(
      analysis => analysis.competitor_comparison && analysis.competitor_comparison.length > 0
    );
    setAnalyses(analysesWithCompetitors);
    if (analysesWithCompetitors.length > 0) {
      setSelectedAnalysis(analysesWithCompetitors[0]);
    }
  };

  const getCompetitorRank = (competitors, currentScore) => {
    const sortedScores = [currentScore, ...competitors.map(c => c.seo_score)].sort((a, b) => b - a);
    return sortedScores.indexOf(currentScore) + 1;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            تحليل المنافسين
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            اكتشف موقعك بين المنافسين واعرف نقاط القوة التي تميزك عنهم
          </p>
        </div>

        {analyses.length > 0 && (
          <div className="mb-8">
            <Card className="card-hover">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    <Users className="w-6 h-6 text-blue-600" />
                    اختر تحليل للمقارنة
                  </CardTitle>
                  <Select
                    value={selectedAnalysis?.id || ''}
                    onValueChange={(value) => {
                      const analysis = analyses.find(a => a.id === value);
                      setSelectedAnalysis(analysis);
                    }}
                  >
                    <SelectTrigger className="w-80">
                      <SelectValue placeholder="اختر موقعاً" />
                    </SelectTrigger>
                    <SelectContent>
                      {analyses.map((analysis) => (
                        <SelectItem key={analysis.id} value={analysis.id}>
                          {analysis.website_url?.replace(/https?:\/\//, '')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
            </Card>
          </div>
        )}

        {selectedAnalysis ? (
          <div className="space-y-8">
            {/* نظرة عامة على الترتيب */}
            <Card className="card-hover bg-gradient-to-l from-blue-600 to-blue-700 text-white">
              <CardContent className="p-8">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <Star className="w-8 h-8" />
                    <h2 className="text-3xl font-bold">
                      ترتيبك: #{getCompetitorRank(
                        selectedAnalysis.competitor_comparison || [],
                        selectedAnalysis.seo_score || 0
                      )}
                    </h2>
                  </div>
                  <p className="text-xl text-blue-100 mb-6">
                    من أصل {(selectedAnalysis.competitor_comparison?.length || 0) + 1} مواقع
                  </p>
                  <div className="grid md:grid-cols-3 gap-6 text-center">
                    <div className="bg-white/10 rounded-xl p-4">
                      <TrendingUp className="w-6 h-6 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{selectedAnalysis.seo_score || 0}</div>
                      <div className="text-sm text-blue-200">نقاط SEO</div>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4">
                      <Zap className="w-6 h-6 mx-auto mb-2" />
                      <div className="text-2xl font-bold">{selectedAnalysis.page_speed || 0}s</div>
                      <div className="text-sm text-blue-200">سرعة التحميل</div>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4">
                      <Globe className="w-6 h-6 mx-auto mb-2" />
                      <div className="text-2xl font-bold">
                        {selectedAnalysis.backlinks_count?.toLocaleString('ar') || 0}
                      </div>
                      <div className="text-sm text-blue-200">رابط خلفي</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* الرسم البياني المقارن */}
            <CompetitorChart analysis={selectedAnalysis} />

            {/* بطاقات المنافسين */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedAnalysis.competitor_comparison?.map((competitor, index) => (
                <CompetitorCard
                  key={index}
                  competitor={competitor}
                  userScore={selectedAnalysis.seo_score || 0}
                  rank={index + 2}
                />
              ))}
            </div>
          </div>
        ) : (
          <Card className="card-hover">
            <CardContent className="p-12 text-center">
              <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                لا توجد مقارنات متاحة
              </h3>
              <p className="text-gray-500">
                قم بإجراء تحليل جديد مع إضافة مواقع منافسة للحصول على مقارنة شاملة
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}