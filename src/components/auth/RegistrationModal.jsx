import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User } from '@/api/entities';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export default function RegistrationModal({ user, onCompleted }) {
  const [agreed, setAgreed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!agreed) {
      setError("يجب الموافقة على الشروط والأحكام للمتابعة.");
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      await User.updateMyUserData({
        terms_accepted: true,
        terms_accepted_date: new Date().toISOString(),
      });
      onCompleted();
    } catch (err) {
      console.error("Failed to update user terms acceptance:", err);
      setError("حدث خطأ أثناء حفظ موافقتك. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-[100] flex items-center justify-center p-4">
      <Card className="w-full max-w-lg animate-fade-in">
        <CardHeader className="text-center">
          <ShieldCheck className="w-12 h-12 mx-auto text-blue-600 mb-2" />
          <CardTitle className="text-2xl">مرحباً بك في IgniteSERP!</CardTitle>
          <CardDescription>
            خطوة أخيرة قبل البدء. يرجى مراجعة والموافقة على شروط الاستخدام.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-2 space-x-reverse">
              <Checkbox 
                id="terms" 
                checked={agreed}
                onCheckedChange={setAgreed}
              />
              <Label htmlFor="terms" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                لقد قرأت وأوافق على
                <Link to={createPageUrl("TermsAndConditions")} target="_blank" className="text-blue-600 hover:underline mx-1">
                  شروط وأحكام الاستخدام
                </Link>
                وسياسة الخصوصية.
              </Label>
            </div>
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        </CardContent>
        <CardFooter>
          <Button 
            className="w-full" 
            onClick={handleSubmit} 
            disabled={!agreed || isLoading}
          >
            {isLoading ? "جاري الحفظ..." : (
              <>
                إكمال التسجيل والمتابعة
                <ArrowRight className="w-4 h-4 mr-2" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}