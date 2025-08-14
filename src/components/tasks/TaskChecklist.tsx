import React, { useState } from 'react';
import { Check, Plus, X, Trash2 } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  completedAt?: Timestamp;
  completedBy?: {
    id: string;
    name: string;
  };
}

interface TaskChecklistProps {
  checklist: ChecklistItem[];
  onChange: (checklist: ChecklistItem[]) => void;
  currentUserId?: string;
  currentUserName?: string;
  readOnly?: boolean;
}

const TaskChecklist: React.FC<TaskChecklistProps> = ({
  checklist,
  onChange,
  currentUserId,
  currentUserName,
  readOnly = false
}) => {
  const [newItemText, setNewItemText] = useState('');

  const addItem = () => {
    if (!newItemText.trim()) return;
    
    const newItem: ChecklistItem = {
      id: Date.now().toString(),
      text: newItemText.trim(),
      completed: false
    };
    
    onChange([...checklist, newItem]);
    setNewItemText('');
  };

  const removeItem = (id: string) => {
    onChange(checklist.filter(item => item.id !== id));
  };

  const toggleItem = (id: string) => {
    if (readOnly) return;
    
    const updatedChecklist = checklist.map(item => {
      if (item.id === id) {
        const completed = !item.completed;
        return {
          ...item,
          completed,
          completedAt: completed ? Timestamp.now() : undefined,
          completedBy: completed && currentUserId && currentUserName 
            ? { id: currentUserId, name: currentUserName }
            : undefined
        };
      }
      return item;
    });
    
    onChange(updatedChecklist);
  };

  const updateItemText = (id: string, text: string) => {
    if (readOnly) return;
    
    const updatedChecklist = checklist.map(item => 
      item.id === id ? { ...item, text } : item
    );
    onChange(updatedChecklist);
  };

  const completedCount = checklist.filter(item => item.completed).length;
  const totalCount = checklist.length;
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Header avec progression */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white">
            Checklist
          </h3>
          {totalCount > 0 && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {completedCount}/{totalCount} terminé
            </span>
          )}
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={addItem}
            disabled={!newItemText.trim()}
            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 disabled:opacity-50"
          >
            <Plus className="w-3 h-3" />
            Ajouter
          </button>
        )}
      </div>

      {/* Barre de progression */}
      {totalCount > 0 && (
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Liste des items */}
      <div className="space-y-2">
        {checklist.map((item) => (
          <div
            key={item.id}
            className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
              item.completed
                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
            }`}
          >
            {/* Checkbox */}
            <button
              type="button"
              onClick={() => toggleItem(item.id)}
              disabled={readOnly}
              className={`flex-shrink-0 w-5 h-5 rounded border-2 transition-colors ${
                item.completed
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-gray-300 dark:border-gray-600 hover:border-green-500 dark:hover:border-green-500'
              } ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
            >
              {item.completed && <Check className="w-3 h-3" />}
            </button>

            {/* Texte de l'item */}
            <div className="flex-1 min-w-0">
              {readOnly ? (
                <span
                  className={`text-sm ${
                    item.completed
                      ? 'line-through text-gray-500 dark:text-gray-400'
                      : 'text-gray-900 dark:text-white'
                  }`}
                >
                  {item.text}
                </span>
              ) : (
                <input
                  type="text"
                  value={item.text}
                  onChange={(e) => updateItemText(item.id, e.target.value)}
                  className={`w-full text-sm bg-transparent border-none outline-none ${
                    item.completed
                      ? 'line-through text-gray-500 dark:text-gray-400'
                      : 'text-gray-900 dark:text-white'
                  }`}
                  placeholder="Description de l'item..."
                />
              )}
              
              {/* Informations de completion */}
              {item.completed && item.completedBy && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Terminé par {item.completedBy.name}
                  </span>
                  {item.completedAt && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      le {item.completedAt.toDate().toLocaleDateString('fr-FR')}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Bouton de suppression */}
            {!readOnly && (
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                className="flex-shrink-0 text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Input pour ajouter un nouvel item */}
      {!readOnly && (
        <div className="flex gap-2">
          <input
            type="text"
            value={newItemText}
            onChange={(e) => setNewItemText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addItem()}
            placeholder="Ajouter un nouvel item..."
            className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
          />
          <button
            type="button"
            onClick={addItem}
            disabled={!newItemText.trim()}
            className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* État vide */}
      {checklist.length === 0 && (
        <div className="text-center py-6 text-gray-500 dark:text-gray-400">
          <Check className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Aucun item dans la checklist</p>
          {!readOnly && (
            <p className="text-xs mt-1">Ajoutez des items pour organiser votre travail</p>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskChecklist;
