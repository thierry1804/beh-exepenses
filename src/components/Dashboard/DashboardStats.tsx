import React, { useEffect, useState } from 'react';
import { TrendingUp, Receipt, Calendar, Euro } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Stats {
  totalMonth: number;
  totalToday: number;
  expensesCount: number;
  avgPerDay: number;
}

const DashboardStats: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalMonth: 0,
    totalToday: 0,
    expensesCount: 0,
    avgPerDay: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const today = new Date();
        const monthStart = startOfMonth(today);
        const monthEnd = endOfMonth(today);

        // Total du mois
        const { data: monthData, error: monthError } = await supabase
          .from('expenses')
          .select('amount')
          .gte('date', format(monthStart, 'yyyy-MM-dd'))
          .lte('date', format(monthEnd, 'yyyy-MM-dd'));

        if (monthError) throw monthError;

        // Total du jour
        const { data: todayData, error: todayError } = await supabase
          .from('expenses')
          .select('amount')
          .eq('date', format(today, 'yyyy-MM-dd'));

        if (todayError) throw todayError;

        // Nombre de dépenses du jour
        const { data: countData, error: countError } = await supabase
          .from('expenses')
          .select('id', { count: 'exact' })
          .eq('date', format(today, 'yyyy-MM-dd'));

        if (countError) throw countError;

        const totalMonth = monthData?.reduce((sum, expense) => sum + Number(expense.amount), 0) || 0;
        const totalToday = todayData?.reduce((sum, expense) => sum + Number(expense.amount), 0) || 0;
        const expensesCount = countData?.length || 0;
        const avgPerDay = monthData ? totalMonth / today.getDate() : 0;

        setStats({
          totalMonth,
          totalToday,
          expensesCount,
          avgPerDay,
        });
      } catch (error: any) {
        console.error('Error fetching stats:', error);
        setError(error.message || 'Erreur lors du chargement des statistiques');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total du mois',
      value: `${stats.totalMonth.toFixed(2)} €`,
      icon: Euro,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
    },
    {
      title: "Aujourd'hui",
      value: `${stats.totalToday.toFixed(2)} €`,
      icon: Calendar,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
    },
    {
      title: 'Dépenses du jour',
      value: stats.expensesCount.toString(),
      icon: Receipt,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'Moyenne/jour',
      value: `${stats.avgPerDay.toFixed(2)} €`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      bgColor: 'bg-purple-50',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow-sm animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">
              Erreur de chargement
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className={`${stat.bgColor} p-6 rounded-lg shadow-sm`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-full`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default DashboardStats;