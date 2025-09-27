
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { SEOAnalysis } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
    Users, 
    BarChart3, 
    TrendingUp, 
    Globe,
    Calendar,
    Zap,
    Target,
    Activity
} from "lucide-react";

export default function AdminOverview() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalAnalyses: 0,
        todayAnalyses: 0,
        activeUsersToday: 0,
        avgScore: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            // جلب إحصائيات المستخدمين
            const allUsers = await User.list();
            
            // جلب جميع التحليلات
            const allAnalyses = await SEOAnalysis.list("-created_date", 100);
            
            // حساب إحصائيات اليوم
            const today = new Date().toISOString().split('T')[0];
            const todayAnalyses = allAnalyses.filter(analysis => 
                analysis.created_date?.startsWith(today)
            );
            
            // حساب المتوسط العام للنقاط
            const validScores = allAnalyses.filter(a => a.seo_score > 0);
            const avgScore = validScores.length > 0 
                ? Math.round(validScores.reduce((sum, a) => sum + a.seo_score, 0) / validScores.length)
                : 0;

            // أحدث النشاطات
            const recentActivities = allAnalyses.slice(0, 5).map(analysis => ({
                id: analysis.id,
                type: 'analysis_created',
                description: `تحليل جديد لموقع ${analysis.website_url}`,
                user: analysis.created_by,
                timestamp: analysis.created_date,
                score: analysis.seo_score
            }));

            setStats({
                totalUsers: allUsers.length,
                totalAnalyses: allAnalyses.length,
                todayAnalyses: todayAnalyses.length,
                activeUsersToday: new Set(todayAnalyses.map(a => a.created_by)).size,
                avgScore: avgScore
            });

            setRecentActivity(recentActivities);
        } catch (error) {
            console.error("Error loading dashboard data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-600">جاري تحميل الإحصائيات...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="card-hover border-2 border-blue-100">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">إجمالي المستخدمين</p>
                                <p className="text-3xl font-bold text-blue-600">{stats.totalUsers}</p>
                            </div>
                            <Users className="w-8 h-8 text-blue-600" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover border-2 border-green-100">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">إجمالي التحليلات</p>
                                <p className="text-3xl font-bold text-green-600">{stats.totalAnalyses}</p>
                            </div>
                            <BarChart3 className="w-8 h-8 text-green-600" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover border-2 border-yellow-100">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">تحليلات اليوم</p>
                                <p className="text-3xl font-bold text-yellow-600">{stats.todayAnalyses}</p>
                            </div>
                            <Calendar className="w-8 h-8 text-yellow-600" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover border-2 border-purple-100">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">متوسط النقاط</p>
                                <p className="text-3xl font-bold text-purple-600">{stats.avgScore}/100</p>
                            </div>
                            <Target className="w-8 h-8 text-purple-600" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Activity */}
            <Card className="card-hover">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <Activity className="w-6 h-6 text-blue-600" />
                        النشاط الأخير
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {recentActivity.length > 0 ? (
                        <div className="space-y-4">
                            {recentActivity.map((activity) => (
                                <div key={activity.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <BarChart3 className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">{activity.description}</p>
                                            <p className="text-sm text-gray-600">
                                                بواسطة: {activity.user} • 
                                                {new Date(activity.timestamp).toLocaleDateString('ar-SA')}
                                            </p>
                                        </div>
                                    </div>
                                    {activity.score && (
                                        <Badge 
                                            className={`${
                                                activity.score >= 80 ? 'bg-green-100 text-green-700' :
                                                activity.score >= 60 ? 'bg-yellow-100 text-yellow-700' :
                                                'bg-red-100 text-red-700'
                                            }`}
                                        >
                                            {activity.score}/100
                                        </Badge>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            <Activity className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p>لا توجد أنشطة حديثة</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Quick Stats Grid */}
            <div className="grid md:grid-cols-2 gap-8">
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <TrendingUp className="w-6 h-6 text-green-600" />
                            إحصائيات سريعة
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">مستخدمين نشطين اليوم</span>
                            <span className="font-bold text-green-600">{stats.activeUsersToday}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">متوسط التحليلات لكل مستخدم</span>
                            <span className="font-bold text-blue-600">
                                {stats.totalUsers > 0 ? Math.round(stats.totalAnalyses / stats.totalUsers) : 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600">نسبة النشاط اليومي</span>
                            <div className="flex items-center gap-2">
                                <Progress 
                                    value={stats.totalUsers > 0 ? (stats.activeUsersToday / stats.totalUsers) * 100 : 0} 
                                    className="w-20 h-2" 
                                />
                                <span className="font-bold text-purple-600">
                                    {stats.totalUsers > 0 ? Math.round((stats.activeUsersToday / stats.totalUsers) * 100) : 0}%
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Globe className="w-6 h-6 text-blue-600" />
                            ملخص الأداء
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="text-center">
                            <div className="text-4xl font-bold text-blue-600 mb-2">
                                {stats.avgScore}/100
                            </div>
                            <p className="text-gray-600 mb-4">متوسط نقاط SEO العام</p>
                            <Progress value={stats.avgScore} className="h-3" />
                        </div>
                        <div className="pt-4 border-t border-gray-200">
                            <p className="text-sm text-gray-600 text-center">
                                {stats.avgScore >= 80 && "أداء ممتاز للتطبيق! المستخدمون يحصلون على نتائج عالية"}
                                {stats.avgScore >= 60 && stats.avgScore < 80 && "أداء جيد، يمكن تحسين خوارزميات التحليل"}
                                {stats.avgScore < 60 && "يحتاج التطبيق لمراجعة خوارزميات التحليل وتحسينها"}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
