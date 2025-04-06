import React from "react";
import { Card } from "@/components/ui/card";
import { ArrowUpIcon, ArrowDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

interface StatCardProps {
  title: string;
  value: string;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  iconColor?: string;
  iconBgColor?: string;
  link?: string;
  linkText?: string;
}

export function StatCard({
  title,
  value,
  trend,
  trendLabel,
  icon,
  iconColor = "text-primary",
  iconBgColor = "bg-primary/10",
  link,
  linkText,
}: StatCardProps) {
  const isTrendPositive = trend && trend > 0;
  const isTrendNegative = trend && trend < 0;
  
  // Generate the trend display if trend is provided
  const renderTrend = () => {
    if (trend === undefined) return null;
    
    return (
      <div className="flex items-center mt-4 text-sm">
        <span
          className={cn(
            "flex items-center",
            isTrendPositive ? "text-green-500" : "text-red-500"
          )}
        >
          {isTrendPositive ? (
            <ArrowUpIcon className="text-xs mr-1 h-3 w-3" />
          ) : (
            <ArrowDownIcon className="text-xs mr-1 h-3 w-3" />
          )}
          {Math.abs(trend).toFixed(1)}%
        </span>
        {trendLabel && <span className="text-gray-500 ml-2">{trendLabel}</span>}
      </div>
    );
  };
  
  return (
    <Card className="p-5">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="text-2xl font-bold text-gray-800 mt-1">{value}</h3>
        </div>
        {icon && (
          <div className={cn("p-2 rounded-md", iconBgColor, iconColor)}>
            {icon}
          </div>
        )}
      </div>
      
      {renderTrend() || (link && (
        <div className="mt-4">
          <Link href={link} className="text-primary text-sm hover:underline">
            {linkText || "View details"}
          </Link>
        </div>
      ))}
    </Card>
  );
}
