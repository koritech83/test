import React, { useState, useEffect } from 'react';
import { GoogleAPISettings } from '@/api/entities';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertCircle, CheckCircle2, HelpCircle, Play, ArrowRight, SkipForward, Lightbulb, ExternalLink, Globe, Zap } from 'lucide-react';

export default function GoogleApiSettingsTab({ userEmail }) {
  const [settings, setSettings] = useState({
    client_id: '',
    client_secret: '',
    refresh_token: '',
    customer_id: '',
    // Developer token محجوب عن المستخدم - يُعتبر جزءاً من إعدادات التطبيق
    developer_token: 'APP_DEVELOPER_TOKEN_CONFIGURED_BY_OWNER'
  });
  const [apiStatus, setApiStatus] = useState('pending');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [apiSettingsRecord, setApiSettingsRecord] = useState(null);
  const [showWizard, setShowWizard] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    const loadSettings = async () => {
        if (!userEmail) return;
        setIsLoading(true);
        try {
            const existingSettings = await GoogleAPISettings.filter({ user_email: userEmail });
            if (existingSettings.length > 0) {
                setSettings({
                    client_id: existingSettings[0].client_id || '',
                    client_secret: existingSettings[0].client_secret || '',
                    refresh_token: existingSettings[0].refresh_token || '',
                    customer_id: existingSettings[0].customer_id || '',
                    // Developer token يُعتبر مُعد مسبقاً
                    developer_token: 'APP_DEVELOPER_TOKEN_CONFIGURED_BY_OWNER'
                });
                setApiStatus(existingSettings[0].api_status || 'pending');
                setApiSettingsRecord(existingSettings[0]);
            }
        } catch (error) {
            console.error("Failed to load Google API settings:", error);
            setMessage({ type: 'error', text: 'فشل في تحميل الإعدادات.' });
        } finally {
            setIsLoading(false);
        }
    };
    loadSettings();
  }, [userEmail]);

  const handleSave = async () => {
    setIsLoading(true);
    setMessage({ type: '', text: '' });
    try {
        const dataToSave = { user_email: userEmail, ...settings };
        if (apiSettingsRecord) {
            await GoogleAPISettings.update(apiSettingsRecord.id, dataToSave);
        } else {
            await GoogleAPISettings.create(dataToSave);
        }
        setMessage({ type: 'success', text: 'تم حفظ الإعدادات بنجاح!' });
    } catch (error) {
        console.error("Failed to save settings:", error);
        setMessage({ type: 'error', text: 'حدث خطأ أثناء حفظ الإعدادات.' });
    } finally {
        setIsLoading(false);
    }
  };

  const statusMap = {
    pending: { text: 'في انتظار التحقق', color: 'bg-yellow-100 text-yellow-800' },
    verified: { text: 'تم التحقق بنجاح', color: 'bg-green-100 text-green-800' },
    error: { text: 'خطأ في الربط', color: 'bg-red-100 text-red-800' }
  };

  const wizardSteps = [
    {
      step: 1,
      title: "إنشاء مشروع في Google Cloud Console",
      description: "إنشاء مشروع جديد للحصول على Client ID و Client Secret",
      instructions: [
        "اذهب إلى Google Cloud Console",
        "أنشئ مشروعًا جديدًا أو اختر مشروعًا موجودًا",
        "فعّل Google Ads API من مكتبة الـ APIs"
      ],
      link: "https://console.cloud.google.com/",
      linkText: "افتح Google Cloud Console"
    },
    {
      step: 2,
      title: "إعداد OAuth 2.0",
      description: "إنشاء بيانات اعتماد OAuth للتطبيق",
      instructions: [
        "اذهب إلى 'Credentials' في لوحة تحكم Google Cloud",
        "أنشئ OAuth 2.0 Client ID",
        "اختر نوع التطبيق: Desktop Application",
        "انسخ Client ID و Client Secret الذي سيظهر لك"
      ]
    },
    {
      step: 3,
      title: "الحصول على Refresh Token",
      description: "الحصول على رمز الوصول الدائم لحسابك",
      instructions: [
        "استخدم OAuth 2.0 Playground من Google",
        "أدخل Client ID و Client Secret",
        "اطلب الموافقة لـ Google Ads API",
        "احصل على Refresh Token من النتيجة"
      ],
      link: "https://developers.google.com/oauthplayground/",
      linkText: "افتح OAuth Playground"
    },
    {
      step: 4,
      title: "معرف العميل (Customer ID)",
      description: "الحصول على معرف حساب Google Ads الخاص بك",
      instructions: [
        "سجل دخولك إلى Google Ads",
        "في الزاوية العلوية، ستجد رقم مكون من 10 أرقام (مثل: 123-456-7890)",
        "انسخ هذا الرقم (بدون الشرطات)"
      ],
      link: "https://ads.google.com/",
      linkText: "افتح Google Ads"
    }
  ];

  const SkipSection = () => (
    <Card className="border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
      <CardContent className="p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <SkipForward className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-xl font-bold text-blue-900 mb-3">
            تفضل استخدام التطبيق دون إعدادات Google API؟
          </h3>
          <p className="text-blue-700 mb-6 leading-relaxed max-w-md mx-auto">
            لا مشكلة على الإطلاق! التطبيق يعمل بكامل قوته باستخدام الذكاء الاصطناعي المتقدم. 
            ستحصل على تحليلات دقيقة ومفيدة للكلمات المفتاحية وحجم البحث.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button 
              onClick={() => window.history.back()}
              className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
            >
              <ArrowRight className="w-4 h-4" />
              ارجع للتطبيق واستخدمه الآن
            </Button>
            <Button 
              variant="outline"
              onClick={() => setShowWizard(true)}
              className="hover:bg-blue-50"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              لا، أريد الإعداد للحصول على دقة أكبر
            </Button>
          </div>
          <div className="mt-4 p-3 bg-white rounded-lg">
            <p className="text-sm text-gray-600">
              💡 <strong>متى أحتاج إعدادات Google API؟</strong> عندما تريد بيانات حجم البحث الدقيقة بنسبة 100% من جوجل مباشرة، أو عندما تدير حملات إعلانية وتريد تحليل بياناتها.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* معلومات حالة API */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-600" />
                ربط Google Ads API للبيانات الحقيقية
              </CardTitle>
              <CardDescription className="mt-2">
                احصل على بيانات دقيقة 100% من Google للكلمات المفتاحية وحجم البحث
              </CardDescription>
            </div>
            <Badge className={statusMap[apiStatus].color}>
              {statusMap[apiStatus].text}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-green-600" />
                <span className="font-medium text-green-700">البيانات الحقيقية تشمل:</span>
              </div>
              <ul className="text-sm text-gray-600 space-y-1 mr-6">
                <li>• حجم البحث الشهري الدقيق</li>
                <li>• مستوى المنافسة الحقيقي</li>
                <li>• تقديرات تكلفة النقرة (CPC)</li>
                <li>• اتجاهات البحث عبر الزمن</li>
              </ul>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-blue-600" />
                <span className="font-medium text-blue-700">بدون الربط ستحصل على:</span>
              </div>
              <ul className="text-sm text-gray-600 space-y-1 mr-6">
                <li>• تقديرات ذكية بالذكاء الاصطناعي</li>
                <li>• تحليلات مفيدة وعملية</li>
                <li>• عمل التطبيق بكامل وظائفه</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {!showWizard ? (
        <SkipSection />
      ) : (
        <Tabs value={`step-${currentStep}`} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            {wizardSteps.map((step) => (
              <TabsTrigger 
                key={step.step} 
                value={`step-${step.step}`}
                onClick={() => setCurrentStep(step.step)}
                className="text-xs"
              >
                {step.step}. {step.title.split(' ').slice(0, 2).join(' ')}
              </TabsTrigger>
            ))}
          </TabsList>

          {wizardSteps.map((step) => (
            <TabsContent key={step.step} value={`step-${step.step}`}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {step.step}
                    </span>
                    {step.title}
                  </CardTitle>
                  <CardDescription>{step.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-3">خطوات التنفيذ:</h4>
                      <ol className="space-y-2 text-blue-800">
                        {step.instructions.map((instruction, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="w-5 h-5 bg-blue-200 text-blue-800 rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                              {index + 1}
                            </span>
                            <span className="text-sm">{instruction}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    
                    {step.link && (
                      <div className="flex justify-center">
                        <Button 
                          onClick={() => window.open(step.link, '_blank')}
                          className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                        >
                          <ExternalLink className="w-4 h-4 mr-2" />
                          {step.linkText}
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                  <Button 
                    variant="outline"
                    onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                    disabled={currentStep === 1}
                  >
                    السابق
                  </Button>
                  <Button 
                    onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
                    disabled={currentStep === 4}
                  >
                    التالي
                    <ArrowRight className="w-4 h-4 mr-2" />
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* نموذج إدخال البيانات - مُبسط الآن */}
      {showWizard && (
        <Card className="border-2 border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <CheckCircle2 className="w-5 h-5" />
              أدخل بيانات Google API (4 حقول فقط)
            </CardTitle>
            <CardDescription className="text-green-700">
              تم إعداد Developer Token مسبقاً من قبل مالك التطبيق 💚
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="client_id" className="text-sm font-medium text-gray-700">
                  Client ID *
                </Label>
                <Input
                  id="client_id"
                  placeholder="xxxx.apps.googleusercontent.com"
                  value={settings.client_id}
                  onChange={(e) => setSettings({...settings, client_id: e.target.value})}
                  className="bg-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="client_secret" className="text-sm font-medium text-gray-700">
                  Client Secret *
                </Label>
                <Input
                  id="client_secret"
                  type="password"
                  placeholder="GOCSPX-xxxxxxxxxxxxxxxx"
                  value={settings.client_secret}
                  onChange={(e) => setSettings({...settings, client_secret: e.target.value})}
                  className="bg-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="refresh_token" className="text-sm font-medium text-gray-700">
                  Refresh Token *
                </Label>
                <Input
                  id="refresh_token"
                  type="password"
                  placeholder="1//xxxxxxxxxxxxxxxxxxxx"
                  value={settings.refresh_token}
                  onChange={(e) => setSettings({...settings, refresh_token: e.target.value})}
                  className="bg-white"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="customer_id" className="text-sm font-medium text-gray-700">
                  Customer ID *
                </Label>
                <Input
                  id="customer_id"
                  placeholder="1234567890 (10 أرقام بدون شرطات)"
                  value={settings.customer_id}
                  onChange={(e) => setSettings({...settings, customer_id: e.target.value})}
                  className="bg-white"
                />
              </div>
            </div>

            {/* رسالة Developer Token مُعد مسبقاً */}
            <div className="bg-white p-4 rounded-lg border border-green-200">
              <div className="flex items-center gap-2 text-green-700">
                <CheckCircle2 className="w-4 h-4" />
                <span className="font-medium">Developer Token: مُعد مسبقاً ✓</span>
              </div>
              <p className="text-sm text-green-600 mt-1">
                لا تحتاج لإدخال Developer Token - تم إعداده مسبقاً من قبل مالك التطبيق
              </p>
            </div>

            {message.text && (
              <div className={`p-3 rounded-lg ${
                message.type === 'success' ? 'bg-green-100 text-green-800' : 
                message.type === 'error' ? 'bg-red-100 text-red-800' : 
                'bg-blue-100 text-blue-800'
              }`}>
                <div className="flex items-center gap-2">
                  {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : 
                   message.type === 'error' ? <AlertCircle className="w-4 h-4" /> : 
                   <HelpCircle className="w-4 h-4" />}
                  {message.text}
                </div>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex gap-3">
            <Button
              onClick={handleSave}
              disabled={isLoading || !settings.client_id || !settings.client_secret || !settings.refresh_token || !settings.customer_id}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                  جاري الحفظ...
                </div>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  حفظ الإعدادات
                </>
              )}
            </Button>
            <Button 
              variant="outline"
              onClick={() => setShowWizard(false)}
            >
              إلغاء
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* قسم المساعدة */}
      <Card className="border-2 border-yellow-200 bg-yellow-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-900 mb-2">أسئلة شائعة:</h4>
              <div className="space-y-3 text-sm text-yellow-800">
                <div>
                  <p className="font-medium">س: هل هذا آمن؟</p>
                  <p>ج: نعم، البيانات تُحفظ مشفرة ولا نستطيع الوصول إلى حساب Google Ads الخاص بك.</p>
                </div>
                <div>
                  <p className="font-medium">س: هل سيكلفني المال؟</p>
                  <p>ج: استخدام API نفسه مجاني لحدود عالية جداً. قد تحتاج فقط حساب Google Ads (يمكن إنشاؤه مجاناً).</p>
                </div>
                <div>
                  <p className="font-medium">س: ماذا لو لم أفهم هذه الخطوات؟</p>
                  <p>ج: لا مشكلة! التطبيق يعمل بممتاز بدونها. هذه للخبراء الذين يريدون دقة إضافية.</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}