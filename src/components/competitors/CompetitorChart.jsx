import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { BarChart3 } from "lucide-react";

export default function CompetitorChart({ analysis }) {
  const chartData = [
    {
      name: analysis.website_url?.replace(/https?:\/\//, '').substring(0, 15) + '...' || 'موقعك',
      seo_score: analysis.seo_score || 0,
      page_speed: analysis.page_speed || 0,
      backlinks: Math.min((analysis.backlinks_count || 0) / 100, 100), // تطبيع للعرض
      isUser: true
    },
    ...(analysis.competitor_comparison || []).map((competitor, index) => ({
      name: competitor.competitor_url?.replace(/https?:\/\//, '').substring(0, 15) + '...' || `منافس ${index + 1}`,
      seo_score: competitor.seo_score || 0,
      page_speed: competitor.page_speed || 0,
      backlinks: Math.min((competitor.backlinks || 0) / 100, 100),
      isUser: false
    }))
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
          <h4 className="font-medium mb-2">{label}</h4>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: entry.color }}
              />
              <span>
                {entry.dataKey === 'seo_score' && 'نقاط SEO: '}
                {entry.dataKey === 'page_speed' && 'سرعة التحميل: '}
                {entry.dataKey === 'backlinks' && 'الروابط الخلفية (×100): '}
                {entry.value}
                {entry.dataKey === 'page_speed' && 's'}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <Card className="card-hover">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <BarChart3 className="w-6 h-6 text-blue-600" />
          مقارنة شاملة مع المنافسين
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{
                top: 20,
                right: 30,
              left: 20,
                bottom: 60,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={100}
                fontSize={12}
              />
              <YAxis fontSize={12} />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar 
                dataKey="seo_score" 
                name="نقاط SEO" 
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
              />
              <Bar 
                dataKey="page_speed" 
                name="سرعة التحميل (ثواني)" 
                fill="#f59e0b"
                radius={[4, 4, 0, 0]}
              />
              <Bar 
                dataKey="backlinks" 
                name="الروابط الخلفية (×100)" 
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-700">
            <strong>ملاحظة:</strong> الروابط الخلفية معروضة مقسومة على 100 للمقارنة البصرية الأفضل
          </p>
        </div>
      </CardContent>
    </Card>
  );
}