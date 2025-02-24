import React, { useState, useEffect } from 'react';
import { teamService } from '../../services/teamService';
import { productService } from '../../services/productService';
import LoadingState from '../LoadingState';
import ErrorState from '../ErrorState';
import BudgetOverview from './BudgetOverview';
import BudgetFilters from './BudgetFilters';
import BudgetROIAnalysis from './BudgetROIAnalysis';
import BudgetCostAnalysis from './BudgetCostAnalysis';
import BudgetMemberAnalysis from './BudgetMemberAnalysis';

const BudgetAnalytics: React.FC = () => {
  const [teamMembers, setTeamMembers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  // États des filtres
  const [filters, setFilters] = useState({
    projectStatus: [] as string[],
    priority: [] as string[],
    teamMembers: [] as string[],
    dateRange: {
      start: '',
      end: ''
    },
    search: '',
    budgetRange: {
      min: '',
      max: ''
    }
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [membersData, productsData] = await Promise.all([
        teamService.getAllMembers(),
        productService.getAllProducts()
      ]);
      setTeamMembers(membersData);
      setProducts(productsData);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  // Calcul des métriques budgétaires
  const budgetMetrics = {
    total: {
      allocated: products.reduce((acc, p) => acc + (p.metadata?.budget?.allocated || 0), 0),
      spent: products.reduce((acc, p) => acc + (p.metadata?.budget?.spent || 0), 0)
    },
    projects: {
      active: products.filter(p => p.status === 'in_development').length,
      delayed: products.filter(p => {
        const endDate = p.endDate?.toDate();
        return endDate && endDate < new Date() && p.status !== 'deployed';
      }).length,
      completion: {
        rate: products.filter(p => p.status === 'deployed').length / products.length * 100 || 0,
        trend: '+15%',
        info: 'Pourcentage de projets déployés par rapport au nombre total de projets'
      }
    },
    accounting: {
      averageCostPerMember: teamMembers.length > 0 
        ? products.reduce((acc, p) => acc + (p.metadata?.budget?.spent || 0), 0) / teamMembers.length 
        : 0,
      roi: {
        total: products.reduce((acc, p) => {
          const budget = p.metadata?.budget?.allocated || 0;
          const spent = p.metadata?.budget?.spent || 0;
          return budget > 0 ? acc + ((budget - spent) / budget) * 100 : acc;
        }, 0) / (products.length || 1),
        byProject: products.map(p => ({
          name: p.name,
          roi: ((p.metadata?.budget?.allocated || 0) - (p.metadata?.budget?.spent || 0)) / 
               (p.metadata?.budget?.allocated || 1) * 100
        }))
      },
      costs: {
        fixed: products.reduce((acc, p) => acc + (p.metadata?.budget?.fixed || 0), 0),
        variable: products.reduce((acc, p) => acc + (p.metadata?.budget?.variable || 0), 0),
        ratio: {
          fixed: products.reduce((acc, p) => acc + (p.metadata?.budget?.fixed || 0), 0) / 
                products.reduce((acc, p) => acc + (p.metadata?.budget?.allocated || 0), 1) * 100,
          variable: products.reduce((acc, p) => acc + (p.metadata?.budget?.variable || 0), 0) / 
                   products.reduce((acc, p) => acc + (p.metadata?.budget?.allocated || 0), 1) * 100
        }
      }
    },
    byMember: teamMembers.map(member => {
      const memberProjects = products.filter(p => 
        p.metadata?.teamMembers?.includes(member.id)
      );
      
      const totalBudget = memberProjects.reduce((acc, p) => acc + (p.metadata?.budget?.allocated || 0), 0);
      const spent = memberProjects.reduce((acc, p) => acc + (p.metadata?.budget?.spent || 0), 0);
      const efficiency = ((totalBudget - spent) / totalBudget) * 100;
      
      return {
        member,
        allocated: totalBudget,
        spent,
        projects: memberProjects.length,
        efficiency
      };
    })
  };

  const resetFilters = () => {
    setFilters({
      projectStatus: [],
      priority: [],
      teamMembers: [],
      dateRange: {
        start: '',
        end: ''
      },
      search: '',
      budgetRange: {
        min: '',
        max: ''
      }
    });
  };

  if (loading) {
    return <LoadingState message="Chargement des données budgétaires..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      <BudgetOverview
        total={budgetMetrics.total}
        projects={budgetMetrics.projects}
      />

      <BudgetFilters
        filters={filters}
        onFilterChange={setFilters}
        onReset={resetFilters}
        showFilters={showFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
      />

      <BudgetROIAnalysis roi={budgetMetrics.accounting.roi} />

      <BudgetCostAnalysis
        costs={budgetMetrics.accounting.costs}
        averageCostPerMember={budgetMetrics.accounting.averageCostPerMember}
        totalAllocated={budgetMetrics.total.allocated}
        teamSize={teamMembers.length}
      />

      <BudgetMemberAnalysis members={budgetMetrics.byMember} />
    </div>
  );
};

export default BudgetAnalytics;