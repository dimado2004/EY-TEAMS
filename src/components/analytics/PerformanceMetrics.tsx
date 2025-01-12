import React from 'react';
import ComingSoonBanner from '../ComingSoonBanner';
import { BarChart2, TrendingUp, Users, Award, Target } from 'lucide-react';
import type { TeamMember } from '../../types';

interface PerformanceMetricsProps {
  member: TeamMember;
  timeframe: 'week' | 'month' | 'quarter';
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = ({ member, timeframe }) => {
  return (
    <div className="space-y-6">
      <ComingSoonBanner />
      {/* Contenu existant */}
    </div>
  );
};

export default PerformanceMetrics;