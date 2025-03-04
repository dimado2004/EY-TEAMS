import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import type { Absence } from '../../types/attendance';
import type { UserProfile } from '../../types/auth';
import AbsenceManagement from './AbsenceManagement';
import LoadingState from '../LoadingState';
import ErrorState from '../ErrorState';
import { attendanceService } from '../../services/attendanceService';

const AbsenceManagementTab: React.FC = () => {
  const { userProfile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Charger les absences
      const absencesQuery = query(
        collection(db, 'absences'),
        orderBy('createdAt', 'desc')
      );
      const absencesSnapshot = await getDocs(absencesQuery);
      const absencesData = absencesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Absence[];

      // Charger les utilisateurs
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs.map(doc => ({
        ...doc.data(),
        uid: doc.id
      })) as UserProfile[];

      setAbsences(absencesData);
      setUsers(usersData);
      setError(null);
    } catch (err) {
      console.error('Error loading absences:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (absenceId: string) => {
    try {
      setLoading(true);
      await attendanceService.updateAbsenceStatus(absenceId, 'approved');
      await loadData();
    } catch (err) {
      console.error('Error approving absence:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (absenceId: string) => {
    try {
      setLoading(true);
      await attendanceService.updateAbsenceStatus(absenceId, 'rejected');
      await loadData();
    } catch (err) {
      console.error('Error rejecting absence:', err);
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingState message="Chargement des absences..." />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  return (
    <AbsenceManagement
      absences={absences}
      users={users}
      onApprove={handleApprove}
      onReject={handleReject}
    />
  );
};

export default AbsenceManagementTab;