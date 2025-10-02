// Data utility functions for HomeLeadHub
import leadsData from './leads.json';
import messagesData from './messages.json';
import bookingsData from './bookings.json';
import notificationsData from './notifications.json';
import type { Lead, Message, Booking, NotificationItem } from '@/types';

// Export all data
export const leads: Lead[] = leadsData as Lead[];
export const messages: Message[] = messagesData as Message[];
export const bookings: Booking[] = bookingsData as Booking[];
export const notifications: NotificationItem[] = notificationsData as NotificationItem[];

// Utility functions
export const getLeadById = (id: string): Lead | undefined => {
  return leads.find(lead => lead.id === id);
};

export const getMessagesByLeadId = (leadId: string): Message[] => {
  return messages.filter(message => message.leadId === leadId);
};

export const getBookingsByLeadId = (leadId: string): Booking[] => {
  return bookings.filter(booking => booking.leadId === leadId);
};

export const getUnreadNotifications = (): NotificationItem[] => {
  return notifications.filter(notification => !notification.read);
};

export const getBookingsByDateRange = (startDate: string, endDate: string): Booking[] => {
  return bookings.filter(booking => {
    const bookingDate = new Date(booking.scheduledAt);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return bookingDate >= start && bookingDate <= end;
  });
};

export const getLeadsByStatus = (status: Lead['status']): Lead[] => {
  return leads.filter(lead => lead.status === status);
};

export const getMessagesByChannel = (channelType: Message['channel']['type']): Message[] => {
  return messages.filter(message => message.channel.type === channelType);
};
