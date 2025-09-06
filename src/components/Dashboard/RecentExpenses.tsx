import React, { useEffect, useState } from 'react';
import { Lock, Edit2, Eye } from 'lucide-react';
import { supabase, Expense } from '../../lib/supabase';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

const RecentExpenses: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentExpenses = async () => {
      try {
        setLoading(true);
        const { data } = await supabase
          .from('expenses')
          .select(`
            *,
            categories (name),
            suppliers (name),
            user_profiles (full_name)
          `)
          .order('created_at', { ascending: false })
          .limit(5);

        setExpenses(data || []);
      } catch (error) {
        console.error('Error fetching recent expenses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentExpenses();
  }, []);

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Dernières dépenses
      </h3>
      
      {expenses.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Aucune dépense enregistrée</p>
      ) : (
        <div className="space-y-4">
          {expenses.map((expense) => (
            <div
              key={expense.id}
              className={`flex items-center justify-between p-3 rounded-lg border ${
                expense.locked ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-100'
              }`}
            >
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-gray-900">
                    {expense.amount.toFixed(2)} €
                  </span>
                  {expense.locked && (
                    <Lock className="w-4 h-4 text-gray-400" />
                  )}
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  <span>{expense.categories?.name || 'Sans catégorie'}</span>
                  {expense.suppliers?.name && (
                    <span> • {expense.suppliers.name}</span>
                  )}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  {format(parseISO(expense.date), 'dd MMMM yyyy', { locale: fr })}
                  {expense.description && (
                    <span> • {expense.description.slice(0, 50)}{expense.description.length > 50 ? '...' : ''}</span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                {expense.locked ? (
                  <Eye className="w-4 h-4 text-gray-400" />
                ) : (
                  <Edit2 className="w-4 h-4 text-blue-500" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentExpenses;