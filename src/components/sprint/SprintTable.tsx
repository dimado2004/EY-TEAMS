import React, { useState, useMemo } from 'react';
import { 
  Clock,
  Eye,
  Edit2,
  Trash2,
  ChevronDown,
  ChevronRight,
  Users,
  Calendar,
  Tag,
  Package
} from 'lucide-react';

import type { Sprint } from '../../types/sprint';
import { SPRINT_STATUS_COLORS, SPRINT_STATUS_LABELS } from '../../types/sprint';

interface SprintTableProps {
  sprints: Sprint[];
  isViewer: boolean;
  isSuperAdmin: boolean;
  onView: (sprint: Sprint) => void;
  onEdit: (sprint: Sprint) => void;
  onDelete: (sprintId: string) => void;
}

interface SprintWithChildren extends Sprint {
  children: SprintWithChildren[];
  level: number;
  isExpanded?: boolean;
}

const SprintTable: React.FC<SprintTableProps> = ({
  sprints,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete
}) => {
  const [expandedParents, setExpandedParents] = useState<Set<string>>(new Set());

  // Organiser en hiérarchie parent/enfant
  const hierarchicalSprints = useMemo(() => {
    const sprintMap = new Map<string, SprintWithChildren>();
    const rootSprints: SprintWithChildren[] = [];

    sprints.forEach(sprint => {
      sprintMap.set(sprint.id, {
        ...sprint,
        children: [],
        level: 0,
        isExpanded: expandedParents.has(sprint.id)
      });
    });

    sprints.forEach(sprint => {
      const sprintWithChildren = sprintMap.get(sprint.id)!;

      if (sprint.parentId && sprintMap.has(sprint.parentId)) {
        const parent = sprintMap.get(sprint.parentId)!;
        parent.children.push(sprintWithChildren);
        sprintWithChildren.level = parent.level + 1;
      } else {
        rootSprints.push(sprintWithChildren);
      }
    });

    const flatten = (items: SprintWithChildren[]): SprintWithChildren[] => {
      const result: SprintWithChildren[] = [];

      items.forEach(item => {
        result.push(item);
        if (item.children.length > 0 && expandedParents.has(item.id)) {
          result.push(...flatten(item.children));
        }
      });

      return result;
    };

    return flatten(rootSprints);
  }, [sprints, expandedParents]);

  const toggleExpanded = (id: string) => {
    const next = new Set(expandedParents);
    next.has(id) ? next.delete(id) : next.add(id);
    setExpandedParents(next);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '-';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('fr-FR');
  };

  const getStatusIcon = (status: Sprint['status']) => {
    const colors = SPRINT_STATUS_COLORS[status];
    return <div className={`w-2 h-2 rounded-full ${colors?.bg || 'bg-gray-300'}`} />;
  };

  return (
    <>
      {/* Version Desktop */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              <th className="py-3 px-4 text-left text-gray-700 dark:text-gray-300">Sprint</th>
              <th className="py-3 px-4 text-left text-gray-700 dark:text-gray-300">Statut</th>
              <th className="py-3 px-4 text-left text-gray-700 dark:text-gray-300">Projet</th>
              <th className="py-3 px-4 text-left text-gray-700 dark:text-gray-300">Équipe</th>
              <th className="py-3 px-4 text-left text-gray-700 dark:text-gray-300">Outils</th>
              <th className="py-3 px-4 text-left text-gray-700 dark:text-gray-300">Dates</th>
              <th className="py-3 px-4 text-left text-gray-700 dark:text-gray-300">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {hierarchicalSprints.map(sprint => (
              <tr 
                key={sprint.id}
                className={`hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors ${
                  sprint.level > 0 ? 'bg-gray-50/50 dark:bg-gray-800/50' : ''
                }`}
              >
                {/* Sprint */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2" style={{ paddingLeft: `${sprint.level * 24}px` }}>
                      {sprint.children.length > 0 && (
                        <button
                          onClick={() => toggleExpanded(sprint.id)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        >
                          {expandedParents.has(sprint.id)
                            ? <ChevronDown className="w-4 h-4 text-gray-500" />
                            : <ChevronRight className="w-4 h-4 text-gray-500" />}
                        </button>
                      )}
                    </div>

                    <img
                      src={sprint.iconUrl}
                      alt={sprint.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-gray-900 dark:text-white">{sprint.name}</h3>

                        {sprint.parentId && (
                          <span className="px-2 py-1 text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-full">
                            Sous-sprint
                          </span>
                        )}

                        {sprint.children.length > 0 && (
                          <span className="px-2 py-1 text-xs bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-300 rounded-full">
                            {sprint.children.length} sous-sprint(s)
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                        {sprint.description}
                      </p>
                    </div>
                  </div>
                </td>

                {/* Statut */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(sprint.status)}
                    <span
                      className={`px-2 py-1 text-sm rounded-full ${
                        SPRINT_STATUS_COLORS[sprint.status]?.bg
                      } ${SPRINT_STATUS_COLORS[sprint.status]?.text}`}
                    >
                      {SPRINT_STATUS_LABELS[sprint.status]}
                    </span>
                  </div>
                </td>

                {/* Projet */}
                <td className="py-4 px-4 text-sm text-gray-700 dark:text-gray-300">
                  {sprint.project || '-'}
                </td>

                {/* Équipe */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {sprint.teamMembers || 1} membre(s)
                    </span>
                  </div>
                </td>

                {/* Outils */}
                <td className="py-4 px-4">
                  <div className="flex flex-wrap gap-1">
                    {sprint.tools?.slice(0, 3).map((tool, index) => (
                      <span key={index} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded">
                        {tool}
                      </span>
                    ))}
                    {sprint.tools && sprint.tools.length > 3 && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        +{sprint.tools.length - 3}
                      </span>
                    )}
                  </div>
                </td>

                {/* Dates */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    <div className="text-sm">
                      <div className="text-gray-700 dark:text-gray-300">
                        {formatDate(sprint.startDate)}
                      </div>
                      {sprint.endDate && (
                        <div className="text-gray-500 dark:text-gray-400">
                          → {formatDate(sprint.endDate)}
                        </div>
                      )}
                    </div>
                  </div>
                </td>

                {/* Actions */}
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onView(sprint)}
                      className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    {!isViewer && (
                      <button
                        onClick={() => onEdit(sprint)}
                        className="p-2 rounded-lg text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}

                    {isSuperAdmin && (
                      <button
                        onClick={() => onDelete(sprint.id)}
                        className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Version Mobile */}
      <div className="lg:hidden space-y-4">
        {hierarchicalSprints.map(sprint => (
          <div
            key={sprint.id}
            className={`border border-gray-200 dark:border-gray-700 rounded-lg p-4 ${
              sprint.level > 0 ? 'bg-gray-50/50 dark:bg-gray-800/50' : ''
            }`}
          >
            {/* Header & indentation */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-2" style={{ paddingLeft: `${sprint.level * 16}px` }}>
                  {sprint.children.length > 0 && (
                    <button
                      onClick={() => toggleExpanded(sprint.id)}
                      className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                    >
                      {expandedParents.has(sprint.id) ? (
                        <ChevronDown className="w-4 h-4 text-gray-500" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-gray-500" />
                      )}
                    </button>
                  )}
                </div>

                <img src={sprint.iconUrl} alt={sprint.name} className="w-12 h-12 rounded-lg" />

                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 dark:text-white truncate">{sprint.name}</h3>

                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                    {sprint.description}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="ml-3 flex gap-1">
                <button onClick={() => onView(sprint)} className="p-2 text-gray-400 hover:text-blue-600">
                  <Eye className="w-4 h-4" />
                </button>
                {!isViewer && (
                  <button onClick={() => onEdit(sprint)} className="p-2 text-gray-400 hover:text-green-600">
                    <Edit2 className="w-4 h-4" />
                  </button>
                )}
                {isSuperAdmin && (
                  <button onClick={() => onDelete(sprint.id)} className="p-2 text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2">
                {getStatusIcon(sprint.status)}
                <span className={`px-2 py-1 text-xs rounded-full ${
                  SPRINT_STATUS_COLORS[sprint.status]?.bg
                } ${SPRINT_STATUS_COLORS[sprint.status]?.text}`}>
                  {SPRINT_STATUS_LABELS[sprint.status]}
                </span>
              </div>

              <div>
                <span className="text-xs text-gray-500">Projet:</span>
                <div className="text-gray-700 dark:text-gray-300">{sprint.project || '-'}</div>
              </div>

              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <span>{sprint.teamMembers} membre(s)</span>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>
                  {formatDate(sprint.startDate)}  
                  {sprint.endDate && <span> → {formatDate(sprint.endDate)}</span>}
                </span>
              </div>
            </div>

            {/* Outils */}
            <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 flex flex-wrap gap-1">
              {sprint.tools?.slice(0, 3).map((tool, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                  {tool}
                </span>
              ))}
              {(sprint.tools?.length ?? 0) > 3 && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  +{(sprint.tools?.length ?? 3) - 3}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {hierarchicalSprints.length === 0 && (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400">
          <Package className="w-12 h-12 mx-auto mb-3" />
          Aucun sprint trouvé
        </div>
      )}
    </>
  );
};

export default SprintTable;
