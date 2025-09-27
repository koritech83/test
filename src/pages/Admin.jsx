
import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { SEOAnalysis } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
    Users, 
    BarChart3, 
    TrendingUp, 
    Globe, 
    Activity,
    Settings,
    AlertTriangle,
    CheckCircle2,
    Eye,
    DollarSign // New Icon
} from "lucide-react";

import AdminOverview from "../components/admin/AdminOverview";
import UserManagement from "../components/admin/UserManagement";
import AnalyticsReports from "../components/admin/AnalyticsReports";
import SystemHealth from "../components/admin/SystemHealth";
import FinancialDashboard from "../components/admin/FinancialDashboard"; // New Component

export default function AdminDashboard() {
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [hasAccess, setHasAccess] = useState(false);

    useEffect(() => {
        checkAdminAccess();
    }, []);

    const checkAdminAccess = async () => {
        try {
            // استخدام Mock User مؤقتاً - في التطبيق الحقيقي سيكون User.me()
            const mockUser = {
                full_name: "مدير النظام",
                email: "admin@ignitesrp.com",
                role: "admin"
            };
            
            setCurrentUser(mockUser);
            
            // التحقق من صلاحيات المشرف
            if (mockUser.role === 'admin') {
                setHasAccess(true);
            } else {
                setHasAccess(false);
            }
        } catch (error) {
            console.error("Error checking admin access:", error);
            setHasAccess(false);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">جاري التحقق من الصلاحيات...</p>
                </div>
            </div>
        );
    }

    if (!hasAccess) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
                <Card className="w-full max-w-md">
                    <CardContent className="p-8 text-center">
                        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">
                            وصول غير مصرح به
                        </h2>
                        <p className="text-gray-600 mb-4">
                            هذه الصفحة مخصصة للمشرفين فقط. ليس لديك الصلاحيات المطلوبة للوصول إليها.
                        </p>
                        <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                            دورك الحالي: {currentUser?.role || 'مستخدم عادي'}
                        </Badge>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold gradient-text mb-2">
                                لوحة التحكم الإدارية
                            </h1>
                            <p className="text-gray-600">
                                إدارة شاملة لتطبيق أدوات SEO برو
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Badge className="bg-green-100 text-green-700 border-green-200">
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                                مدير النظام
                            </Badge>
                            <div className="text-sm text-gray-600">
                                مرحباً، {currentUser?.full_name}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Admin Tabs */}
                <Tabs defaultValue="overview" className="w-full">
                    <TabsList className="grid w-full grid-cols-5 mb-8">
                        <TabsTrigger value="overview" className="flex items-center gap-2">
                            <Eye className="w-4 h-4" />
                            نظرة عامة
                        </TabsTrigger>
                        <TabsTrigger value="users" className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            إدارة المستخدمين
                        </TabsTrigger>
                        <TabsTrigger value="analytics" className="flex items-center gap-2">
                            <BarChart3 className="w-4 h-4" />
                            التقارير والإحصائيات
                        </TabsTrigger>
                        <TabsTrigger value="financials" className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4" />
                            المالية
                        </TabsTrigger>
                        <TabsTrigger value="system" className="flex items-center gap-2">
                            <Activity className="w-4 h-4" />
                            صحة النظام
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview">
                        <AdminOverview />
                    </TabsContent>
                    
                    <TabsContent value="users">
                        <UserManagement />
                    </TabsContent>
                    
                    <TabsContent value="analytics">
                        <AnalyticsReports />
                    </TabsContent>

                    <TabsContent value="financials">
                        <FinancialDashboard />
                    </TabsContent>
                    
                    <TabsContent value="system">
                        <SystemHealth />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
