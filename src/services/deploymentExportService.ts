import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Product } from '../types/product';
import { ENVIRONMENT_LABELS, ENVIRONMENT_COLORS } from '../types/product';

interface DeploymentExportData {
  projectName: string;
  description: string;
  category: string;
  client: string;
  status: string;
  deployments: {
    environment: string;
    label: string;
    url: string;
    version: string;
    status: string;
    deployedAt: string;
  }[];
  totalDeployments: number;
  activeDeployments: number;
}

export const deploymentExportService = {
  // Préparer les données pour l'export
  prepareExportData(products: Product[]): DeploymentExportData[] {
    return products.map(product => {
      const deployments = product.metadata?.deployments ? 
        Object.entries(product.metadata.deployments).map(([env, deployment]) => ({
          environment: env,
          label: deployment?.label || ENVIRONMENT_LABELS[env as keyof typeof ENVIRONMENT_LABELS] || env,
          url: deployment?.url || 'Non configuré',
          version: deployment?.version || 'N/A',
          status: deployment?.status === 'active' ? 'Actif' : 'Inactif',
          deployedAt: deployment?.deployedAt 
            ? deployment.deployedAt.toDate().toLocaleDateString('fr-FR') 
            : 'Non déployé'
        })) : [];

      const totalDeployments = deployments.length;
      const activeDeployments = deployments.filter(d => d.status === 'Actif' && d.url !== 'Non configuré').length;

      return {
        projectName: product.name,
        description: product.description,
        category: product.category || 'Non spécifié',
        client: product.metadata?.client || 'Non spécifié',
        status: this.getStatusLabel(product.status),
        deployments,
        totalDeployments,
        activeDeployments
      };
    });
  },

  // Obtenir le label du statut
  getStatusLabel(status: string): string {
    const statusLabels: Record<string, string> = {
      draft: 'Brouillon',
      planning: 'Planification',
      in_development: 'En développement',
      testing: 'En test',
      review: 'En révision',
      deployed: 'Déployé',
      maintenance: 'Maintenance',
      archived: 'Archivé',
      on_hold: 'En pause'
    };
    return statusLabels[status] || status;
  },

  // Export en PDF
  async exportToPDF(products: Product[], title: string = 'Déploiement par Environnement'): Promise<void> {
    const exportData = this.prepareExportData(products);
    const doc = new jsPDF('landscape', 'mm', 'a4');
    
    // Configuration des couleurs
    const primaryColor = [59, 130, 246]; // Bleu
    const secondaryColor = [229, 231, 235]; // Gris clair
    const textColor = [55, 65, 81]; // Gris foncé

    // En-tête du document
    doc.setFontSize(20);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(title, 20, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 20, 30);
    
    // Résumé global
    const totalProjects = exportData.length;
    const totalDeployments = exportData.reduce((sum, project) => sum + project.activeDeployments, 0);
    
    doc.setFontSize(14);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text('Résumé', 20, 45);
    
    doc.setFontSize(10);
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.text(`Total des projets: ${totalProjects}`, 20, 55);
    doc.text(`Total des déploiements actifs: ${totalDeployments}`, 20, 62);

    let yPosition = 75;

    // Table pour chaque projet
    exportData.forEach((project, index) => {
      if (yPosition > 180) { // Nouvelle page si nécessaire
        doc.addPage();
        yPosition = 20;
      }

      // Titre du projet
      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`${index + 1}. ${project.projectName}`, 20, yPosition);
      yPosition += 10;

      // Informations du projet
      doc.setFontSize(9);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`Client: ${project.client} | Catégorie: ${project.category} | Statut: ${project.status}`, 20, yPosition);
      yPosition += 7;

      if (project.deployments.length > 0) {
        // Table des déploiements
        const tableData = project.deployments.map(deployment => [
          deployment.label,
          deployment.url === 'Non configuré' ? 'Non configuré' : 'Configuré',
          deployment.version,
          deployment.status,
          deployment.deployedAt
        ]);

        autoTable(doc, {
          startY: yPosition,
          head: [['Environnement', 'URL', 'Version', 'Statut', 'Déployé le']],
          body: tableData,
          theme: 'striped',
          headStyles: {
            fillColor: primaryColor,
            textColor: [255, 255, 255],
            fontSize: 8
          },
          bodyStyles: {
            fontSize: 8,
            textColor: textColor
          },
          alternateRowStyles: {
            fillColor: secondaryColor
          },
          margin: { left: 20, right: 20 },
          tableWidth: 'auto',
          columnStyles: {
            0: { cellWidth: 40 },
            1: { cellWidth: 60 },
            2: { cellWidth: 30 },
            3: { cellWidth: 25 },
            4: { cellWidth: 35 }
          }
        });

        yPosition = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.text('Aucun déploiement configuré', 20, yPosition);
        yPosition += 15;
      }
    });

    // Pied de page sur chaque page
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${i} sur ${pageCount}`, doc.internal.pageSize.width - 40, doc.internal.pageSize.height - 10);
      doc.text('EY Teams - Cartographie des Projets', 20, doc.internal.pageSize.height - 10);
    }

    // Télécharger le PDF
    const fileName = `deploiement-environnement-${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  },

  // Export en Excel
  async exportToExcel(products: Product[], title: string = 'Déploiement par Environnement'): Promise<void> {
    const exportData = this.prepareExportData(products);
    
    // Créer un nouveau classeur
    const workbook = XLSX.utils.book_new();

    // Feuille 1: Résumé des projets
    const summaryData = exportData.map(project => ({
      'Nom du Projet': project.projectName,
      'Description': project.description,
      'Client': project.client,
      'Catégorie': project.category,
      'Statut': project.status,
      'Déploiements Totaux': project.totalDeployments,
      'Déploiements Actifs': project.activeDeployments,
      'Taux de Déploiement': project.totalDeployments > 0 
        ? `${Math.round((project.activeDeployments / project.totalDeployments) * 100)}%` 
        : '0%'
    }));

    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    
    // Définir la largeur des colonnes
    summarySheet['!cols'] = [
      { width: 25 }, // Nom du Projet
      { width: 40 }, // Description
      { width: 20 }, // Client
      { width: 15 }, // Catégorie
      { width: 15 }, // Statut
      { width: 12 }, // Déploiements Totaux
      { width: 12 }, // Déploiements Actifs
      { width: 12 }  // Taux de Déploiement
    ];

    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Résumé Projets');

    // Feuille 2: Détail des déploiements
    const deploymentDetails: any[] = [];
    exportData.forEach(project => {
      project.deployments.forEach(deployment => {
        deploymentDetails.push({
          'Projet': project.projectName,
          'Client': project.client,
          'Catégorie': project.category,
          'Statut Projet': project.status,
          'Environnement': deployment.label,
          'URL': deployment.url,
          'Version': deployment.version,
          'Statut Déploiement': deployment.status,
          'Date de Déploiement': deployment.deployedAt
        });
      });
    });

    if (deploymentDetails.length > 0) {
      const detailSheet = XLSX.utils.json_to_sheet(deploymentDetails);
      
      // Définir la largeur des colonnes
      detailSheet['!cols'] = [
        { width: 25 }, // Projet
        { width: 20 }, // Client
        { width: 15 }, // Catégorie
        { width: 15 }, // Statut Projet
        { width: 20 }, // Environnement
        { width: 50 }, // URL
        { width: 12 }, // Version
        { width: 15 }, // Statut Déploiement
        { width: 18 }  // Date de Déploiement
      ];

      XLSX.utils.book_append_sheet(workbook, detailSheet, 'Détail Déploiements');
    }

    // Feuille 3: Statistiques par environnement
    const environmentStats: Record<string, any> = {};
    
    exportData.forEach(project => {
      project.deployments.forEach(deployment => {
        if (!environmentStats[deployment.label]) {
          environmentStats[deployment.label] = {
            'Environnement': deployment.label,
            'Projets Totaux': 0,
            'Déploiements Actifs': 0,
            'Déploiements Inactifs': 0,
            'Taux d\'Activité': '0%'
          };
        }
        
        environmentStats[deployment.label]['Projets Totaux']++;
        
        if (deployment.status === 'Actif' && deployment.url !== 'Non configuré') {
          environmentStats[deployment.label]['Déploiements Actifs']++;
        } else {
          environmentStats[deployment.label]['Déploiements Inactifs']++;
        }
      });
    });

    // Calculer les taux d'activité
    Object.values(environmentStats).forEach((stat: any) => {
      const total = stat['Projets Totaux'];
      const active = stat['Déploiements Actifs'];
      stat['Taux d\'Activité'] = total > 0 ? `${Math.round((active / total) * 100)}%` : '0%';
    });

    if (Object.keys(environmentStats).length > 0) {
      const statsSheet = XLSX.utils.json_to_sheet(Object.values(environmentStats));
      
      // Définir la largeur des colonnes
      statsSheet['!cols'] = [
        { width: 20 }, // Environnement
        { width: 15 }, // Projets Totaux
        { width: 18 }, // Déploiements Actifs
        { width: 18 }, // Déploiements Inactifs
        { width: 15 }  // Taux d'Activité
      ];

      XLSX.utils.book_append_sheet(workbook, statsSheet, 'Stats Environnements');
    }

    // Ajouter des métadonnées
    const metaSheet = XLSX.utils.json_to_sheet([
      { 'Propriété': 'Titre', 'Valeur': title },
      { 'Propriété': 'Date de génération', 'Valeur': new Date().toLocaleDateString('fr-FR') },
      { 'Propriété': 'Heure de génération', 'Valeur': new Date().toLocaleTimeString('fr-FR') },
      { 'Propriété': 'Nombre de projets', 'Valeur': exportData.length },
      { 'Propriété': 'Nombre d\'environnements', 'Valeur': Object.keys(environmentStats).length },
      { 'Propriété': 'Généré par', 'Valeur': 'EY Teams - Cartographie des Projets' }
    ]);

    metaSheet['!cols'] = [
      { width: 20 }, // Propriété
      { width: 30 }  // Valeur
    ];

    XLSX.utils.book_append_sheet(workbook, metaSheet, 'Métadonnées');

    // Télécharger le fichier Excel
    const fileName = `deploiement-environnement-${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },

  // Export rapide (format simplifié)
  async exportQuickSummary(products: Product[], format: 'pdf' | 'excel' = 'excel'): Promise<void> {
    const exportData = this.prepareExportData(products);
    
    if (format === 'pdf') {
      const doc = new jsPDF();
      
      doc.setFontSize(16);
      doc.text('Résumé des Déploiements', 20, 20);
      
      doc.setFontSize(10);
      doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 20, 30);
      
      const tableData = exportData.map(project => [
        project.projectName,
        project.client,
        project.status,
        project.activeDeployments.toString(),
        project.totalDeployments.toString()
      ]);

      autoTable(doc, {
        startY: 40,
        head: [['Projet', 'Client', 'Statut', 'Actifs', 'Total']],
        body: tableData,
        theme: 'striped'
      });

      doc.save(`resume-deploiements-${new Date().toISOString().split('T')[0]}.pdf`);
    } else {
      const summaryData = exportData.map(project => ({
        'Projet': project.projectName,
        'Client': project.client,
        'Statut': project.status,
        'Déploiements Actifs': project.activeDeployments,
        'Déploiements Totaux': project.totalDeployments
      }));

      const workbook = XLSX.utils.book_new();
      const sheet = XLSX.utils.json_to_sheet(summaryData);
      
      sheet['!cols'] = [
        { width: 25 },
        { width: 20 },
        { width: 15 },
        { width: 12 },
        { width: 12 }
      ];

      XLSX.utils.book_append_sheet(workbook, sheet, 'Résumé');
      XLSX.writeFile(workbook, `resume-deploiements-${new Date().toISOString().split('T')[0]}.xlsx`);
    }
  }
};
