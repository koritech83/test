
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities"; // <-- تحديث مسار الاستيراد
import { createPageUrl } from "@/utils";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input"; // This import is now technically unused but harmless
import { Label } from "@/components/ui/label"; // This import is now technically unused but harmless
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Check, Star, Zap, Crown, Rocket, HelpCircle, X, Loader2 } from "lucide-react"; // Added Loader2 for loading spinner
import ComparePlansTable from "../components/pricing/ComparePlansTable";

const DEFINED_PLANS = [
    { planId: 'basic', name: 'الباقة الأساسية', price: 99, features: ["10 تحليلات SEO شهرياً", "تحليل SGE أساسي", "اكتشاف 5 منافسين", "دعم عبر البريد الإلكتروني"] },
    { planId: 'professional', name: 'الباقة الاحترافية', price: 199, features: ["50 تحليل SEO شهرياً", "تحليل SGE متقدم مع أكواد", "تحليل غير محدود للمنافسين", "محلل الكلمات المفتاحية", "دعم فوري عبر الدردشة"] },
    { planId: 'business', name: 'باقة الأعمال', price: 399, features: ["تحليلات SEO غير محدودة", "جميع مزايا الباقة الاحترافية", "ربط WordPress للتحسين التلقائي", "تقارير مخصصة", "مدير حساب مخصص"] }
];

export default function PricingPage() {
    const [plans] = useState(DEFINED_PLANS);
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // تحديث حالة المستخدم عند تحميل الصفحة
    useEffect(() => {
        const fetchUser = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                setCurrentUser(user);
            } catch (error) {
                // If User.me() fails (e.g., no token, invalid token), user is not logged in.
                setCurrentUser(null);
            } finally {
                setIsLoading(false);
            }
        };
        fetchUser();
    }, []);

    // دالة للتعامل مع اختيار الباقة (تسجيل أو ترقية)
    const handleSelectPlan = async (plan) => {
        if (!currentUser) {
            // إذا لم يكن المستخدم مسجلاً، اطلب منه تسجيل الدخول / إنشاء حساب
            alert("يرجى تسجيل الدخول أو إنشاء حساب للاشتراك في الباقة.");
            await User.loginWithRedirect(createPageUrl(`Pricing`)); // توجيه لتسجيل الدخول ثم العودة لنفس الصفحة
            return;
        }

        // إذا كان المستخدم مسجلاً، قم بترقية اشتراكه
        if (currentUser.subscription_plan_id === plan.planId) {
            alert("أنت مشترك بالفعل في هذه الباقة.");
            return;
        }

        try {
            // هنا في التطبيق الحقيقي، ستكون هناك دعوة لواجهة برمجة تطبيقات للترقية أو تحديث داخلي
            // محاكاة لعملية الترقية باستخدام وظيفة تحديث بيانات المستخدم
            await User.updateMyUserData({
                subscription_plan_id: plan.planId,
                subscription_status: 'active' // أو أي حالة مناسبة بعد الترقية
            });

            alert(`🎉 مبروك ${currentUser.full_name}! تمت ترقية اشتراكك بنجاح إلى ${plan.name}!`);
            window.location.reload(); // تحديث الصفحة لإظهار التغييرات

        } catch (error) {
            console.error("Upgrade error:", error);
            alert("حدث خطأ أثناء محاولة ترقية اشتراكك.");
        }
    };

    const getPlanIcon = (planId) => {
        if (planId === 'basic') return <Star className="w-6 h-6" />;
        if (planId === 'professional') return <Zap className="w-6 h-6" />;
        if (planId === 'business') return <Crown className="w-6 h-6" />;
        return <Rocket className="w-6 h-6" />;
    };

    const getPlanColors = (planId) => {
        if (planId === 'basic') return { gradient: "from-blue-500 to-blue-600", bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-600" };
        if (planId === 'professional') return { gradient: "from-purple-500 to-purple-600", bg: "bg-purple-50", border: "border-purple-200", text: "text-purple-600" };
        if (planId === 'business') return { gradient: "from-yellow-500 to-orange-500", bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-600" };
        return { gradient: "from-gray-500 to-gray-600", bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-600" };
    };
    
    const faqs = [
        { question: "هل يمكنني إلغاء اشتراكي في أي وقت؟", answer: "نعم، يمكنك إلغاء اشتراكك في أي وقت من لوحة التحكم. سيظل اشتراكك فعالاً حتى نهاية دورة الفوترة الحالية." },
        { question: "هل تتضمن جميع الباقات الدعم الفني؟", answer: "نعم، جميع الباقات تتضمن الدعم الفني. الباقة الأساسية تتضمن دعماً عبر البريد الإلكتروني، بينما الباقات المتقدمة تتضمن دعماً فورياً." },
        { question: "هل يمكنني تغيير باقتي لاحقاً؟", answer: "نعم، يمكنك ترقية أو تقليل باقتك في أي وقت من لوحة التحكم. التغييرات ستسري مفعولها في دورة الفوترة التالية." },
        { question: "هل البيانات آمنة ومحمية؟", answer: "نعم، نحن نستخدم أحدث معايير الأمان والتشفير لحماية بياناتك. جميع التحليلات محفوظة بشكل آمن على خوادمنا المحمية." }
    ];

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
                <div className="flex flex-col items-center">
                    <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
                    <p className="mt-4 text-gray-700 text-lg">جاري تحميل البيانات...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16">
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 gradient-text">
                            باقات اشتراك تناسب الجميع
                        </h1>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                            اختر الباقة المناسبة لاحتياجاتك واحصل على تحليلات SEO احترافية مصممة خصيصاً لسوق الخليج
                        </p>

                        {/* معلومات حالة المستخدم الحالية للتشخيص */}
                        <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg max-w-md mx-auto">
                            <h3 className="font-bold text-green-800 mb-2">📊 حالة المستخدم الحالية</h3>
                            <p className="text-sm text-green-700">
                                {currentUser 
                                  ? `✅ مرحباً ${currentUser.full_name || currentUser.email}! | الباقة: ${currentUser.subscription_plan_id || 'لا يوجد'}` 
                                  : "❌ لست مسجلاً. قم بتسجيل الدخول للاشتراك."}
                            </p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-start">
                        {plans.map((plan) => {
                            const colors = getPlanColors(plan.planId);
                            const isCurrentUserPlan = currentUser?.subscription_plan_id === plan.planId;
                            
                            return (
                                <Card 
                                    key={plan.planId} 
                                    className={`flex flex-col h-full card-hover shadow-xl transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${isCurrentUserPlan ? `border-2 ${colors.border}` : 'border'} ${colors.bg} relative overflow-hidden`}
                                >
                                    {plan.planId === 'professional' && (
                                        <div className="absolute top-4 right-4">
                                            <Badge className="bg-yellow-500 text-white">الأكثر شعبية</Badge>
                                        </div>
                                    )}
                                    <CardHeader className="text-center pb-6">
                                        <div className={`w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r ${colors.gradient} flex items-center justify-center text-white`}>
                                            {getPlanIcon(plan.planId)}
                                        </div>
                                        <CardTitle className="text-2xl font-bold text-gray-900">{plan.name}</CardTitle>
                                        <div className="text-4xl font-bold text-gray-900 mt-2">
                                            {plan.price} 
                                            <span className="text-lg text-gray-600 font-normal">درهم/شهر</span>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex-grow space-y-4">
                                        {plan.features.map((feature, idx) => (
                                            <div key={idx} className="flex items-center gap-3">
                                                <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                                                <span className="text-gray-700">{feature}</span>
                                            </div>
                                        ))}
                                    </CardContent>
                                    <CardFooter>
                                        <Button 
                                            className={`w-full h-12 text-lg font-semibold ${isCurrentUserPlan ? 'bg-gray-400 hover:bg-gray-500' : `bg-gradient-to-r ${colors.gradient} hover:opacity-90`} transition-all duration-300`}
                                            onClick={() => handleSelectPlan(plan)}
                                            disabled={isCurrentUserPlan}
                                        >
                                            {isCurrentUserPlan 
                                                ? "باقتك الحالية" 
                                                : currentUser
                                                ? "اشترك الآن"
                                                : "سجل للاشتراك"
                                            }
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>
                </div>

                <div className="max-w-7xl mx-auto mt-24 space-y-16">
                    <ComparePlansTable plans={plans} />
                    
                    <div className="max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold text-center mb-12 gradient-text">الأسئلة الشائعة</h2>
                        <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem key={index} value={`item-${index}`}>
                                    <AccordionTrigger className="text-right">
                                        <div className="flex items-center gap-3">
                                            <HelpCircle className="w-5 h-5 text-blue-600" />
                                            {faq.question}
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="text-gray-600 leading-relaxed">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </div>
            </div>
        </>
    );
}
