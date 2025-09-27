import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Check, X, Star, Zap, Crown, Shield } from 'lucide-react';

export default function ComparePlansTable({ plans }) {
    const allFeatures = [
        "تحليلات SEO شهرياً",
        "تحليل SGE",
        "اكتشاف المنافسين",
        "محلل الكلمات المفتاحية",
        "دعم فوري عبر الدردشة",
        "ربط WordPress للتحسين التلقائي",
        "تقارير مخصصة",
        "مدير حساب مخصص"
    ];

    const getFeatureValue = (plan, featureName) => {
        if (featureName === "تحليلات SEO شهرياً") {
            if (plan.name.includes('الأعمال')) return "غير محدود";
            if (plan.name.includes('الاحترافية')) return "50";
            if (plan.name.includes('الأساسية')) return "10";
        }
        if (featureName === "اكتشاف المنافسين") {
            if (plan.name.includes('الاحترافية') || plan.name.includes('الأعمال')) return "غير محدود";
            if (plan.name.includes('الأساسية')) return "5";
        }
        if (featureName === "تحليل SGE") {
            if (plan.name.includes('الاحترافية') || plan.name.includes('الأعمال')) return "متقدم مع أكواد";
            if (plan.name.includes('الأساسية')) return "أساسي";
        }
        
        const hasFeature = plan.features.some(f => f.includes(featureName));
        return hasFeature ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <X className="w-5 h-5 text-red-500 mx-auto" />;
    };

    const getPlanIcon = (planName) => {
        if (planName.includes('الأساسية')) return <Star className="w-5 h-5 inline-block ml-2" />;
        if (planName.includes('الاحترافية')) return <Zap className="w-5 h-5 inline-block ml-2" />;
        if (planName.includes('الأعمال')) return <Crown className="w-5 h-5 inline-block ml-2" />;
    };

    return (
        <Card className="border-2 border-blue-100">
            <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold gradient-text">
                    مقارنة شاملة بين الباقات
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[300px] text-right">الميزة</TableHead>
                                {plans.map(plan => (
                                    <TableHead key={plan.planId} className="text-center font-bold">
                                        {getPlanIcon(plan.name)}
                                        {plan.name}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {allFeatures.map(feature => (
                                <TableRow key={feature}>
                                    <TableCell className="font-semibold text-gray-700">{feature}</TableCell>
                                    {plans.map(plan => (
                                        <TableCell key={plan.planId} className="text-center text-gray-800 font-medium">
                                            {getFeatureValue(plan, feature)}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}