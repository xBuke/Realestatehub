'use client';

import { useState, useEffect, useMemo } from 'react';
import { Booking, Lead } from '@/types';
import { 
  PlusIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

interface BookingCalendarProps {
  className?: string;
}

type ViewMode = 'week' | 'month';

interface BookingFormData {
  leadId: string;
  propertyId: string;
  propertyAddress: string;
  scheduledAt: string;
  duration: number;
  assignedTo: string;
  notes: string;
}

export default function BookingCalendar({ className = '' }: BookingCalendarProps) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [, setSelectedDate] = useState<Date | null>(null);
  const [bookingForm, setBookingForm] = useState<BookingFormData>({
    leadId: '',
    propertyId: '',
    propertyAddress: '',
    scheduledAt: '',
    duration: 60,
    assignedTo: 'agent_001',
    notes: ''
  });

  // Mock fetch function - replace with actual API calls
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const [bookingsResponse, leadsResponse] = await Promise.all([
        fetch('/api/bookings').then(res => res.json()),
        fetch('/api/leads').then(res => res.json())
      ]);
      
      setBookings(bookingsResponse);
      setLeads(leadsResponse);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Generate calendar grid
  const calendarGrid = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    if (viewMode === 'week') {
      const startOfWeek = new Date(currentDate);
      const day = startOfWeek.getDay();
      startOfWeek.setDate(startOfWeek.getDate() - day);
      
      const days = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        days.push(date);
      }
      return days;
    } else {
      // Month view
      const firstDay = new Date(year, month, 1);
      // const lastDay = new Date(year, month + 1, 0);
      const startDate = new Date(firstDay);
      startDate.setDate(startDate.getDate() - firstDay.getDay());
      
      const days = [];
      for (let i = 0; i < 42; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        days.push(date);
      }
      return days;
    }
  }, [currentDate, viewMode]);

  // Get bookings for a specific date
  const getBookingsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return bookings.filter(booking => {
      const bookingDate = new Date(booking.scheduledAt).toISOString().split('T')[0];
      return bookingDate === dateStr;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'rescheduled':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handlePreviousPeriod = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() - 7);
    } else {
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNextPeriod = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + 7);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    const dateTime = new Date(date);
    dateTime.setHours(9, 0, 0, 0); // Default to 9 AM
    setBookingForm(prev => ({
      ...prev,
      scheduledAt: dateTime.toISOString()
    }));
    setShowBookingForm(true);
  };

  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingForm),
      });

      if (response.ok) {
        setShowBookingForm(false);
        setBookingForm({
          leadId: '',
          propertyId: '',
          propertyAddress: '',
          scheduledAt: '',
          duration: 60,
          assignedTo: 'agent_001',
          notes: ''
        });
        await fetchBookings(); // Refresh bookings
        // TODO: n8n integration - create calendar event + notify
        console.log('Booking created - forward to n8n for calendar event + notify');
      }
    } catch (error) {
      console.error('Error creating booking:', error);
    }
  };

  const formatPeriodTitle = () => {
    if (viewMode === 'week') {
      const start = calendarGrid[0];
      const end = calendarGrid[6];
      return `${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;
    } else {
      return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
  };

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="bg-white shadow rounded-lg">
            <div className="p-6">
              <div className="h-96 bg-gray-200 rounded"></div>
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Booking Calendar</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Schedule and manage property viewings
        </p>
      </div>

      {/* Calendar Controls */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={handlePreviousPeriod}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <ChevronLeftIcon className="h-5 w-5" />
              </button>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {formatPeriodTitle()}
              </h2>
              <button
                onClick={handleNextPeriod}
                className="p-2 text-gray-400 hover:text-gray-600"
              >
                <ChevronRightIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex rounded-md shadow-sm">
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-2 text-sm font-medium rounded-l-md ${
                  viewMode === 'week'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-2 text-sm font-medium rounded-r-md border-t border-r border-b ${
                  viewMode === 'month'
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600'
                }`}
              >
                Month
              </button>
            </div>
            
            <button
              onClick={() => {
                setSelectedDate(new Date());
                setBookingForm(prev => ({
                  ...prev,
                  scheduledAt: new Date().toISOString()
                }));
                setShowBookingForm(true);
              }}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              New Booking
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        {viewMode === 'week' ? (
          <div className="grid grid-cols-7 divide-x divide-gray-200 dark:divide-gray-600">
            {calendarGrid.map((date, index) => {
              const dayBookings = getBookingsForDate(date);
              const isToday = date.toDateString() === new Date().toDateString();
              const isCurrentMonth = date.getMonth() === currentDate.getMonth();
              
              return (
                <div key={index} className="min-h-[240px] p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200">
                  <div className="text-center mb-4">
                    <div className={`text-sm font-semibold mb-2 ${
                      isToday ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full w-8 h-8 mx-auto flex items-center justify-center shadow-lg' :
                      isCurrentMonth ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
                    }`}>
                      {date.getDate()}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                      {date.toLocaleDateString('en', { weekday: 'short' })}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {dayBookings.map((booking) => {
                      const lead = leads.find(l => l.id === booking.leadId);
                      return (
                        <div
                          key={booking.id}
                          className={`text-xs p-3 rounded-lg border shadow-sm ${getStatusColor(booking.status)} cursor-pointer hover:shadow-md transform hover:scale-105 transition-all duration-200`}
                          onClick={() => {
                            // Could open booking details modal here
                            console.log('Booking clicked:', booking.id);
                          }}
                        >
                          <div className="font-semibold truncate mb-1">
                            {lead?.name || 'Unknown Lead'}
                          </div>
                          <div className="text-xs opacity-75 flex items-center">
                            <div className="w-2 h-2 bg-current rounded-full mr-2"></div>
                            {new Date(booking.scheduledAt).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <button
                    onClick={() => handleDateClick(date)}
                    className="w-full mt-3 p-2 text-xs text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200"
                  >
                    + Add booking
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-7 divide-x divide-gray-200">
            {/* Month view header */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="p-3 text-center text-sm font-medium text-gray-500 bg-gray-50">
                {day}
              </div>
            ))}
            
            {/* Month view days */}
            {calendarGrid.map((date, index) => {
              const dayBookings = getBookingsForDate(date);
              const isToday = date.toDateString() === new Date().toDateString();
              const isCurrentMonth = date.getMonth() === currentDate.getMonth();
              
              return (
                <div key={index} className="min-h-[120px] p-2 border-b border-gray-200">
                  <div className="text-center">
                    <div className={`text-sm font-medium mb-2 ${
                      isToday ? 'bg-blue-500 text-white rounded-full w-6 h-6 mx-auto flex items-center justify-center' :
                      isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                    }`}>
                      {date.getDate()}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    {dayBookings.slice(0, 3).map((booking) => {
                      const lead = leads.find(l => l.id === booking.leadId);
                      return (
                        <div
                          key={booking.id}
                          className={`text-xs p-1 rounded border ${getStatusColor(booking.status)} cursor-pointer`}
                        >
                          <div className="truncate">
                            {lead?.name || 'Unknown'}
                          </div>
                        </div>
                      );
                    })}
                    {dayBookings.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{dayBookings.length - 3} more
                      </div>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handleDateClick(date)}
                    className="w-full mt-1 p-1 text-xs text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded"
                  >
                    +
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Create New Booking</h3>
                <button
                  onClick={() => setShowBookingForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <form onSubmit={handleCreateBooking} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Lead
                  </label>
                  <select
                    value={bookingForm.leadId}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, leadId: e.target.value }))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select a lead</option>
                    {leads.map(lead => (
                      <option key={lead.id} value={lead.id}>
                        {lead.name} - {lead.city}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Property Address
                  </label>
                  <input
                    type="text"
                    value={bookingForm.propertyAddress}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, propertyAddress: e.target.value }))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter property address"
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Date & Time
                    </label>
                    <input
                      type="datetime-local"
                      value={bookingForm.scheduledAt}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, scheduledAt: e.target.value }))}
                      className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Duration (minutes)
                    </label>
                    <select
                      value={bookingForm.duration}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                      className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value={30}>30 minutes</option>
                      <option value={45}>45 minutes</option>
                      <option value={60}>1 hour</option>
                      <option value={90}>1.5 hours</option>
                      <option value={120}>2 hours</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Assigned Agent
                  </label>
                  <select
                    value={bookingForm.assignedTo}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, assignedTo: e.target.value }))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="agent_001">Agent 001</option>
                    <option value="agent_002">Agent 002</option>
                    <option value="agent_003">Agent 003</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Notes
                  </label>
                  <textarea
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Additional notes for the viewing"
                  />
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowBookingForm(false)}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Create Booking
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
