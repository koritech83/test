import React, { useState, useEffect } from "react";
import { User } from "@/api/entities";
import { SEOAnalysis } from "@/api/entities";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
    Users, 
    Search, 
    Eye, 
    BarChart3,
    Calendar,
    Mail,
    Shield,
    Activity
} from "lucide-react";

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [userStats, setUserStats] = useState({});
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedUser, setSelectedUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadUsersData();
    }, []);

    useEffect(() => {
        // تصفية المستخدمين بناءً على البحث
        const filtered = users.filter(user => 
            user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredUsers(filtered);
    }, [users, searchTerm]);

    const loadUsersData = async () => {
        try {
            // جلب جميع المستخدمين
            const allUsers = await User.list();
            setUsers(allUsers);

            // جلب التحليلات لحساب إحصائيات كل مستخدم
            const allAnalyses = await SEOAnalysis.list();
            
            // تجميع إحصائيات لكل مستخدم
            const stats = {};
            allUsers.forEach(user => {
                const userAnalyses = allAnalyses.filter(a => a.created_by === user.email);
                stats[user.email] = {
                    analysesCount: userAnalyses.length,
                    avgScore: userAnalyses.length > 0 
                        ? Math.round(userAnalyses.reduce((sum, a) => sum + (a.seo_score || 0), 0) / userAnalyses.length)
                        : 0,
                    lastActivity: userAnalyses.length > 0 
                        ? userAnalyses[0].created_date 
                        : user.created_date
                };
            });
            
            setUserStats(stats);
        } catch (error) {
            console.error("Error loading users data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewUser = (user) => {
        setSelectedUser(user);
    };

    const getRoleColor = (role) => {
        switch (role) {
            case 'admin':
                return 'bg-red-100 text-red-700 border-red-200';
            case 'user':
                return 'bg-blue-100 text-blue-700 border-blue-200';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-200';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'غير متاح';
        return new Date(dateString).toLocaleDateString('ar-SA');
    };

    if (isLoading) {
        return (
            <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-600">جاري تحميل بيانات المستخدمين...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* User Search and Summary */}
            <Card className="card-hover">
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        <Users className="w-6 h-6 text-blue-600" />
                        إدارة المستخدمين ({users.length} مستخدم)
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute right-3 top-3 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="البحث عن مستخدم (الاسم أو البريد الإلكتروني)..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pr-10"
                            />
                        </div>
                        <div className="text-sm text-gray-600">
                            {filteredUsers.length} من {users.length} مستخدم
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Users Table */}
            <Card className="card-hover">
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gray-50">
                                    <TableHead className="text-right">المستخدم</TableHead>
                                    <TableHead className="text-right">الدور</TableHead>
                                    <TableHead className="text-right">عدد التحليلات</TableHead>
                                    <TableHead className="text-right">متوسط النقاط</TableHead>
                                    <TableHead className="text-right">آخر نشاط</TableHead>
                                    <TableHead className="text-right">الإجراءات</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredUsers.map((user) => (
                                    <TableRow key={user.id} className="hover:bg-gray-50">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                                    {user.full_name?.charAt(0) || '؟'}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{user.full_name || 'غير محدد'}</p>
                                                    <p className="text-sm text-gray-600">{user.email}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={getRoleColor(user.role)}>
                                                {user.role === 'admin' ? 'مدير' : 'مستخدم'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <BarChart3 className="w-4 h-4 text-blue-500" />
                                                <span className="font-medium">
                                                    {userStats[user.email]?.analysesCount || 0}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <span className={`font-bold ${
                                                    (userStats[user.email]?.avgScore || 0) >= 80 ? 'text-green-600' :
                                                    (userStats[user.email]?.avgScore || 0) >= 60 ? 'text-yellow-600' :
                                                    'text-red-600'
                                                }`}>
                                                    {userStats[user.email]?.avgScore || 0}/100
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-sm text-gray-600">
                                                {formatDate(userStats[user.email]?.lastActivity)}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleViewUser(user)}
                                                className="flex items-center gap-2"
                                            >
                                                <Eye className="w-4 h-4" />
                                                عرض
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* User Details Modal/Panel */}
            {selectedUser && (
                <Card className="card-hover border-2 border-blue-200">
                    <CardHeader className="bg-blue-50">
                        <CardTitle className="flex items-center gap-3">
                            <Shield className="w-6 h-6 text-blue-600" />
                            تفاصيل المستخدم: {selectedUser.full_name}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <Mail className="w-5 h-5 text-gray-500" />
                                    <div>
                                        <p className="text-sm text-gray-600">البريد الإلكتروني</p>
                                        <p className="font-medium">{selectedUser.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Calendar className="w-5 h-5 text-gray-500" />
                                    <div>
                                        <p className="text-sm text-gray-600">تاريخ التسجيل</p>
                                        <p className="font-medium">{formatDate(selectedUser.created_date)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Shield className="w-5 h-5 text-gray-500" />
                                    <div>
                                        <p className="text-sm text-gray-600">الدور</p>
                                        <Badge className={getRoleColor(selectedUser.role)}>
                                            {selectedUser.role === 'admin' ? 'مدير' : 'مستخدم'}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <h4 className="font-semibold text-blue-900 mb-3">إحصائيات الاستخدام</h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between">
                                            <span className="text-blue-700">إجمالي التحليلات</span>
                                            <span className="font-bold text-blue-900">
                                                {userStats[selectedUser.email]?.analysesCount || 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-blue-700">متوسط النقاط</span>
                                            <span className="font-bold text-blue-900">
                                                {userStats[selectedUser.email]?.avgScore || 0}/100
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-blue-700">آخر نشاط</span>
                                            <span className="font-bold text-blue-900">
                                                {formatDate(userStats[selectedUser.email]?.lastActivity)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="mt-6 flex justify-end">
                            <Button
                                variant="outline"
                                onClick={() => setSelectedUser(null)}
                            >
                                إغلاق
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}