import React from 'react';
import DashboardStats from '../components/Dashboard/DashboardStats';
import ExpenseChart from '../components/Dashboard/ExpenseChart';
import RecentExpenses from '../components/Dashboard/RecentExpenses';

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-600 mt-1">
          Vue d'ensemble de vos dépenses commerciales
        </p>
      </div>
      
      <DashboardStats />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseChart />
        <RecentExpenses />
      </div>
    </div>
  );
};

export default Dashboard;