import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Puzzle, Globe } from 'lucide-react';
import WordpressBridgeSettings from '../components/settings/WordpressBridgeSettings';
import GoogleApiSettingsTab from '../components/settings/GoogleApiSettingsTab';

export default function SettingsPage() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
      } catch (error) {
        console.error("User not logged in:", error);
      }
    };
    fetchUser();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">
            الإعدادات والتكامل
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            قم بإدارة وتوصيل الأدوات الخارجية لزيادة قوة التطبيق والحصول على بيانات حقيقية.
          </p>
        </div>

        {user ? (
          <Tabs defaultValue="wordpress" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="wordpress">
                <Puzzle className="w-4 h-4 ml-2" />
                جسر ووردبريس (WordPress Bridge)
              </TabsTrigger>
              <TabsTrigger value="google_api">
                <Globe className="w-4 h-4 ml-2" />
                Google Ads API
              </TabsTrigger>
            </TabsList>
            <TabsContent value="wordpress">
              <WordpressBridgeSettings userEmail={user.email} />
            </TabsContent>
            <TabsContent value="google_api">
              <GoogleApiSettingsTab userEmail={user.email} />
            </TabsContent>
          </Tabs>
        ) : (
          <Card>
            <CardContent className="p-6 text-center">
              <p>يرجى تسجيل الدخول للوصول إلى الإعدادات.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}