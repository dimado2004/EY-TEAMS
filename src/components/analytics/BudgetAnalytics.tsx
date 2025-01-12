import React from 'react';
import ComingSoonBanner from '../ComingSoonBanner';
import { DollarSign, TrendingUp, PieChart, AlertTriangle } from 'lucide-react';

const BudgetAnalytics: React.FC = () => {
  return (
    <div className="space-y-6">
      <ComingSoonBanner />
      {/* Contenu existant */}
    </div>
  );
};

export default BudgetAnalytics;