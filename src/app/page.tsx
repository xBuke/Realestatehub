import KPIs from '@/components/KPIs';
import DashboardCharts from '@/components/DashboardCharts';

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Welcome to your HomeLeadHub dashboard
        </p>
      </div>

      <KPIs />
      <DashboardCharts />
    </div>
  );
}