
import React, { useState, useEffect } from "react";
import { SEOAnalysis } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
    BarChart3, 
    TrendingUp, 
    Globe,
    Calendar,
    Target,
    Zap,
    PieChart
} from "lucide-react";
import { 
    BarChart, 
    Bar, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    PieChart as RechartsPieChart,
    Cell
} from 'recharts';

export default function AnalyticsReports() {
    const [analyses, setAnalyses] = useState([]);
    const [reportPeriod, setReportPeriod] = useState("7"); // أيام
    const [analyticsData, setAnalyticsData] = useState({
        totalAnalyses: 0,
        avgScore: 0,
        scoreDistribution: [],
        dailyAnalyses: [],
        regionDistribution: [],
        topPerformingWebsites: []
    });
    const [isLoading, setIsLoading] = useState(true);

    const loadAnalyticsData = async () => {
        try {
            const allAnalyses = await SEOAnalysis.list("-created_date");
            setAnalyses(allAnalyses);

            // فلترة البيانات حسب الفترة المحددة
            const daysAgo = parseInt(reportPeriod);
            const cutoffDate = new Date();
            cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
            
            const filteredAnalyses = allAnalyses.filter(analysis => 
                new Date(analysis.created_date) >= cutoffDate
            );

            // حساب الإحصائيات
            const totalAnalyses = filteredAnalyses.length;
            const avgScore = totalAnalyses > 0 
                ? Math.round(filteredAnalyses.reduce((sum, a) => sum + (a.seo_score || 0), 0) / totalAnalyses)
                : 0;

            // توزيع النقاط
            const scoreRanges = [
                { name: "ممتاز (80-100)", min: 80, max: 100, count: 0, color: "#22c55e" },
                { name: "جيد (60-79)", min: 60, max: 79, count: 0, color: "#eab308" },
                { name: "يحتاج تحسين (0-59)", min: 0, max: 59, count: 0, color: "#ef4444" }
            ];

            filteredAnalyses.forEach(analysis => {
                const score = analysis.seo_score || 0;
                scoreRanges.forEach(range => {
                    if (score >= range.min && score <= range.max) {
                        range.count++;
                    }
                });
            });

            // التحليلات اليومية
            const dailyData = {};
            for (let i = daysAgo - 1; i >= 0; i--) {
                const date = new Date();
                date.setDate(date.getDate() - i);
                const dateKey = date.toISOString().split('T')[0];
                dailyData[dateKey] = { date: dateKey, count: 0 };
            }

            filteredAnalyses.forEach(analysis => {
                const dateKey = analysis.created_date?.split('T')[0];
                if (dailyData[dateKey]) {
                    dailyData[dateKey].count++;
                }
            });

            const dailyAnalyses = Object.values(dailyData);

            // توزيع المناطق
            const regionCount = {};
            filteredAnalyses.forEach(analysis => {
                const region = analysis.target_region || 'غير محدد';
                regionCount[region] = (regionCount[region] || 0) + 1;
            });

            const regionDistribution = Object.entries(regionCount).map(([region, count]) => ({
                region,
                count,
                percentage: Math.round((count / totalAnalyses) * 100)
            }));

            // أفضل المواقع أداءً
            const topPerformingWebsites = filteredAnalyses
                .filter(a => a.seo_score > 0)
                .sort((a, b) => (b.seo_score || 0) - (a.seo_score || 0))
                .slice(0, 5)
                .map(analysis => ({
                    website: analysis.website_url?.replace(/https?:\/\//, '') || 'غير محدد',
                    score: analysis.seo_score || 0,
                    user: analysis.created_by,
                    date: analysis.created_date
                }));

            setAnalyticsData({
                totalAnalyses,
                avgScore,
                scoreDistribution: scoreRanges,
                dailyAnalyses,
                regionDistribution,
                topPerformingWebsites
            });

        } catch (error) {
            console.error("Error loading analytics data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadAnalyticsData();
    }, [reportPeriod]);

    if (isLoading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-600">جاري تحميل التقارير...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Period Selection */}
            <Card className="card-hover">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">فترة التقرير</h3>
                        <Select value={reportPeriod} onValueChange={setReportPeriod}>
                            <SelectTrigger className="w-48">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7">آخر 7 أيام</SelectItem>
                                <SelectItem value="30">آخر 30 يوم</SelectItem>
                                <SelectItem value="90">آخر 3 أشهر</SelectItem>
                                <SelectItem value="365">آخر سنة</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Analytics Summary */}
            <div className="grid md:grid-cols-3 gap-6">
                <Card className="card-hover border-2 border-blue-100">
                    <CardContent className="p-6 text-center">
                        <BarChart3 className="w-10 h-10 text-blue-600 mx-auto mb-3" />
                        <div className="text-3xl font-bold text-blue-600">{analyticsData.totalAnalyses}</div>
                        <div className="text-sm text-gray-600">تحليل تم إجراؤه</div>
                    </CardContent>
                </Card>

                <Card className="card-hover border-2 border-green-100">
                    <CardContent className="p-6 text-center">
                        <Target className="w-10 h-10 text-green-600 mx-auto mb-3" />
                        <div className="text-3xl font-bold text-green-600">{analyticsData.avgScore}/100</div>
                        <div className="text-sm text-gray-600">متوسط نقاط SEO</div>
                    </CardContent>
                </Card>

                <Card className="card-hover border-2 border-purple-100">
                    <CardContent className="p-6 text-center">
                        <Globe className="w-10 h-10 text-purple-600 mx-auto mb-3" />
                        <div className="text-3xl font-bold text-purple-600">
                            {analyticsData.regionDistribution.length}
                        </div>
                        <div className="text-sm text-gray-600">منطقة مستهدفة</div>
                    </CardContent>
                </Card>
            </div>

            {/* Daily Analyses Chart */}
            <Card className="card-hover">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <TrendingUp className="w-6 h-6 text-blue-600" />
                        التحليلات اليومية
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData.dailyAnalyses}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis 
                                    dataKey="date" 
                                    tickFormatter={(date) => new Date(date).toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' })}
                                />
                                <YAxis />
                                <Tooltip 
                                    labelFormatter={(date) => new Date(date).toLocaleDateString('ar-SA')}
                                    formatter={(value) => [value, 'عدد التحليلات']}
                                />
                                <Bar dataKey="count" fill="#3b82f6" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Score Distribution & Top Websites */}
            <div className="grid md:grid-cols-2 gap-8">
                {/* Score Distribution */}
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <PieChart className="w-6 h-6 text-green-600" />
                            توزيع النقاط
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {analyticsData.scoreDistribution.map((range, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div 
                                            className="w-4 h-4 rounded-full" 
                                            style={{ backgroundColor: range.color }}
                                        ></div>
                                        <span className="text-sm text-gray-700">{range.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Progress 
                                            value={analyticsData.totalAnalyses > 0 ? (range.count / analyticsData.totalAnalyses) * 100 : 0} 
                                            className="w-20 h-2" 
                                        />
                                        <span className="font-bold text-gray-900 w-8">{range.count}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Top Performing Websites */}
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Target className="w-6 h-6 text-yellow-600" />
                            أفضل المواقع أداءً
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {analyticsData.topPerformingWebsites.map((website, index) => (
                                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-gradient-to-r from-yellow-500 to-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">{website.website}</p>
                                            <p className="text-xs text-gray-600">{website.user}</p>
                                        </div>
                                    </div>
                                    <Badge className="bg-green-100 text-green-700">
                                        {website.score}/100
                                    </Badge>
                                </div>
                            ))}
                            {analyticsData.topPerformingWebsites.length === 0 && (
                                <div className="text-center py-4 text-gray-500">
                                    لا توجد تحليلات في هذه الفترة
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Regional Distribution */}
            {analyticsData.regionDistribution.length > 0 && (
                <Card className="card-hover">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3">
                            <Globe className="w-6 h-6 text-purple-600" />
                            التوزيع الجغرافي للتحليلات
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid md:grid-cols-3 gap-6">
                            {analyticsData.regionDistribution.map((region, index) => (
                                <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600 mb-2">
                                        {region.count}
                                    </div>
                                    <div className="text-sm text-gray-600 mb-2">{region.region}</div>
                                    <Progress value={region.percentage} className="h-2" />
                                    <div className="text-xs text-gray-500 mt-1">
                                        {region.percentage}% من الإجمالي
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
