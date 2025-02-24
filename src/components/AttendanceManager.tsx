import React, { useState, useEffect } from 'react';
import { Calendar, Users, Clock, Home, Building2, AlertTriangle, Filter, Search, X, Plus, Info } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { TeamMember } from '../types/team';
import type { AttendanceRecord, WeeklySchedule } from '../types/attendance';
import { teamService } from '../services/teamService';
import { attendanceService } from '../services/attendanceService';
import LoadingState from './LoadingState';
import ErrorState from './ErrorState';
import WeeklyScheduleForm from './attendance/WeeklyScheduleForm';
import AttendanceCalendar from './attendance/AttendanceCalendar';
import AbsenceForm from './attendance/AbsenceForm';

const AttendanceManager: React.FC = () => {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [weeklySchedules, setWeeklySchedules] = useState<WeeklySchedule[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [showAbsenceForm, setShowAbsenceForm] = useState(false);
  const [selectedWeek, setSelectedWeek] = useState<Date>(new Date());
  const [showFilters, setShowFilters] = useState(false);
  const [showInfoTooltip, setShowInfoTooltip] = useState<string | null>(null);

  // États des filtres avancés
  const [filters, setFilters] = useState({
    department: 'all',
    workMode: 'all' as 'all' | 'office' | 'remote' | 'off',
    status: 'all' as 'all' | 'present' | 'absent',
    search: '',
    role: 'all',
    team: 'all',
    dateRange: {
      start: '',
      end: ''
    }
  });

  useEffect(() => {
    loadData();
  }, [selectedWeek]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [members, schedules, records] = await Promise.all([
        teamService.getAllMembers(),
        attendanceService.getWeeklySchedule(userProfile?.uid || '', selectedWeek),
        attendanceService.getTeamAttendance(userProfile?.teamId || '', selectedWeek)
      ]);
      
      setTeamMembers(members);
      setWeeklySchedules(schedules ? [schedules] : []);
      setAttendanceRecords(records);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      department: 'all',
      workMode: 'all',
      status: 'all',
      search: '',
      role: 'all',
      team: 'all',
      dateRange: {
        start: '',
        end: ''
      }
    });
  };

  // Calculer les statistiques en temps réel
  const calculateStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Récupérer les enregistrements d'aujourd'hui
    const todayRecords = attendanceRecords.filter(record => {
      const recordDate = new Date(record.date.seconds * 1000);
      return recordDate.toDateString() === today.toDateString();
    });

    // Récupérer les plannings de la semaine en cours
    const currentWeekSchedules = weeklySchedules.filter(schedule => {
      const scheduleStart = new Date(schedule.weekStartDate.seconds * 1000);
      const scheduleEnd = new Date(schedule.weekEndDate.seconds * 1000);
      return today >= scheduleStart && today <= scheduleEnd;
    });

    // Calculer les statistiques
    const stats = {
      total: teamMembers.length,
      office: 0,
      remote: 0,
      absent: 0,
      upcomingAbsences: 0
    };

    // Compter les présences d'aujourd'hui
    todayRecords.forEach(record => {
      if (record.mode === 'office') stats.office++;
      else if (record.mode === 'remote') stats.remote++;
      else if (record.mode === 'off') stats.absent++;
    });

    // Si pas d'enregistrement, utiliser le planning
    if (todayRecords.length === 0) {
      const dayOfWeek = today.getDay();
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const today_key = days[dayOfWeek] as keyof WeeklySchedule['schedule'];

      currentWeekSchedules.forEach(schedule => {
        if (schedule.schedule[today_key] === 'office') stats.office++;
        else if (schedule.schedule[today_key] === 'remote') stats.remote++;
        else if (schedule.schedule[today_key] === 'off') stats.absent++;
      });
    }

    // Calculer les absences à venir
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    stats.upcomingAbsences = currentWeekSchedules.reduce((count, schedule) => {
      return count + Object.values(schedule.schedule).filter(mode => mode === 'off').length;
    }, 0);

    return stats;
  };

  const stats = calculateStats();

  // Filtrer les membres selon les critères
  const filteredMembers = teamMembers.filter(member => {
    // Filtre de recherche
    if (filters.search && !member.name.toLowerCase().includes(filters.search.toLowerCase())) {
      return false;
    }

    // Filtre de rôle
    if (filters.role !== 'all' && member.role !== filters.role) {
      return false;
    }

    // Filtre de mode de travail
    if (filters.workMode !== 'all') {
      const memberSchedule = weeklySchedules.find(s => s.userId === member.id);
      if (!memberSchedule) return false;

      const today = new Date();
      const dayOfWeek = today.getDay();
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const today_key = days[dayOfWeek] as keyof WeeklySchedule['schedule'];

      if (memberSchedule.schedule[today_key] !== filters.workMode) {
        return false;
      }
    }

    return true;
  });

  if (loading) {
    return <LoadingState message="Chargement des données de présence..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Planning des présences</h2>
              <p className="text-blue-100">Gérez les présences et le télétravail de l'équipe</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedWeek(new Date())}
              className="flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              Semaine en cours
            </button>
            <button
              onClick={() => setShowScheduleForm(true)}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              Planning hebdo
            </button>
            <button
              onClick={() => setShowAbsenceForm(true)}
              className="flex items-center gap-2 bg-white/10 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-colors"
            >
              <Clock className="w-4 h-4" />
              Absence
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5" />
              <span>Total équipe</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'total' ? null : 'total')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">{stats.total}</div>
            {showInfoTooltip === 'total' && (
              <div className="mt-2 p-2 bg-black/20 rounded-lg text-xs">
                Nombre total de membres dans l'équipe
              </div>
            )}
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Building2 className="w-5 h-5" />
              <span>Au bureau</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'office' ? null : 'office')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">{stats.office}</div>
            {showInfoTooltip === 'office' && (
              <div className="mt-2 p-2 bg-black/20 rounded-lg text-xs">
                Membres présents au bureau aujourd'hui
              </div>
            )}
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Home className="w-5 h-5" />
              <span>En télétravail</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'remote' ? null : 'remote')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">{stats.remote}</div>
            {showInfoTooltip === 'remote' && (
              <div className="mt-2 p-2 bg-black/20 rounded-lg text-xs">
                Membres en télétravail aujourd'hui
              </div>
            )}
          </div>

          <div className="bg-white/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Absences à venir</span>
              <button
                onClick={() => setShowInfoTooltip(showInfoTooltip === 'upcoming' ? null : 'upcoming')}
                className="ml-auto"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
            <div className="text-3xl font-bold">{stats.upcomingAbsences}</div>
            {showInfoTooltip === 'upcoming' && (
              <div className="mt-2 p-2 bg-black/20 rounded-lg text-xs">
                Absences prévues dans les 7 prochains jours
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filtres avancés */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              <Filter className="w-4 h-4" />
              Filtres avancés
            </button>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Rechercher un membre..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {showFilters && (
          <div className="border-t border-gray-200 pt-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mode de travail
                </label>
                <select
                  value={filters.workMode}
                  onChange={(e) => setFilters(prev => ({ 
                    ...prev, 
                    workMode: e.target.value as typeof filters.workMode 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Tous les modes</option>
                  <option value="office">Bureau</option>
                  <option value="remote">Télétravail</option>
                  <option value="off">Absent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rôle
                </label>
                <select
                  value={filters.role}
                  onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Tous les rôles</option>
                  <option value="developer">Développeur</option>
                  <option value="designer">Designer</option>
                  <option value="manager">Manager</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Équipe
                </label>
                <select
                  value={filters.team}
                  onChange={(e) => setFilters(prev => ({ ...prev, team: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">Toutes les équipes</option>
                  <option value="team1">Équipe 1</option>
                  <option value="team2">Équipe 2</option>
                  <option value="team3">Équipe 3</option>
                </select>
              </div>
            </div>

            {/* Réinitialiser les filtres */}
            {(filters.workMode !== 'all' || filters.role !== 'all' || 
              filters.team !== 'all' || filters.search) && (
              <div className="flex justify-end">
                <button
                  onClick={resetFilters}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser les filtres
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Calendrier des présences */}
      <AttendanceCalendar
        selectedWeek={selectedWeek}
        onWeekChange={setSelectedWeek}
        teamMembers={filteredMembers}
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
              setError(err as Error);
            }
          }}
          selectedWeek={selectedWeek}
          teamMembers={teamMembers}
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
              setError(err as Error);
            }
          }}
        />
      )}
    </div>
  );
};

export default AttendanceManager;