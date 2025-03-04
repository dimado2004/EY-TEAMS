import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import WeeklyScheduleForm from './attendance/WeeklyScheduleForm';
import AbsenceForm from './attendance/AbsenceForm';
import AttendanceHeader from './attendance/AttendanceHeader';
import AttendanceStats from './attendance/AttendanceStats';
import AttendanceFilters from './attendance/AttendanceFilters';
import AbsenceTabs from './attendance/AbsenceTabs';
import { useAttendanceData } from './attendance/useAttendanceData';
import { useAttendanceStats } from './attendance/useAttendanceStats';
import { useAttendanceFilters } from './attendance/useAttendanceFilters';
import { attendanceService } from '../services/attendanceService';

const AttendanceManager: React.FC = () => {
  const { userProfile } = useAuth();
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [showAbsenceForm, setShowAbsenceForm] = useState(false);

  // Charger les données
  const {
    loading,
    error,
    users,
    weeklySchedules,
    attendanceRecords,
    loadData
  } = useAttendanceData(selectedWeek);

  // Gérer les statistiques
  const {
    stats,
    showInfoTooltip,
    setShowInfoTooltip
  } = useAttendanceStats(users, weeklySchedules, attendanceRecords);

  // Gérer les filtres
  const {
    filters,
    showFilters,
    setFilters,
    setShowFilters,
    filteredUsers,
    resetFilters
  } = useAttendanceFilters(users);

  if (loading) {
    return <LoadingState message="Chargement des données de présence..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-900 dark:to-indigo-900 rounded-lg p-6 text-white">
        <AttendanceHeader
          onShowScheduleForm={() => setShowScheduleForm(true)}
          onShowAbsenceForm={() => setShowAbsenceForm(true)}
          onResetWeek={() => setSelectedWeek(new Date())}
        />
        <AttendanceStats
          stats={stats}
          showInfoTooltip={showInfoTooltip}
          onShowInfoTooltip={setShowInfoTooltip}
        />
      </div>

      {/* Filtres */}
      <AttendanceFilters
        filters={filters}
        showFilters={showFilters}
        onFiltersChange={setFilters}
        onToggleFilters={() => setShowFilters(!showFilters)}
        onReset={resetFilters}
      />

      {/* Onglets Calendrier/Gestion des absences */}
      <AbsenceTabs
        selectedWeek={selectedWeek}
        onWeekChange={setSelectedWeek}
        users={filteredUsers}
        weeklySchedules={weeklySchedules}
        attendanceRecords={attendanceRecords}
        onEditSchedule={() => setShowScheduleForm(true)}
      />

      {/* Modales */}
      {showScheduleForm && (
        <WeeklyScheduleForm
          onClose={() => setShowScheduleForm(false)}
          onSubmit={async (schedule) => {
            try {
              await attendanceService.submitWeeklySchedule(
                schedule.userId,
                new Date(schedule.weekStartDate.seconds * 1000),
                new Date(schedule.weekEndDate.seconds * 1000),
                schedule.schedule
              );
              await loadData();
              setShowScheduleForm(false);
            } catch (err) {
              console.error('Error submitting schedule:', err);
              throw err;
            }
          }}
          selectedWeek={selectedWeek}
          users={users}
        />
      )}

      {showAbsenceForm && (
        <AbsenceForm
          onClose={() => setShowAbsenceForm(false)}
          onSubmit={async (absence) => {
            try {
              await attendanceService.submitAbsence(absence);
              await loadData();
              setShowAbsenceForm(false);
            } catch (err) {
              console.error('Error submitting absence:', err);
              throw err;
            }
          }}
        />
      )}
    </div>
  );
};

export default AttendanceManager;