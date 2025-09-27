import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Minus, Globe, Zap, Link } from "lucide-react";

export default function CompetitorCard({ competitor, userScore, rank }) {
  const getScoreDifference = () => {
    return competitor.seo_score - userScore;
  };

  const getDifferenceIcon = () => {
    const diff = getScoreDifference();
    if (diff > 5) return <TrendingUp className="w-4 h-4 text-red-500" />;
    if (diff < -5) return <TrendingDown className="w-4 h-4 text-green-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  const getDifferenceColor = () => {
    const diff = getScoreDifference();
    if (diff > 5) return "text-red-600";
    if (diff < -5) return "text-green-600";
    return "text-gray-600";
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card className="card-hover relative overflow-hidden">
      <div className="absolute top-4 right-4">
        <Badge
          variant="outline"
          className={`${
            rank <= 3 
              ? 'bg-yellow-50 text-yellow-700 border-yellow-200'
              : 'bg-gray-50 text-gray-700 border-gray-200'
          }`}
        >
          #{rank}
        </Badge>
      </div>
      
      <CardHeader className="pb-3">
        <CardTitle className="text-lg truncate pr-12">
          {competitor.competitor_url?.replace(/https?:\/\//, '') || 'موقع منافس'}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* النقاط الإجمالية */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <span className="font-medium">نقاط SEO</span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-2xl font-bold ${getScoreColor(competitor.seo_score)}`}>
              {competitor.seo_score}
            </span>
            <div className={`flex items-center gap-1 ${getDifferenceColor()}`}>
              {getDifferenceIcon()}
              <span className="text-sm font-medium">
                {Math.abs(getScoreDifference())}
              </span>
            </div>
          </div>
        </div>
        
        <Progress 
          value={competitor.seo_score} 
          className="h-2"
        />

        {/* التفاصيل */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <Zap className="w-4 h-4 text-blue-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-blue-700">
              {competitor.page_speed || 0}s
            </div>
            <div className="text-xs text-blue-600">سرعة التحميل</div>
          </div>
          
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <Link className="w-4 h-4 text-green-600 mx-auto mb-1" />
            <div className="text-lg font-bold text-green-700">
              {competitor.backlinks?.toLocaleString('ar') || 0}
            </div>
            <div className="text-xs text-green-600">رابط خلفي</div>
          </div>
        </div>

        {/* مقارنة سريعة */}
        <div className="pt-2 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">مقارنة بموقعك:</span>
            <Badge
              variant="outline"
              className={`${
                getScoreDifference() > 0
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : getScoreDifference() < 0
                  ? 'bg-green-50 text-green-700 border-green-200'
                  : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              {getScoreDifference() > 0 
                ? `متقدم بـ ${getScoreDifference()} نقطة`
                : getScoreDifference() < 0
                ? `متأخر بـ ${Math.abs(getScoreDifference())} نقطة`
                : 'متساوي'
              }
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}