'use client';

import { useState, useEffect, useMemo } from 'react';
import { Lead } from '@/types';
import { useI18n } from '@/contexts/I18nContext';
import RoleGuard from './RoleGuard';
import LeadDetailsDrawer from './LeadDetailsDrawer';
import LoadingSkeleton, { TableSkeleton } from './LoadingSkeleton';
import EmptyState from './EmptyState';
import Tooltip from './Tooltip';
import { 
  MagnifyingGlassIcon,
  ChevronUpIcon,
  ChevronDownIcon,
  EyeIcon,
  CalendarIcon,
  DocumentTextIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

interface LeadsTableProps {
  className?: string;
}

type SortField = 'name' | 'status' | 'priority' | 'city' | 'propertyType' | 'budget' | 'createdAt';
type SortDirection = 'asc' | 'desc';

interface LeadFilters {
  search: string;
  status: string;
  priority: string;
  city: string;
  propertyType: string;
}

export default function LeadsTable({ className = '' }: LeadsTableProps) {
  const { t } = useI18n();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [filters, setFilters] = useState<LeadFilters>({
    search: '',
    status: '',
    priority: '',
    city: '',
    propertyType: ''
  });
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [showLeadDrawer, setShowLeadDrawer] = useState(false);

  // Mock fetch function - replace with actual API calls
  const fetchLeads = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/leads');
      const data = await response.json();
      setLeads(data);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  // Get unique values for filter options
  const filterOptions = useMemo(() => {
    const statuses = [...new Set(leads.map(lead => lead.status))];
    const priorities = [...new Set(leads.map(lead => lead.priority))];
    const cities = [...new Set(leads.map(lead => lead.city))];
    const propertyTypes = [...new Set(leads.map(lead => lead.propertyType))];
    
    return { statuses, priorities, cities, propertyTypes };
  }, [leads]);

  // Filter and sort leads
  const filteredAndSortedLeads = useMemo(() => {
    const filtered = leads.filter(lead => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesName = lead.name.toLowerCase().includes(searchLower);
        const matchesEmail = lead.email.toLowerCase().includes(searchLower);
        const matchesPhone = lead.phone.includes(searchLower);
        const matchesNotes = lead.notes?.toLowerCase().includes(searchLower);
        if (!matchesName && !matchesEmail && !matchesPhone && !matchesNotes) return false;
      }
      
      // Status filter
      if (filters.status && lead.status !== filters.status) return false;
      
      // Priority filter
      if (filters.priority && lead.priority !== filters.priority) return false;
      
      // City filter
      if (filters.city && lead.city !== filters.city) return false;
      
      // Property type filter
      if (filters.propertyType && lead.propertyType !== filters.propertyType) return false;
      
      return true;
    });

    // Sort leads
    filtered.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;
      
      if (sortField === 'budget') {
        aValue = a.budget.min;
        bValue = b.budget.min;
      } else {
        aValue = a[sortField] as string | number;
        bValue = b[sortField] as string | number;
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [leads, filters, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleQualifyLead = async (lead: Lead) => {
    try {
      // This would typically update the lead status via API
      console.log('Qualifying lead:', lead.id);
      // await fetch(`/api/leads/${lead.id}`, { method: 'PATCH', body: JSON.stringify({ status: 'qualified' }) });
    } catch (error) {
      console.error('Error qualifying lead:', error);
    }
  };

  const handleBookViewing = (lead: Lead) => {
    setSelectedLead(lead);
    setShowLeadDrawer(true);
    // This would typically open a booking form or redirect to booking page
    console.log('Booking viewing for lead:', lead.id);
  };

  const handleAddNote = (lead: Lead) => {
    setSelectedLead(lead);
    setShowLeadDrawer(true);
    // This would typically open a note editor
    console.log('Adding note for lead:', lead.id);
  };

  const handleOpenLead = (lead: Lead) => {
    setSelectedLead(lead);
    setShowLeadDrawer(true);
    // This would typically open a detailed lead view
    console.log('Opening lead:', lead.id);
  };

  const handleUpdateLead = async (leadId: string, updates: Partial<Lead>) => {
    try {
      // Update lead in local state
      setLeads(prevLeads => 
        prevLeads.map(lead => 
          lead.id === leadId ? { ...lead, ...updates } : lead
        )
      );
      
      // Update selected lead if it's the same
      if (selectedLead && selectedLead.id === leadId) {
        setSelectedLead(prev => prev ? { ...prev, ...updates } : null);
      }
      
      // Here you would typically make an API call to update the lead
      console.log('Updating lead:', leadId, updates);
    } catch (error) {
      console.error('Error updating lead:', error);
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) {
      return <ChevronUpIcon className="h-4 w-4 text-gray-400" />;
    }
    return sortDirection === 'asc' ? 
      <ChevronUpIcon className="h-4 w-4 text-blue-500" /> : 
      <ChevronDownIcon className="h-4 w-4 text-blue-500" />;
  };

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div>
          <LoadingSkeleton className="h-8 w-1/4 mb-4" />
          <LoadingSkeleton className="h-4 w-1/2" />
        </div>
        <TableSkeleton rows={5} />
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('leads.title')}</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {t('leads.subtitle')} ({filteredAndSortedLeads.length} of {leads.length} total)
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 border border-gray-100 dark:border-gray-700">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {/* Search */}
          <div className="lg:col-span-2">
            <div className="relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={t('leads.search_placeholder')}
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">{t('leads.all_statuses')}</option>
              {filterOptions.statuses.map(status => (
                <option key={status} value={status}>
                  {t(`status.${status}`)}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={filters.priority}
              onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">{t('leads.all_priorities')}</option>
              {filterOptions.priorities.map(priority => (
                <option key={priority} value={priority}>
                  {t(`priority.${priority}`)}
                </option>
              ))}
            </select>
          </div>

          {/* City Filter */}
          <div>
            <select
              value={filters.city}
              onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value }))}
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">{t('leads.all_cities')}</option>
              {filterOptions.cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          {/* Property Type Filter */}
          <div>
            <select
              value={filters.propertyType}
              onChange={(e) => setFilters(prev => ({ ...prev, propertyType: e.target.value }))}
              className="w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-md px-3 py-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">{t('leads.all_types')}</option>
              {filterOptions.propertyTypes.map(type => (
                <option key={type} value={type}>
                  {t(`property_types.${type}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
        {filteredAndSortedLeads.length === 0 ? (
          <EmptyState 
            type="leads" 
            onAction={() => {
              // n8n: This would trigger a "Add Lead" workflow
              console.log('Add lead action triggered');
            }}
            actionLabel="Add First Lead"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th 
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('name')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{t('leads.lead')}</span>
                      <SortIcon field="name" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('status')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{t('leads.status')}</span>
                      <SortIcon field="status" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('priority')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{t('leads.priority')}</span>
                      <SortIcon field="priority" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('city')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{t('leads.location')}</span>
                      <SortIcon field="city" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('propertyType')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{t('leads.property_type')}</span>
                      <SortIcon field="propertyType" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('budget')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{t('leads.budget')}</span>
                      <SortIcon field="budget" />
                    </div>
                  </th>
                  <th 
                    className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
                    onClick={() => handleSort('createdAt')}
                  >
                    <div className="flex items-center space-x-1">
                      <span>{t('leads.created')}</span>
                      <SortIcon field="createdAt" />
                    </div>
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {t('leads.actions')}
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-600">
                {filteredAndSortedLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 group">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">{lead.name}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{lead.email}</div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">{lead.phone}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(lead.status)}`}>
                        {t(`status.${lead.status}`)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(lead.priority)}`}>
                        {t(`priority.${lead.priority}`)}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {lead.city}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {t(`property_types.${lead.propertyType}`)}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      €{lead.budget.min.toLocaleString()} - €{lead.budget.max.toLocaleString()}
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <Tooltip content={t('leads.view_lead')}>
                          <button
                            onClick={() => handleOpenLead(lead)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            <EyeIcon className="h-4 w-4" />
                          </button>
                        </Tooltip>
                        <RoleGuard allowedRoles={['admin']}>
                          <Tooltip content={`${t('leads.qualify_lead')} (Admin only)`}>
                            <button
                              onClick={() => handleQualifyLead(lead)}
                              className="text-green-600 hover:text-green-900 disabled:opacity-50 disabled:cursor-not-allowed"
                              disabled={lead.status === 'qualified' || lead.status === 'closed'}
                            >
                              <CheckIcon className="h-4 w-4" />
                            </button>
                          </Tooltip>
                        </RoleGuard>
                        <Tooltip content={`${t('leads.book_viewing')} (Mock - would open booking form)`}>
                          <button
                            onClick={() => handleBookViewing(lead)}
                            className="text-purple-600 hover:text-purple-900"
                          >
                            <CalendarIcon className="h-4 w-4" />
                          </button>
                        </Tooltip>
                        <Tooltip content={`${t('leads.add_note')} (Mock - would open note editor)`}>
                          <button
                            onClick={() => handleAddNote(lead)}
                            className="text-gray-600 hover:text-gray-900"
                          >
                            <DocumentTextIcon className="h-4 w-4" />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead Details Drawer */}
      <LeadDetailsDrawer
        isOpen={showLeadDrawer}
        onClose={() => setShowLeadDrawer(false)}
        lead={selectedLead}
        onUpdateLead={handleUpdateLead}
      />
    </div>
  );
}
