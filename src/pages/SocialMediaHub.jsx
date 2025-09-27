
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { SocialMediaConnection } from "@/api/entities";
import { SocialMediaAnalytics } from "@/api/entities";
import { InvokeLLM } from "@/api/integrations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Instagram, 
  Facebook, 
  Youtube, 
  TrendingUp, 
  Users, 
  Heart, 
  MessageCircle, 
  Share2,
  Eye,
  Plus,
  RefreshCw,
  BarChart3,
  Calendar,
  Globe
} from "lucide-react";
import { createPageUrl } from "@/utils";

// Import specialized components
import PlatformOverviewCard from "../components/social/PlatformOverviewCard";
import CrossPlatformComparison from "../components/social/CrossPlatformComparison";
import UnifiedRecommendations from "../components/social/UnifiedRecommendations";

export default function SocialMediaHub() {
  const [connections, setConnections] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [user, setUser] = useState(null);

  const platformConfig = {
    instagram: {
      name: "انستغرام",
      icon: Instagram,
      color: "from-pink-500 to-purple-600",
      bgColor: "bg-pink-50",
      borderColor: "border-pink-200"
    },
    facebook: {
      name: "فيسبوك", 
      icon: Facebook,
      color: "from-blue-500 to-blue-700",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200"
    },
    youtube: {
      name: "يوتيوب",
      icon: Youtube,
      color: "from-red-500 to-red-700",
      bgColor: "bg-red-50", 
      borderColor: "border-red-200"
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);
      
      const userConnections = await SocialMediaConnection.filter({ 
        user_email: currentUser.email 
      });
      setConnections(userConnections);

      // Load analytics for each connected platform
      const analyticsData = {};
      for (const connection of userConnections) {
        if (connection.connection_status === 'active') {
          const platformAnalytics = await SocialMediaAnalytics.filter({
            user_email: currentUser.email,
            platform: connection.platform
          });
          if (platformAnalytics.length > 0) {
            analyticsData[connection.platform] = platformAnalytics[0];
          }
        }
      }
      setAnalytics(analyticsData);
    } catch (error) {
      console.error("خطأ في تحميل البيانات:", error);
    }
    setIsLoading(false);
  };

  const runAnalysis = async (platform) => {
    const connection = connections.find(c => c.platform === platform && c.connection_status === 'active');
    if (!connection) {
      alert('يرجى ربط حساب ' + platformConfig[platform].name + ' أولاً');
      return;
    }

    setIsAnalyzing(true);
    try {
      // Simulate API call and analysis
      const analysisData = await generatePlatformAnalysis(platform, connection);
      
      // Save to database
      const existingAnalysis = await SocialMediaAnalytics.filter({
        user_email: user.email,
        platform: platform
      });

      if (existingAnalysis.length > 0) {
        await SocialMediaAnalytics.update(existingAnalysis[0].id, analysisData);
      } else {
        await SocialMediaAnalytics.create({
          ...analysisData,
          user_email: user.email,
          platform: platform,
          platform_username: connection.platform_username,
          analysis_date: new Date().toISOString()
        });
      }

      await loadData();
      alert(`تم تحديث تحليل ${platformConfig[platform].name} بنجاح!`);
    } catch (error) {
      console.error("خطأ في التحليل:", error);
      alert("حدث خطأ أثناء التحليل");
    }
    setIsAnalyzing(false);
  };

  const generatePlatformAnalysis = async (platform, connection) => {
    // This would normally make real API calls
    // For now, we'll generate realistic demo data
    
    const prompt = `
      قم بإنشاء تحليل واقعي ومفيد لحساب ${platformConfig[platform].name} 
      اسم المستخدم: ${connection.platform_username}
      
      يجب أن يتضمن التحليل:
      1. إحصائيات أساسية واقعية
      2. معدلات تفاعل منطقية
      3. توصيات عملية لتحسين الأداء
      4. تحليل أفضل المحتوى
      5. نصائح لأوقات النشر المثلى
    `;

    const analysisResult = await InvokeLLM({
      prompt: prompt,
      response_json_schema: {
        type: "object",
        properties: {
          basic_metrics: {
            type: "object",
            properties: {
              followers_count: { type: "number" },
              following_count: { type: "number" },
              posts_count: { type: "number" },
              total_views: { type: "number" },
              total_engagement: { type: "number" }
            }
          },
          engagement_metrics: {
            type: "object",
            properties: {
              engagement_rate: { type: "number" },
              avg_likes: { type: "number" },
              avg_comments: { type: "number" },
              avg_shares: { type: "number" },
              avg_reach: { type: "number" },
              avg_impressions: { type: "number" }
            }
          },
          top_content: {
            type: "array",
            items: {
              type: "object",
              properties: {
                content_id: { type: "string" },
                content_type: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
                published_date: { type: "string" },
                metrics: {
                  type: "object",
                  properties: {
                    views: { type: "number" },
                    likes: { type: "number" },
                    comments: { type: "number" },
                    shares: { type: "number" },
                    reach: { type: "number" },
                    impressions: { type: "number" }
                  }
                },
                hashtags_used: {
                  type: "array",
                  items: { type: "string" }
                }
              }
            }
          },
          audience_insights: {
            type: "object",
            properties: {
              age_groups: {
                type: "object",
                properties: {
                  "13_17": { type: "number" },
                  "18_24": { type: "number" },
                  "25_34": { type: "number" },
                  "35_44": { type: "number" },
                  "45_54": { type: "number" },
                  "55_64": { type: "number" },
                  "65_plus": { type: "number" }
                }
              },
              gender_distribution: {
                type: "object",
                properties: {
                  male: { type: "number" },
                  female: { type: "number" },
                  unspecified: { type: "number" }
                }
              },
              top_locations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    location: { type: "string" },
                    percentage: { type: "number" },
                    type: { type: "string" }
                  }
                }
              }
            }
          },
          content_recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                recommendation_type: { type: "string" },
                title: { type: "string" },
                description: { type: "string" },
                rationale: { type: "string" },
                suggested_hashtags: {
                  type: "array",
                  items: { type: "string" }
                },
                best_posting_times: {
                  type: "array",
                  items: { type: "string" }
                },
                expected_improvement: { type: "string" }
              }
            }
          }
        }
      }
    });

    return analysisResult;
  };

  const connectedPlatforms = connections.filter(c => c.connection_status === 'active');
  const availablePlatforms = ['instagram', 'facebook', 'youtube'].filter(
    platform => !connectedPlatforms.some(c => c.platform === platform)
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">جاري تحميل مركز التحليلات الاجتماعية...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            مركز التحليلات الاجتماعية
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            تحليل شامل لجميع منصاتك الاجتماعية في مكان واحد - انستغرام، فيسبوك، يوتيوب
          </p>
        </div>

        {/* Connected Platforms Overview */}
        {connectedPlatforms.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {connectedPlatforms.map((connection) => {
              const config = platformConfig[connection.platform];
              const platformAnalytics = analytics[connection.platform];
              const Icon = config.icon;
              
              return (
                <Card key={connection.id} className={`card-hover border-2 ${config.borderColor}`}>
                  <CardHeader className={`bg-gradient-to-r ${config.color} text-white`}>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Icon className="w-6 h-6" />
                        <div>
                          <h3 className="text-xl font-bold">{config.name}</h3>
                          <p className="text-sm opacity-90">@{connection.platform_username}</p>
                        </div>
                      </div>
                      <Badge className="bg-white/20 text-white border-white/30">
                        متصل ✓
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {platformAnalytics ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-center">
                          <div className={`p-3 ${config.bgColor} rounded-lg`}>
                            <Users className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                            <div className="font-bold text-lg">
                              {platformAnalytics.basic_metrics?.followers_count?.toLocaleString('ar') || 0}
                            </div>
                            <div className="text-xs text-gray-600">متابع</div>
                          </div>
                          <div className={`p-3 ${config.bgColor} rounded-lg`}>
                            <TrendingUp className="w-5 h-5 mx-auto mb-1 text-gray-600" />
                            <div className="font-bold text-lg">
                              {(platformAnalytics.engagement_metrics?.engagement_rate || 0).toFixed(1)}%
                            </div>
                            <div className="text-xs text-gray-600">تفاعل</div>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>معدل التفاعل</span>
                            <span className="font-semibold">
                              {(platformAnalytics.engagement_metrics?.engagement_rate || 0).toFixed(2)}%
                            </span>
                          </div>
                          <Progress 
                            value={Math.min((platformAnalytics.engagement_metrics?.engagement_rate || 0) * 20, 100)} 
                            className="h-2" 
                          />
                        </div>
                        
                        <Button 
                          onClick={() => runAnalysis(connection.platform)}
                          disabled={isAnalyzing}
                          className="w-full"
                          variant="outline"
                        >
                          {isAnalyzing ? (
                            <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                          ) : (
                            <BarChart3 className="w-4 h-4 ml-2" />
                          )}
                          تحديث التحليل
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <BarChart3 className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-600 mb-3">لم يتم تحليل هذا الحساب بعد</p>
                        <Button 
                          onClick={() => runAnalysis(connection.platform)}
                          disabled={isAnalyzing}
                          className={`bg-gradient-to-r ${config.color}`}
                        >
                          {isAnalyzing ? (
                            <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                          ) : (
                            <BarChart3 className="w-4 h-4 ml-2" />
                          )}
                          ابدأ التحليل
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="card-hover text-center py-12">
            <CardContent>
              <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                لم تقم بربط أي منصة بعد
              </h3>
              <p className="text-gray-500 mb-6">
                اربط حساباتك على وسائل التواصل الاجتماعي للبدء في التحليل الشامل
              </p>
            </CardContent>
          </Card>
        )}

        {/* Available Platforms to Connect */}
        {availablePlatforms.length > 0 && (
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Plus className="w-6 h-6 text-blue-600" />
                المنصات المتاحة للربط
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {availablePlatforms.map((platform) => {
                  const config = platformConfig[platform];
                  const Icon = config.icon;
                  
                  return (
                    <div key={platform} className={`p-4 border-2 ${config.borderColor} rounded-lg text-center`}>
                      <Icon className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                      <h4 className="font-semibold mb-2">{config.name}</h4>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => window.location.href = createPageUrl(`SocialMediaConnect?platform=${platform}`)}
                      >
                        <Plus className="w-4 h-4 ml-1" />
                        ربط الحساب
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Cross-Platform Analysis */}
        {connectedPlatforms.length > 1 && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
              <TabsTrigger value="comparison">المقارنة</TabsTrigger>
              <TabsTrigger value="recommendations">التوصيات</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <CrossPlatformComparison analytics={analytics} />
            </TabsContent>

            <TabsContent value="comparison" className="space-y-6">
              {/* Detailed platform comparison will go here */}
              <Card className="card-hover">
                <CardContent className="p-12 text-center">
                  <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700">قريباً</h3>
                  <p className="text-gray-500">مقارنة تفصيلية بين المنصات</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="recommendations" className="space-y-6">
              <UnifiedRecommendations analytics={analytics} />
            </TabsContent>
          </Tabs>
        )}

      </div>
    </div>
  );
}
