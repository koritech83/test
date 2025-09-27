import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lightbulb, TrendingUp, Clock, Hash, Target } from "lucide-react";

export default function UnifiedRecommendations({ analytics }) {
  const platforms = Object.keys(analytics);
  
  if (platforms.length === 0) {
    return (
      <Card className="card-hover">
        <CardContent className="p-12 text-center">
          <Lightbulb className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            لا توجد توصيات متاحة بعد
          </h3>
          <p className="text-gray-500">
            قم بتحليل حساباتك أولاً للحصول على توصيات مخصصة
          </p>
        </CardContent>
      </Card>
    );
  }

  // Generate unified recommendations based on all platforms
  const generateUnifiedRecommendations = () => {
    const recommendations = [];
    
    // Analyze overall engagement rates
    const avgEngagement = platforms.reduce((sum, platform) => {
      return sum + (analytics[platform]?.engagement_metrics?.engagement_rate || 0);
    }, 0) / platforms.length;

    if (avgEngagement < 2) {
      recommendations.push({
        type: 'engagement',
        priority: 'High',
        title: 'تحسين معدل التفاعل العام',
        description: 'معدل التفاعل منخفض على جميع المنصات',
        actions: [
          'انشر محتوى تفاعلي (استطلاعات، أسئلة)',
          'رد على التعليقات بسرعة',
          'استخدم القصص والمحتوى المؤقت',
          'انشر في الأوقات الذهبية لجمهورك'
        ],
        platforms: platforms,
        icon: TrendingUp
      });
    }

    // Cross-platform content strategy
    recommendations.push({
      type: 'content',
      priority: 'Medium',
      title: 'استراتيجية محتوى موحدة',
      description: 'تنسيق المحتوى بين المنصات مع مراعاة خصائص كل منصة',
      actions: [
        'أعد تدوير المحتوى عبر المنصات بتنسيق مناسب',
        'انشئ محتوى طويل لـ YouTube وقصر منه لـ Instagram',
        'استخدم Facebook للمحتوى التعليمي والإخباري',
        'انشر في نفس الوقت على المنصات للتناسق'
      ],
      platforms: platforms,
      icon: Target
    });

    // Hashtag strategy
    if (platforms.includes('instagram')) {
      recommendations.push({
        type: 'hashtags',
        priority: 'Medium', 
        title: 'تحسين استراتيجية الهاشتاجات',
        description: 'تحليل وتحسين الهاشتاجات للوصول لجمهور أوسع',
        actions: [
          'استخدم مزيج من الهاشتاجات الشائعة والمتخصصة',
          'ابحث عن هاشتاجات محلية خاصة بالإمارات',
          'تجنب الهاشتاجات المحظورة أو المفرطة الاستخدام',
          'راقب أداء الهاشتاجات وحدثها شهرياً'
        ],
        platforms: ['instagram'],
        icon: Hash
      });
    }

    // Posting time optimization
    recommendations.push({
      type: 'timing',
      priority: 'Low',
      title: 'تحسين أوقات النشر',
      description: 'تحليل أفضل الأوقات للنشر على كل منصة',
      actions: [
        'اختبر أوقات نشر مختلفة لمدة شهر',
        'راقب معدلات التفاعل في أوقات مختلفة',
        'انشر عندما يكون جمهورك الأساسي نشطاً',
        'استخدم أدوات الجدولة للنشر المنتظم'
      ],
      platforms: platforms,
      icon: Clock
    });

    return recommendations;
  };

  const recommendations = generateUnifiedRecommendations();

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800 border-red-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityText = (priority) => {
    switch (priority) {
      case 'High': return 'عالية';
      case 'Medium': return 'متوسطة';
      case 'Low': return 'منخفضة';
      default: return priority;
    }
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
          <Lightbulb className="w-6 h-6 text-yellow-600" />
          التوصيات الموحدة لجميع المنصات
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {recommendations.map((rec, index) => {
          const Icon = rec.icon;
          
          return (
            <div key={index} className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-50 rounded-lg">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg mb-1">{rec.title}</h4>
                    <p className="text-gray-600 text-sm mb-3">{rec.description}</p>
                    
                    <div className="flex gap-2 mb-3">
                      <Badge className={`${getPriorityColor(rec.priority)} border text-xs`}>
                        أولوية {getPriorityText(rec.priority)}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {rec.platforms.length === platforms.length 
                          ? 'جميع المنصات' 
                          : rec.platforms.map(p => platformNames[p]).join('، ')
                        }
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h5 className="font-medium text-gray-800">خطوات العمل:</h5>
                <ul className="space-y-2">
                  {rec.actions.map((action, actionIndex) => (
                    <li key={actionIndex} className="flex items-start gap-2 text-sm">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}

        {/* Action Center */}
        <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            خطة العمل المقترحة
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
              <span className="text-sm font-medium">الأسبوع الأول: تطبيق التوصيات عالية الأولوية</span>
              <Badge className="bg-red-100 text-red-800 text-xs">عالية</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
              <span className="text-sm font-medium">الأسبوع الثاني: البدء في التوصيات متوسطة الأولوية</span>
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">متوسطة</Badge>
            </div>
            <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
              <span className="text-sm font-medium">الشهر القادم: تنفيذ باقي التحسينات</span>
              <Badge className="bg-green-100 text-green-800 text-xs">منخفضة</Badge>
            </div>
          </div>
          
          <Button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600">
            <Target className="w-4 h-4 ml-2" />
            ابدأ تنفيذ الخطة
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}