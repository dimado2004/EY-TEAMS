import React, { useState } from 'react';
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  ChevronDown,
  Loader2,
  FileDown
} from 'lucide-react';
import type { Product } from '../../types/product';
import { deploymentExportService } from '../../services/deploymentExportService';

interface ExportButtonsProps {
  products: Product[];
  filteredProducts: Product[];
  title?: string;
  showDropdown?: boolean;
}

const ExportButtons: React.FC<ExportButtonsProps> = ({
  products,
  filteredProducts,
  title = 'Déploiement par Environnement',
  showDropdown = true
}) => {
  const [isExporting, setIsExporting] = useState<'pdf' | 'excel' | 'quick-pdf' | 'quick-excel' | null>(null);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleExport = async (format: 'pdf' | 'excel', type: 'full' | 'quick' = 'full') => {
    const exportType = type === 'full' ? format : `quick-${format}` as const;
    setIsExporting(exportType);
    
    try {
      const dataToExport = filteredProducts.length > 0 ? filteredProducts : products;
      
      if (type === 'quick') {
        await deploymentExportService.exportQuickSummary(dataToExport, format);
      } else if (format === 'pdf') {
        await deploymentExportService.exportToPDF(dataToExport, title);
      } else {
        await deploymentExportService.exportToExcel(dataToExport, title);
      }
      
      // Notification de succès (optionnel - peut être intégré avec un système de toast)
      console.log(`Export ${format.toUpperCase()} ${type} terminé avec succès`);
    } catch (error) {
      console.error(`Erreur lors de l'export ${format}:`, error);
      alert(`Erreur lors de l'export ${format.toUpperCase()}. Veuillez réessayer.`);
    } finally {
      setIsExporting(null);
      setShowExportMenu(false);
    }
  };

  const getButtonText = (format: string, type: string) => {
    const formatText = format === 'pdf' ? 'PDF' : 'Excel';
    const typeText = type === 'quick' ? 'Résumé' : 'Complet';
    return `${formatText} ${typeText}`;
  };

  const getButtonIcon = (format: string) => {
    return format === 'pdf' ? FileText : FileSpreadsheet;
  };

  if (!showDropdown) {
    // Version simplifiée avec boutons directs
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => handleExport('pdf')}
          disabled={isExporting !== null}
          className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
        >
          {isExporting === 'pdf' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileText className="w-4 h-4" />
          )}
          {isExporting === 'pdf' ? 'Export...' : 'PDF'}
        </button>

        <button
          onClick={() => handleExport('excel')}
          disabled={isExporting !== null}
          className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
        >
          {isExporting === 'excel' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="w-4 h-4" />
          )}
          {isExporting === 'excel' ? 'Export...' : 'Excel'}
        </button>
      </div>
    );
  }

  // Version avec menu déroulant
  return (
    <div className="relative">
      <button
        onClick={() => setShowExportMenu(!showExportMenu)}
        disabled={isExporting !== null}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {isExporting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Download className="w-4 h-4" />
        )}
        {isExporting ? 'Export en cours...' : 'Exporter'}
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
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <FileText className="w-4 h-4 text-red-500" />
              PDF Détaillé
            </button>
            
            <button
              onClick={() => handleExport('excel', 'full')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-green-500" />
              Excel Détaillé
            </button>

            <div className="border-t border-gray-200 dark:border-gray-600 my-2"></div>
            
            <div className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1 mb-2">
              Export rapide
            </div>
            
            <button
              onClick={() => handleExport('pdf', 'quick')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <FileDown className="w-4 h-4 text-red-400" />
              PDF Résumé
            </button>
            
            <button
              onClick={() => handleExport('excel', 'quick')}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              <FileDown className="w-4 h-4 text-green-400" />
              Excel Résumé
            </button>
          </div>
        </div>
      )}

      {/* Overlay pour fermer le menu */}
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
