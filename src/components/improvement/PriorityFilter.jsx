import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Filter, AlertTriangle, Star, CheckSquare, Grid } from "lucide-react";

export default function PriorityFilter({ currentFilter, onFilterChange }) {
  const filters = [
    { value: "all", label: "جميع التوصيات", icon: Grid, color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
    { value: "عالية", label: "أولوية عالية", icon: AlertTriangle, color: "bg-red-50 text-red-700 hover:bg-red-100" },
    { value: "متوسطة", label: "أولوية متوسطة", icon: Star, color: "bg-yellow-50 text-yellow-700 hover:bg-yellow-100" },
    { value: "منخفضة", label: "أولوية منخفضة", icon: CheckSquare, color: "bg-green-50 text-green-700 hover:bg-green-100" }
  ];

  return (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="font-semibold text-gray-700">فلترة حسب الأولوية</span>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {filters.map((filter) => {
            const IconComponent = filter.icon;
            return (
              <Button
                key={filter.value}
                variant={currentFilter === filter.value ? "default" : "outline"}
                onClick={() => onFilterChange(filter.value)}
                className={`transition-all duration-200 ${
                  currentFilter === filter.value 
                    ? filter.color
                    : 'hover:bg-gray-50'
                }`}
              >
                <IconComponent className="w-4 h-4 mr-2" />
                {filter.label}
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}