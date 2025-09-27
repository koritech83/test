import React, { useState, useEffect } from "react";
import { SEOAnalysis } from "@/api/entities";
import { User } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
    Activity, 
    CheckCircle2, 
    AlertTriangle,
    Zap,
    Database,
    Clock,
    TrendingUp
} from "lucide-react";

export default function SystemHealth() {
    const [systemStats, setSystemStats] = useState({
        dbHealth: 100,
        apiResponseTime: 0,
        successRate: 0,
        activeConnections: 0,
        totalStorage: 0,
        errorRate: 0
    });
    const [recentErrors, setRecentErrors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadSystemHealth();
    }, []);

    const loadSystemHealth = async () => {
        try {
            // محاكاة فحص صحة النظام
            const startTime = Date.now();
            
            // اختبار قاعدة البيانات
            const users = await User.list();
            const analyses = await SEOAnalysis.list();
            
            const endTime = Date.now();
            const responseTime = endTime - startTime;

            // حساب معدل النجاح بناءً على التحليلات
            const recentAnalyses = analyses.slice(0, 50); // آخر 50 تحليل
            const successfulAnalyses = recentAnalyses.filter(a => a.seo_score > 0);
            const successRate = recentAnalyses.length > 0 
                ? Math.round((successfulAnalyses.length / recentAnalyses.length) * 100)
                : 100;

            // حساب حجم البيانات التقديري
            const estimatedStorage = (analyses.length * 5) + (users.length * 1); // KB تقديري

            setSystemStats({
                dbHealth: responseTime < 2000 ? 100 : responseTime < 5000 ? 80 : 60,
                apiResponseTime: responseTime,
                successRate: successRate,
                activeConnections: users.length,
                totalStorage: estimatedStorage,
                errorRate: 100 - successRate
            });

            // محاكاة أخطاء حديثة
            const mockErrors = recentAnalyses
                .filter(a => !a.seo_score || a.seo_score === 0)
                .slice(0, 5)
                .map(analysis => ({
                    id: analysis.id,
                    type: 'analysis_failed',
                    message: `فشل في تحليل ${analysis.website_url}`,
                    timestamp: analysis.created_date,
                    severity: 'warning'
                }));

            setRecentErrors(mockErrors);

        } catch (error) {
            console.error("Error loading system health:", error);
            setSystemStats(prev => ({ ...prev, dbHealth: 0, errorRate: 100 }));
        } finally {
            setIsLoading(false);
        }
    };

    const getHealthColor = (value) => {
        if (value >= 90) return "text-green-600";
        if (value >= 70) return "text-yellow-600";
        return "text-red-600";
    };

    const getHealthBg = (value) => {
        if (value >= 90) return "bg-green-50 border-green-200";
        if (value >= 70) return "bg-yellow-50 border-yellow-200";
        return "bg-red-50 border-red-200";
    };

    if (isLoading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-600">جاري فحص صحة النظام...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* System Health Overview */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className={`card-hover border-2 ${getHealthBg(systemStats.dbHealth)}`}>
                    <CardContent className="p-6 text-center">
                        <Database className={`w-8 h-8 mx-auto mb-3 ${getHealthColor(systemStats.dbHealth)}`} />
                        <div className={`text-2xl font-bold ${getHealthColor(systemStats.dbHealth)}`}>
                            {systemStats.dbHealth}%
                        </div>
                        <div className="text-sm text-gray-600">صحة قاعدة البيانات</div>
                        <Progress value={systemStats.dbHealth} className="mt-2 h-2" />
                    </CardContent>
                </Card>

                <Card className={`card-hover border-2 ${getHealthBg(systemStats.successRate)}`}>
                    <CardContent className="p-6 text-center">
                        <CheckCircle2 className={`w-8 h-8 mx-auto mb-3 ${getHealthColor(systemStats.successRate)}`} />
                        <div className={`text-2xl font-bold ${getHealthColor(systemStats.successRate)}`}>
                            {systemStats.successRate}%
                        </div>
                        <div className="text-sm text-gray-600">معدل نجاح التحليلات</div>
                        <Progress value={systemStats.successRate} className="mt-2 h-2" />
                    </CardContent>
                </Card>

                <Card className="card-hover border-2 border-blue-100">
                    <CardContent className="p-6 text-center">
                        <Clock className="w-8 h-8 text-blue-600 mx-auto mb-3" />
                        <div className="text-2xl font-bold text-blue-600">
                            {systemStats.apiResponseTime}ms
                        </div>
                        <div className="text-sm text-gray-600">زمن استجابة النظام</div>
                    </CardContent>
                </Card>

                <Card className="card-hover border-2 border-gray-100">
                    <CardContent className="p-6 text-center">
                        <Activity className="w-8 h-8 text-gray-600 mx-auto mb-3" />
                        <div className="text-2xl font-bold text-gray-600">
                            {systemStats.totalStorage} KB
                        </div>
                        <div className="text-sm text-gray-600">حجم البيانات التقديري</div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Errors */}
            <Card className="card-hover">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <AlertTriangle className="w-6 h-6 text-yellow-600" />
                        أحدث المشاكل أو الأخطاء
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {recentErrors.length > 0 ? (
                        <div className="space-y-3">
                            {recentErrors.map((error, index) => (
                                <div key={index} className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                                        <div>
                                            <p className="font-medium text-yellow-900">{error.message}</p>
                                            <p className="text-sm text-yellow-700">
                                                {new Date(error.timestamp).toLocaleString('ar-SA')}
                                            </p>
                                        </div>
                                    </div>
                                    <Badge className="bg-yellow-100 text-yellow-800">
                                        {error.severity}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                            <p className="text-green-600 font-medium">
                                ممتاز! لا توجد أخطاء حديثة في النظام
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* System Status Summary */}
            <Card className="card-hover">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <Zap className="w-6 h-6 text-blue-600" />
                        ملخص حالة النظام
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-semibold text-gray-700 mb-2">الاستقرار العام</h4>
                            <div className={`text-3xl font-bold ${
                                systemStats.dbHealth >= 90 && systemStats.successRate >= 90 ? 'text-green-600' :
                                systemStats.dbHealth >= 70 && systemStats.successRate >= 70 ? 'text-yellow-600' :
                                'text-red-600'
                            }`}>
                                {systemStats.dbHealth >= 90 && systemStats.successRate >= 90 ? '🟢' :
                                 systemStats.dbHealth >= 70 && systemStats.successRate >= 70 ? '🟡' : '🔴'}
                            </div>
                            <p className="text-sm text-gray-600 mt-2">
                                {systemStats.dbHealth >= 90 && systemStats.successRate >= 90 ? 'مستقر تماماً' :
                                 systemStats.dbHealth >= 70 && systemStats.successRate >= 70 ? 'مستقر نسبياً' : 'يحتاج انتباه'}
                            </p>
                        </div>

                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-semibold text-gray-700 mb-2">الأداء</h4>
                            <div className={`text-2xl font-bold ${
                                systemStats.apiResponseTime < 2000 ? 'text-green-600' :
                                systemStats.apiResponseTime < 5000 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                                {systemStats.apiResponseTime < 2000 ? 'سريع' :
                                 systemStats.apiResponseTime < 5000 ? 'متوسط' : 'بطيء'}
                            </div>
                            <p className="text-sm text-gray-600 mt-2">
                                زمن الاستجابة: {systemStats.apiResponseTime}ms
                            </p>
                        </div>

                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-semibold text-gray-700 mb-2">الموثوقية</h4>
                            <div className={`text-2xl font-bold ${getHealthColor(systemStats.successRate)}`}>
                                {systemStats.successRate}%
                            </div>
                            <p className="text-sm text-gray-600 mt-2">
                                معدل نجاح العمليات
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}