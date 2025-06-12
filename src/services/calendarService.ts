import { 
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  getDocs,
  where,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import type { Timestamp as TimestampType } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type { CalendarEvent } from '../types/calendar';
import { notificationService } from './notificationService';
import { wellnessService } from './wellnessService';

const COLLECTION_NAME = 'events';

export const calendarService = {
  async createEvent(data: Omit<CalendarEvent, 'id'>) {
    try {
      const eventData = {
        ...data,
        start: Timestamp.fromDate(data.start),
        end: Timestamp.fromDate(data.end),
        createdAt: Timestamp.now()
      };

      const docRef = await addDoc(collection(db, COLLECTION_NAME), eventData);
      const newEvent = { id: docRef.id, ...data };

      // Notifier les participants
      if (data.attendees?.length) {
        await Promise.all(data.attendees.map(userId =>
          notificationService.createNotification({
            userId,
            type: 'reminder',
            title: 'Nouvel événement',
            message: `Vous avez été invité à "${data.title}"`,
            priority: 'medium',
            metadata: { eventId: docRef.id }
          })
        ));

        // Synchroniser avec les événements de bien-être
        await wellnessService.syncCalendarEvent(newEvent);
      }

      return newEvent;
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },

  async updateEvent(id: string, data: Partial<CalendarEvent>) {
    try {
      const updateData = {
        ...data,
        updatedAt: Timestamp.now()
      };

      if (data.start) {
        updateData.start = Timestamp.fromDate(data.start);
      }
      if (data.end) {
        updateData.end = Timestamp.fromDate(data.end);
      }

      await updateDoc(doc(db, COLLECTION_NAME, id), updateData);

      // Notifier les participants du changement
      if (data.attendees?.length) {
        await Promise.all(data.attendees.map(userId =>
          notificationService.createNotification({
            userId,
            type: 'reminder',
            title: 'Événement modifié',
            message: `L'événement "${data.title}" a été mis à jour`,
            priority: 'medium',
            metadata: { eventId: id }
          })
        ));

        // Synchroniser avec les événements de bien-être
        const updatedEvent = { id, ...data } as CalendarEvent;
        await wellnessService.syncCalendarEvent(updatedEvent);
      }
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  },

  async deleteEvent(id: string, event?: CalendarEvent) {
    try {
      await deleteDoc(doc(db, COLLECTION_NAME, id));

      // Si l'événement est fourni, supprimer également l'événement de bien-être correspondant
      if (event) {
        await wellnessService.deleteWellnessEventFromCalendarEvent(event);
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  },

  async getEvents(startDate: Date, endDate: Date, teamId?: string) {
    try {
      let q = query(
        collection(db, COLLECTION_NAME),
        where('start', '>=', Timestamp.fromDate(startDate)),
        where('end', '<=', Timestamp.fromDate(endDate)),
        orderBy('start', 'asc')
      );

      if (teamId && teamId !== '') {
        q = query(q, where('teamId', '==', teamId));
      }

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          start: (data.start as TimestampType).toDate(),
          end: (data.end as TimestampType).toDate()
        } as CalendarEvent;
      });
    } catch (error) {
      console.error('Error getting events:', error);
      throw error;
    }
  },

  async getUserEvents(userId: string, startDate: Date, endDate: Date) {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('attendees', 'array-contains', userId),
        where('start', '>=', Timestamp.fromDate(startDate)),
        where('end', '<=', Timestamp.fromDate(endDate)),
        orderBy('start', 'asc')
      );

      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        start: doc.data().start.toDate(),
        end: doc.data().end.toDate()
      })) as CalendarEvent[];
    } catch (error) {
      console.error('Error getting user events:', error);
      throw error;
    }
  },

  async updateEventStatus(id: string, status: 'pending' | 'completed') {
    try {
      await updateDoc(doc(db, COLLECTION_NAME, id), {
        status,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error('Error updating event status:', error);
      throw error;
    }
  }
};

export default calendarService;