import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Users, Heart, MessageCircle, Eye, BarChart3 } from "lucide-react";

export default function InstagramAnalyticsCard({ analytics }) {
  if (!analytics) return null;

  const engagementRate = analytics.engagement_rate || 0;
  
  const getEngagementColor = (rate) => {
    if (rate >= 3) return "text-green-600";
    if (rate >= 1) return "text-yellow-600";
    return "text-red-600";
  };

  const getEngagementBg = (rate) => {
    if (rate >= 3) return "bg-green-50 border-green-200";
    if (rate >= 1) return "bg-yellow-50 border-yellow-200";
    return "bg-red-50 border-red-200";
  };

  return (
    <Card className="card-hover border-2 border-pink-100">
      <CardHeader className="bg-gradient-to-r from-pink-600 to-purple-600 text-white">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6" />
            <div>
              <h3 className="text-xl font-bold">التحليلات الحقيقية</h3>
              <p className="text-pink-100 text-sm">@{analytics.instagram_username}</p>
            </div>
          </div>
          <Badge className="bg-white/20 text-white border-white/30">
            بيانات حقيقية ✓
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-6">
        {/* الإحصائيات الأساسية */}
        <div className="grid md:grid-cols-4 gap-6 mb-6">
          <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-200">
            <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-700">
              {analytics.followers_count?.toLocaleString('ar') || 0}
            </div>
            <div className="text-sm text-blue-600">متابع</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-xl border border-purple-200">
            <BarChart3 className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-purple-700">
              {analytics.posts_count?.toLocaleString('ar') || 0}
            </div>
            <div className="text-sm text-purple-600">منشور</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-xl border border-green-200">
            <Heart className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-700">
              {Math.round(analytics.avg_likes_per_post || 0).toLocaleString('ar')}
            </div>
            <div className="text-sm text-green-600">متوسط الإعجابات</div>
          </div>
          
          <div className="text-center p-4 bg-orange-50 rounded-xl border border-orange-200">
            <MessageCircle className="w-6 h-6 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-orange-700">
              {Math.round(analytics.avg_comments_per_post || 0).toLocaleString('ar')}
            </div>
            <div className="text-sm text-orange-600">متوسط التعليقات</div>
          </div>
        </div>

        {/* معدل التفاعل */}
        <div className={`p-4 rounded-xl border-2 ${getEngagementBg(engagementRate)}`}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TrendingUp className={`w-5 h-5 ${getEngagementColor(engagementRate)}`} />
              <span className="font-semibold">معدل التفاعل</span>
            </div>
            <span className={`text-2xl font-bold ${getEngagementColor(engagementRate)}`}>
              {engagementRate.toFixed(2)}%
            </span>
          </div>
          <Progress value={Math.min(engagementRate * 20, 100)} className="h-3 mb-2" />
          <p className="text-sm text-gray-600">
            {engagementRate >= 3 ? 'ممتاز! معدل تفاعل عالي جداً' :
             engagementRate >= 1 ? 'جيد، يمكن تحسينه' :
             'يحتاج لتحسين كبير'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}