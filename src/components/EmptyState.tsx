'use client';

import { useI18n } from '@/contexts/I18nContext';
import { 
  UserGroupIcon, 
  ChatBubbleLeftRightIcon, 
  CalendarIcon,
  PlusIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';

interface EmptyStateProps {
  type: 'leads' | 'messages' | 'bookings' | 'notifications';
  onAction?: () => void;
  actionLabel?: string;
  className?: string;
}

export default function EmptyState({ 
  type, 
  onAction, 
  actionLabel,
  className = '' 
}: EmptyStateProps) {
  const { t } = useI18n();

  const getConfig = () => {
    switch (type) {
      case 'leads':
        return {
          icon: UserGroupIcon,
          title: t('leads.no_leads'),
          description: t('leads.no_leads_description'),
          actionLabel: actionLabel || 'Add First Lead',
          actionIcon: PlusIcon
        };
      case 'messages':
        return {
          icon: ChatBubbleLeftRightIcon,
          title: t('lead_details.no_messages'),
          description: 'No messages found for this lead. Start a conversation to engage with your potential customer.',
          actionLabel: actionLabel || 'Send Message',
          actionIcon: ChatBubbleLeftRightIcon
        };
      case 'bookings':
        return {
          icon: CalendarIcon,
          title: t('lead_details.no_bookings'),
          description: 'No bookings scheduled for this lead. Create a viewing appointment to move the lead forward.',
          actionLabel: actionLabel || 'Schedule Viewing',
          actionIcon: CalendarIcon
        };
      case 'notifications':
        return {
          icon: ArrowPathIcon,
          title: 'No notifications',
          description: 'You\'re all caught up! No new notifications at the moment.',
          actionLabel: actionLabel || 'Refresh',
          actionIcon: ArrowPathIcon
        };
      default:
        return {
          icon: UserGroupIcon,
          title: 'No data found',
          description: 'No data available at the moment.',
          actionLabel: actionLabel || 'Refresh',
          actionIcon: ArrowPathIcon
        };
    }
  };

  const config = getConfig();
  const IconComponent = config.icon;
  const ActionIcon = config.actionIcon;

  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="mx-auto h-12 w-12 text-gray-400">
        <IconComponent className="h-12 w-12" />
      </div>
      <h3 className="mt-2 text-sm font-medium text-gray-900">
        {config.title}
      </h3>
      <p className="mt-1 text-sm text-gray-500">
        {config.description}
      </p>
      {onAction && (
        <div className="mt-6">
          <button
            onClick={onAction}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <ActionIcon className="h-4 w-4 mr-2" />
            {config.actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
