import React, { useState } from 'react';
import { Plus, Search, Filter, Calendar, Building, FolderOpen } from 'lucide-react';
import { useExpenses } from '../hooks/useExpenses';
import { useCategories } from '../hooks/useCategories';
import { useSuppliers } from '../hooks/useSuppliers';
import { useAuth } from '../contexts/AuthContext';
import ExpenseForm from '../components/Expenses/ExpenseForm';
import ExpenseList from '../components/Expenses/ExpenseList';
import ExpenseFilters from '../components/Expenses/ExpenseFilters';
import { Expense } from '../lib/supabase';

const Expenses: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    categoryId: '',
    supplierId: '',
  });

  const { expenses, loading, fetchExpenses, createExpense, updateExpense, deleteExpense } = useExpenses();
  const { categories } = useCategories();
  const { suppliers } = useSuppliers();
  const { isAdmin } = useAuth();

  const handleCreateExpense = async (expenseData: Omit<Expense, 'id' | 'created_at' | 'locked' | 'user_id'>) => {
    try {
      await createExpense(expenseData);
      setShowForm(false);
    } catch (error) {
      // L'erreur est déjà gérée dans le hook
    }
  };

  const handleUpdateExpense = async (id: string, expenseData: Partial<Expense>) => {
    try {
      await updateExpense(id, expenseData);
      setEditingExpense(null);
    } catch (error) {
      // L'erreur est déjà gérée dans le hook
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette dépense ?')) {
      try {
        await deleteExpense(id);
      } catch (error) {
        // L'erreur est déjà gérée dans le hook
      }
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingExpense(null);
  };

  const handleApplyFilters = (newFilters: typeof filters) => {
    setFilters(newFilters);
    fetchExpenses(newFilters);
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      startDate: '',
      endDate: '',
      categoryId: '',
      supplierId: '',
    };
    setFilters(clearedFilters);
    fetchExpenses();
    setShowFilters(false);
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const lockedExpenses = expenses.filter(expense => expense.locked).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Dépenses</h1>
          <p className="text-gray-600 mt-1">
            Gérez vos dépenses commerciales avec filtres et validation
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Filter className="w-4 h-4" />
            Filtres
          </button>
          
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <Plus className="w-4 h-4" />
            Nouvelle Dépense
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Total Dépenses</p>
              <p className="text-lg font-semibold text-gray-900">
                {totalExpenses.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <FolderOpen className="w-5 h-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Catégories</p>
              <p className="text-lg font-semibold text-gray-900">{categories.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Building className="w-5 h-5 text-orange-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-500">Fournisseurs</p>
              <p className="text-lg font-semibold text-gray-900">{suppliers.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <ExpenseFilters
          filters={filters}
          categories={categories}
          suppliers={suppliers}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
          onClose={() => setShowFilters(false)}
        />
      )}

      {/* Expense List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <ExpenseList
          expenses={expenses}
          loading={loading}
          onEdit={handleEditExpense}
          onDelete={handleDeleteExpense}
          canEdit={isAdmin}
        />
      </div>

      {/* Expense Form Modal */}
      {showForm && (
        <ExpenseForm
          expense={editingExpense}
          categories={categories}
          suppliers={suppliers}
          onSubmit={editingExpense ? 
            (data) => handleUpdateExpense(editingExpense.id, data) : 
            handleCreateExpense
          }
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
};

export default Expenses;

