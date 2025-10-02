import { NextResponse } from 'next/server';
import { NotificationItem } from '@/types';

// Mock notifications data - in a real app, this would come from a database
const mockNotifications: NotificationItem[] = [
  {
    id: 'notif_001',
    type: 'new_lead',
    title: 'New Lead: Ana Marić',
    message: 'Ana Marić has submitted an inquiry for a 2-bedroom apartment in Zagreb',
    read: false,
    timestamp: new Date().toISOString(),
    leadId: 'lead_001',
    priority: 'high',
    actionUrl: '/leads/lead_001'
  },
  {
    id: 'notif_002',
    type: 'booking_created',
    title: 'Booking Scheduled',
    message: 'Property viewing scheduled for Marko Kovač on January 22nd at 2:30 PM',
    read: false,
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    bookingId: 'booking_002',
    priority: 'medium',
    actionUrl: '/booking/booking_002'
  },
  {
    id: 'notif_003',
    type: 'new_message',
    title: 'New Message from Petra Novak',
    message: 'Received a new message via Instagram Direct',
    read: true,
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    messageId: 'msg_005',
    priority: 'medium',
    actionUrl: '/inbox'
  },
  {
    id: 'notif_004',
    type: 'booking_reminder',
    title: 'Upcoming Viewing Reminder',
    message: 'Property viewing with Ivan Horvat is scheduled in 2 hours',
    read: false,
    timestamp: new Date(Date.now() - 10800000).toISOString(),
    bookingId: 'booking_004',
    priority: 'high',
    actionUrl: '/booking/booking_004'
  },
  {
    id: 'notif_005',
    type: 'lead_status_change',
    title: 'Lead Status Updated',
    message: 'Marija Babić\'s status changed to "Negotiating"',
    read: true,
    timestamp: new Date(Date.now() - 14400000).toISOString(),
    leadId: 'lead_005',
    priority: 'low',
    actionUrl: '/leads/lead_005'
  },
  {
    id: 'notif_006',
    type: 'system',
    title: 'System Maintenance',
    message: 'Scheduled maintenance will occur tonight from 2:00 AM to 4:00 AM',
    read: true,
    timestamp: new Date(Date.now() - 18000000).toISOString(),
    priority: 'low'
  },
  {
    id: 'notif_007',
    type: 'new_lead',
    title: 'New Lead: Tomislav Jurić',
    message: 'Tomislav Jurić is interested in a house with a garden in Split',
    read: false,
    timestamp: new Date(Date.now() - 21600000).toISOString(),
    leadId: 'lead_007',
    priority: 'medium',
    actionUrl: '/leads/lead_007'
  },
  {
    id: 'notif_008',
    type: 'booking_completed',
    title: 'Viewing Completed',
    message: 'Property viewing with Katarina Đurić has been completed successfully',
    read: true,
    timestamp: new Date(Date.now() - 25200000).toISOString(),
    bookingId: 'booking_008',
    priority: 'low',
    actionUrl: '/booking/booking_008'
  }
];

export async function GET() {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return NextResponse.json(mockNotifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const notificationId = searchParams.get('id');
    const body = await request.json();
    
    if (!notificationId) {
      return NextResponse.json(
        { error: 'Notification ID is required' },
        { status: 400 }
      );
    }
    
    // In a real app, this would update the notification in the database
    const notificationIndex = mockNotifications.findIndex(n => n.id === notificationId);
    
    if (notificationIndex === -1) {
      return NextResponse.json(
        { error: 'Notification not found' },
        { status: 404 }
      );
    }
    
    mockNotifications[notificationIndex] = {
      ...mockNotifications[notificationIndex],
      ...body
    };
    
    return NextResponse.json(mockNotifications[notificationIndex]);
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { error: 'Failed to update notification' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const newNotification: NotificationItem = {
      id: `notif_${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
      priority: 'medium',
      ...body
    };
    
    // In a real app, this would save the notification to the database
    mockNotifications.unshift(newNotification);
    
    return NextResponse.json(newNotification, { status: 201 });
  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}
