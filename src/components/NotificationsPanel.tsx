'use client';

import { useState, useEffect, useMemo } from 'react';
import { NotificationItem } from '@/types';
import { 
  BellIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon, 
  CheckCircleIcon,
  XMarkIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';

interface NotificationsPanelProps {
  className?: string;
}

interface GroupedNotifications {
  [date: string]: NotificationItem[];
}

export default function NotificationsPanel({ className = '' }: NotificationsPanelProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<NotificationItem | null>(null);

  // Mock fetch function - replace with actual API calls
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      // For now, we'll use mock data since we don't have a notifications API
      // In a real app, this would be: const response = await fetch('/api/notifications');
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
        }
      ];
      
      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // Filter notifications based on read status
  const filteredNotifications = useMemo(() => {
    if (showUnreadOnly) {
      return notifications.filter(notification => !notification.read);
    }
    return notifications;
  }, [notifications, showUnreadOnly]);

  // Group notifications by date
  const groupedNotifications = useMemo(() => {
    const groups: GroupedNotifications = {};
    
    filteredNotifications.forEach(notification => {
      const date = new Date(notification.timestamp);
      const dateKey = date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(notification);
    });
    
    // Sort notifications within each group by timestamp (newest first)
    Object.keys(groups).forEach(date => {
      groups[date].sort((a, b) => 
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
    });
    
    return groups;
  }, [filteredNotifications]);

  // Get sorted date keys (newest first)
  const sortedDateKeys = useMemo(() => {
    return Object.keys(groupedNotifications).sort((a, b) => {
      const dateA = new Date(a);
      const dateB = new Date(b);
      return dateB.getTime() - dateA.getTime();
    });
  }, [groupedNotifications]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_lead':
        return <BellIcon className="h-5 w-5 text-blue-500" />;
      case 'new_message':
        return <BellIcon className="h-5 w-5 text-green-500" />;
      case 'booking_created':
        return <CheckCircleIcon className="h-5 w-5 text-purple-500" />;
      case 'booking_reminder':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      case 'lead_status_change':
        return <InformationCircleIcon className="h-5 w-5 text-indigo-500" />;
      case 'system':
        return <InformationCircleIcon className="h-5 w-5 text-gray-500" />;
      default:
        return <BellIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const markAsRead = async (notification: NotificationItem) => {
    if (notification.read) return;
    
    try {
      // This would typically update the notification via API
      // For now, we'll update locally
      setNotifications(prev => 
        prev.map(n => 
          n.id === notification.id ? { ...n, read: true } : n
        )
      );
      
      // TODO: API call to mark as read
      // await fetch(`/api/notifications/${notification.id}`, { method: 'PATCH', body: JSON.stringify({ read: true }) });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.read);
      if (unreadNotifications.length === 0) return;
      
      // Update locally
      setNotifications(prev => 
        prev.map(n => ({ ...n, read: true }))
      );
      
      // TODO: API call to mark all as read
      // await fetch('/api/notifications/mark-all-read', { method: 'POST' });
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    if (!notification.read) {
      markAsRead(notification);
    }
    
    if (notification.actionUrl) {
      // In a real app, this would navigate to the action URL
      console.log('Navigate to:', notification.actionUrl);
    }
    
    setSelectedNotification(notification);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="bg-white shadow rounded-lg">
            <div className="p-6">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Notifications</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Stay updated with your latest notifications ({unreadCount} unread)
        </p>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowUnreadOnly(!showUnreadOnly)}
              className={`inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm leading-4 font-medium rounded-md ${
                showUnreadOnly
                  ? 'bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-600'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600'
              } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
            >
              {showUnreadOnly ? (
                <>
                  <EyeSlashIcon className="h-4 w-4 mr-2" />
                  Show All
                </>
              ) : (
                <>
                  <EyeIcon className="h-4 w-4 mr-2" />
                  Show Unread Only
                </>
              )}
            </button>
          </div>
          
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Mark All as Read
            </button>
          )}
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-100 dark:border-gray-700">
        {sortedDateKeys.length === 0 ? (
          <div className="text-center py-12">
            <BellIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              {showUnreadOnly ? 'No unread notifications' : 'No notifications'}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {showUnreadOnly 
                ? 'You\'re all caught up! New notifications will appear here.'
                : 'New notifications will appear here when they arrive.'
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-600">
            {sortedDateKeys.map((dateKey) => (
              <div key={dateKey} className="p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">{dateKey}</h3>
                <div className="space-y-4">
                  {groupedNotifications[dateKey].map((notification) => (
                    <div
                      key={notification.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        !notification.read 
                          ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50' 
                          : 'bg-white dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                              {notification.title}
                            </h4>
                            <div className="flex items-center space-x-2">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(notification.priority)}`}>
                                {notification.priority.charAt(0).toUpperCase() + notification.priority.slice(1)}
                              </span>
                              {!notification.read && (
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  New
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                            {notification.message}
                          </p>
                          <div className="mt-2 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                            <span>{new Date(notification.timestamp).toLocaleString()}</span>
                            <span className="capitalize">{notification.type.replace('_', ' ')}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notification Detail Modal */}
      {selectedNotification && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Notification Details</h3>
                <button
                  onClick={() => setSelectedNotification(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  {getNotificationIcon(selectedNotification.type)}
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                      {selectedNotification.title}
                    </h4>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(selectedNotification.priority)}`}>
                      {selectedNotification.priority.charAt(0).toUpperCase() + selectedNotification.priority.slice(1)} Priority
                    </span>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {selectedNotification.message}
                  </p>
                </div>
                
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  <p>Type: {selectedNotification.type.replace('_', ' ')}</p>
                  <p>Time: {new Date(selectedNotification.timestamp).toLocaleString()}</p>
                  <p>Status: {selectedNotification.read ? 'Read' : 'Unread'}</p>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setSelectedNotification(null)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Close
                </button>
                {selectedNotification.actionUrl && (
                  <button
                    onClick={() => {
                      console.log('Navigate to:', selectedNotification.actionUrl);
                      setSelectedNotification(null);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    View Details
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
