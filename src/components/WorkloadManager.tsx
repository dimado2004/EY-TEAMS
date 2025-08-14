import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { TeamMember } from '../types/team';
import type { Task } from '../types/task';
import type { Product } from '../types/product';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import { 
  WorkloadHeader, 
  WorkloadFilters, 
  WorkloadMemberCard, 
  WorkloadMemberDetails,
  WorkloadTable,
  WorkloadLegend,
  WorkloadAnalytics
} from './workload';
import { calculateWorkloadMetrics } from './workload/utils';

const WorkloadManager: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'quarter'>('week');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics'>('overview');

  // États des filtres
  const [filters, setFilters] = useState({
    workloadRange: [0, 100] as [number, number],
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
    let unsubscribeMembers: (() => void) | undefined;
    let unsubscribeTasks: (() => void) | undefined;
    let unsubscribeProducts: (() => void) | undefined;

    const setupListeners = async () => {
      try {
        setLoading(true);
        setError(null);

        // Listener pour les membres d'équipe
        const membersQuery = query(
          collection(db, 'teamMembers'),
          orderBy('createdAt', 'desc')
        );
        
        unsubscribeMembers = onSnapshot(
          membersQuery,
          (snapshot) => {
            const membersData = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data(),
              avatar: doc.data().avatar || 'https://cdn1.vc4a.com/media/2017/06/eyone-logo.png'
            })) as TeamMember[];
            
            setMembers(membersData);
            console.log('Membres d\'équipe mis à jour:', membersData.length);
          },
          (error) => {
            console.error('Erreur listener membres:', error);
            setError(new Error(`Erreur lors du chargement des membres: ${error.message}`));
          }
        );

        // Listener pour les tâches
        const tasksQuery = query(
          collection(db, 'tasks'),
          orderBy('createdAt', 'desc')
        );
        
        unsubscribeTasks = onSnapshot(
          tasksQuery,
          (snapshot) => {
            const tasksData = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            })) as Task[];
            
            setTasks(tasksData);
            console.log('Tâches mises à jour:', tasksData.length);
          },
          (error) => {
            console.error('Erreur listener tâches:', error);
            setError(new Error(`Erreur lors du chargement des tâches: ${error.message}`));
          }
        );

        // Listener pour les produits
        const productsQuery = query(
          collection(db, 'products'),
          orderBy('createdAt', 'desc')
        );
        
        unsubscribeProducts = onSnapshot(
          productsQuery,
          (snapshot) => {
            const productsData = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data(),
              imageUrl: doc.data().imageUrl || 'https://cdn3d.iconscout.com/3d/premium/thumb/product-3d-icon-download-in-png-blend-fbx-gltf-file-formats--tag-packages-box-marketing-advertisement-pack-branding-icons-4863042.png'
            })) as Product[];
            
            setProducts(productsData);
            console.log('Produits mis à jour:', productsData.length);
          },
          (error) => {
            console.error('Erreur listener produits:', error);
            setError(new Error(`Erreur lors du chargement des produits: ${error.message}`));
          }
        );

        // Marquer le chargement comme terminé après un court délai pour permettre aux listeners de se stabiliser
        setTimeout(() => {
          setLoading(false);
        }, 500);

      } catch (err) {
        console.error('Erreur lors de la configuration des listeners:', err);
        setError(err as Error);
        setLoading(false);
      }
    };

    setupListeners();

    // Cleanup function pour désabonner les listeners
    return () => {
      console.log('Nettoyage des listeners Firestore');
      if (unsubscribeMembers) {
        unsubscribeMembers();
      }
      if (unsubscribeTasks) {
        unsubscribeTasks();
      }
      if (unsubscribeProducts) {
        unsubscribeProducts();
      }
    };
  }, []);

  // Fonction de retry pour recharger les données en cas d'erreur
  const handleRetry = () => {
    setError(null);
    setLoading(true);
    // Les listeners se reconnecteront automatiquement
  };

  // Filtrer les membres
  const filteredMembers = members.filter(member => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        member.name.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        member.skills.some((skill: string) => skill.toLowerCase().includes(query))
      );
    }
    return true;
  });

  // Calcul des statistiques globales
  const globalStats = {
    averageWorkload: members.length > 0 ? members.reduce((acc, m) => {
      const metrics = calculateWorkloadMetrics(m, tasks, products, timeframe);
      return acc + metrics.workloadScore;
    }, 0) / members.length : 0,
    overloadedMembers: members.filter(m => {
      const metrics = calculateWorkloadMetrics(m, tasks, products, timeframe);
      return metrics.workloadScore >= 80;
    }).length,
    totalTasks: tasks.length,
    completionRate: tasks.length > 0 ? (tasks.filter(t => t.status === 'done').length / tasks.length) * 100 : 0
  };

  if (loading) {
    return <LoadingState message="Chargement des données en temps réel..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={handleRetry} />;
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

      {/* Onglets */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('overview')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'overview'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              Vue d'ensemble
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'analytics'
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              Analyse & Évolution
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <>
              <WorkloadFilters
                filters={filters}
                showFilters={showFilters}
                onFiltersChange={setFilters}
                onToggleFilters={() => setShowFilters(!showFilters)}
                onReset={() => setFilters({
                  workloadRange: [0, 100] as [number, number],
                  taskStatus: 'all',
                  priority: 'all',
                  skills: [],
                  dateRange: { start: '', end: '' },
                  search: ''
                })}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />

              {/* Légende des niveaux de charge */}
              <WorkloadLegend />

              {/* Vue d'ensemble de la charge de travail */}
      {viewMode === 'table' ? (
        <WorkloadTable
          members={filteredMembers}
          tasks={tasks}
          products={products}
          timeframe={timeframe}
          onSelectMember={setSelectedMember}
        />
      ) : (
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
      )}

              {/* Détails du membre sélectionné */}
              {selectedMember && (
                <WorkloadMemberDetails
                  member={selectedMember}
                  metrics={calculateWorkloadMetrics(selectedMember, tasks, products, timeframe)}
                  onClose={() => setSelectedMember(null)}
                />
              )}
            </>
          )}

          {activeTab === 'analytics' && (
            <WorkloadAnalytics
              members={members}
              tasks={tasks}
              products={products}
              timeframe={timeframe}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkloadManager;