import React, { useState, useEffect } from 'react';
import { X, Save, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Expense, Category, Supplier } from '../../lib/supabase';
import toast from 'react-hot-toast';

interface ExpenseFormProps {
  expense?: Expense | null;
  categories: Category[];
  suppliers: Supplier[];
  onSubmit: (data: Omit<Expense, 'id' | 'created_at' | 'locked' | 'user_id'>) => Promise<void>;
  onClose: () => void;
}

interface ExpenseFormData {
  amount: number;
  category_id: string;
  supplier_id: string;
  date: string;
  description: string;
}

const schema = yup.object({
  amount: yup
    .number()
    .required('Le montant est requis')
    .min(0.01, 'Le montant doit être supérieur à 0'),
  category_id: yup.string().required('La catégorie est requise'),
  supplier_id: yup.string().required('Le fournisseur est requis'),
  date: yup.string().required('La date est requise'),
  description: yup.string().max(500, 'La description ne peut pas dépasser 500 caractères'),
});

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  expense,
  categories,
  suppliers,
  onSubmit,
  onClose,
}) => {
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierContact, setNewSupplierContact] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
  } = useForm<ExpenseFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      amount: expense?.amount || 0,
      category_id: expense?.category_id || '',
      supplier_id: expense?.supplier_id || '',
      date: expense?.date ? expense.date.split('T')[0] : new Date().toISOString().split('T')[0],
      description: expense?.description || '',
    },
  });

  const watchedCategoryId = watch('category_id');
  const watchedSupplierId = watch('supplier_id');

  useEffect(() => {
    if (expense) {
      reset({
        amount: expense.amount,
        category_id: expense.category_id || '',
        supplier_id: expense.supplier_id || '',
        date: expense.date ? expense.date.split('T')[0] : new Date().toISOString().split('T')[0],
        description: expense.description || '',
      });
    }
  }, [expense, reset]);

  const handleFormSubmit = async (data: ExpenseFormData) => {
    try {
      await onSubmit({
        amount: data.amount,
        category_id: data.category_id,
        supplier_id: data.supplier_id,
        date: data.date,
        description: data.description,
      });
    } catch (error) {
      // L'erreur est déjà gérée dans le composant parent
    }
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.error('Le nom de la catégorie est requis');
      return;
    }

    try {
      // Ici, vous devriez appeler votre hook useCategories pour créer la catégorie
      // Pour l'instant, on simule la création
      toast.success('Catégorie créée avec succès');
      setNewCategoryName('');
      setShowNewCategory(false);
    } catch (error) {
      toast.error('Erreur lors de la création de la catégorie');
    }
  };

  const handleCreateSupplier = async () => {
    if (!newSupplierName.trim()) {
      toast.error('Le nom du fournisseur est requis');
      return;
    }

    try {
      // Ici, vous devriez appeler votre hook useSuppliers pour créer le fournisseur
      // Pour l'instant, on simule la création
      toast.success('Fournisseur créé avec succès');
      setNewSupplierName('');
      setNewSupplierContact('');
      setShowNewSupplier(false);
    } catch (error) {
      toast.error('Erreur lors de la création du fournisseur');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {expense ? 'Modifier la dépense' : 'Nouvelle dépense'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-6 space-y-6">
          {/* Montant */}
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
              Montant *
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                min="0"
                id="amount"
                {...register('amount')}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.amount ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0.00"
              />
              <span className="absolute right-3 top-2 text-gray-500">€</span>
            </div>
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
            )}
          </div>

          {/* Date */}
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              id="date"
              {...register('date')}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.date ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.date && (
              <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
            )}
          </div>

          {/* Catégorie */}
          <div>
            <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-2">
              Catégorie *
            </label>
            <div className="flex gap-2">
              <select
                id="category_id"
                {...register('category_id')}
                className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.category_id ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Sélectionner une catégorie</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowNewCategory(!showNewCategory)}
                className="px-3 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {errors.category_id && (
              <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
            )}

            {showNewCategory && (
              <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Nom de la nouvelle catégorie"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={handleCreateCategory}
                    className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Fournisseur */}
          <div>
            <label htmlFor="supplier_id" className="block text-sm font-medium text-gray-700 mb-2">
              Fournisseur *
            </label>
            <div className="flex gap-2">
              <select
                id="supplier_id"
                {...register('supplier_id')}
                className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.supplier_id ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Sélectionner un fournisseur</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowNewSupplier(!showNewSupplier)}
                className="px-3 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {errors.supplier_id && (
              <p className="mt-1 text-sm text-red-600">{errors.supplier_id.message}</p>
            )}

            {showNewSupplier && (
              <div className="mt-2 p-3 bg-gray-50 rounded-lg space-y-2">
                <input
                  type="text"
                  value={newSupplierName}
                  onChange={(e) => setNewSupplierName(e.target.value)}
                  placeholder="Nom du fournisseur"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={newSupplierContact}
                  onChange={(e) => setNewSupplierContact(e.target.value)}
                  placeholder="Contact (optionnel)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleCreateSupplier}
                  className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Créer le fournisseur
                </button>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              {...register('description')}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Description de la dépense (optionnel)"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="w-4 h-4" />
              {isSubmitting ? 'Enregistrement...' : expense ? 'Modifier' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;

