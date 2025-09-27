import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, BarChart3, Eye } from "lucide-react";

export default function CrossPlatformComparison({ analytics }) {
  const platforms = Object.keys(analytics);
  
  if (platforms.length < 2) {
    return (
      <Card className="card-hover">
        <CardContent className="p-12 text-center">
          <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            اربط منصتين أو أكثر للمقارنة
          </h3>
          <p className="text-gray-500">
            عندما تربط عدة منصات، ستحصل على مقارنة شاملة للأداء
          </p>
        </CardContent>
      </Card>
    );
  }

  const getMetricValue = (platformData, metric) => {
    if (metric === 'followers') {
      return platformData?.basic_metrics?.followers_count || 0;
    }
    if (metric === 'engagement_rate') {
      return platformData?.engagement_metrics?.engagement_rate || 0;
    }
    if (metric === 'posts') {
      return platformData?.basic_metrics?.posts_count || 0;
    }
    if (metric === 'avg_likes') {
      return platformData?.engagement_metrics?.avg_likes || 0;
    }
    return 0;
  };

  const getMaxValue = (metric) => {
    return Math.max(...platforms.map(platform => getMetricValue(analytics[platform], metric)));
  };

  const metrics = [
    {
      key: 'followers',
      name: 'عدد المتابعين',
      icon: Users,
      format: (value) => value.toLocaleString('ar')
    },
    {
      key: 'engagement_rate', 
      name: 'معدل التفاعل',
      icon: TrendingUp,
      format: (value) => `${value.toFixed(1)}%`
    },
    {
      key: 'posts',
      name: 'عدد المنشورات',
      icon: BarChart3,
      format: (value) => value.toLocaleString('ar')
    },
    {
      key: 'avg_likes',
      name: 'متوسط الإعجابات',
      icon: Eye,
      format: (value) => Math.round(value).toLocaleString('ar')
    }
  ];

  const platformColors = {
    instagram: 'from-pink-500 to-purple-600',
    facebook: 'from-blue-500 to-blue-700',
    youtube: 'from-red-500 to-red-700'
  };

  const platformNames = {
    instagram: 'انستغرام',
    facebook: 'فيسبوك', 
    youtube: 'يوتيوب'
  };

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          مقارنة الأداء بين المنصات
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {metrics.map((metric) => {
          const maxValue = getMaxValue(metric.key);
          const Icon = metric.icon;
          
          return (
            <div key={metric.key} className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Icon className="w-5 h-5 text-gray-600" />
                <h4 className="font-semibold text-lg">{metric.name}</h4>
              </div>
              
              <div className="space-y-3">
                {platforms.map((platform) => {
                  const value = getMetricValue(analytics[platform], metric.key);
                  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0;
                  
                  return (
                    <div key={platform} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge className={`bg-gradient-to-r ${platformColors[platform]} text-white`}>
                            {platformNames[platform]}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            @{analytics[platform]?.platform_username}
                          </span>
                        </div>
                        <span className="font-bold text-lg">
                          {metric.format(value)}
                        </span>
                      </div>
                      <Progress 
                        value={percentage} 
                        className={`h-3 bg-gradient-to-r ${platformColors[platform]}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Performance Summary */}
        <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-4">ملخص الأداء</h4>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h5 className="font-medium text-blue-800 mb-2">أفضل منصة للمتابعين:</h5>
              <p className="text-blue-700">
                {(() => {
                  const bestPlatform = platforms.reduce((best, current) => 
                    getMetricValue(analytics[current], 'followers') > getMetricValue(analytics[best], 'followers') ? current : best
                  );
                  return `${platformNames[bestPlatform]} (${getMetricValue(analytics[bestPlatform], 'followers').toLocaleString('ar')} متابع)`;
                })()}
              </p>
            </div>
            <div>
              <h5 className="font-medium text-blue-800 mb-2">أفضل منصة للتفاعل:</h5>
              <p className="text-blue-700">
                {(() => {
                  const bestPlatform = platforms.reduce((best, current) => 
                    getMetricValue(analytics[current], 'engagement_rate') > getMetricValue(analytics[best], 'engagement_rate') ? current : best
                  );
                  return `${platformNames[bestPlatform]} (${getMetricValue(analytics[bestPlatform], 'engagement_rate').toFixed(1)}% تفاعل)`;
                })()}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}