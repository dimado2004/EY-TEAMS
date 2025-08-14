import React, { useState, useMemo, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  TrendingDown,
  Clock,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Loader2
} from 'lucide-react';
import type { TeamMember } from '../../types/team';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';
import { calculateWorkloadMetrics } from './utils';
import { workloadAnalyticsService, type GlobalWorkloadData, type MemberWorkloadHistory } from '../../services/workloadAnalyticsService';

interface WorkloadAnalyticsProps {
  members: TeamMember[];
  tasks: Task[];
  products: Product[];
  timeframe: 'week' | 'month' | 'quarter';
}

interface WorkloadDataPoint {
  date: string;
  averageWorkload: number;
  overloadedCount: number;
  optimalCount: number;
  underutilizedCount: number;
  totalMembers: number;
}

interface MemberWorkloadData {
  memberId: string;
  memberName: string;
  workloadHistory: Array<{
    date: string;
    workloadScore: number;
    taskCount: number;
  }>;
  currentWorkload: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

const WorkloadAnalytics: React.FC<WorkloadAnalyticsProps> = ({
  members,
  tasks,
  products,
  timeframe
}) => {
  const [selectedView, setSelectedView] = useState<'global' | 'individual'>('global');
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['global']));
  const [loading, setLoading] = useState(false);
  const [globalHistory, setGlobalHistory] = useState<GlobalWorkloadData[]>([]);
  const [membersHistory, setMembersHistory] = useState<MemberWorkloadHistory[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Charger les données réelles depuis Firebase
  useEffect(() => {
    const loadAnalyticsData = async () => {
      if (members.length === 0) return;
      
      setLoading(true);
      setError(null);
      
      try {
        // Charger les données globales
        const globalData = await workloadAnalyticsService.getGlobalWorkloadHistory(members, timeframe);
        setGlobalHistory(globalData);
        
        // Charger les données individuelles
        const individualData = await workloadAnalyticsService.getAllMembersWorkloadHistory(members, tasks, timeframe);
        setMembersHistory(individualData);
      } catch (err) {
        console.error('Error loading analytics data:', err);
        setError('Erreur lors du chargement des données d\'analyse');
      } finally {
        setLoading(false);
      }
    };

    loadAnalyticsData();
  }, [members, tasks, timeframe]);

  // Données pour le graphique en camembert (basées sur les données réelles)
  const pieChartData = useMemo(() => {
    if (globalHistory.length === 0) return [];
    
    const currentData = globalHistory[globalHistory.length - 1];
    return [
      { name: 'Surchargés', value: currentData.overloadedCount, color: '#ef4444' },
      { name: 'Optimaux', value: currentData.optimalCount, color: '#22c55e' },
      { name: 'Sous-utilisés', value: currentData.underutilizedCount, color: '#3b82f6' }
    ];
  }, [globalHistory]);



  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing':
        return <TrendingUp className="w-4 h-4 text-red-500" />;
      case 'decreasing':
        return <TrendingDown className="w-4 h-4 text-green-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getWorkloadColor = (score: number) => {
    if (score >= 80) return '#ef4444';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#22c55e';
    if (score >= 20) return '#3b82f6';
    return '#6b7280';
  };

  // État de chargement
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
          <span className="text-gray-600 dark:text-gray-400">
            Chargement des données d'analyse...
          </span>
        </div>
      </div>
    );
  }

  // État d'erreur
  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-500" />
          <div>
            <h3 className="text-lg font-medium text-red-800 dark:text-red-200">
              Erreur de chargement
            </h3>
            <p className="text-red-600 dark:text-red-300">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sélecteur de vue */}
      <div className="flex space-x-2">
        <button
          onClick={() => setSelectedView('global')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedView === 'global'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Vue Globale
        </button>
        <button
          onClick={() => setSelectedView('individual')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedView === 'individual'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
        >
          Vue Individuelle
        </button>
      </div>

      {selectedView === 'global' && (
        <div className="space-y-6">
          {/* Évolution globale */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <button
              onClick={() => toggleSection('global')}
              className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-4"
            >
              {expandedSections.has('global') ? (
                <ChevronDown className="w-5 h-5" />
              ) : (
                <ChevronRight className="w-5 h-5" />
              )}
              Évolution de la charge de travail globale
            </button>
            
            {expandedSections.has('global') && (
              <div className="space-y-4">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={globalHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip 
                      formatter={(value: any, name: string) => [
                        `${value}${name === 'averageWorkload' ? '%' : name === 'totalTasks' || name === 'completedTasks' ? ' tâches' : ' membres'}`,
                        name === 'averageWorkload' ? 'Charge moyenne' : 
                        name === 'overloadedCount' ? 'Surchargés' : 
                        name === 'optimalCount' ? 'Optimaux' :
                        name === 'underutilizedCount' ? 'Sous-utilisés' :
                        name === 'totalTasks' ? 'Total tâches' :
                        name === 'completedTasks' ? 'Tâches terminées' : name
                      ]}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="averageWorkload" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Charge moyenne"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="overloadedCount" 
                      stroke="#ef4444" 
                      strokeWidth={1}
                      name="Surchargés"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="optimalCount" 
                      stroke="#22c55e" 
                      strokeWidth={1}
                      name="Optimaux"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Répartition actuelle */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <button
              onClick={() => toggleSection('distribution')}
              className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white mb-4"
            >
              {expandedSections.has('distribution') ? (
                <ChevronDown className="w-5 h-5" />
              ) : (
                <ChevronRight className="w-5 h-5" />
              )}
              Répartition actuelle de la charge
            </button>
            
            {expandedSections.has('distribution') && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 dark:text-white">Statistiques détaillées</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        <span className="font-medium text-red-700 dark:text-red-300">Surchargés</span>
                      </div>
                      <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                        {pieChartData[0].value}
                      </p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <span className="font-medium text-green-700 dark:text-green-300">Optimaux</span>
                      </div>
                      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {pieChartData[1].value}
                      </p>
                    </div>
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-500" />
                        <span className="font-medium text-blue-700 dark:text-blue-300">Sous-utilisés</span>
                      </div>
                      <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {pieChartData[2].value}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Users className="w-5 h-5 text-gray-500" />
                        <span className="font-medium text-gray-700 dark:text-gray-300">Total</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                        {members.length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedView === 'individual' && (
        <div className="space-y-6">
          {/* Sélecteur de membre */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Sélectionner un membre
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {membersHistory.map((memberData) => (
                <button
                  key={memberData.memberId}
                  onClick={() => setSelectedMember(memberData.memberId)}
                  className={`p-3 rounded-lg border transition-colors ${
                    selectedMember === memberData.memberId
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {memberData.memberName}
                    </span>
                    {getTrendIcon(memberData.trend)}
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: getWorkloadColor(memberData.currentWorkload) }}
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {memberData.currentWorkload.toFixed(1)}%
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Graphique individuel */}
          {selectedMember && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Évolution de {membersHistory.find(m => m.memberId === selectedMember)?.memberName}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={membersHistory.find(m => m.memberId === selectedMember)?.workloadHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip 
                      formatter={(value: any, name: string) => [
                        `${value}${name === 'workloadScore' ? '%' : ''}`,
                        name === 'workloadScore' ? 'Charge de travail' : 
                        name === 'taskCount' ? 'Total tâches' :
                        name === 'completedTasks' ? 'Tâches terminées' :
                        name === 'inProgressTasks' ? 'Tâches en cours' :
                        name === 'overdueTasks' ? 'Tâches en retard' : name
                      ]}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="workloadScore" 
                      stroke="#3b82f6" 
                      strokeWidth={2}
                      name="Charge de travail"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="taskCount" 
                      stroke="#10b981" 
                      strokeWidth={1}
                      name="Total tâches"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="completedTasks" 
                      stroke="#22c55e" 
                      strokeWidth={1}
                      name="Terminées"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="inProgressTasks" 
                      stroke="#f59e0b" 
                      strokeWidth={1}
                      name="En cours"
                    />
                  </LineChart>
                </ResponsiveContainer>

                {/* Statistiques du membre */}
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900 dark:text-white">Statistiques détaillées</h4>
                  {(() => {
                    const memberData = membersHistory.find(m => m.memberId === selectedMember);
                    if (!memberData) return null;
                    
                    return (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                          <div className="flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-blue-500" />
                            <span className="font-medium text-blue-700 dark:text-blue-300">Charge actuelle</span>
                          </div>
                          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                            {memberData.currentWorkload.toFixed(1)}%
                          </p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Clock className="w-5 h-5 text-green-500" />
                            <span className="font-medium text-green-700 dark:text-green-300">Charge moyenne</span>
                          </div>
                          <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                            {memberData.averageWorkload}%
                          </p>
                        </div>
                        <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                            <span className="font-medium text-red-700 dark:text-red-300">Charge max</span>
                          </div>
                          <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                            {memberData.peakWorkload}%
                          </p>
                        </div>
                        <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                          <div className="flex items-center gap-2">
                            <TrendingDown className="w-5 h-5 text-gray-500" />
                            <span className="font-medium text-gray-700 dark:text-gray-300">Charge min</span>
                          </div>
                          <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                            {memberData.lowWorkload}%
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkloadAnalytics;
