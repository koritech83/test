import React, { useState, useEffect } from "react";
import { SEOAnalysis } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Target, Clock, TrendingUp, CheckSquare, AlertTriangle, Star } from "lucide-react";

import ImprovementCard from "../components/improvement/ImprovementCard";
import PriorityFilter from "../components/improvement/PriorityFilter";

export default function ImprovementPlan() {
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [priorityFilter, setPriorityFilter] = useState("all");

  useEffect(() => {
    loadAnalyses();
  }, []);

  const loadAnalyses = async () => {
    const data = await SEOAnalysis.list("-created_date");
    const analysesWithPlans = data.filter(
      analysis => analysis.improvement_plan && analysis.improvement_plan.length > 0
    );
    setAnalyses(analysesWithPlans);
    if (analysesWithPlans.length > 0) {
      setSelectedAnalysis(analysesWithPlans[0]);
    }
  };

  const getFilteredImprovements = () => {
    if (!selectedAnalysis?.improvement_plan) return [];
    
    return selectedAnalysis.improvement_plan.filter(item => 
      priorityFilter === "all" || item.priority === priorityFilter
    );
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'عالية':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'متوسطة':
        return <Star className="w-4 h-4 text-yellow-500" />;
      case 'منخفضة':
        return <CheckSquare className="w-4 h-4 text-green-500" />;
      default:
        return <Target className="w-4 h-4 text-blue-500" />;
    }
  };

  const getPriorityStats = () => {
    if (!selectedAnalysis?.improvement_plan) return { عالية: 0, متوسطة: 0, منخفضة: 0 };
    
    return selectedAnalysis.improvement_plan.reduce((acc, item) => {
      acc[item.priority] = (acc[item.priority] || 0) + 1;
      return acc;
    }, {});
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            خطة التحسين الشاملة
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            احصل على توصيات عملية مرتبة حسب الأولوية لتحسين ترتيب موقعك في محركات البحث
          </p>
        </div>

        {analyses.length > 0 && (
          <div className="mb-8">
            <Card className="card-hover">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-3">
                    <Target className="w-6 h-6 text-blue-600" />
                    اختر موقعاً لعرض خطة التحسين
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
            {/* إحصائيات الأولوية */}
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="card-hover">
                <CardContent className="p-6 text-center">
                  <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                  <div className="text-2xl font-bold text-blue-600">
                    {selectedAnalysis.improvement_plan?.length || 0}
                  </div>
                  <div className="text-sm text-gray-600">إجمالي التوصيات</div>
                </CardContent>
              </Card>
              
              {Object.entries(getPriorityStats()).map(([priority, count]) => (
                <Card key={priority} className="card-hover">
                  <CardContent className="p-6 text-center">
                    <div className="flex items-center justify-center mb-3">
                      {getPriorityIcon(priority)}
                    </div>
                    <div className={`text-2xl font-bold ${
                      priority === 'عالية' ? 'text-red-600' :
                      priority === 'متوسطة' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {count}
                    </div>
                    <div className="text-sm text-gray-600">أولوية {priority}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* مرشح الأولوية */}
            <PriorityFilter 
              currentFilter={priorityFilter}
              onFilterChange={setPriorityFilter}
            />

            {/* بطاقات التحسين */}
            <div className="grid gap-6">
              {getFilteredImprovements().map((improvement, index) => (
                <ImprovementCard
                  key={index}
                  improvement={improvement}
                  index={index}
                />
              ))}
            </div>

            {getFilteredImprovements().length === 0 && (
              <Card className="card-hover">
                <CardContent className="p-12 text-center">
                  <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">
                    لا توجد توصيات بهذه الأولوية
                  </h3>
                  <p className="text-gray-500">
                    جرب تغيير فلتر الأولوية لعرض توصيات أخرى
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <Card className="card-hover">
            <CardContent className="p-12 text-center">
              <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                لا توجد خطط تحسين متاحة
              </h3>
              <p className="text-gray-500">
                قم بإجراء تحليل جديد للحصول على خطة تحسين مخصصة
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}