import React, { useState, useEffect } from 'react';
import { UserSettings } from '@/api/entities';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';

export default function WordpressBridgeSettings({ userEmail }) {
  const [settings, setSettings] = useState({ wordpress_url: '', wordpress_secret: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [userSettingsRecord, setUserSettingsRecord] = useState(null);

  useEffect(() => {
    const loadSettings = async () => {
      if (!userEmail) return;
      setIsLoading(true);
      try {
        const existingSettings = await UserSettings.filter({ user_email: userEmail });
        if (existingSettings.length > 0) {
          setSettings({
            wordpress_url: existingSettings[0].wordpress_url || '',
            wordpress_secret: existingSettings[0].wordpress_secret || ''
          });
          setUserSettingsRecord(existingSettings[0]);
        }
      } catch (error) {
        console.error("Failed to load settings:", error);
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

    // Basic URL validation
    if (!settings.wordpress_url || !settings.wordpress_url.startsWith('http')) {
        setMessage({ type: 'error', text: 'يرجى إدخال رابط موقع ووردبريس صحيح يبدأ بـ http أو https' });
        setIsLoading(false);
        return;
    }

    try {
      const dataToSave = {
        user_email: userEmail,
        wordpress_url: settings.wordpress_url,
        wordpress_secret: settings.wordpress_secret,
      };

      if (userSettingsRecord) {
        await UserSettings.update(userSettingsRecord.id, dataToSave);
      } else {
        await UserSettings.create(dataToSave);
      }
      setMessage({ type: 'success', text: 'تم حفظ الإعدادات بنجاح!' });
    } catch (error) {
      console.error("Failed to save settings:", error);
      setMessage({ type: 'error', text: 'حدث خطأ أثناء حفظ الإعدادات.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>إعدادات جسر ووردبريس (WordPress Bridge)</CardTitle>
        <CardDescription>
          قم بتوصيل موقعك الووردبريس لتطبيق تحسينات SEO تلقائياً.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-start gap-3">
                <HelpCircle className="w-5 h-5 text-blue-600 mt-1" />
                <div>
                    <h4 className="font-semibold text-blue-800">كيف يعمل هذا؟</h4>
                    <p className="text-sm text-blue-700 mt-1">
                        لتفعيل هذه الميزة، يجب عليك تثبيت وتفعيل إضافة "SEO Agent Bridge" على موقعك الووردبريس. بعد التفعيل، ستوفر لك الإضافة مفتاحاً سرياً.
                    </p>
                </div>
            </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="wp-url">رابط موقع ووردبريس</Label>
          <Input
            id="wp-url"
            type="url"
            placeholder="https://example.com"
            value={settings.wordpress_url}
            onChange={(e) => setSettings({ ...settings, wordpress_url: e.target.value })}
            disabled={isLoading}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="wp-secret">المفتاح السري (من الإضافة)</Label>
          <Input
            id="wp-secret"
            type="password"
            placeholder="******************"
            value={settings.wordpress_secret}
            onChange={(e) => setSettings({ ...settings, wordpress_secret: e.target.value })}
            disabled={isLoading}
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-center">
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
        </Button>
        {message.text && (
          <div className={`flex items-center gap-2 text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {message.text}
          </div>
        )}
      </CardFooter>
    </Card>
  );
}