import { useState, useEffect } from 'react';
import { supabase, Category } from '../lib/supabase';
import toast from 'react-hot-toast';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error: any) {
      toast.error('Erreur lors du chargement des catégories');
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const createCategory = async (name: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .insert([{ name }]);

      if (error) throw error;
      
      toast.success('Catégorie ajoutée avec succès');
      fetchCategories();
    } catch (error: any) {
      if (error.code === '23505') {
        toast.error('Cette catégorie existe déjà');
      } else {
        toast.error('Erreur lors de l\'ajout de la catégorie');
      }
      throw error;
    }
  };

  const updateCategory = async (id: string, name: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .update({ name })
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Catégorie modifiée avec succès');
      fetchCategories();
    } catch (error: any) {
      if (error.code === '23505') {
        toast.error('Cette catégorie existe déjà');
      } else {
        toast.error('Erreur lors de la modification de la catégorie');
      }
      throw error;
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Catégorie supprimée avec succès');
      fetchCategories();
    } catch (error: any) {
      toast.error('Erreur lors de la suppression de la catégorie');
      throw error;
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
};