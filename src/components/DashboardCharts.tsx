'use client';

import { useState, useEffect, useCallback } from 'react';
import { Lead, Booking } from '@/types';
import { useI18n } from '@/contexts/I18nContext';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface DashboardChartsProps {
  className?: string;
}

interface ChartData {
  leadsOverTime: Array<{ date: string; leads: number; qualified: number }>;
  leadsByStatus: Array<{ name: string; value: number; color: string }>;
  leadsByCity: Array<{ city: string; count: number }>;
  revenueOverTime: Array<{ month: string; revenue: number; bookings: number }>;
}

export default function DashboardCharts({ className = '' }: DashboardChartsProps) {
  const { t } = useI18n();
  const [chartData, setChartData] = useState<ChartData>({
    leadsOverTime: [],
    leadsByStatus: [],
    leadsByCity: [],
    revenueOverTime: []
  });
  const [loading, setLoading] = useState(true);

  // Fetch and process data for charts
  const fetchChartData = useCallback(async () => {
    try {
      setLoading(true);
      
      const [leadsResponse, bookingsResponse] = await Promise.all([
        fetch('/api/leads').then(res => res.json()),
        fetch('/api/bookings').then(res => res.json())
      ]);

      const leads: Lead[] = leadsResponse;
      const bookings: Booking[] = bookingsResponse;

      // Process leads over time (last 7 days)
      const leadsOverTime = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        
        const dayLeads = leads.filter(lead => 
          new Date(lead.createdAt).toISOString().split('T')[0] === dateStr
        );
        
        leadsOverTime.push({
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          leads: dayLeads.length,
          qualified: dayLeads.filter(lead => lead.status === 'qualified').length
        });
      }

      // Process leads by status
      const statusCounts = leads.reduce((acc, lead) => {
        acc[lead.status] = (acc[lead.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const statusColors = {
        new: '#3B82F6',
        contacted: '#F59E0B',
        qualified: '#10B981',
        viewing: '#8B5CF6',
        negotiating: '#F97316',
        closed: '#059669',
        lost: '#EF4444'
      };

      const leadsByStatus = Object.entries(statusCounts).map(([status, count]) => ({
        name: t(`status.${status}`),
        value: count,
        color: statusColors[status as keyof typeof statusColors] || '#6B7280'
      }));

      // Process leads by city
      const cityCounts = leads.reduce((acc, lead) => {
        acc[lead.city] = (acc[lead.city] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const leadsByCity = Object.entries(cityCounts)
        .map(([city, count]) => ({ city, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5); // Top 5 cities

      // Process revenue over time (last 6 months)
      const revenueOverTime = [];
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthStr = date.toISOString().slice(0, 7); // YYYY-MM format
        
        const monthBookings = bookings.filter(booking => 
          booking.scheduledAt.startsWith(monthStr) && booking.status === 'completed'
        );
        
        revenueOverTime.push({
          month: date.toLocaleDateString('en-US', { month: 'short' }),
          revenue: monthBookings.length * 15000, // €15k per closed deal
          bookings: monthBookings.length
        });
      }

      setChartData({
        leadsOverTime,
        leadsByStatus,
        leadsByCity,
        revenueOverTime
      });
    } catch (error) {
      console.error('Error fetching chart data:', error);
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchChartData();
  }, [fetchChartData]);

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 animate-pulse">
              <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-1/3 mb-4"></div>
              <div className="h-64 bg-gray-200 dark:bg-gray-600 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads Over Time */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('dashboard.charts.leads_over_time')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={chartData.leadsOverTime}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
              />
              <YAxis 
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgb(31 41 55)',
                  border: '1px solid rgb(75 85 99)',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="leads"
                stackId="1"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.6}
                name={t('dashboard.charts.total_leads')}
              />
              <Area
                type="monotone"
                dataKey="qualified"
                stackId="2"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.8}
                name={t('dashboard.charts.qualified_leads')}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Leads by Status */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('dashboard.charts.leads_by_status')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData.leadsByStatus}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.leadsByStatus.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgb(31 41 55)',
                  border: '1px solid rgb(75 85 99)',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue Over Time */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('dashboard.charts.revenue_over_time')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData.revenueOverTime}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="month" 
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
              />
              <YAxis 
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
                tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgb(31 41 55)',
                  border: '1px solid rgb(75 85 99)',
                  borderRadius: '8px',
                  color: 'white'
                }}
                formatter={(value: number) => [`€${value.toLocaleString()}`, t('dashboard.charts.revenue')]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#8B5CF6"
                strokeWidth={3}
                dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                name={t('dashboard.charts.revenue')}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Leads by City */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('dashboard.charts.leads_by_city')}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData.leadsByCity}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="city" 
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
              />
              <YAxis 
                className="text-gray-600 dark:text-gray-400"
                fontSize={12}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgb(31 41 55)',
                  border: '1px solid rgb(75 85 99)',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
              <Bar 
                dataKey="count" 
                fill="#F59E0B"
                radius={[4, 4, 0, 0]}
                name={t('dashboard.charts.lead_count')}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
