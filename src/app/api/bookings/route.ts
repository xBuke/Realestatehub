import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Booking } from '@/types';
import { inMemoryStore } from '@/lib/inMemoryStore';

const DATA_DIR = path.join(process.cwd(), 'src/data');
const BOOKINGS_FILE = path.join(DATA_DIR, 'bookings.json');

// Helper function to read bookings from file or fallback to in-memory
async function readBookings(): Promise<Booking[]> {
  try {
    const fileContent = await fs.readFile(BOOKINGS_FILE, 'utf8');
    return JSON.parse(fileContent);
  } catch (error) {
    console.warn('Failed to read bookings from file, using in-memory store:', error);
    return inMemoryStore.getBookings();
  }
}

// Helper function to write bookings to file or fallback to in-memory
async function writeBookings(bookings: Booking[]): Promise<void> {
  try {
    await fs.writeFile(BOOKINGS_FILE, JSON.stringify(bookings, null, 2), 'utf8');
  } catch (error) {
    console.warn('Failed to write bookings to file, using in-memory store:', error);
    // Clear in-memory store and add all bookings
    inMemoryStore.clear();
    bookings.forEach(booking => inMemoryStore.addBooking(booking));
  }
}

// Generate unique ID for new bookings
function generateBookingId(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substr(2, 5);
  return `booking_${timestamp}_${random}`;
}

// GET /api/bookings - Return all bookings
export async function GET(): Promise<NextResponse> {
  try {
    const bookings = await readBookings();
    return NextResponse.json(bookings);
  } catch (error) {
    console.error('Error reading bookings:', error);
    return NextResponse.json(
      { error: 'Failed to read bookings' },
      { status: 500 }
    );
  }
}

// POST /api/bookings - Create new booking
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    const body = await request.json();
    
    // Validate required fields
    const requiredFields = ['leadId', 'propertyId', 'propertyAddress', 'scheduledAt', 'duration', 'assignedTo'];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    // Validate duration (must be positive number)
    if (!Number.isInteger(body.duration) || body.duration <= 0) {
      return NextResponse.json(
        { error: 'Duration must be a positive integer (minutes)' },
        { status: 400 }
      );
    }

    // Validate scheduledAt (must be valid date and in the future)
    const scheduledDate = new Date(body.scheduledAt);
    if (isNaN(scheduledDate.getTime())) {
      return NextResponse.json(
        { error: 'Invalid scheduledAt date' },
        { status: 400 }
      );
    }

    if (scheduledDate <= new Date()) {
      return NextResponse.json(
        { error: 'Scheduled date must be in the future' },
        { status: 400 }
      );
    }

    // Create new booking
    const now = new Date().toISOString();
    const newBooking: Booking = {
      id: generateBookingId(),
      leadId: body.leadId,
      propertyId: body.propertyId,
      propertyAddress: body.propertyAddress,
      scheduledAt: body.scheduledAt,
      duration: Number(body.duration),
      status: 'scheduled',
      notes: body.notes || '',
      createdAt: now,
      updatedAt: now,
      assignedTo: body.assignedTo,
      reminderSent: false
    };

    // Read existing bookings and add new one
    const bookings = await readBookings();
    bookings.push(newBooking);

    // Write back to file or in-memory store
    await writeBookings(bookings);

    // TODO: Forward to n8n for calendar event creation + notify
    // This would typically be done asynchronously
    console.log('New booking created:', newBooking.id, '- Forward to n8n calendar event creation + notify');

    return NextResponse.json(newBooking, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    );
  }
}
