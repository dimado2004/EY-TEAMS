import React, { useState } from 'react';
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  ChevronDown,
  Loader2,
  FileDown
} from 'lucide-react';
import type { Sprint } from '../../types/sprint';
import { sprintExportService } from '../../services/sprintExportService';

interface ExportButtonsProps {
  sprints: Sprint[];
  filteredSprints: Sprint[];
  title?: string;
  showDropdown?: boolean;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({
  sprints,
  filteredSprints,
  title = 'Déploiement Sprint',
  showDropdown = true
}) => {
  const [isExporting, setIsExporting] = useState<'pdf' | 'excel' | 'quick-pdf' | 'quick-excel' | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleExport = async (format: 'pdf' | 'excel', type: 'full' | 'quick' = 'full') => {
    const exportType = type === 'full' ? format : `quick-${format}` as const;
    setIsExporting(exportType);
    
    try {
      const dataToExport = filteredSprints.length > 0 ? filteredSprints : sprints;
      
      if (type === 'quick') {
        await sprintExportService.exportQuickSummary(dataToExport, format);
      } else if (format === 'pdf') {
        await sprintExportService.exportToPDF(dataToExport, title);
      } else {
        await sprintExportService.exportToExcel(dataToExport, title);
      }

    } catch (error) {
      console.error(`Erreur export ${format}:`, error);
      alert(`Erreur export ${format.toUpperCase()}.`);
    } finally {
      setIsExporting(null);
      setShowExportMenu(false);
    }
  };

  if (!showDropdown) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleExport('pdf')}
          disabled={isExporting !== null}
          className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors text-sm"
        >
          {isExporting === 'pdf' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
          {isExporting === 'pdf' ? 'Export...' : 'PDF'}
        </button>

        <button
          onClick={() => handleExport('excel')}
          disabled={isExporting !== null}
          className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors text-sm"
        >
          {isExporting === 'excel' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
          {isExporting === 'excel' ? 'Export...' : 'Excel'}
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowExportMenu(!showExportMenu)}
        disabled={isExporting !== null}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
      >
        {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        {isExporting ? 'Export...' : 'Exporter'}
        {!isExporting && <ChevronDown className="w-4 h-4" />}
      </button>

      {showExportMenu && !isExporting && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50">
          <div className="p-2">

            <div className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1 mb-2">
              Export complet
            </div>

            <button
              onClick={() => handleExport('pdf', 'full')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
            >
              <FileText className="w-4 h-4 text-red-500" />
              PDF Détaillé
            </button>

            <button
              onClick={() => handleExport('excel', 'full')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
            >
              <FileSpreadsheet className="w-4 h-4 text-green-500" />
              Excel Détaillé
            </button>

            <div className="border-t border-gray-200 dark:border-gray-600 my-2" />

            <div className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1 mb-2">
              Export rapide
            </div>

            <button
              onClick={() => handleExport('pdf', 'quick')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
            >
              <FileDown className="w-4 h-4 text-red-400" />
              PDF Résumé
            </button>

            <button
              onClick={() => handleExport('excel', 'quick')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md"
            >
              <FileDown className="w-4 h-4 text-green-400" />
              Excel Résumé
            </button>

          </div>
        </div>
      )}

      {showExportMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowExportMenu(false)}
        />
      )}
    </div>
  );
};

export default ExportButtons;
