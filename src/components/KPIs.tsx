'use client';

import { useState, useEffect } from 'react';
import { Lead, Message, Booking, NotificationItem } from '@/types';
import {
  UserGroupIcon,
  CalendarIcon,
  CurrencyEuroIcon,
  BellIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  qualifiedLeads: number;
  bookings: number;
  revenue: number;
  conversionRate: number;
  unreadMessages: number;
  upcomingBookings: number;
}

interface KPIsProps {
  className?: string;
}

export default function KPIs({ className = '' }: KPIsProps) {
  const [stats, setStats] = useState<DashboardStats>({
    totalLeads: 0,
    newLeads: 0,
    qualifiedLeads: 0,
    bookings: 0,
    revenue: 0,
    conversionRate: 0,
    unreadMessages: 0,
    upcomingBookings: 0,
  });
  const [recentActivity, setRecentActivity] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock fetch function - replace with actual API calls
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Mock API calls
      const [leadsResponse, messagesResponse, bookingsResponse, notificationsResponse] = await Promise.all([
        fetch('/api/leads').then(res => res.json()),
        fetch('/api/messages').then(res => res.json()),
        fetch('/api/bookings').then(res => res.json()),
        fetch('/api/notifications').then(res => res.json()).catch(() => []) // Fallback for notifications
      ]);

      const leads: Lead[] = leadsResponse;
      const messages: Message[] = messagesResponse;
      const bookings: Booking[] = bookingsResponse;
      const notifications: NotificationItem[] = notificationsResponse;

      // Calculate stats
      const totalLeads = leads.length;
      const newLeads = leads.filter(lead => lead.status === 'new').length;
      const qualifiedLeads = leads.filter(lead => lead.status === 'qualified').length;
      const closedLeads = leads.filter(lead => lead.status === 'closed').length;
      const unreadMessages = messages.filter(msg => !msg.read).length;
      const upcomingBookings = bookings.filter(booking => 
        new Date(booking.scheduledAt) >= new Date()
      ).length;

      // Mock revenue calculation
      const revenue = closedLeads * 15000; // €15,000 per closed deal
      const conversionRate = totalLeads > 0 ? (closedLeads / totalLeads) * 100 : 0;

      setStats({
        totalLeads,
        newLeads,
        qualifiedLeads,
        bookings: bookings.length,
        revenue,
        conversionRate,
        unreadMessages,
        upcomingBookings,
      });

      // Get recent activity from notifications API
      try {
        const notificationsApiResponse = await fetch('/api/notifications');
        const apiNotifications = await notificationsApiResponse.json();
        
        const recentNotifications = apiNotifications
          .sort((a: NotificationItem, b: NotificationItem) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 5);

        setRecentActivity(recentNotifications);
      } catch (notifError) {
        // Fallback to existing notifications if API fails
        const recentNotifications = notifications
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 5);

        setRecentActivity(recentNotifications);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white overflow-hidden shadow rounded-lg animate-pulse">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="h-8 w-8 bg-gray-200 rounded-md"></div>
                  <div className="ml-5 flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      name: 'Total Leads',
      value: stats.totalLeads,
      icon: UserGroupIcon,
      color: 'blue',
      change: `+${stats.newLeads} new this week`,
    },
    {
      name: 'Upcoming Bookings',
      value: stats.upcomingBookings,
      icon: CalendarIcon,
      color: 'green',
      change: `${stats.bookings} total scheduled`,
    },
    {
      name: 'Revenue',
      value: `€${stats.revenue.toLocaleString()}`,
      icon: CurrencyEuroIcon,
      color: 'purple',
      change: `${stats.conversionRate.toFixed(1)}% conversion rate`,
    },
    {
      name: 'Unread Messages',
      value: stats.unreadMessages,
      icon: BellIcon,
      color: 'yellow',
      change: `${stats.qualifiedLeads} qualified leads`,
    },
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-500 text-white';
      case 'green':
        return 'bg-green-500 text-white';
      case 'purple':
        return 'bg-purple-500 text-white';
      case 'yellow':
        return 'bg-yellow-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_lead':
        return <UserGroupIcon className="h-5 w-5 text-blue-500" />;
      case 'booking_created':
        return <CalendarIcon className="h-5 w-5 text-green-500" />;
      case 'new_message':
        return <BellIcon className="h-5 w-5 text-yellow-500" />;
      case 'booking_reminder':
        return <ClockIcon className="h-5 w-5 text-orange-500" />;
      default:
        return <BellIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <div key={stat.name} className="bg-white dark:bg-gray-800 overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-gray-200 dark:hover:border-gray-600 group">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${getColorClasses(stat.color)} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate mb-1">
                      {stat.name}
                    </dt>
                    <dd className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</dd>
                    <dd className="text-sm text-gray-500 dark:text-gray-400">{stat.change}</dd>
                  </dl>
                </div>
              </div>
            </div>
            <div className={`h-1 bg-gradient-to-r ${
              stat.color === 'blue' ? 'from-blue-400 to-blue-600' :
              stat.color === 'green' ? 'from-green-400 to-green-600' :
              stat.color === 'purple' ? 'from-purple-400 to-purple-600' :
              stat.color === 'yellow' ? 'from-yellow-400 to-yellow-600' :
              'from-gray-400 to-gray-600'
            }`}></div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl border border-gray-100 dark:border-gray-700">
        <div className="px-6 py-6">
          <h3 className="text-lg leading-6 font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
            <div className="h-2 w-2 bg-blue-500 rounded-full mr-3"></div>
            Recent Activity
          </h3>
          <div className="flow-root">
            <ul className="-mb-8">
              {recentActivity.length === 0 ? (
                <li className="text-center py-8">
                  <div className="mx-auto h-12 w-12 text-gray-400">
                    <BellIcon className="h-12 w-12" />
                  </div>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No recent activity</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Recent notifications and updates will appear here.
                  </p>
                </li>
              ) : (
                recentActivity.map((notification, index) => (
                  <li key={notification.id}>
                    <div className="relative pb-8">
                      {index !== recentActivity.length - 1 && (
                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-600" aria-hidden="true" />
                      )}
                      <div className="relative flex space-x-4">
                        <div>
                          <span className={`h-10 w-10 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-gray-800 shadow-lg ${
                            notification.type === 'new_lead' ? 'bg-gradient-to-r from-blue-400 to-blue-600' :
                            notification.type === 'booking_created' ? 'bg-gradient-to-r from-green-400 to-green-600' :
                            notification.type === 'new_message' ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                            notification.type === 'booking_reminder' ? 'bg-gradient-to-r from-orange-400 to-orange-600' :
                            'bg-gradient-to-r from-gray-400 to-gray-600'
                          }`}>
                            <div className="text-white">
                              {getNotificationIcon(notification.type)}
                            </div>
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                          <div>
                            <p className="text-sm text-gray-900 dark:text-white font-semibold">
                              {notification.title}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                              {notification.message}
                            </p>
                          </div>
                          <div className="text-right text-sm whitespace-nowrap text-gray-500 dark:text-gray-400">
                            <time className="font-medium">{new Date(notification.timestamp).toLocaleDateString()}</time>
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
