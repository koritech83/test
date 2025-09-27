import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Star, CheckSquare, Clock, TrendingUp, ChevronDown, ChevronUp, Target } from "lucide-react";

export default function ImprovementCard({ improvement, index }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getPriorityConfig = (priority) => {
    switch (priority) {
      case 'عالية':
        return {
          icon: <AlertTriangle className="w-5 h-5" />,
          color: 'bg-red-50 text-red-700 border-red-200',
          bgColor: 'bg-red-50 border-red-200',
          textColor: 'text-red-700'
        };
      case 'متوسطة':
        return {
          icon: <Star className="w-5 h-5" />,
          color: 'bg-yellow-50 text-yellow-700 border-yellow-200',
          bgColor: 'bg-yellow-50 border-yellow-200',
          textColor: 'text-yellow-700'
        };
      case 'منخفضة':
        return {
          icon: <CheckSquare className="w-5 h-5" />,
          color: 'bg-green-50 text-green-700 border-green-200',
          bgColor: 'bg-green-50 border-green-200',
          textColor: 'text-green-700'
        };
      default:
        return {
          icon: <Target className="w-5 h-5" />,
          color: 'bg-blue-50 text-blue-700 border-blue-200',
          bgColor: 'bg-blue-50 border-blue-200',
          textColor: 'text-blue-700'
        };
    }
  };

  const config = getPriorityConfig(improvement.priority);

  return (
    <Card className={`card-hover transition-all duration-300 ${config.bgColor}`}>
      <CardHeader className="cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">
            <div className="flex items-center gap-2 mt-1">
              <div className={`p-2 rounded-lg ${config.bgColor} ${config.textColor}`}>
                {config.icon}
              </div>
              <span className="text-lg font-bold text-gray-500">
                #{index + 1}
              </span>
            </div>
            <div className="flex-1">
              <CardTitle className="text-xl font-bold text-gray-900 mb-2">
                {improvement.title}
              </CardTitle>
              <div className="flex flex-wrap items-center gap-3">
                <Badge className={`${config.color} border`}>
                  أولوية {improvement.priority}
                </Badge>
                {improvement.timeframe && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {improvement.timeframe}
                  </Badge>
                )}
                {improvement.estimated_impact && (
                  <Badge variant="outline" className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {improvement.estimated_impact}
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="text-gray-500">
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </Button>
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0">
          <div className="bg-white rounded-lg p-6 border">
            <h4 className="font-semibold text-gray-900 mb-3">التفاصيل والإرشادات:</h4>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {improvement.description}
              </p>
            </div>
            
            {(improvement.timeframe || improvement.estimated_impact) && (
              <div className="mt-6 pt-4 border-t grid md:grid-cols-2 gap-4">
                {improvement.timeframe && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="font-medium text-gray-700">الوقت المطلوب:</span>
                    <span className="text-gray-900">{improvement.timeframe}</span>
                  </div>
                )}
                {improvement.estimated_impact && (
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    <span className="font-medium text-gray-700">التأثير المتوقع:</span>
                    <span className="text-gray-900">{improvement.estimated_impact}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}