import React, { useState, useEffect } from 'react';
import type { TeamMember, Task } from '../types';
import { teamService } from '../services/teamService';
import { taskService } from '../services/taskService';
import { productService } from '../services/productService';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { 
  WorkloadHeader, 
  WorkloadFilters, 
  WorkloadMemberCard, 
  WorkloadMemberDetails 
} from './workload';
import { calculateWorkloadMetrics } from './workload/utils';

const WorkloadManager: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'quarter'>('week');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  // États des filtres
  const [filters, setFilters] = useState({
    workloadRange: [0, 100],
    taskStatus: 'all' as 'all' | 'todo' | 'in-progress' | 'done',
    priority: 'all' as 'all' | 'low' | 'medium' | 'high',
    skills: [] as string[],
    dateRange: {
      start: '',
      end: ''
    },
    search: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [membersData, tasksData, productsData] = await Promise.all([
        teamService.getAllMembers(),
        taskService.getAllTasks(),
        productService.getAllProducts()
      ]);
      setMembers(membersData);
      setTasks(tasksData);
      setProducts(productsData);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les membres
  const filteredMembers = members.filter(member => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        member.name.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        member.skills.some(skill => skill.toLowerCase().includes(query))
      );
    }
    return true;
  });

  // Calcul des statistiques globales
  const globalStats = {
    averageWorkload: members.reduce((acc, m) => {
      const metrics = calculateWorkloadMetrics(m, tasks, products, timeframe);
      return acc + metrics.workloadScore;
    }, 0) / members.length,
    overloadedMembers: members.filter(m => {
      const metrics = calculateWorkloadMetrics(m, tasks, products, timeframe);
      return metrics.workloadScore >= 80;
    }).length,
    totalTasks: tasks.length,
    completionRate: (tasks.filter(t => t.status === 'done').length / tasks.length) * 100 || 0
  };

  if (loading) {
    return <LoadingState message="Chargement des données..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      <WorkloadHeader
        timeframe={timeframe}
        onTimeframeChange={setTimeframe}
        stats={globalStats}
        showInfoTooltip={showInfoTooltip}
        onShowInfoTooltip={setShowInfoTooltip}
      />

      <WorkloadFilters
        filters={filters}
        showFilters={showFilters}
        onFiltersChange={setFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
        onReset={() => setFilters({
          workloadRange: [0, 100],
          taskStatus: 'all',
          priority: 'all',
          skills: [],
          dateRange: { start: '', end: '' },
          search: ''
        })}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Vue d'ensemble de la charge de travail */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMembers.map((member) => {
          const metrics = calculateWorkloadMetrics(member, tasks, products, timeframe);
          
          return (
            <WorkloadMemberCard
              key={member.id}
              member={member}
              metrics={metrics}
              isSelected={selectedMember?.id === member.id}
              onSelect={() => setSelectedMember(member)}
            />
          );
        })}
      </div>

      {/* Détails du membre sélectionné */}
      {selectedMember && (
        <WorkloadMemberDetails
          member={selectedMember}
          metrics={calculateWorkloadMetrics(selectedMember, tasks, products, timeframe)}
          onClose={() => setSelectedMember(null)}
        />
      )}
    </div>
  );
};

export default WorkloadManager;