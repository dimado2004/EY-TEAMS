import React from "react";
import { Footprints as Sprint, Plus, Map } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface SprintHeaderProps {
  stats: {
    activeSprints: number;
    planningSprints: number;
    completedSprints: number;
    totalTasks: number;
    averageProgress: number;
  };
  canManageSprints: boolean;
  onCreateSprint: () => void;
}

const SprintHeader: React.FC<SprintHeaderProps> = ({
  stats,
  canManageSprints,
  onCreateSprint
}) => {
  
  const navigate = useNavigate();

  return (
    <div className="bg-gradient-to-r from-purple-600 to-blue-600 dark:from-purple-900 dark:to-blue-900 rounded-lg p-6 text-white">
      
      <div className="flex items-center justify-between mb-6">
        
        {/* --- Titre & description --- */}
        <div className="flex items-center gap-3">
          <Sprint className="w-8 h-8" />
          <div>
            <h2 className="text-2xl font-bold">Gestion des Sprints</h2>
            <p className="text-purple-100 dark:text-purple-200">
              Planifiez et suivez les cycles de développement
            </p>
          </div>
        </div>

        {/* --- Boutons d'action --- */}
        <div className="flex items-center gap-4">

          {/* === BOUTON CARTOGRAPHIE === */}
          <button
            onClick={() => navigate("/sprint-mapping")}
            className="flex items-center gap-2 bg-white text-purple-600 px-4 py-2 rounded-lg shadow hover:bg-white/90 transition"
          >
            <Map className="w-4 h-4" />
            Cartographie
          </button>

          {/* === NOUVEAU SPRINT === */}
          {canManageSprints && (
            <button
              onClick={onCreateSprint}
              className="flex items-center gap-2 bg-white text-purple-600 dark:bg-white/90 dark:text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-50 dark:hover:bg-white/80 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Nouveau Sprint
            </button>
          )}
        </div>
      </div>

      {/* --- Statistiques --- */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Sprints actifs</div>
          <div className="text-3xl font-bold">{stats.activeSprints}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">En planification</div>
          <div className="text-3xl font-bold">{stats.planningSprints}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Terminés</div>
          <div className="text-3xl font-bold">{stats.completedSprints}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Tâches totales</div>
          <div className="text-3xl font-bold">{stats.totalTasks}</div>
        </div>

        <div className="bg-white/10 dark:bg-white/5 rounded-lg p-4">
          <div className="text-lg mb-1">Progression moyenne</div>
          <div className="text-3xl font-bold">
            {stats.averageProgress.toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  );
};

export default SprintHeader;
