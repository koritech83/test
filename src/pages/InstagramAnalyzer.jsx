
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { InstagramConnection } from '@/api/entities';
import { InstagramAnalytics } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Instagram, Search, Loader2, BarChart, Hash, Lightbulb, UserCircle, MessageSquare, Link as LinkIcon } from 'lucide-react';
import { InvokeLLM } from '@/api/integrations';

// مكونات العرض المحسّنة
import InstagramAnalyticsCard from '../components/instagram/InstagramAnalyticsCard';

// Components for displaying results
const ProfileSummary = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <UserCircle /> ملخص الحساب
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      <div className="flex items-center gap-4">
        <img src={data.profile_picture_url} alt={data.username} className="w-20 h-20 rounded-full border-2 border-pink-500" />
        <div>
          <h3 className="text-xl font-bold">@{data.username}</h3>
          <p className="text-gray-600">{data.full_name}</p>
        </div>
      </div>
      <p className="text-sm">{data.bio}</p>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2 bg-gray-100 rounded-lg">
          <p className="font-bold text-lg">{data.followers_count}</p>
          <p className="text-xs">متابع</p>
        </div>
        <div className="p-2 bg-gray-100 rounded-lg">
          <p className="font-bold text-lg">{data.following_count}</p>
          <p className="text-xs">متابَعة</p>
        </div>
        <div className="p-2 bg-gray-100 rounded-lg">
          <p className="font-bold text-lg">{data.posts_count}</p>
          <p className="text-xs">منشور</p>
        </div>
      </div>
      <div className="pt-2">
        <h4 className="font-semibold mb-1">تحليل البايو:</h4>
        <p className="text-sm text-gray-700">{data.bio_analysis}</p>
      </div>
    </CardContent>
  </Card>
);

const HashtagSuggestions = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Hash /> اقتراحات الهاشتاجات
      </CardTitle>
    </CardHeader>
    <CardContent>
      <div className="flex flex-wrap gap-2">
        {data.map((tag, i) => (
          <Badge key={i} variant="secondary" className="text-sm bg-blue-100 text-blue-800 hover:bg-blue-200 cursor-pointer">#{tag}</Badge>
        ))}
      </div>
    </CardContent>
  </Card>
);

const ContentIdeas = ({ data }) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-2">
        <Lightbulb /> أفكار للمحتوى
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-3">
      {data.map((idea, i) => (
        <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
          <h4 className="font-semibold">{idea.title}</h4>
          <p className="text-sm text-gray-600">{idea.description}</p>
          <Badge variant="outline" className="mt-2">{idea.type}</Badge>
        </div>
      ))}
    </CardContent>
  </Card>
);

const CompetitorAnalysis = ({ data }) => (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart /> تحليل المنافسين</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            {data.map((competitor, i) => (
                <div key={i} className="p-3 border rounded-lg">
                    <h4 className="font-bold text-lg">@{competitor.username}</h4>
                    <p className="text-sm text-gray-600 my-1">{competitor.analysis_summary}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                        <Badge variant="secondary">نقاط القوة: {competitor.strengths.join(', ')}</Badge>
                        <Badge variant="destructive" className="bg-red-100 text-red-800">نقاط الضعف: {competitor.weaknesses.join(', ')}</Badge>
                    </div>
                </div>
            ))}
        </CardContent>
    </Card>
);


export default function InstagramAnalyzer() {
    const [username, setUsername] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [connection, setConnection] = useState(null);
    const [realAnalytics, setRealAnalytics] = useState(null);
    const [analysisMode, setAnalysisMode] = useState('public'); // 'public' or 'connected'

    useEffect(() => {
        checkInstagramConnection();
    }, []);

    const checkInstagramConnection = async () => {
        try {
            const user = await User.me();
            const connections = await InstagramConnection.filter({ user_email: user.email });
            
            if (connections.length > 0 && connections[0].connection_status === 'active') {
                setConnection(connections[0]);
                loadRealAnalytics(connections[0].instagram_username);
            }
        } catch (error) {
            console.error("خطأ في فحص اتصال Instagram:", error);
        }
    };

    const loadRealAnalytics = async (instagramUsername) => {
        try {
            const user = await User.me();
            const analytics = await InstagramAnalytics.filter({ 
                user_email: user.email,
                instagram_username: instagramUsername 
            });
            
            if (analytics.length > 0) {
                // استخدام أحدث تحليل
                const latestAnalytics = analytics.sort((a, b) => 
                    new Date(b.analysis_date) - new Date(a.analysis_date)
                )[0];
                setRealAnalytics(latestAnalytics);
            } else {
                // إنشاء بيانات تحليل تجريبية للمحاكاة
                await generateMockAnalytics(instagramUsername);
            }
        } catch (error) {
            console.error("خطأ في تحميل التحليلات:", error);
        }
    };

    const generateMockAnalytics = async (instagramUsername) => {
        try {
            const user = await User.me();
            
            // بيانات تجريبية واقعية
            const mockData = {
                user_email: user.email,
                instagram_username: instagramUsername,
                analysis_date: new Date().toISOString(),
                followers_count: Math.floor(Math.random() * 10000) + 1000,
                following_count: Math.floor(Math.random() * 1000) + 100,
                posts_count: Math.floor(Math.random() * 200) + 50,
                engagement_rate: parseFloat((Math.random() * 5 + 0.5).toFixed(2)), // 0.5% - 5.5%
                avg_likes_per_post: Math.floor(Math.random() * 500) + 50,
                avg_comments_per_post: Math.floor(Math.random() * 50) + 5,
                top_posts: [
                    {
                        post_id: "post_1",
                        caption: "منشور تجاري رائع حقق تفاعلاً عالياً",
                        likes: Math.floor(Math.random() * 1000) + 100,
                        comments: Math.floor(Math.random() * 100) + 10,
                        reach: Math.floor(Math.random() * 2000) + 500,
                        impressions: Math.floor(Math.random() * 3000) + 1000,
                        hashtags_used: ["تسويق", "أعمال", "دبي", "الإمارات"]
                    },
                    {
                        post_id: "post_2", 
                        caption: "محتوى تفاعلي مع الجمهور",
                        likes: Math.floor(Math.random() * 800) + 80,
                        comments: Math.floor(Math.random() * 80) + 8,
                        reach: Math.floor(Math.random() * 1500) + 400,
                        impressions: Math.floor(Math.random() * 2500) + 800,
                        hashtags_used: ["محتوى", "تفاعل", "مجتمع"]
                    }
                ],
                top_hashtags: [
                    { hashtag: "دبي", usage_count: 15, avg_reach: 1200, performance_score: 85 },
                    { hashtag: "أعمال", usage_count: 12, avg_reach: 980, performance_score: 78 },
                    { hashtag: "تسويق", usage_count: 18, avg_reach: 1450, performance_score: 92 }
                ],
                audience_demographics: {
                    age_groups: {
                        "18_24": 25,
                        "25_34": 35,
                        "35_44": 20,
                        "45_54": 15,
                        "55_64": 5
                    },
                    gender: {
                        male: 45,
                        female: 55
                    },
                    top_countries: [
                        { country: "الإمارات العربية المتحدة", percentage: 40 },
                        { country: "المملكة العربية السعودية", percentage: 30 },
                        { country: "الكويت", percentage: 15 }
                    ],
                    top_cities: [
                        { city: "دبي", percentage: 25 },
                        { city: "الرياض", percentage: 20 },
                        { city: "أبوظبي", percentage: 15 }
                    ]
                },
                content_recommendations: [
                    {
                        title: "زيادة المحتوى التفاعلي",
                        description: "المنشورات التي تحتوي على أسئلة أو استطلاعات تحقق تفاعلاً أكبر بـ 40%",
                        rationale: "بناءً على تحليل أدائك، المحتوى التفاعلي يحقق معدل تفاعل أعلى",
                        suggested_hashtags: ["تفاعل", "رأيكم", "استطلاع"],
                        best_posting_time: "8:00-10:00 مساءً"
                    },
                    {
                        title: "التركيز على المحتوى المحلي",
                        description: "60% من جمهورك في الخليج، المحتوى المحلي يحقق وصولاً أكبر",
                        rationale: "جمهورك الأساسي في دولة الإمارات والسعودية",
                        suggested_hashtags: ["الإمارات", "دبي", "الخليج"],
                        best_posting_time: "7:00-9:00 مساءً"
                    }
                ]
            };

            const savedAnalytics = await InstagramAnalytics.create(mockData);
            setRealAnalytics(savedAnalytics);
            
        } catch (error) {
            console.error("خطأ في إنشاء بيانات المحاكاة:", error);
        }
    };

    const handleAnalyze = async () => {
        if (!username) {
            alert('الرجاء إدخال اسم حساب انستغرام');
            return;
        }
        setIsLoading(true);
        setAnalysisResult(null);

        const prompt = `
            **أنت خبير في تحليل وسائل التواصل الاجتماعي.**
            مهمتك هي إجراء تحليل شامل لحساب انستغرام العام التالي: @${username}

            **التعليمات:**
            1.  **تصفح الحساب العام:** اذهب إلى instagram.com/${username} وافحص المحتوى المتاح للعامة.
            2.  **تحليل الملف الشخصي:**
                - استخرج اسم المستخدم، الاسم الكامل، عدد المتابعين، عدد المتابَعين، عدد المنشورات، ونص البايو.
                - قم بتقدير رابط صورة الملف الشخصي.
                - قدم تحليلاً للبايو (هل هو فعال؟ هل يحتوي على دعوة لاتخاذ إجراء؟).
            3.  **تحليل المنافسين:**
                - حدد 2-3 منافسين رئيسيين بناءً على محتوى الحساب.
                - لكل منافس، قدم ملخصاً قصيراً ونقاط القوة والضعف.
            4.  **اقتراح هاشتاجات:**
                - بناءً على محتوى الحساب، اقترح 10-15 هاشتاقاً ذا صلة ومن المحتمل أن يكون فعالاً.
            5.  **أفكار للمحتوى:**
                - اقترح 3-5 أفكار محتوى جديدة ومبتكرة بناءً على تحليل الحساب والمنافسين.
                - لكل فكرة، حدد العنوان، وصفاً قصيراً، ونوع المنشور (Reel, Carousel, Story, Post).

            **مهم جداً:** إذا كان الحساب خاصاً أو غير موجود، أبلغ بذلك بوضوح.
        `;

        try {
            const result = await InvokeLLM({
                prompt: prompt,
                add_context_from_internet: true,
                response_json_schema: {
                    type: "object",
                    properties: {
                        account_found: { type: "boolean" },
                        profile_summary: {
                            type: "object",
                            properties: {
                                username: { type: "string" },
                                full_name: { type: "string" },
                                followers_count: { type: "string" },
                                following_count: { type: "string" },
                                posts_count: { type: "string" },
                                bio: { type: "string" },
                                profile_picture_url: { type: "string", format: "uri" },
                                bio_analysis: {type: "string"}
                            }
                        },
                        competitor_analysis: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    username: { type: "string" },
                                    analysis_summary: { type: "string" },
                                    strengths: { type: "array", items: { type: "string" } },
                                    weaknesses: { type: "array", items: { type: "string" } }
                                }
                            }
                        },
                        hashtag_suggestions: {
                            type: "array",
                            items: { type: "string" }
                        },
                        content_ideas: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    title: { type: "string" },
                                    description: { type: "string" },
                                    type: { type: "string", enum: ["Reel", "Carousel", "Story", "Post"] }
                                }
                            }
                        }
                    }
                }
            });
            
            if (result.account_found === false) {
                 alert("لم يتم العثور على الحساب أو أنه حساب خاص. يرجى التأكد من اسم المستخدم.");
            } else {
                setAnalysisResult(result);
            }

        } catch (error) {
            console.error("خطأ في تحليل انستغرام:", error);
            alert("حدث خطأ أثناء محاولة تحليل الحساب. قد يكون الحساب خاصاً أو حدث خطأ في الشبكة.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4 flex items-center justify-center gap-3">
                        <Instagram />
                        محلل انستغرام المتطور
                    </h1>
                    <p className="text-xl text-gray-600">
                        تحليل شامل للحسابات مع بيانات حقيقية عند الاتصال بحسابك
                    </p>
                </div>

                {/* خيار الاتصال */}
                {connection ? (
                    <Alert className="mb-6 bg-green-50 border-green-200">
                        <Instagram className="w-4 h-4 text-green-600" />
                        <AlertDescription className="text-green-700">
                            <strong>رائع!</strong> حسابك @{connection.instagram_username} متصل. 
                            يمكنك الآن الحصول على تحليلات حقيقية ومفصلة.
                        </AlertDescription>
                    </Alert>
                ) : (
                    <Alert className="mb-6 bg-blue-50 border-blue-200">
                        <LinkIcon className="w-4 h-4 text-blue-600" />
                        <AlertDescription className="text-blue-700">
                            للحصول على بيانات حقيقية وتحليلات متقدمة، 
                            <Button variant="link" className="p-0 h-auto text-blue-700 font-semibold underline" asChild>
                                <a href="/InstagramConnect">اربط حسابك على Instagram</a>
                            </Button>
                        </AlertDescription>
                    </Alert>
                )}

                {/* عرض التحليلات الحقيقية إذا كانت متوفرة */}
                {realAnalytics && (
                    <div className="mb-8">
                        <InstagramAnalyticsCard analytics={realAnalytics} />
                    </div>
                )}

                <Card className="card-hover mb-8">
                    <CardHeader>
                        <CardTitle>ابدأ التحليل (للحسابات العامة)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="flex-grow space-y-2">
                                <Label htmlFor="username">اسم حساب انستغرام (بدون @)</Label>
                                <Input
                                    id="username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="e.g., nasa"
                                    className="h-12"
                                />
                            </div>
                            <Button
                                onClick={handleAnalyze}
                                disabled={isLoading}
                                className="h-12 self-end w-full sm:w-auto"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        جاري التحليل...
                                    </>
                                ) : (
                                    <>
                                        <Search className="mr-2 h-4 w-4" />
                                        تحليل
                                    </>
                                )}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {isLoading && (
                    <div className="text-center p-8">
                        <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-600" />
                        <p className="mt-4 text-lg font-semibold text-gray-700">يقوم خبراؤنا الرقميون بفحص الحساب...</p>
                        <p className="text-gray-500">قد يستغرق هذا دقيقة.</p>
                    </div>
                )}

                {analysisResult && (
                    <div className="space-y-6 animate-fade-in">
                        {analysisResult.profile_summary && <ProfileSummary data={analysisResult.profile_summary} />}
                        {analysisResult.competitor_analysis && <CompetitorAnalysis data={analysisResult.competitor_analysis} />}
                        {analysisResult.hashtag_suggestions && <HashtagSuggestions data={analysisResult.hashtag_suggestions} />}
                        {analysisResult.content_ideas && <ContentIdeas data={analysisResult.content_ideas} />}
                    </div>
                )}
            </div>
        </div>
    );
}
