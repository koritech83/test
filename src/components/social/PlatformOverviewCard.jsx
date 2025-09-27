import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Users, Heart, MessageCircle, Eye, BarChart3 } from "lucide-react";

export default function PlatformOverviewCard({ analytics, platform, config }) {
  if (!analytics) return null;

  const basicMetrics = analytics.basic_metrics || {};
  const engagementMetrics = analytics.engagement_metrics || {};
  const Icon = config.icon;

  const getEngagementColor = (rate) => {
    if (rate >= 5) return "text-green-600";
    if (rate >= 2) return "text-yellow-600";
    return "text-red-600";
  };

  const getEngagementBg = (rate) => {
    if (rate >= 5) return "bg-green-50 border-green-200";
    if (rate >= 2) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

  const engagementRate = engagementMetrics.engagement_rate || 0;

  return (
    <Card className={`card-hover border-2 ${config.borderColor}`}>
      <CardHeader className={`bg-gradient-to-r ${config.color} text-white`}>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Icon className="w-6 h-6" />
            <div>
              <h3 className="text-xl font-bold">{config.name}</h3>
              <p className="text-sm opacity-90">@{analytics.platform_username}</p>
            </div>
          </div>
          <Badge className="bg-white/20 text-white border-white/30">
            بيانات حقيقية ✓
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* الإحصائيات الأساسية */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <Users className="w-5 h-5 text-blue-600 mx-auto mb-1" />
            <div className="font-bold text-lg">
              {basicMetrics.followers_count?.toLocaleString('ar') || 0}
            </div>
            <div className="text-xs text-gray-600">متابع</div>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <BarChart3 className="w-5 h-5 text-purple-600 mx-auto mb-1" />
            <div className="font-bold text-lg">
              {basicMetrics.posts_count?.toLocaleString('ar') || 0}
            </div>
            <div className="text-xs text-gray-600">منشور</div>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <Heart className="w-5 h-5 text-red-600 mx-auto mb-1" />
            <div className="font-bold text-lg">
              {Math.round(engagementMetrics.avg_likes || 0).toLocaleString('ar')}
            </div>
            <div className="text-xs text-gray-600">متوسط الإعجاب</div>
          </div>
          
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <MessageCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
            <div className="font-bold text-lg">
              {Math.round(engagementMetrics.avg_comments || 0).toLocaleString('ar')}
            </div>
            <div className="text-xs text-gray-600">متوسط التعليق</div>
          </div>
        </div>

        {/* معدل التفاعل */}
        <div className={`p-4 rounded-xl border-2 ${getEngagementBg(engagementRate)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-5 h-5 ${getEngagementColor(engagementRate)}`} />
              <span className="font-semibold">معدل التفاعل</span>
            </div>
            <span className={`text-xl font-bold ${getEngagementColor(engagementRate)}`}>
              {engagementRate.toFixed(2)}%
            </span>
          </div>
          <Progress value={Math.min(engagementRate * 10, 100)} className="h-3 mb-2" />
          <p className="text-sm text-gray-600">
            {engagementRate >= 5 ? 'ممتاز! معدل تفاعل عالي جداً' :
             engagementRate >= 2 ? 'جيد، يمكن تحسينه' :
             'يحتاج لتحسين كبير'}
          </p>
        </div>

        {/* أفضل المحتوى */}
        {analytics.top_content && analytics.top_content.length > 0 && (
          <div className="mt-6">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              أفضل المحتوى أداءً
            </h4>
            <div className="space-y-2">
              {analytics.top_content.slice(0, 3).map((content, index) => (
                <div key={content.content_id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm truncate flex-1">
                      {content.title || content.description?.substring(0, 50) + '...' || 'محتوى بدون عنوان'}
                    </span>
                    <Badge variant="outline" className="text-xs ml-2">
                      #{index + 1}
                    </Badge>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {content.metrics?.views?.toLocaleString('ar') || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      {content.metrics?.likes?.toLocaleString('ar') || 0}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" />
                      {content.metrics?.comments?.toLocaleString('ar') || 0}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}