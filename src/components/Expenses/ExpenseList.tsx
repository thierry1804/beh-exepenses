import React from 'react';
import { Edit, Trash2, Lock, Calendar, Building, FolderOpen, User } from 'lucide-react';
import { Expense } from '../../lib/supabase';

interface ExpenseListProps {
  expenses: Expense[];
  loading: boolean;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  canEdit: boolean;
}

const ExpenseList: React.FC<ExpenseListProps> = ({
  expenses,
  loading,
  onEdit,
  onDelete,
  canEdit,
}) => {
  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="mt-2 text-gray-600">Chargement des dépenses...</p>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        <Calendar className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-medium mb-2">Aucune dépense trouvée</h3>
        <p>Commencez par ajouter votre première dépense.</p>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatusColor = (locked: boolean) => {
    return locked ? 'text-red-600 bg-red-100' : 'text-green-600 bg-green-100';
  };

  const getStatusText = (locked: boolean) => {
    return locked ? 'Verrouillée' : 'Active';
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Date
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Montant
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Catégorie
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Fournisseur
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Description
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Utilisateur
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Statut
            </th>
            {canEdit && (
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {expenses.map((expense) => (
            <tr key={expense.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-900">
                    {formatDate(expense.date)}
                  </span>
                </div>
              </td>
              
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="text-sm font-medium text-gray-900">
                  {formatCurrency(expense.amount)}
                </span>
              </td>
              
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <FolderOpen className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-900">
                    {expense.categories?.name || 'Non définie'}
                  </span>
                </div>
              </td>
              
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <Building className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-900">
                    {expense.suppliers?.name || 'Non défini'}
                  </span>
                </div>
              </td>
              
              <td className="px-6 py-4">
                <span className="text-sm text-gray-900">
                  {expense.description || '-'}
                </span>
              </td>
              
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <User className="w-4 h-4 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-900">
                    {expense.user_profiles?.full_name || 'Utilisateur inconnu'}
                  </span>
                </div>
              </td>
              
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(expense.locked)}`}>
                  {expense.locked && <Lock className="w-3 h-3 mr-1" />}
                  {getStatusText(expense.locked)}
                </span>
              </td>
              
              {canEdit && (
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEdit(expense)}
                      disabled={expense.locked}
                      className={`p-2 rounded-lg transition-colors ${
                        expense.locked
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-blue-600 hover:bg-blue-100'
                      }`}
                      title={expense.locked ? 'Dépense verrouillée' : 'Modifier la dépense'}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    
                    <button
                      onClick={() => onDelete(expense.id)}
                      disabled={expense.locked}
                      className={`p-2 rounded-lg transition-colors ${
                        expense.locked
                          ? 'text-gray-400 cursor-not-allowed'
                          : 'text-red-600 hover:bg-red-100'
                      }`}
                      title={expense.locked ? 'Dépense verrouillée' : 'Supprimer la dépense'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      
      {/* Résumé en bas */}
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>
            {expenses.length} dépense{expenses.length > 1 ? 's' : ''} au total
          </span>
          <span className="font-medium">
            Total: {formatCurrency(expenses.reduce((sum, expense) => sum + expense.amount, 0))}
          </span>
        </div>
      </div>
    </div>
  );
};

export default ExpenseList;

