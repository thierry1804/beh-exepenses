import { useState, useEffect } from 'react';
import { supabase, Expense } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export const useExpenses = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchExpenses = async (filters?: {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    supplierId?: string;
    page?: number;
    limit?: number;
  }) => {
    try {
      setLoading(true);
      let query = supabase
        .from('expenses')
        .select(`
          *,
          categories (id, name),
          suppliers (id, name, contact),
          user_profiles (full_name, role)
        `)
        .order('date', { ascending: false })
        .order('created_at', { ascending: false });

      if (filters?.startDate) {
        query = query.gte('date', filters.startDate);
      }
      if (filters?.endDate) {
        query = query.lte('date', filters.endDate);
      }
      if (filters?.categoryId) {
        query = query.eq('category_id', filters.categoryId);
      }
      if (filters?.supplierId) {
        query = query.eq('supplier_id', filters.supplierId);
      }

      const limit = filters?.limit || 50;
      const offset = ((filters?.page || 1) - 1) * limit;
      query = query.range(offset, offset + limit - 1);

      const { data, error } = await query;

      if (error) throw error;
      setExpenses(data || []);
    } catch (error: any) {
      toast.error('Erreur lors du chargement des dépenses');
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const createExpense = async (expense: Omit<Expense, 'id' | 'created_at' | 'locked'>) => {
    try {
      const { error } = await supabase
        .from('expenses')
        .insert([{ ...expense, user_id: user!.id }]);

      if (error) throw error;
      
      toast.success('Dépense ajoutée avec succès');
      fetchExpenses();
    } catch (error: any) {
      toast.error('Erreur lors de l\'ajout de la dépense');
      console.error('Error creating expense:', error);
      throw error;
    }
  };

  const updateExpense = async (id: string, expense: Partial<Expense>) => {
    try {
      const { error } = await supabase
        .from('expenses')
        .update(expense)
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Dépense modifiée avec succès');
      fetchExpenses();
    } catch (error: any) {
      toast.error('Erreur lors de la modification de la dépense');
      console.error('Error updating expense:', error);
      throw error;
    }
  };

  const deleteExpense = async (id: string) => {
    try {
      const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Dépense supprimée avec succès');
      fetchExpenses();
    } catch (error: any) {
      toast.error('Erreur lors de la suppression de la dépense');
      console.error('Error deleting expense:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  return {
    expenses,
    loading,
    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
  };
};