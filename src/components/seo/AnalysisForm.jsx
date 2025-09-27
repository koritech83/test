import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus, X, Globe2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const translations = {
  en: {
    startAnalysis: "Start Your Website Analysis",
    subtitle: "Enter your website URL and competitor sites to get comprehensive analysis and customized improvement plan for GCC market",
    websiteUrl: "Your Website URL *",
    targetRegion: "Target GCC Region",
    targetLanguage: "Target Language",
    competitors: "Competitor Websites (Optional - up to 5 sites)",
    addCompetitor: "Add competitor website URL",
    competitorHelp: "Adding competitors helps get accurate comparison and better recommendations",
    startAnalysisButton: "Start Comprehensive Analysis",
    analyzing: "Analyzing...",
    regions: {
      UAE: "United Arab Emirates",
      "Saudi Arabia": "Saudi Arabia", 
      Kuwait: "Kuwait",
      Qatar: "Qatar",
      Bahrain: "Bahrain",
      Oman: "Oman"
    },
    languages: {
      Arabic: "Arabic",
      English: "English",
      Both: "Both (Recommended)"
    }
  },
  ar: {
    startAnalysis: "ابدأ تحليل موقعك الإلكتروني",
    subtitle: "أدخل رابط موقعك والمواقع المنافسة للحصول على تحليل شامل وخطة تحسين مخصصة لسوق الخليج",
    websiteUrl: "رابط موقعك الإلكتروني *",
    targetRegion: "المنطقة المستهدفة في الخليج",
    targetLanguage: "اللغة المستهدفة",
    competitors: "المواقع المنافسة (اختياري - حتى 5 مواقع)",
    addCompetitor: "أضف رابط موقع منافس",
    competitorHelp: "إضافة المنافسين تساعد في الحصول على مقارنة دقيقة وتوصيات أفضل",
    startAnalysisButton: "بدء التحليل الشامل",
    analyzing: "جاري التحليل...",
    regions: {
      UAE: "دولة الإمارات العربية المتحدة",
      "Saudi Arabia": "المملكة العربية السعودية",
      Kuwait: "دولة الكويت", 
      Qatar: "دولة قطر",
      Bahrain: "مملكة البحرين",
      Oman: "سلطنة عُمان"
    },
    languages: {
      Arabic: "العربية",
      English: "الإنجليزية", 
      Both: "كلاهما (موصى به)"
    }
  }
};

export default function AnalysisForm({ onAnalyze, isLoading, language = 'ar' }) {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [competitors, setCompetitors] = useState([]);
  const [newCompetitor, setNewCompetitor] = useState("");
  const [targetRegion, setTargetRegion] = useState("UAE");
  const [targetLanguage, setTargetLanguage] = useState("Both");

  const t = translations[language];

  const addCompetitor = () => {
    if (newCompetitor.trim() && competitors.length < 5) {
      setCompetitors([...competitors, newCompetitor.trim()]);
      setNewCompetitor("");
    }
  };

  const removeCompetitor = (index) => {
    setCompetitors(competitors.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (websiteUrl.trim()) {
      onAnalyze({
        website_url: websiteUrl,
        competitors: competitors,
        target_region: targetRegion,
        target_language: targetLanguage
      });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCompetitor();
    }
  };

  return (
    <Card className="card-hover gcc-border bg-white/70 backdrop-blur-sm">
      <CardHeader className="text-center pb-6">
        <CardTitle className="text-2xl font-bold gradient-text flex items-center justify-center gap-3">
          <Search className="w-6 h-6" />
          {t.startAnalysis}
        </CardTitle>
        <p className="text-gray-600 mt-2 max-w-2xl">
          {t.subtitle}
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="website" className="text-sm font-semibold text-gray-700">
              {t.websiteUrl}
            </Label>
            <Input
              id="website"
              type="url"
              placeholder="https://example.com"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              className="h-12 text-lg"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">
                {t.targetRegion}
              </Label>
              <Select value={targetRegion} onValueChange={setTargetRegion}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(t.regions).map(([key, value]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        <Globe2 className="w-4 h-4" />
                        {value}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">
                {t.targetLanguage}
              </Label>
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(t.languages).map(([key, value]) => (
                    <SelectItem key={key} value={key}>
                      {value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-sm font-semibold text-gray-700">
              {t.competitors}
            </Label>
            
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder={t.addCompetitor}
                value={newCompetitor}
                onChange={(e) => setNewCompetitor(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 h-12"
                disabled={competitors.length >= 5}
              />
              <Button
                type="button"
                onClick={addCompetitor}
                disabled={!newCompetitor.trim() || competitors.length >= 5}
                className="px-4 bg-gradient-to-r from-yellow-600 to-blue-600 hover:from-yellow-700 hover:to-blue-700 h-12"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {competitors.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {competitors.map((competitor, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="flex items-center gap-2 px-3 py-1 bg-gradient-to-r from-yellow-50 to-blue-50 text-blue-700 border border-blue-200"
                  >
                    <span className="truncate max-w-40">
                      {competitor.replace(/https?:\/\//, '')}
                    </span>
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-red-600 transition-colors"
                      onClick={() => removeCompetitor(index)}
                    />
                  </Badge>
                ))}
              </div>
            )}

            <p className="text-xs text-gray-500">
              {t.competitorHelp}
            </p>
          </div>

          <Button
            type="submit"
            className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-yellow-600 to-blue-600 hover:from-yellow-700 hover:to-blue-700 transition-all duration-300 emirates-gradient"
            disabled={isLoading || !websiteUrl.trim()}
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                {t.analyzing}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                {t.startAnalysisButton}
              </div>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}