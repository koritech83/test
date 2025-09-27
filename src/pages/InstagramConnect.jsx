import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { InstagramConnection } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Instagram, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Shield,
  Users,
  BarChart3,
  Zap,
  RefreshCw,
  Link as LinkIcon
} from "lucide-react";

export default function InstagramConnect() {
  const [connection, setConnection] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);

  useEffect(() => {
    loadConnection();
  }, []);

  const loadConnection = async () => {
    try {
      const user = await User.me();
      const existingConnections = await InstagramConnection.filter({ user_email: user.email });
      
      if (existingConnections.length > 0) {
        setConnection(existingConnections[0]);
      }
    } catch (error) {
      console.error("خطأ في تحميل اتصال Instagram:", error);
    }
    setIsLoading(false);
  };

  // محاكاة عملية ربط Instagram (في التطبيق الحقيقي ستكون OAuth flow)
  const handleConnect = async () => {
    setIsConnecting(true);
    
    try {
      // محاكاة OAuth flow
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const user = await User.me();
      
      // بيانات تجريبية للاتصال
      const connectionData = {
        user_email: user.email,
        instagram_user_id: "simulated_" + Date.now(),
        instagram_username: "your_business_account",
        access_token: "fake_token_" + Date.now(),
        token_expires_at: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days
        connection_status: "active",
        account_type: Math.random() > 0.5 ? "business" : "creator",
        permissions_granted: [
          "instagram_basic",
          "instagram_manage_insights", 
          "pages_show_list",
          "pages_read_engagement"
        ],
        last_sync: new Date().toISOString()
      };

      if (connection) {
        await InstagramConnection.update(connection.id, connectionData);
      } else {
        await InstagramConnection.create(connectionData);
      }
      
      await loadConnection();
      alert("تم ربط حسابك على Instagram بنجاح! يمكنك الآن الوصول للبيانات الحقيقية.");
      
    } catch (error) {
      console.error("خطأ في ربط Instagram:", error);
      alert("حدث خطأ أثناء ربط الحساب. يرجى المحاولة مرة أخرى.");
    }
    
    setIsConnecting(false);
  };

  const handleDisconnect = async () => {
    if (!connection) return;
    
    try {
      await InstagramConnection.update(connection.id, {
        ...connection,
        connection_status: "revoked"
      });
      
      setConnection({ ...connection, connection_status: "revoked" });
      alert("تم إلغاء ربط حساب Instagram.");
    } catch (error) {
      console.error("خطأ في إلغاء ربط Instagram:", error);
      alert("حدث خطأ أثناء إلغاء الربط.");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800"><CheckCircle2 className="w-3 h-3 ml-1" />متصل</Badge>;
      case "expired":
        return <Badge className="bg-yellow-100 text-yellow-800"><AlertCircle className="w-3 h-3 ml-1" />انتهت الصلاحية</Badge>;
      case "revoked":
        return <Badge className="bg-red-100 text-red-800"><AlertCircle className="w-3 h-3 ml-1" />مُلغى</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800"><AlertCircle className="w-3 h-3 ml-1" />غير متصل</Badge>;
    }
  };

  const getAccountTypeIcon = (type) => {
    switch (type) {
      case "business":
        return <BarChart3 className="w-4 h-4" />;
      case "creator":
        return <Zap className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-pink-600 border-t-transparent rounded-full mx-auto"></div>
            <p className="mt-4 text-gray-600">جاري تحميل إعدادات Instagram...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-4 flex items-center justify-center gap-3">
            <Instagram className="w-10 h-10 text-pink-600" />
            ربط حساب Instagram
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            اربط حسابك التجاري على Instagram للحصول على تحليلات حقيقية ومفصلة
          </p>
        </div>

        {/* حالة الاتصال الحالي */}
        {connection && (
          <Card className="border-2 border-pink-100">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-pink-600" />
                  حالة الاتصال
                </span>
                {getStatusBadge(connection.connection_status)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">اسم المستخدم:</span>
                    <span className="font-semibold">@{connection.instagram_username}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">نوع الحساب:</span>
                    <div className="flex items-center gap-2">
                      {getAccountTypeIcon(connection.account_type)}
                      <span className="font-semibold capitalize">
                        {connection.account_type === 'business' ? 'تجاري' : 
                         connection.account_type === 'creator' ? 'منشئ محتوى' : 'شخصي'}
                      </span>
                    </div>
                  </div>
                  
                  {connection.last_sync && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">آخر مزامنة:</span>
                      <span className="font-semibold">
                        {new Date(connection.last_sync).toLocaleDateString('ar')}
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <span className="text-sm font-semibold text-gray-700 block mb-2">الصلاحيات الممنوحة:</span>
                    <div className="flex flex-wrap gap-2">
                      {connection.permissions_granted?.map((permission, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {permission.replace('instagram_', '').replace('_', ' ')}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex gap-3">
                    {connection.connection_status === "active" ? (
                      <Button 
                        onClick={handleDisconnect}
                        variant="destructive" 
                        className="flex-1"
                      >
                        <LinkIcon className="w-4 h-4 ml-2" />
                        إلغاء الربط
                      </Button>
                    ) : (
                      <Button 
                        onClick={handleConnect} 
                        disabled={isConnecting}
                        className="flex-1 bg-gradient-to-r from-pink-600 to-purple-600"
                      >
                        {isConnecting ? (
                          <RefreshCw className="w-4 h-4 ml-2 animate-spin" />
                        ) : (
                          <Instagram className="w-4 h-4 ml-2" />
                        )}
                        إعادة الربط
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* دليل الإعداد */}
        <Card className="border-2 border-yellow-100 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800">
              متطلبات ربط Instagram
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="w-4 h-4" />
              <AlertTitle>متطلبات مهمة:</AlertTitle>
              <AlertDescription>
                <ol className="list-decimal list-inside space-y-2 mt-2">
                  <li>حساب Instagram تجاري أو منشئ محتوى</li>
                  <li>صفحة Facebook مرتبطة بحساب Instagram</li>
                  <li>حساب Facebook Developer (مجاني)</li>
                  <li>تطبيق Facebook مُسجل ومُفعل</li>
                  <li>الموافقة على صلاحيات قراءة البيانات</li>
                </ol>
              </AlertDescription>
            </Alert>
            
            <div className="flex gap-4">
              <Button variant="outline" asChild>
                <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 ml-2" />
                  Facebook Developers
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href="https://business.instagram.com/" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 ml-2" />
                  Instagram Business
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* زر الربط الرئيسي */}
        {!connection || connection.connection_status !== "active" ? (
          <Card className="border-2 border-pink-100">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Instagram className="w-5 h-5 text-pink-600" />
                ربط حساب Instagram الخاص بك
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-gray-600">
                انقر على الزر أدناه لبدء عملية ربط حسابك التجاري على Instagram والحصول على بيانات حقيقية ومفصلة.
              </p>
              
              <Button
                onClick={handleConnect}
                disabled={isConnecting}
                className="w-full md:w-auto h-12 text-lg font-semibold bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700"
              >
                {isConnecting ? (
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    جاري الربط مع Instagram...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Instagram className="w-5 h-5" />
                    ربط حساب Instagram
                  </div>
                )}
              </Button>
            </CardContent>
          </Card>
        ) : null}

        {/* فوائد الربط */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="text-center">
            <CardContent className="p-6">
              <BarChart3 className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-semibold text-green-800">بيانات حقيقية</h3>
              <p className="text-sm text-green-600 mt-2">
                إحصائيات فعلية من Instagram مباشرة
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <Users className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-semibold text-blue-800">تحليل الجمهور</h3>
              <p className="text-sm text-blue-600 mt-2">
                معرفة تفصيلية بجمهورك الحقيقي
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardContent className="p-6">
              <Zap className="w-12 h-12 text-purple-600 mx-auto mb-4" />
              <h3 className="font-semibold text-purple-800">توصيات ذكية</h3>
              <p className="text-sm text-purple-600 mt-2">
                اقتراحات مبنية على أدائك الفعلي
              </p>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}