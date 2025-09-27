
import React, { useState, useEffect, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { DollarSign, TrendingUp, TrendingDown, Settings, Banknote, Landmark, PlusCircle, Package } from 'lucide-react';
import { SubscriptionPlan } from '@/api/entities';
import { PaymentTransaction } from '@/api/entities';
import { Expense } from '@/api/entities';
import { FinancialSettings } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge"; // تم إصلاح المشكلة: إضافة استيراد Badge

// دالة مساعدة لتنسيق العملة
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('ar-AE', { style: 'currency', currency: 'AED' }).format(amount || 0);
};

const FinancialOverview = ({ transactions, expenses, settings }) => {
    const financialSummary = useMemo(() => {
        const totalRevenue = transactions.reduce((sum, t) => sum + (t.status === 'completed' ? t.amount : 0), 0);
        const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
        const netProfitBeforeTax = totalRevenue - totalExpenses;

        const vatRate = parseFloat(settings.find(s => s.setting_key === 'vat_rate')?.setting_value) || 0;
        const corporateTaxRate = parseFloat(settings.find(s => s.setting_key === 'corporate_tax_rate')?.setting_value) || 0;

        const vatAmount = (totalRevenue * vatRate) / 100;
        const corporateTaxAmount = (netProfitBeforeTax > 0 ? netProfitBeforeTax * corporateTaxRate / 100 : 0);
        const totalTax = vatAmount + corporateTaxAmount;
        const netProfitAfterTax = netProfitBeforeTax - totalTax;

        return {
            totalRevenue,
            totalExpenses,
            netProfitBeforeTax,
            vatAmount,
            corporateTaxAmount,
            totalTax,
            netProfitAfterTax
        };
    }, [transactions, expenses, settings]);

    // تم إصلاح المشكلة: إزالة الدالة المكررة من هنا واستخدام الدالة العامة
    return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">إجمالي الإيرادات</CardTitle>
                    <DollarSign className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(financialSummary.totalRevenue)}</div>
                    <p className="text-xs text-gray-500">من جميع الاشتراكات المكتملة</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">إجمالي المصروفات</CardTitle>
                    <TrendingDown className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-red-600">{formatCurrency(financialSummary.totalExpenses)}</div>
                    <p className="text-xs text-gray-500">جميع التكاليف التشغيلية المسجلة</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">صافي الربح (بعد الضريبة)</CardTitle>
                    <TrendingUp className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{formatCurrency(financialSummary.netProfitAfterTax)}</div>
                    <p className="text-xs text-gray-500">بعد خصم المصروفات والضرائب</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">إجمالي الضرائب المحسوبة</CardTitle>
                    <Landmark className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-orange-600">{formatCurrency(financialSummary.totalTax)}</div>
                    <p className="text-xs text-gray-500">قيمة مضافة + ضريبة شركات</p>
                </CardContent>
            </Card>
        </div>
    );
};

const ManageTransactions = ({ transactions, plans, onReload }) => {
    const [userEmail, setUserEmail] = useState('');
    const [planId, setPlanId] = useState('');
    const [amount, setAmount] = useState('');
    const [status, setStatus] = useState('completed');

    const handlePlanChange = (selectedPlanId) => {
        setPlanId(selectedPlanId);
        const selectedPlan = plans.find(p => p.id === selectedPlanId);
        if (selectedPlan) {
            setAmount(selectedPlan.price);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!userEmail || !planId || !amount) {
            alert('يرجى ملء جميع الحقول');
            return;
        }
        await PaymentTransaction.create({
            user_email: userEmail,
            plan_id: planId,
            amount: parseFloat(amount),
            status,
            transaction_date: new Date().toISOString(),
        });
        alert('تمت إضافة المعاملة بنجاح!');
        onReload();
        // Reset form
        setUserEmail('');
        setPlanId('');
        setAmount('');
    };
    
    const getPlanName = (planId) => plans.find(p => p.id === planId)?.name || 'خطة غير معروفة';

    return (
        <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-1">
                <CardHeader>
                    <CardTitle>إضافة معاملة جديدة</CardTitle>
                    <CardDescription>تسجيل دفعة اشتراك جديدة يدوياً.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="userEmail">بريد المستخدم الإلكتروني</Label>
                            <Input id="userEmail" type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="planId">خطة الاشتراك</Label>
                            <Select value={planId} onValueChange={handlePlanChange}>
                                <SelectTrigger><SelectValue placeholder="اختر خطة..." /></SelectTrigger>
                                <SelectContent>
                                    {plans.map(plan => <SelectItem key={plan.id} value={plan.id}>{plan.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="amount">المبلغ (درهم)</Label>
                            <Input id="amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="status">الحالة</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="completed">مكتملة</SelectItem>
                                    <SelectItem value="pending">معلقة</SelectItem>
                                    <SelectItem value="failed">فاشلة</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button type="submit" className="w-full">
                            <PlusCircle className="w-4 h-4 ml-2" />
                            إضافة معاملة
                        </Button>
                    </form>
                </CardContent>
            </Card>
            <Card className="md:col-span-2">
                <CardHeader><CardTitle>سجل المعاملات</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>المستخدم</TableHead>
                                <TableHead>الخطة</TableHead>
                                <TableHead>المبلغ</TableHead>
                                <TableHead>التاريخ</TableHead>
                                <TableHead>الحالة</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {transactions.map(t => (
                                <TableRow key={t.id}>
                                    <TableCell>{t.user_email}</TableCell>
                                    <TableCell>{getPlanName(t.plan_id)}</TableCell>
                                    <TableCell>{formatCurrency(t.amount)}</TableCell> {/* تعمل الآن بشكل صحيح */}
                                    <TableCell>{new Date(t.transaction_date).toLocaleDateString('ar-SA')}</TableCell>
                                    <TableCell>
                                        <Badge variant={t.status === 'completed' ? 'success' : 'destructive'}> {/* تعمل الآن بشكل صحيح */}
                                            {t.status === 'completed' ? 'مكتملة' : t.status === 'pending' ? 'معلقة' : 'فاشلة'}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

const ManageExpenses = ({ expenses, onReload }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('api_costs');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!description || !amount) {
            alert('يرجى ملء جميع الحقول');
            return;
        }
        await Expense.create({
            description,
            amount: parseFloat(amount),
            category,
            expense_date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
        });
        alert('تمت إضافة المصروف بنجاح!');
        onReload();
        // Reset form
        setDescription('');
        setAmount('');
        setCategory('api_costs');
    };
    
    // تم إصلاح المشكلة: إزالة الدالة المكررة من هنا واستخدام الدالة العامة
    return (
         <div className="grid gap-6 md:grid-cols-3">
            <Card className="md:col-span-1">
                <CardHeader>
                    <CardTitle>إضافة مصروف جديد</CardTitle>
                    <CardDescription>تسجيل التكاليف التشغيلية.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <Label htmlFor="expDescription">الوصف</Label>
                            <Input id="expDescription" type="text" value={description} onChange={e => setDescription(e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="expAmount">المبلغ (درهم)</Label>
                            <Input id="expAmount" type="number" value={amount} onChange={e => setAmount(e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="expCategory">الفئة</Label>
                            <Select value={category} onValueChange={setCategory}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="api_costs">تكاليف API</SelectItem>
                                    <SelectItem value="marketing">تسويق</SelectItem>
                                    <SelectItem value="salaries">رواتب</SelectItem>
                                    <SelectItem value="other">أخرى</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <Button type="submit" className="w-full">
                             <PlusCircle className="w-4 h-4 ml-2" />
                            إضافة مصروف
                        </Button>
                    </form>
                </CardContent>
            </Card>
             <Card className="md:col-span-2">
                <CardHeader><CardTitle>سجل المصروفات</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>الوصف</TableHead>
                                <TableHead>الفئة</TableHead>
                                <TableHead>المبلغ</TableHead>
                                <TableHead>التاريخ</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {expenses.map(e => (
                                <TableRow key={e.id}>
                                    <TableCell>{e.description}</TableCell>
                                    <TableCell>{e.category}</TableCell>
                                    <TableCell>{formatCurrency(e.amount)}</TableCell>
                                    <TableCell>{new Date(e.expense_date).toLocaleDateString('ar-SA')}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

const TaxSettings = ({ settings, onReload }) => {
    const [localSettings, setLocalSettings] = useState(settings);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        setLocalSettings(settings);
    }, [settings]);

    const handleSave = async (setting) => {
        setIsLoading(true);
        await FinancialSettings.update(setting.id, { setting_value: setting.setting_value });
        alert('تم حفظ الإعداد!');
        onReload(); // This will refetch and update props
        setIsLoading(false);
    };

    const handleSettingChange = (id, value) => {
        setLocalSettings(localSettings.map(s => s.id === id ? { ...s, setting_value: value } : s));
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>إعدادات الضرائب</CardTitle>
                <CardDescription>
                    أدخل نسب الضرائب يدوياً ليتم استخدامها في الحسابات. هذه القيم للمحاكاة فقط.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {localSettings.map(setting => (
                    <div key={setting.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor={setting.setting_key} className="font-semibold">{setting.description}</Label>
                            <p className="text-sm text-gray-500">المفتاح: {setting.setting_key}</p>
                        </div>
                        <div className="flex items-center gap-2 w-1/3">
                            <Input
                                id={setting.setting_key}
                                type="number"
                                value={setting.setting_value}
                                onChange={(e) => handleSettingChange(setting.id, e.target.value)}
                                className="text-left"
                            />
                            <span className="text-gray-500">%</span>
                            <Button onClick={() => handleSave(setting)} size="sm" disabled={isLoading}>
                                {isLoading ? 'جاري الحفظ...' : 'حفظ'}
                            </Button>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
};

export default function FinancialDashboard() {
    const [data, setData] = useState({
        transactions: [],
        expenses: [],
        plans: [],
        settings: []
    });
    const [isLoading, setIsLoading] = useState(true);

    const loadAllData = async () => {
        setIsLoading(true);
        try {
            const [transactions, expenses, plans, settings] = await Promise.all([
                PaymentTransaction.list('-created_date'),
                Expense.list('-created_date'),
                SubscriptionPlan.list(),
                FinancialSettings.list()
            ]);
            setData({ transactions, expenses, plans, settings });
        } catch (error) {
            console.error("Failed to load financial data:", error);
        } finally {
            setIsLoading(false);
        }
    };
    
    useEffect(() => {
        loadAllData();
    }, []);

    if (isLoading) {
        return <div className="text-center p-8">جاري تحميل البيانات المالية...</div>;
    }

    return (
        <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview"><TrendingUp className="w-4 h-4 ml-2" />نظرة عامة</TabsTrigger>
                <TabsTrigger value="transactions"><Banknote className="w-4 h-4 ml-2" />المعاملات</TabsTrigger>
                <TabsTrigger value="expenses"><TrendingDown className="w-4 h-4 ml-2" />المصروفات</TabsTrigger>
                <TabsTrigger value="tax_settings"><Landmark className="w-4 h-4 ml-2" />إعدادات الضرائب</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="mt-4">
                <FinancialOverview transactions={data.transactions} expenses={data.expenses} settings={data.settings} />
            </TabsContent>
            <TabsContent value="transactions" className="mt-4">
                <ManageTransactions transactions={data.transactions} plans={data.plans} onReload={loadAllData} />
            </TabsContent>
            <TabsContent value="expenses" className="mt-4">
                <ManageExpenses expenses={data.expenses} onReload={loadAllData} />
            </TabsContent>
            <TabsContent value="tax_settings" className="mt-4">
                <TaxSettings settings={data.settings} onReload={loadAllData} />
            </TabsContent>
        </Tabs>
    );
}
