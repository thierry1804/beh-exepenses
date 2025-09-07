import React, { useState } from 'react';
import { Calendar, Building, FolderOpen, X, Search } from 'lucide-react';
import { Category, Supplier } from '../../lib/supabase';

interface ExpenseFiltersProps {
  filters: {
    startDate: string;
    endDate: string;
    categoryId: string;
    supplierId: string;
  };
  categories: Category[];
  suppliers: Supplier[];
  onApply: (filters: typeof props.filters) => void;
  onClear: () => void;
  onClose: () => void;
}

const ExpenseFilters: React.FC<ExpenseFiltersProps> = ({
  filters,
  categories,
  suppliers,
  onApply,
  onClear,
  onClose,
}) => {
  const [localFilters, setLocalFilters] = useState(filters);

  const handleApply = () => {
    onApply(localFilters);
  };

  const handleClear = () => {
    const clearedFilters = {
      startDate: '',
      endDate: '',
      categoryId: '',
      supplierId: '',
    };
    setLocalFilters(clearedFilters);
    onClear();
  };

  const handleInputChange = (field: keyof typeof localFilters, value: string) => {
    setLocalFilters(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const hasActiveFilters = Object.values(localFilters).some(value => value !== '');

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Filtres</h3>
        <button
          onClick={onClose}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Période - Date de début */}
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Date de début
          </label>
          <input
            type="date"
            id="startDate"
            value={localFilters.startDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Période - Date de fin */}
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            Date de fin
          </label>
          <input
            type="date"
            id="endDate"
            value={localFilters.endDate}
            onChange={(e) => handleInputChange('endDate', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Catégorie */}
        <div>
          <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-2">
            <FolderOpen className="w-4 h-4 inline mr-1" />
            Catégorie
          </label>
          <select
            id="categoryId"
            value={localFilters.categoryId}
            onChange={(e) => handleInputChange('categoryId', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Fournisseur */}
        <div>
          <label htmlFor="supplierId" className="block text-sm font-medium text-gray-700 mb-2">
            <Building className="w-4 h-4 inline mr-1" />
            Fournisseur
          </label>
          <select
            id="supplierId"
            value={localFilters.supplierId}
            onChange={(e) => handleInputChange('supplierId', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tous les fournisseurs</option>
            {suppliers.map((supplier) => (
              <option key={supplier.id} value={supplier.id}>
                {supplier.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={handleClear}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Effacer
        </button>
        <button
          onClick={handleApply}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Search className="w-4 h-4" />
          Appliquer
        </button>
      </div>

      {/* Indicateur de filtres actifs */}
      {hasActiveFilters && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Filtres actifs :</strong>
            {localFilters.startDate && ` Du ${new Date(localFilters.startDate).toLocaleDateString('fr-FR')}`}
            {localFilters.endDate && ` au ${new Date(localFilters.endDate).toLocaleDateString('fr-FR')}`}
            {localFilters.categoryId && ` • Catégorie: ${categories.find(c => c.id === localFilters.categoryId)?.name}`}
            {localFilters.supplierId && ` • Fournisseur: ${suppliers.find(s => s.id === localFilters.supplierId)?.name}`}
          </p>
        </div>
      )}
    </div>
  );
};

export default ExpenseFilters;

