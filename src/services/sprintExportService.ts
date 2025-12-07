import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Sprint } from '../types/sprint';
import { SPRINT_STATUS_LABELS } from '../types/sprint';

interface SprintExportData {
  id: string;
  name: string;
  goal: string;
  productId: string;
  start: string;
  end: string;
  status: string;
  progress: number;
  capacity: number;
  taskCount: number;
  completedTasks: number;
  tasks: {
    title: string;
    storyPoints: number;
    status: string;
    assigneeId?: string;
  }[];
  retrospective?: {
    wentWell: string[];
    toImprove: string[];
    actionItems: string[];
  };
}

export const sprintExportService = {
  // --------------------------
  // PREPARATION DES DONNÉES
  // --------------------------
  prepareExportData(sprints: Sprint[]): SprintExportData[] {
    return sprints.map(sprint => {
      const completedTasks = sprint.tasks.filter(t => t.status === 'done').length;

      return {
        id: sprint.id,
        name: sprint.name,
        goal: sprint.goal,
        productId: sprint.productId,
        start: sprint.startDate.toDate().toLocaleDateString('fr-FR'),
        end: sprint.endDate.toDate().toLocaleDateString('fr-FR'),
        status: SPRINT_STATUS_LABELS[sprint.status],
        progress: sprint.progress,
        capacity: sprint.capacity,
        taskCount: sprint.tasks.length,
        completedTasks,
        tasks: sprint.tasks,
        retrospective: sprint.retrospective
      };
    });
  },

  // --------------------------
  // EXPORT PDF
  // --------------------------
  async exportToPDF(sprints: Sprint[], title = 'Résumé des Sprints'): Promise<void> {
    const data = this.prepareExportData(sprints);
    const doc = new jsPDF('landscape', 'mm', 'a4');

    const primaryColor = [59, 130, 246];
    const gray = [60, 60, 60];

    // En-tête
    doc.setFontSize(20);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(title, 20, 20);

    doc.setFontSize(11);
    doc.setTextColor(gray[0], gray[1], gray[2]);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 20, 30);

    let y = 45;

    data.forEach((sprint, i) => {
      if (y > 180) {
        doc.addPage();
        y = 20;
      }

      // Titre sprint
      doc.setFontSize(14);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(`${i + 1}. Sprint ${sprint.name}`, 20, y);
      y += 8;

      // Infos sprint
      doc.setFontSize(10);
      doc.setTextColor(gray[0], gray[1], gray[2]);
      doc.text(
        `Objectif : ${sprint.goal} | Du ${sprint.start} au ${sprint.end} | Statut : ${sprint.status}`,
        20,
        y
      );
      y += 7;

      doc.text(
        `Capacité : ${sprint.capacity} SP | Progression : ${sprint.progress}% | Tâches : ${sprint.completedTasks}/${sprint.taskCount}`,
        20,
        y
      );
      y += 10;

      // Table des tâches
      const taskRows = sprint.tasks.map(t => [
        t.title,
        t.storyPoints,
        t.status,
        t.assigneeId ?? 'N/A'
      ]);

      autoTable(doc, {
        startY: y,
        head: [['Tâche', 'SP', 'Statut', 'Assigné à']],
        body: taskRows,
        theme: 'striped',
        styles: { fontSize: 8 },
        headStyles: {
          fillColor: primaryColor,
          textColor: [255, 255, 255],
        },
        margin: { left: 20, right: 20 },
        tableWidth: 'auto'
      });

      y = (doc as any).lastAutoTable.finalY + 10;

      // Rétrospective
      if (sprint.retrospective) {
        doc.setFontSize(11);
        doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
        doc.text('Rétrospective', 20, y);
        y += 6;

        doc.setFontSize(9);
        doc.setTextColor(gray[0], gray[1], gray[2]);

        if (sprint.retrospective.wentWell.length) {
          doc.text('✔ Ce qui s’est bien passé :', 20, y);
          y += 5;
          sprint.retrospective.wentWell.forEach(item => {
            doc.text(`• ${item}`, 25, y);
            y += 5;
          });
        }

        if (sprint.retrospective.toImprove.length) {
          doc.text('⚠️ À améliorer :', 20, y);
          y += 5;
          sprint.retrospective.toImprove.forEach(item => {
            doc.text(`• ${item}`, 25, y);
            y += 5;
          });
        }

        if (sprint.retrospective.actionItems.length) {
          doc.text('📌 Actions :', 20, y);
          y += 5;
          sprint.retrospective.actionItems.forEach(item => {
            doc.text(`• ${item}`, 25, y);
            y += 5;
          });
        }

        y += 10;
      }
    });

    doc.save(`sprints-${new Date().toISOString().split('T')[0]}.pdf`);
  },

  // --------------------------
  // EXPORT EXCEL
  // --------------------------
  async exportToExcel(sprints: Sprint[], title = 'Sprints'): Promise<void> {
    const data = this.prepareExportData(sprints);
    const workbook = XLSX.utils.book_new();

    // Feuille 1 : Résumé des sprints
    const summary = data.map(s => ({
      'Sprint': s.name,
      'Objectif': s.goal,
      'Produit': s.productId,
      'Début': s.start,
      'Fin': s.end,
      'Statut': s.status,
      'Capacité SP': s.capacity,
      'Progression %': s.progress,
      'Tâches terminées': s.completedTasks,
      'Total tâches': s.taskCount
    }));

    const summarySheet = XLSX.utils.json_to_sheet(summary);
    summarySheet['!cols'] = Object.keys(summary[0]).map(() => ({ width: 20 }));
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Résumé Sprints');

    // Feuille 2 : Détail des tâches
    const taskDetails: any[] = [];

    data.forEach(sprint => {
      sprint.tasks.forEach(task => {
        taskDetails.push({
          'Sprint': sprint.name,
          'Tâche': task.title,
          'Story Points': task.storyPoints,
          'Statut': task.status,
          'Assigné': task.assigneeId ?? 'N/A'
        });
      });
    });

    const tasksSheet = XLSX.utils.json_to_sheet(taskDetails);
    tasksSheet['!cols'] = Object.keys(taskDetails[0] ?? {}).map(() => ({ width: 20 }));
    XLSX.utils.book_append_sheet(workbook, tasksSheet, 'Tâches');

    // Feuille 3 : Rétrospectives
    const retroRows: any[] = [];

    data.forEach(sprint => {
      if (!sprint.retrospective) return;

      sprint.retrospective.wentWell.forEach(item => {
        retroRows.push({
          Sprint: sprint.name,
          Catégorie: 'Ce qui va bien',
          Élément: item
        });
      });

      sprint.retrospective.toImprove.forEach(item => {
        retroRows.push({
          Sprint: sprint.name,
          Catégorie: 'À améliorer',
          Élément: item
        });
      });

      sprint.retrospective.actionItems.forEach(item => {
        retroRows.push({
          Sprint: sprint.name,
          Catégorie: 'Action',
          Élément: item
        });
      });
    });

    if (retroRows.length > 0) {
      const retroSheet = XLSX.utils.json_to_sheet(retroRows);
      retroSheet['!cols'] = [{ width: 15 }, { width: 20 }, { width: 40 }];
      XLSX.utils.book_append_sheet(workbook, retroSheet, 'Rétrospectives');
    }

    // Sauvegarder
    XLSX.writeFile(workbook, `sprints-${new Date().toISOString().split('T')[0]}.xlsx`);
  },

  // --------------------------
  // EXPORT RAPIDE
  // --------------------------
  async exportQuickSummary(sprints: Sprint[]): Promise<void> {
    const data = this.prepareExportData(sprints);

    const quick = data.map(s => ({
      Sprint: s.name,
      Statut: s.status,
      Progression: `${s.progress}%`,
      'Tâches complétées': s.completedTasks,
      'Total tâches': s.taskCount
    }));

    const workbook = XLSX.utils.book_new();
    const sheet = XLSX.utils.json_to_sheet(quick);

    sheet['!cols'] = Object.keys(quick[0]).map(() => ({ width: 20 }));

    XLSX.utils.book_append_sheet(workbook, sheet, 'Résumé');

    XLSX.writeFile(workbook, `resume-sprints-${new Date().toISOString().split('T')[0]}.xlsx`);
  }
};
