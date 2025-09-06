import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { supabase } from '../../lib/supabase';
import { format, startOfMonth, endOfMonth } from 'date-fns';

interface ChartData {
  name: string;
  value: number;
  color: string;
}

const COLORS = [
  '#3B82F6', // Blue
  '#10B981', // Green  
  '#F97316', // Orange
  '#8B5CF6', // Purple
  '#EF4444', // Red
  '#F59E0B', // Yellow
  '#06B6D4', // Cyan
  '#84CC16', // Lime
];

const ExpenseChart: React.FC = () => {
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        setLoading(true);
        const today = new Date();
        const monthStart = startOfMonth(today);
        const monthEnd = endOfMonth(today);

        const { data: expenses } = await supabase
          .from('expenses')
          .select(`
            amount,
            categories (name)
          `)
          .gte('date', format(monthStart, 'yyyy-MM-dd'))
          .lte('date', format(monthEnd, 'yyyy-MM-dd'));

        if (!expenses) return;

        // Group by category
        const categoryTotals = expenses.reduce((acc, expense) => {
          const categoryName = expense.categories?.name || 'Sans catégorie';
          acc[categoryName] = (acc[categoryName] || 0) + Number(expense.amount);
          return acc;
        }, {} as Record<string, number>);

        // Convert to chart data
        const chartData = Object.entries(categoryTotals)
          .map(([name, value], index) => ({
            name,
            value,
            color: COLORS[index % COLORS.length],
          }))
          .sort((a, b) => b.value - a.value);

        setData(chartData);
      } catch (error) {
        console.error('Error fetching chart data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, []);

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-6"></div>
        <div className="h-64 bg-gray-100 rounded animate-pulse"></div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Répartition par catégorie
        </h3>
        <div className="flex items-center justify-center h-64 text-gray-500">
          Aucune donnée pour ce mois
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Répartition par catégorie
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => [`${value.toFixed(2)} €`, 'Total']} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ExpenseChart;