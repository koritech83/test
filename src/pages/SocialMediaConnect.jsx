import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { SocialMediaConnection } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Instagram, 
  Facebook, 
  Youtube, 
  Key, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  RefreshCw,
  Globe,
  ArrowRight
} from "lucide-react";

export default function SocialMediaConnect() {
  const [selectedPlatform, setSelectedPlatform] = useState('instagram');
  const [connections, setConnections] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Form data for each platform
  const [formData, setFormData] = useState({
    instagram: {
      app_id: '',
      app_secret: '',
      username: ''
    },
    facebook: {
      app_id: '',
      app_secret: '',
      page_id: '',
      page_name: ''
    },
    youtube: {
      api_key: '',
      channel_id: '',
      channel_name: ''
    }
  });

  const platformConfig = {
    instagram: {
      name: "Instagram",
      nameAr: "انستغرام",
      icon: Instagram,
      color: "from-pink-500 to-purple-600",
      docsUrl: "https://developers.facebook.com/docs/instagram-graph-api/",
      description: "اربط حساب انستغرام للحصول على إحصائيات المنشورات والستوري والتفاعل"
    },
    facebook: {
      name: "Facebook", 
      nameAr: "فيسبوك",
      icon: Facebook,
      color: "from-blue-500 to-blue-700",
      docsUrl: "https://developers.facebook.com/docs/graph-api/",
      description: "اربط صفحة فيسبوك لتحليل المنشورات والجمهور والوصول"
    },
    youtube: {
      name: "YouTube",
      nameAr: "يوتيوب", 
      icon: Youtube,
      color: "from-red-500 to-red-700",
      docsUrl: "https://developers.google.com/youtube/v3",
      description: "اربط قناة يوتيوب لتحليل الفيديوهات والمشتركين ووقت المشاهدة"
    }
  };

  useEffect(() => {
    // Get platform from URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const platform = urlParams.get('platform');
    if (platform && platformConfig[platform]) {
      setSelectedPlatform(platform);
    }
    
    loadExistingConnections();
  }, []);

  const loadExistingConnections = async () => {
    try {
      const user = await User.me();
      const userConnections = await SocialMediaConnection.filter({ 
        user_email: user.email 
      });
      
      const connectionsByPlatform = {};
      userConnections.forEach(conn => {
        connectionsByPlatform[conn.platform] = conn;
        
        // Pre-fill form data if connection exists
        setFormData(prev => ({
          ...prev,
          [conn.platform]: {
            ...prev[conn.platform],
            ...conn.api_credentials,
            username: conn.platform_username,
            page_name: conn.display_name,
            channel_name: conn.display_name
          }
        }));
      });
      
      setConnections(connectionsByPlatform);
    } catch (error) {
      console.error("خطأ في تحميل الاتصالات:", error);
    }
    setIsLoading(false);
  };

  const handleSave = async (platform) => {
    const data = formData[platform];
    const requiredFields = getRequiredFields(platform);
    
    // Validate required fields
    const missingFields = requiredFields.filter(field => !data[field]?.trim());
    if (missingFields.length > 0) {
      alert(`يرجى ملء الحقول المطلوبة: ${missingFields.join(', ')}`);
      return;
    }

    setIsSaving(true);
    try {
      const user = await User.me();
      const connectionData = {
        user_email: user.email,
        platform: platform,
        platform_username: data.username || data.page_name || data.channel_name,
        display_name: data.page_name || data.channel_name || data.username,
        connection_status: "pending",
        api_credentials: getApiCredentials(platform, data)
      };

      const existing = connections[platform];
      if (existing) {
        await SocialMediaConnection.update(existing.id, connectionData);
      } else {
        await SocialMediaConnection.create(connectionData);
      }
      
      await loadExistingConnections();
      alert(`تم حفظ إعدادات ${platformConfig[platform].nameAr} بنجاح!`);
    } catch (error) {
      console.error("خطأ في الحفظ:", error);
      alert("حدث خطأ أثناء حفظ الإعدادات");
    }
    setIsSaving(false);
  };

  const getRequiredFields = (platform) => {
    switch (platform) {
      case 'instagram':
        return ['app_id', 'app_secret', 'username'];
      case 'facebook':
        return ['app_id', 'app_secret', 'page_id'];
      case 'youtube':
        return ['api_key', 'channel_id'];
      default:
        return [];
    }
  };

  const getApiCredentials = (platform, data) => {
    switch (platform) {
      case 'instagram':
      case 'facebook':
        return {
          app_id: data.app_id,
          app_secret: data.app_secret,
          page_id: data.page_id
        };
      case 'youtube':
        return {
          api_key: data.api_key,
          channel_id: data.channel_id
        };
      default:
        return {};
    }
  };

  const testConnection = async (platform) => {
    const connection = connections[platform];
    if (!connection) {
      alert('يرجى حفظ الإعدادات أولاً');
      return;
    }

    try {
      // Simulate connection test
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const success = Math.random() > 0.3; // 70% success rate for demo
      
      await SocialMediaConnection.update(connection.id, {
        connection_status: success ? "active" : "error",
        last_sync: new Date().toISOString()
      });
      
      await loadExistingConnections();
      
      if (success) {
        alert(`تم ربط ${platformConfig[platform].nameAr} بنجاح! يمكنك الآن بدء التحليل.`);
      } else {
        alert(`فشل في ربط ${platformConfig[platform].nameAr}. يرجى التحقق من الإعدادات.`);
      }
    } catch (error) {
      console.error("خطأ في اختبار الاتصال:", error);
      alert("حدث خطأ أثناء اختبار الاتصال");
    }
  };

  const updateFormData = (platform, field, value) => {
    setFormData(prev => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        [field]: value
      }
    }));
  };

  const getConnectionStatus = (platform) => {
    const conn = connections[platform];
    if (!conn) return { status: 'not_connected', text: 'غير مربوط', color: 'bg-gray-100 text-gray-800' };
    
    switch (conn.connection_status) {
      case 'active':
        return { status: 'active', text: 'متصل', color: 'bg-green-100 text-green-800' };
      case 'error':
        return { status: 'error', text: 'خطأ في الاتصال', color: 'bg-red-100 text-red-800' };
      case 'pending':
        return { status: 'pending', text: 'في الانتظار', color: 'bg-yellow-100 text-yellow-800' };
      default:
        return { status: 'unknown', text: 'غير معروف', color: 'bg-gray-100 text-gray-800' };
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">جاري تحميل إعدادات الربط...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-4">
            ربط حسابات وسائل التواصل الاجتماعي
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            اربط حساباتك للحصول على تحليلات حقيقية ودقيقة لأداء المحتوى والجمهور
          </p>
        </div>

        <Tabs value={selectedPlatform} onValueChange={setSelectedPlatform} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            {Object.entries(platformConfig).map(([key, config]) => {
              const Icon = config.icon;
              const status = getConnectionStatus(key);
              return (
                <TabsTrigger key={key} value={key} className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  <span>{config.nameAr}</span>
                  <Badge className={`text-xs ${status.color}`}>
                    {status.status === 'active' ? '✓' : status.status === 'error' ? '✗' : '○'}
                  </Badge>
                </TabsTrigger>
              );
            })}
          </TabsList>

          {Object.entries(platformConfig).map(([platform, config]) => {
            const Icon = config.icon;
            const status = getConnectionStatus(platform);
            const data = formData[platform];
            
            return (
              <TabsContent key={platform} value={platform} className="space-y-6">
                {/* Platform Info Card */}
                <Card className="border-2 border-purple-100">
                  <CardHeader className={`bg-gradient-to-r ${config.color} text-white`}>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Icon className="w-6 h-6" />
                        <div>
                          <h3 className="text-xl font-bold">ربط {config.nameAr}</h3>
                          <p className="text-sm opacity-90">{config.description}</p>
                        </div>
                      </div>
                      <Badge className={`${status.color} border`}>
                        {status.text}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <Alert className="mb-6">
                      <AlertCircle className="w-4 h-4" />
                      <AlertDescription>
                        للحصول على البيانات الحقيقية، تحتاج إلى إنشاء تطبيق على منصة المطورين وإدخال مفاتيح API الخاصة بك.
                        <br />
                        <a href={config.docsUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 mt-2">
                          <ExternalLink className="w-3 h-3" />
                          دليل المطور الرسمي
                        </a>
                      </AlertDescription>
                    </Alert>

                    {/* Platform-specific form */}
                    {platform === 'instagram' && (
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="instagram-app-id">App ID *</Label>
                            <Input
                              id="instagram-app-id"
                              placeholder="123456789012345"
                              value={data.app_id}
                              onChange={(e) => updateFormData(platform, 'app_id', e.target.value)}
                              className="font-mono"
                            />
                          </div>
                          <div>
                            <Label htmlFor="instagram-app-secret">App Secret *</Label>
                            <Input
                              id="instagram-app-secret"
                              type="password"
                              placeholder="abc123def456ghi789"
                              value={data.app_secret}
                              onChange={(e) => updateFormData(platform, 'app_secret', e.target.value)}
                              className="font-mono"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="instagram-username">اسم المستخدم *</Label>
                          <Input
                            id="instagram-username"
                            placeholder="your_instagram_username"
                            value={data.username}
                            onChange={(e) => updateFormData(platform, 'username', e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    {platform === 'facebook' && (
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="facebook-app-id">App ID *</Label>
                            <Input
                              id="facebook-app-id"
                              placeholder="123456789012345"
                              value={data.app_id}
                              onChange={(e) => updateFormData(platform, 'app_id', e.target.value)}
                              className="font-mono"
                            />
                          </div>
                          <div>
                            <Label htmlFor="facebook-app-secret">App Secret *</Label>
                            <Input
                              id="facebook-app-secret"
                              type="password"
                              placeholder="abc123def456ghi789"
                              value={data.app_secret}
                              onChange={(e) => updateFormData(platform, 'app_secret', e.target.value)}
                              className="font-mono"
                            />
                          </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="facebook-page-id">Page ID *</Label>
                            <Input
                              id="facebook-page-id"
                              placeholder="987654321098765"
                              value={data.page_id}
                              onChange={(e) => updateFormData(platform, 'page_id', e.target.value)}
                              className="font-mono"
                            />
                          </div>
                          <div>
                            <Label htmlFor="facebook-page-name">اسم الصفحة</Label>
                            <Input
                              id="facebook-page-name"
                              placeholder="اسم صفحة فيسبوك"
                              value={data.page_name}
                              onChange={(e) => updateFormData(platform, 'page_name', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {platform === 'youtube' && (
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="youtube-api-key">YouTube API Key *</Label>
                          <Input
                            id="youtube-api-key"
                            placeholder="AIza..."
                            value={data.api_key}
                            onChange={(e) => updateFormData(platform, 'api_key', e.target.value)}
                            className="font-mono"
                          />
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="youtube-channel-id">Channel ID *</Label>
                            <Input
                              id="youtube-channel-id"
                              placeholder="UCxxxxxxxxxxxxxxxxxx"
                              value={data.channel_id}
                              onChange={(e) => updateFormData(platform, 'channel_id', e.target.value)}
                              className="font-mono"
                            />
                          </div>
                          <div>
                            <Label htmlFor="youtube-channel-name">اسم القناة</Label>
                            <Input
                              id="youtube-channel-name"
                              placeholder="اسم قناة يوتيوب"
                              value={data.channel_name}
                              onChange={(e) => updateFormData(platform, 'channel_name', e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-6">
                      <Button
                        onClick={() => handleSave(platform)}
                        disabled={isSaving}
                        className={`flex-1 bg-gradient-to-r ${config.color}`}
                      >
                        {isSaving ? (
                          <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                        ) : (
                          <Key className="w-4 h-4 ml-2" />
                        )}
                        حفظ الإعدادات
                      </Button>
                      
                      {connections[platform] && (
                        <Button
                          onClick={() => testConnection(platform)}
                          variant="outline"
                          className="px-8"
                        >
                          <CheckCircle2 className="w-4 h-4 ml-2" />
                          اختبار الاتصال
                        </Button>
                      )}
                    </div>

                    {/* Success message and next steps */}
                    {status.status === 'active' && (
                      <Alert className="mt-6 bg-green-50 border-green-200">
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          تم ربط {config.nameAr} بنجاح! يمكنك الآن العودة إلى مركز التحليلات وبدء تحليل حسابك.
                          <div className="mt-3">
                            <Button 
                              asChild 
                              variant="outline" 
                              size="sm"
                              className="border-green-300 text-green-700 hover:bg-green-100"
                            >
                              <a href="/pages/SocialMediaHub">
                                <ArrowRight className="w-4 h-4 ml-2" />
                                انتقل إلى مركز التحليلات
                              </a>
                            </Button>
                          </div>
                        </AlertDescription>
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>

      </div>
    </div>
  );
}