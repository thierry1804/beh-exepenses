import { useState, useEffect } from 'react';
import { supabase, Supplier } from '../lib/supabase';
import toast from 'react-hot-toast';

export const useSuppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('suppliers')
        .select('*')
        .order('name');

      if (error) throw error;
      setSuppliers(data || []);
    } catch (error: any) {
      toast.error('Erreur lors du chargement des fournisseurs');
      console.error('Error fetching suppliers:', error);
    } finally {
      setLoading(false);
    }
  };

  const createSupplier = async (supplier: Omit<Supplier, 'id' | 'created_at'>) => {
    try {
      const { error } = await supabase
        .from('suppliers')
        .insert([supplier]);

      if (error) throw error;
      
      toast.success('Fournisseur ajouté avec succès');
      fetchSuppliers();
    } catch (error: any) {
      toast.error('Erreur lors de l\'ajout du fournisseur');
      throw error;
    }
  };

  const updateSupplier = async (id: string, supplier: Partial<Supplier>) => {
    try {
      const { error } = await supabase
        .from('suppliers')
        .update(supplier)
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Fournisseur modifié avec succès');
      fetchSuppliers();
    } catch (error: any) {
      toast.error('Erreur lors de la modification du fournisseur');
      throw error;
    }
  };

  const deleteSupplier = async (id: string) => {
    try {
      const { error } = await supabase
        .from('suppliers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      toast.success('Fournisseur supprimé avec succès');
      fetchSuppliers();
    } catch (error: any) {
      toast.error('Erreur lors de la suppression du fournisseur');
      throw error;
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  return {
    suppliers,
    loading,
    fetchSuppliers,
    createSupplier,
    updateSupplier,
    deleteSupplier,
  };
};