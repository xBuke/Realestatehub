import { Lead, Message, Booking } from '@/types';

// In-memory storage for when file system is read-only (e.g., Vercel)
class InMemoryStore {
  private leads: Lead[] = [];
  private messages: Message[] = [];
  private bookings: Booking[] = [];

  // Lead operations
  getLeads(): Lead[] {
    return [...this.leads];
  }

  addLead(lead: Lead): void {
    this.leads.push(lead);
  }

  // Message operations
  getMessages(): Message[] {
    return [...this.messages];
  }

  addMessage(message: Message): void {
    this.messages.push(message);
  }

  // Booking operations
  getBookings(): Booking[] {
    return [...this.bookings];
  }

  addBooking(booking: Booking): void {
    this.bookings.push(booking);
  }

  // Initialize with existing data (for development/testing)
  initializeWithData(leads: Lead[], messages: Message[], bookings: Booking[]): void {
    this.leads = [...leads];
    this.messages = [...messages];
    this.bookings = [...bookings];
  }

  // Clear all data (for testing)
  clear(): void {
    this.leads = [];
    this.messages = [];
    this.bookings = [];
  }
}

// Singleton instance
export const inMemoryStore = new InMemoryStore();
