export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  propertyType: 'apartment' | 'house' | 'commercial' | 'land';
  budget: {
    min: number;
    max: number;
  };
  status: 'new' | 'contacted' | 'qualified' | 'viewing' | 'negotiating' | 'closed' | 'lost';
  source: 'website' | 'facebook' | 'instagram' | 'referral' | 'walk-in' | 'advertisement';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface Message {
  id: string;
  leadId?: string;
  channel: Channel;
  content: string;
  direction: 'inbound' | 'outbound';
  timestamp: string;
  read: boolean;
  metadata?: {
    platform?: string;
    messageId?: string;
    attachments?: string[];
  };
}

export interface Booking {
  id: string;
  leadId: string;
  propertyId: string;
  propertyAddress: string;
  scheduledAt: string;
  duration: number; // in minutes
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
  assignedTo: string;
  reminderSent: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'new_lead' | 'new_message' | 'booking_created' | 'booking_reminder' | 'booking_completed' | 'lead_status_change' | 'system';
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  leadId?: string;
  bookingId?: string;
  messageId?: string;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
}

export interface Channel {
  type: 'whatsapp' | 'facebook' | 'instagram' | 'sms' | 'webchat' | 'email' | 'phone';
  platform: string;
  identifier: string; // phone number, username, etc.
}

export interface Property {
  id: string;
  address: string;
  city: string;
  type: 'apartment' | 'house' | 'commercial' | 'land';
  price: number;
  size: number; // in square meters
  rooms?: number;
  bedrooms?: number;
  bathrooms?: number;
  features: string[];
  images: string[];
  status: 'available' | 'sold' | 'rented' | 'reserved';
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'agent' | 'manager';
  avatar?: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  qualifiedLeads: number;
  bookings: number;
  revenue: number;
  conversionRate: number;
}
