import React from 'react';
import type { Sprint } from '../../types/sprint';
import SprintCard from './SprintCard';

interface SprintGridProps {
  sprints: Sprint[];
  isViewer: boolean;
  isSuperAdmin: boolean;
  onView: (sprint: Sprint) => void;
  onEdit: (sprint: Sprint) => void;
  onDelete: (sprintId: string) => void;
}

const SprintGrid: React.FC<SprintGridProps> = ({
  sprints,
  isViewer,
  isSuperAdmin,
  onView,
  onEdit,
  onDelete
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {sprints.map((sprint) => (
        <SprintCard
          key={sprint.id}
          sprint={sprint}
          isViewer={isViewer}
          isSuperAdmin={isSuperAdmin}
          onView={() => onView(sprint)}
          onEdit={() => onEdit(sprint)}
          onDelete={() => onDelete(sprint.id)}
        />
      ))}
    </div>
  );
};

export default SprintGrid;
