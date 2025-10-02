'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Lead, Message, Booking } from '@/types';
import { useI18n } from '@/contexts/I18nContext';
import { useAppState } from '@/contexts/AppStateContext';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';
import {
  XMarkIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon as XIcon
} from '@heroicons/react/24/outline';

interface LeadDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onUpdateLead?: (leadId: string, updates: Partial<Lead>) => void;
}

type TabType = 'info' | 'messages' | 'bookings';

export default function LeadDetailsDrawer({ 
  isOpen, 
  onClose, 
  lead, 
  onUpdateLead 
}: LeadDetailsDrawerProps) {
  const { t } = useI18n();
  const { isAdmin } = useAppState();
  const [activeTab, setActiveTab] = useState<TabType>('info');
  const [messages, setMessages] = useState<Message[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchLeadData = useCallback(async () => {
    if (!lead) return;
    
    setLoading(true);
    try {
      // n8n: Fetch messages for this lead - would trigger "Get Lead Messages" workflow
      const messagesResponse = await fetch(`/api/messages?leadId=${lead.id}`);
      const messagesData = await messagesResponse.json();
      setMessages(messagesData);

      // n8n: Fetch bookings for this lead - would trigger "Get Lead Bookings" workflow
      const bookingsResponse = await fetch(`/api/bookings?leadId=${lead.id}`);
      const bookingsData = await bookingsResponse.json();
      setBookings(bookingsData);
    } catch (error) {
      console.error('Error fetching lead data:', error);
    } finally {
      setLoading(false);
    }
  }, [lead]);

  useEffect(() => {
    if (lead) {
      setNotes(lead.notes || '');
      fetchLeadData();
    }
  }, [lead, fetchLeadData]);

  const handleSaveNotes = async () => {
    if (!lead || !onUpdateLead) return;
    
    try {
      // n8n: Update lead notes - would trigger "Update Lead Notes" workflow
      await onUpdateLead(lead.id, { notes });
      setIsEditingNotes(false);
    } catch (error) {
      console.error('Error saving notes:', error);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!lead || !onUpdateLead || !isAdmin) return;
    
    try {
      // n8n: Update lead status - would trigger "Update Lead Status" workflow
      await onUpdateLead(lead.id, { status: newStatus as Lead['status'] });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800';
      case 'contacted':
        return 'bg-yellow-100 text-yellow-800';
      case 'qualified':
        return 'bg-green-100 text-green-800';
      case 'viewing':
        return 'bg-purple-100 text-purple-800';
      case 'negotiating':
        return 'bg-orange-100 text-orange-800';
      case 'closed':
        return 'bg-green-100 text-green-800';
      case 'lost':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!isOpen || !lead) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-0 right-0 h-full w-96 bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {t('lead_details.title')}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Lead Info Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <UserIcon className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-medium text-gray-900 truncate">
                  {lead.name}
                </h3>
                <p className="text-sm text-gray-500 truncate">{lead.email}</p>
                <p className="text-sm text-gray-500">{lead.phone}</p>
              </div>
            </div>
            
            <div className="mt-4 flex items-center space-x-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                {t(`status.${lead.status}`)}
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                lead.priority === 'high' ? 'bg-red-100 text-red-800' :
                lead.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-green-100 text-green-800'
              }`}>
                {t(`priority.${lead.priority}`)}
              </span>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('info')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'info'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <UserIcon className="h-4 w-4 inline mr-2" />
                {t('lead_details.info')}
              </button>
              <button
                onClick={() => setActiveTab('messages')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'messages'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <ChatBubbleLeftRightIcon className="h-4 w-4 inline mr-2" />
                {t('lead_details.messages')}
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'bookings'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <CalendarIcon className="h-4 w-4 inline mr-2" />
                {t('lead_details.bookings')}
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'info' && (
              <div className="p-6 space-y-6">
                {/* Status (Admin only) */}
                {isAdmin && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('leads.status')}
                    </label>
                    <select
                      value={lead.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="new">{t('status.new')}</option>
                      <option value="contacted">{t('status.contacted')}</option>
                      <option value="qualified">{t('status.qualified')}</option>
                      <option value="viewing">{t('status.viewing')}</option>
                      <option value="negotiating">{t('status.negotiating')}</option>
                      <option value="closed">{t('status.closed')}</option>
                      <option value="lost">{t('status.lost')}</option>
                    </select>
                  </div>
                )}

                {/* Notes */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      {t('lead_details.edit_notes')}
                    </label>
                    {!isEditingNotes && (
                      <button
                        onClick={() => setIsEditingNotes(true)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  {isEditingNotes ? (
                    <div className="space-y-2">
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={t('lead_details.notes_placeholder')}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                        rows={4}
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSaveNotes}
                          className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm"
                        >
                          <CheckIcon className="h-4 w-4 inline mr-1" />
                          {t('common.save')}
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingNotes(false);
                            setNotes(lead.notes || '');
                          }}
                          className="px-3 py-1 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 text-sm"
                        >
                          <XIcon className="h-4 w-4 inline mr-1" />
                          {t('common.cancel')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gray-50 rounded-md p-3 min-h-[100px]">
                      {lead.notes ? (
                        <p className="text-sm text-gray-900 whitespace-pre-wrap">{lead.notes}</p>
                      ) : (
                        <p className="text-sm text-gray-500 italic">
                          {t('lead_details.notes_placeholder')}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Lead Details */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('leads.location')}
                    </label>
                    <p className="text-sm text-gray-900">{lead.city}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('leads.property_type')}
                    </label>
                    <p className="text-sm text-gray-900">
                      {t(`property_types.${lead.propertyType}`)}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('leads.budget')}
                    </label>
                    <p className="text-sm text-gray-900">
                      €{lead.budget.min.toLocaleString()} - €{lead.budget.max.toLocaleString()}
                    </p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      {t('leads.created')}
                    </label>
                    <p className="text-sm text-gray-900">{formatDate(lead.createdAt)}</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'messages' && (
              <div className="p-6">
                {loading ? (
                  <div className="space-y-4">
                    <LoadingSkeleton lines={3} height="h-16" />
                    <LoadingSkeleton lines={2} height="h-16" />
                  </div>
                ) : messages.length === 0 ? (
                  <EmptyState 
                    type="messages"
                    onAction={() => {
                      // n8n: This would trigger a "Send Message" workflow
                      console.log('Send message action triggered');
                    }}
                    actionLabel="Send Message"
                  />
                ) : (
                  <div className="space-y-4">
                    {messages.map((message) => (
                      <div key={message.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-medium ${
                            message.direction === 'inbound' 
                              ? 'text-blue-600' 
                              : 'text-green-600'
                          }`}>
                            {message.direction === 'inbound' ? 'Inbound' : 'Outbound'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatTime(message.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-900">{message.content}</p>
                        <div className="mt-2 flex items-center space-x-2">
                          <span className="text-xs text-gray-500">{message.channel.type}</span>
                          {message.read && (
                            <span className="text-xs text-green-600">✓ Read</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="p-6">
                {loading ? (
                  <div className="space-y-4">
                    <LoadingSkeleton lines={2} height="h-20" />
                    <LoadingSkeleton lines={1} height="h-20" />
                  </div>
                ) : bookings.length === 0 ? (
                  <EmptyState 
                    type="bookings"
                    onAction={() => {
                      // n8n: This would trigger a "Create Booking" workflow
                      console.log('Create booking action triggered');
                    }}
                    actionLabel="Schedule Viewing"
                  />
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                            booking.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                            booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                            booking.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                            booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {booking.status}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDate(booking.scheduledAt)}
                          </span>
                        </div>
                        <h4 className="font-medium text-gray-900">{booking.propertyAddress}</h4>
                        <p className="text-sm text-gray-600">
                          {formatTime(booking.scheduledAt)} ({booking.duration} min)
                        </p>
                        {booking.notes && (
                          <p className="text-sm text-gray-500 mt-2">{booking.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
