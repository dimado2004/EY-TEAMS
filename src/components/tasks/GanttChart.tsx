import React, { useState, useRef, useEffect } from 'react';
import { format, addDays, differenceInDays, isWithinInterval, startOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Info } from 'lucide-react';
import type { Task } from '../../types/task';
import type { Product } from '../../types/product';

interface GanttChartProps {
  tasks: Task[];
  products: Product[];
  onTaskUpdate?: (taskId: string, updates: Partial<Task>) => Promise<void>;
}

const GanttChart: React.FC<GanttChartProps> = ({ tasks, products, onTaskUpdate }) => {
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState<{
    taskId: string;
    type: 'start' | 'end' | 'move';
    initialX: number;
    initialDate: Date;
  } | null>(null);
  const [hoveredTask, setHoveredTask] = useState<Task | null>(null);
  const [visibleRange, setVisibleRange] = useState({
    start: new Date(),
    end: addDays(new Date(), 30)
  });
  const containerRef = useRef<HTMLDivElement>(null);

  // Grouper les tâches par projet
  const groupedTasks = tasks.reduce((acc, task) => {
    if (!acc[task.productId]) {
      acc[task.productId] = [];
    }
    acc[task.productId].push(task);
    return acc;
  }, {} as Record<string, Task[]>);

  // Calculer la largeur d'un jour en pixels
  const dayWidth = 50 * zoom;

  // Calculer le nombre total de jours dans la plage visible
  const totalDays = differenceInDays(visibleRange.end, visibleRange.start) + 1;

  // Générer les dates pour l'en-tête
  const headerDates = Array.from({ length: totalDays }, (_, i) => 
    addDays(visibleRange.start, i)
  );

  // Calculer la position X pour une date donnée
  const getXPosition = (date: Date) => {
    const days = differenceInDays(date, visibleRange.start);
    return days * dayWidth;
  };

  // Calculer la largeur d'une tâche
  const getTaskWidth = (task: Task) => {
    const start = task.startDate.toDate();
    const end = task.dueDate.toDate();
    const days = differenceInDays(end, start) + 1;
    return days * dayWidth;
  };

  // Gérer le zoom
  const handleZoom = (direction: 'in' | 'out') => {
    setZoom(prev => {
      const newZoom = direction === 'in' ? prev * 1.2 : prev / 1.2;
      return Math.max(0.5, Math.min(2, newZoom));
    });
  };

  // Gérer la navigation
  const handleNavigate = (direction: 'left' | 'right') => {
    const days = direction === 'left' ? -7 : 7;
    setVisibleRange(prev => ({
      start: addDays(prev.start, days),
      end: addDays(prev.end, days)
    }));
  };

  // Gérer le début du drag & drop
  const handleDragStart = (
    e: React.MouseEvent,
    taskId: string,
    type: 'start' | 'end' | 'move',
    date: Date
  ) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    setDragging({
      taskId,
      type,
      initialX: e.clientX,
      initialDate: date
    });
  };

  // Gérer le drag & drop
  const handleDrag = (e: MouseEvent) => {
    if (!dragging || !containerRef.current || !onTaskUpdate) return;

    const task = tasks.find(t => t.id === dragging.taskId);
    if (!task) return;

    const rect = containerRef.current.getBoundingClientRect();
    const deltaX = e.clientX - dragging.initialX;
    const daysDelta = Math.round(deltaX / dayWidth);
    const newDate = addDays(dragging.initialDate, daysDelta);

    // Mettre à jour les dates en fonction du type de drag
    const updates: Partial<Task> = {};
    if (dragging.type === 'move') {
      const duration = differenceInDays(task.dueDate.toDate(), task.startDate.toDate());
      updates.startDate = newDate;
      updates.dueDate = addDays(newDate, duration);
    } else if (dragging.type === 'start') {
      updates.startDate = newDate;
    } else {
      updates.dueDate = newDate;
    }

    onTaskUpdate(task.id, updates);
  };

  // Gérer la fin du drag & drop
  const handleDragEnd = () => {
    setDragging(null);
  };

  useEffect(() => {
    if (dragging) {
      window.addEventListener('mousemove', handleDrag);
      window.addEventListener('mouseup', handleDragEnd);
      return () => {
        window.removeEventListener('mousemove', handleDrag);
        window.removeEventListener('mouseup', handleDragEnd);
      };
    }
  }, [dragging]);

  // Obtenir la couleur en fonction du statut
  const getStatusColor = (task: Task) => {
    const now = startOfDay(new Date());
    const start = startOfDay(task.startDate.toDate());
    const end = startOfDay(task.dueDate.toDate());

    if (task.status === 'done') return 'bg-green-500';
    if (end < now && task.status !== 'done') return 'bg-red-500';
    if (task.status === 'in-progress') return 'bg-blue-500';
    return 'bg-gray-400';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      {/* Contrôles */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleNavigate('left')}
              className="p-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleNavigate('right')}
              className="p-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleZoom('out')}
              className="p-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <button
              onClick={() => handleZoom('in')}
              className="p-1 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-300">
          {format(visibleRange.start, 'dd/MM/yyyy')} - {format(visibleRange.end, 'dd/MM/yyyy')}
        </div>
      </div>

      {/* Conteneur principal */}
      <div className="overflow-x-auto">
        <div 
          ref={containerRef}
          className="relative"
          style={{ 
            width: totalDays * dayWidth + 200,
            minHeight: Object.values(groupedTasks).reduce((acc, tasks) => acc + tasks.length * 40, 0) + 50
          }}
        >
          {/* En-tête des dates */}
          <div className="sticky top-0 z-10 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="flex" style={{ marginLeft: '200px' }}>
              {headerDates.map((date, index) => (
                <div
                  key={index}
                  className="flex-shrink-0 text-center border-r border-gray-200 dark:border-gray-700"
                  style={{ width: dayWidth }}
                >
                  <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                    {format(date, 'EEE')}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {format(date, 'dd/MM')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ligne du temps actuelle */}
          {isWithinInterval(new Date(), { start: visibleRange.start, end: visibleRange.end }) && (
            <div
              className="absolute top-0 bottom-0 w-px bg-red-500 z-20"
              style={{ 
                left: getXPosition(new Date()) + 200,
                height: '100%'
              }}
            />
          )}

          {/* Tâches groupées par projet */}
          {Object.entries(groupedTasks).map(([productId, tasks], groupIndex) => {
            const product = products.find(p => p.id === productId);
            
            return (
              <div key={productId} className="mt-4">
                <div className="font-medium text-gray-900 dark:text-white mb-2 pl-4">
                  {product ? product.name : `Projet ${productId}`}
                </div>
                {tasks.map((task, taskIndex) => {
                  const startX = getXPosition(task.startDate.toDate());
                  const width = getTaskWidth(task);
                  const y = taskIndex * 40;

                  return (
                    <div
                      key={task.id}
                      className="relative flex items-center h-10"
                      style={{ marginTop: '4px' }}
                    >
                      {/* Nom de la tâche */}
                      <div className="absolute left-0 w-48 px-4 truncate text-sm text-gray-900 dark:text-white">
                        {task.title}
                      </div>

                      {/* Barre de la tâche */}
                      <div
                        className={`absolute h-6 rounded-full cursor-move ${getStatusColor(task)}`}
                        style={{
                          left: startX + 200,
                          width,
                          top: '50%',
                          transform: 'translateY(-50%)'
                        }}
                        onMouseDown={(e) => handleDragStart(e, task.id, 'move', task.startDate.toDate())}
                        onMouseEnter={() => setHoveredTask(task)}
                        onMouseLeave={() => setHoveredTask(null)}
                      >
                        {/* Poignées de redimensionnement */}
                        <div
                          className="absolute left-0 w-2 h-full cursor-ew-resize"
                          onMouseDown={(e) => handleDragStart(e, task.id, 'start', task.startDate.toDate())}
                        />
                        <div
                          className="absolute right-0 w-2 h-full cursor-ew-resize"
                          onMouseDown={(e) => handleDragStart(e, task.id, 'end', task.dueDate.toDate())}
                        />

                        {/* Progrès */}
                        <div
                          className="absolute top-0 left-0 h-full bg-white/20 rounded-full"
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>

                      {/* Tooltip au survol */}
                      {hoveredTask?.id === task.id && (
                        <div className="absolute z-30 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-3 w-64"
                             style={{ left: startX + 200, top: '-40px' }}>
                          <h4 className="font-medium text-gray-900 dark:text-white">{task.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{task.description}</p>
                          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            <div>Début: {format(task.startDate.toDate(), 'dd/MM/yyyy')}</div>
                            <div>Fin: {format(task.dueDate.toDate(), 'dd/MM/yyyy')}</div>
                            <div>Progrès: {task.progress}%</div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GanttChart;