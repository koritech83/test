
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, TrendingUp, Hash, Globe, BarChart } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "@/utils";

// وظيفة تنقية النص
const sanitizeText = (text) => {
  if (typeof text !== 'string') {
    return text;
  }
  // Remove control characters (0x00-0x1F and 0x7F-0x9F)
  return text.replace(/[\x00-\x1F\x7F-\x9F]/g, "");
};

const translations = {
  en: {
    keywordAnalysis: "Keyword Analysis",
    keyword: "Keyword",
    arabicKeyword: "Arabic Keyword", 
    ranking: "Ranking",
    difficulty: "Difficulty",
    searchVolume: "GCC Search Volume",
    noKeywordData: "No keyword data available",
    easy: "Easy",
    medium: "Medium", 
    hard: "Hard"
  },
  ar: {
    keywordAnalysis: "تحليل الكلمات المفتاحية",
    keyword: "الكلمة المفتاحية",
    arabicKeyword: "الكلمة العربية",
    ranking: "الترتيب", 
    difficulty: "الصعوبة",
    searchVolume: "حجم البحث في الخليج",
    noKeywordData: "لا توجد بيانات الكلمات المفتاحية متاحة",
    easy: "سهل",
    medium: "متوسط",
    hard: "صعب"
  }
};

export default function KeywordAnalysis({ analysis, language = 'ar' }) {
  const t = translations[language];

  // استخدام الكلمات المفتاحية الحقيقية إذا كانت متوفرة
  const keywordsToShow = analysis.real_keywords_found && analysis.real_keywords_found.length > 0 
    ? analysis.real_keywords_found 
    : analysis.keywords || [];

  const getDifficultyColor = (difficulty) => {
    const lower = difficulty?.toLowerCase();
    if (lower === 'easy' || lower === 'سهل') {
      return 'bg-green-100 text-green-700 border-green-200';
    }
    if (lower === 'medium' || lower === 'متوسط') {
      return 'bg-yellow-100 text-yellow-700 border-yellow-200';  
    }
    if (lower === 'hard' || lower === 'صعب') {
      return 'bg-red-100 text-red-700 border-red-200';
    }
    return 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getRankingColor = (ranking) => {
    if (ranking <= 10) return 'text-green-600 font-bold';
    if (ranking <= 50) return 'text-yellow-600 font-semibold';
    return 'text-red-600';
  };

  const translateDifficulty = (difficulty) => {
    const lower = difficulty?.toLowerCase();
    if (language === 'ar') {
      if (lower === 'easy') return 'سهل';
      if (lower === 'medium') return 'متوسط';
      if (lower === 'hard') return 'صعب';
    } else {
      if (lower === 'سهل') return 'Easy';
      if (lower === 'متوسط') return 'Medium';
      if (lower === 'صعب') return 'Hard';
    }
    return difficulty;
  };

  return (
    <Card className="card-hover gcc-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <Search className="w-6 h-6 text-blue-600" />
            {t.keywordAnalysis}
            {analysis.real_keywords_found && analysis.real_keywords_found.length > 0 && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                ✓ كلمات حقيقية
              </Badge>
            )}
          </CardTitle>
          
          {/* زر الانتقال إلى البحث المتقدم */}
          {keywordsToShow.length > 0 && (
            <Link 
              to={`${createPageUrl("KeywordResearch")}?keywords=${encodeURIComponent(keywordsToShow.map(k => k.keyword).slice(0, 5).join('\n'))}&source=analysis`}
              className="inline-flex"
            >
              <Button variant="outline" size="sm" className="flex items-center gap-2 hover:bg-blue-50">
                <Search className="w-4 h-4" />
                بحث متقدم عن هذه الكلمات
              </Button>
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {keywordsToShow && keywordsToShow.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <TableHead className={language === 'ar' ? 'text-right' : 'text-left'}>
                    {t.keyword}
                  </TableHead>
                  {language === 'ar' && (
                    <TableHead className="text-right">{t.arabicKeyword}</TableHead>
                  )}
                  <TableHead className={language === 'ar' ? 'text-right' : 'text-left'}>
                    {analysis.real_keywords_found ? 'التكرار' : t.ranking}
                  </TableHead>
                  <TableHead className={language === 'ar' ? 'text-right' : 'text-left'}>
                    {analysis.real_keywords_found ? 'الصلة' : t.difficulty}
                  </TableHead>
                  {!analysis.real_keywords_found && (
                    <TableHead className={language === 'ar' ? 'text-right' : 'text-left'}>
                      {t.searchVolume}
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {keywordsToShow.map((keyword, index) => (
                  <TableRow key={index} className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-gray-400" />
                        {sanitizeText(keyword.keyword)}
                      </div>
                    </TableCell>
                    {language === 'ar' && keyword.keyword_ar && (
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-green-500" />
                          {sanitizeText(keyword.keyword_ar)}
                        </div>
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {analysis.real_keywords_found ? (
                          <span className="font-medium text-blue-600">
                            {keyword.frequency || 0} مرة
                          </span>
                        ) : (
                          <>
                            <TrendingUp className="w-4 h-4 text-blue-500" />
                            <span className={getRankingColor(keyword.ranking)}>
                              #{keyword.ranking}
                            </span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {analysis.real_keywords_found ? (
                        <Badge
                          variant="outline"
                          className={`${
                            keyword.relevance === 'عالية' ? 'bg-green-100 text-green-700 border-green-200' :
                            keyword.relevance === 'متوسطة' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                            'bg-red-100 text-red-700 border-red-200'
                          }`}
                        >
                          {sanitizeText(keyword.relevance)}
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className={getDifficultyColor(keyword.difficulty)}
                        >
                          {sanitizeText(translateDifficulty(keyword.difficulty))}
                        </Badge>
                      )}
                    </TableCell>
                    {!analysis.real_keywords_found && (
                      <TableCell>
                        {keyword.search_volume_gcc && (
                          <div className="flex items-center gap-2">
                            <BarChart className="w-4 h-4 text-purple-500" />
                            <span className="font-medium">
                              {keyword.search_volume_gcc?.toLocaleString(language === 'ar' ? 'ar' : 'en')}
                            </span>
                          </div>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p>{t.noKeywordData}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
