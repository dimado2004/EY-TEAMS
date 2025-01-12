import React from 'react';
import ComingSoonBanner from '../ComingSoonBanner';
import { BarChart2, Clock, Users, Battery, AlertTriangle } from 'lucide-react';
import type { TeamMember } from '../../types';

interface ResourceUtilizationProps {
  members: TeamMember[];
  timeframe: 'week' | 'month' | 'quarter';
}

const ResourceUtilization: React.FC<ResourceUtilizationProps> = ({ members, timeframe }) => {
  return (
    <div className="space-y-6">
      <ComingSoonBanner />
      {/* Contenu existant */}
    </div>
  );
};

export default ResourceUtilization;