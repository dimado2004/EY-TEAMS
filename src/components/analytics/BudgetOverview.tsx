import React from 'react';
import { DollarSign, TrendingUp, PieChart, AlertTriangle } from 'lucide-react';

interface BudgetOverviewProps {
  total: {
    allocated: number;
    spent: number;
  };
  projects: {
    active: number;
    delayed: number;
    completion: {
      rate: number;
      trend: string;
      info: string;
    };
  };
}

const BudgetOverview: React.FC<BudgetOverviewProps> = ({ total, projects }) => {
  const remaining = total.allocated - total.spent;
  const spentPercentage = (total.spent / total.allocated) * 100;

  return (
    <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg p-6 text-white">
      <div className="flex items-center gap-3 mb-6">
        <DollarSign className="w-8 h-8" />
        <div>
          <h2 className="text-2xl font-bold">Budget Analytics</h2>
          <p className="text-green-100">Analyse et suivi des budgets</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/10 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-5 h-5" />
            <span>Budget Total</span>
          </div>
          <div className="text-3xl font-bold">
            {total.allocated.toLocaleString()}€
          </div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5" />
            <span>Dépensé</span>
          </div>
          <div className="text-3xl font-bold">
            {total.spent.toLocaleString()}€
          </div>
          <div className="text-sm text-green-200">
            {spentPercentage.toFixed(1)}% du budget total
          </div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <PieChart className="w-5 h-5" />
            <span>Restant</span>
          </div>
          <div className="text-3xl font-bold">
            {remaining.toLocaleString()}€
          </div>
          <div className="text-sm text-green-200">
            {(100 - spentPercentage).toFixed(1)}% disponible
          </div>
        </div>

        <div className="bg-white/10 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span>Projets en alerte</span>
          </div>
          <div className="text-3xl font-bold">
            {projects.delayed}
          </div>
          <div className="text-sm text-green-200">
            Dépassement imminent
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetOverview;