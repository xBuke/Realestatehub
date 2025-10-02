'use client';

import { useState, useEffect, useMemo } from 'react';
import { Message, Lead } from '@/types';
import { 
  ChatBubbleLeftRightIcon, 
  PhoneIcon, 
  EnvelopeIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PaperAirplaneIcon
} from '@heroicons/react/24/outline';

interface UnifiedInboxProps {
  className?: string;
}

type ChannelType = 'all' | 'whatsapp' | 'facebook' | 'instagram' | 'sms' | 'webchat' | 'email';
type MessageDirection = 'all' | 'inbound' | 'outbound';

interface MessageThread {
  leadId: string;
  lead: Lead | null;
  messages: Message[];
  unreadCount: number;
  lastMessage: Message;
}

export default function UnifiedInbox({ className = '' }: UnifiedInboxProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState<ChannelType>('all');
  const [selectedDirection, setSelectedDirection] = useState<MessageDirection>('all');
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  // Mock fetch function - replace with actual API calls
  const fetchMessages = async () => {
    try {
      setLoading(true);
      const [messagesResponse, leadsResponse] = await Promise.all([
        fetch('/api/messages').then(res => res.json()),
        fetch('/api/leads').then(res => res.json())
      ]);
      
      setMessages(messagesResponse);
      setLeads(leadsResponse);
    } catch (error) {
      console.error('Error fetching messages:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  // Group messages into threads
  const messageThreads = useMemo(() => {
    const threadMap = new Map<string, MessageThread>();
    
    messages.forEach(message => {
      const leadId = message.leadId || 'unknown';
      const lead = leads.find(l => l.id === leadId) || null;
      
      if (!threadMap.has(leadId)) {
        threadMap.set(leadId, {
          leadId,
          lead,
          messages: [],
          unreadCount: 0,
          lastMessage: message
        });
      }
      
      const thread = threadMap.get(leadId)!;
      thread.messages.push(message);
      
      if (!message.read && message.direction === 'inbound') {
        thread.unreadCount++;
      }
      
      // Update last message if this one is more recent
      if (new Date(message.timestamp) > new Date(thread.lastMessage.timestamp)) {
        thread.lastMessage = message;
      }
    });
    
    // Sort threads by last message timestamp
    return Array.from(threadMap.values()).sort((a, b) => 
      new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime()
    );
  }, [messages, leads]);

  // Filter threads based on search and filters
  const filteredThreads = useMemo(() => {
    return messageThreads.filter(thread => {
      // Search filter
      if (searchQuery) {
        const searchLower = searchQuery.toLowerCase();
        const matchesLead = thread.lead?.name.toLowerCase().includes(searchLower);
        const matchesContent = thread.lastMessage.content.toLowerCase().includes(searchLower);
        if (!matchesLead && !matchesContent) return false;
      }
      
      // Channel filter
      if (selectedChannel !== 'all') {
        if (thread.lastMessage.channel.type !== selectedChannel) return false;
      }
      
      // Direction filter
      if (selectedDirection !== 'all') {
        if (thread.lastMessage.direction !== selectedDirection) return false;
      }
      
      return true;
    });
  }, [messageThreads, searchQuery, selectedChannel, selectedDirection]);

  const getChannelIcon = (channelType: string) => {
    switch (channelType) {
      case 'whatsapp':
        return <ChatBubbleLeftRightIcon className="h-5 w-5 text-green-500" />;
      case 'facebook':
        return <div className="h-5 w-5 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">f</div>;
      case 'instagram':
        return <div className="h-5 w-5 bg-pink-500 rounded text-white text-xs flex items-center justify-center font-bold">ig</div>;
      case 'sms':
        return <PhoneIcon className="h-5 w-5 text-blue-500" />;
      case 'webchat':
        return <EnvelopeIcon className="h-5 w-5 text-purple-500" />;
      case 'email':
        return <EnvelopeIcon className="h-5 w-5 text-gray-500" />;
      default:
        return <EnvelopeIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const handleSendReply = async (thread: MessageThread) => {
    if (!replyText.trim()) return;
    
    setReplying(true);
    try {
      const replyMessage = {
        leadId: thread.leadId,
        channel: thread.lastMessage.channel,
        content: replyText,
        direction: 'outbound',
        metadata: {
          platform: thread.lastMessage.channel.platform,
          messageId: `reply_${Date.now()}`
        }
      };

      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(replyMessage),
      });

      if (response.ok) {
        setReplyText('');
        await fetchMessages(); // Refresh messages
        // TODO: n8n integration - forward reply to appropriate channel
        console.log('Reply sent - forward to n8n for channel delivery');
      }
    } catch (error) {
      console.error('Error sending reply:', error);
    } finally {
      setReplying(false);
    }
  };

  // const markAsRead = async () => {
  //   // This would typically update messages in the backend
  //   // For now, we'll just refresh the data
  //   await fetchMessages();
  // };

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-white border rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Unified Inbox</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Manage messages from all channels ({filteredThreads.length} conversations)
        </p>
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search messages or leads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Channel Filter */}
          <div className="flex items-center space-x-2">
            <FunnelIcon className="h-5 w-5 text-gray-400" />
            <select
              value={selectedChannel}
              onChange={(e) => setSelectedChannel(e.target.value as ChannelType)}
              className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Channels</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
              <option value="sms">SMS</option>
              <option value="webchat">Web Chat</option>
              <option value="email">Email</option>
            </select>
          </div>

          {/* Direction Filter */}
          <div className="flex items-center space-x-2">
            <select
              value={selectedDirection}
              onChange={(e) => setSelectedDirection(e.target.value as MessageDirection)}
              className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Messages</option>
              <option value="inbound">Inbound</option>
              <option value="outbound">Outbound</option>
            </select>
          </div>
        </div>
      </div>

      {/* Message Threads */}
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl border border-gray-100 dark:border-gray-700">
        {filteredThreads.length === 0 ? (
          <div className="text-center py-12">
            <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No messages found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchQuery || selectedChannel !== 'all' || selectedDirection !== 'all'
                ? 'Try adjusting your filters to see more messages.'
                : 'Your inbox is empty. New messages will appear here.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-600">
            {filteredThreads.map((thread) => (
              <div
                key={thread.leadId}
                className={`p-6 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-all duration-200 group ${
                  selectedThread === thread.leadId ? 'bg-blue-50 dark:bg-blue-900/30 border-l-4 border-l-blue-500' : ''
                } ${thread.unreadCount > 0 && selectedThread !== thread.leadId ? 'border-l-4 border-l-green-500 bg-green-50/30 dark:bg-green-900/20' : ''}`}
                onClick={() => setSelectedThread(selectedThread === thread.leadId ? null : thread.leadId)}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    {getChannelIcon(thread.lastMessage.channel.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {thread.lead?.name || 'Unknown Lead'}
                        </p>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {thread.lastMessage.channel.platform}
                        </span>
                        {thread.unreadCount > 0 && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {thread.unreadCount} unread
                          </span>
                        )}
                      </div>
                      <div className="text-right text-sm text-gray-500 dark:text-gray-400">
                        {new Date(thread.lastMessage.timestamp).toLocaleString()}
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                      {thread.lastMessage.content}
                    </p>
                    <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full ${
                        thread.lastMessage.direction === 'inbound' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {thread.lastMessage.direction === 'inbound' ? 'Received' : 'Sent'}
                      </span>
                      <span>{thread.messages.length} messages</span>
                    </div>
                  </div>
                </div>

                {/* Expanded Thread View */}
                {selectedThread === thread.leadId && (
                  <div className="mt-4 border-t pt-4">
                    <div className="space-y-4">
                      {/* Messages in thread */}
                      <div className="max-h-64 overflow-y-auto space-y-3">
                        {thread.messages
                          .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                          .map((message) => (
                            <div
                              key={message.id}
                              className={`flex ${message.direction === 'inbound' ? 'justify-start' : 'justify-end'}`}
                            >
                              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                message.direction === 'inbound'
                                  ? 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white'
                                  : 'bg-blue-500 text-white'
                              }`}>
                                <p className="text-sm">{message.content}</p>
                                <p className={`text-xs mt-1 ${
                                  message.direction === 'inbound' ? 'text-gray-500 dark:text-gray-400' : 'text-blue-100'
                                }`}>
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          ))}
                      </div>

                      {/* Reply Box */}
                      <div className="border-t pt-4">
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            placeholder="Type your reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendReply(thread);
                              }
                            }}
                            className="flex-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
                            disabled={replying}
                          />
                          <button
                            onClick={() => handleSendReply(thread)}
                            disabled={replying || !replyText.trim()}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {replying ? (
                              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                            ) : (
                              <PaperAirplaneIcon className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                          {/* n8n integration comment */}
                          {/* Replies are automatically forwarded to the appropriate channel via n8n workflow */}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
