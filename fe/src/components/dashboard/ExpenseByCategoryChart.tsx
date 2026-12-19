"use client";

import React from "react";
import { CategoryStat } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

interface ExpenseByCategoryChartProps {
  data: CategoryStat[];
}

const DEFAULT_COLORS = [
  "#F59E0B",
  "#EC4899",
  "#8B5CF6",
  "#06B6D4",
  "#EF4444",
  "#10B981",
  "#3B82F6",
  "#6B7280",
];

export default function ExpenseByCategoryChart({ data }: ExpenseByCategoryChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="py-12 flex flex-col items-center justify-center text-center text-[#78716C] border-t border-[#F4F1EA]">
        <p className="text-xs font-medium">Chưa có dữ liệu chi tiêu trong tháng này</p>
      </div>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + item.total, 0);

  const chartData = data.map((item, index) => ({
    name: item.categoryName,
    value: item.total,
    color: item.categoryColor || DEFAULT_COLORS[index % DEFAULT_COLORS.length],
    percent: totalAmount > 0 ? Math.round((item.total / totalAmount) * 100) : 0,
  }));

  return (
    <div className="pt-2 border-t border-[#F4F1EA] space-y-4">
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={54}
              outerRadius={80}
              paddingAngle={4}
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: unknown) => [formatCurrency(Number(value) || 0), "Số tiền"]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #E8E3D9",
                fontSize: "12px",
                boxShadow: "0 4px 12px rgba(28,25,23,0.08)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Custom Legend tự động co giãn theo nội dung, không bị tràn khung */}
      <div className="space-y-2">
        {chartData.map((entry, index) => (
          <div
            key={`${entry.name}-${index}`}
            className="flex items-center justify-between gap-2 text-xs py-1 px-2 rounded-lg hover:bg-[#FAF7F2] transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-sm shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-[#44403C] font-medium truncate">
                {entry.name}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 text-[11px] font-bold text-[#1C1917]">
              <span className="text-[#78716C] font-medium">{entry.percent}%</span>
              <span>{formatCurrency(entry.value)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
