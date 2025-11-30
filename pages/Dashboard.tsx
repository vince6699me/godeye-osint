
import React from 'react';
import { Link } from 'react-router-dom';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Activity, Users, ShieldAlert, Globe, FileText, Plus } from 'lucide-react';

const dataActivity = [
  { name: 'Mon', count: 12 },
  { name: 'Tue', count: 19 },
  { name: 'Wed', count: 8 },
  { name: 'Thu', count: 24 },
  { name: 'Fri', count: 18 },
  { name: 'Sat', count: 6 },
  { name: 'Sun', count: 4 },
];

const dataCategories = [
  { name: 'Username', value: 45 },
  { name: 'Email', value: 25 },
  { name: 'Social', value: 20 },
  { name: 'Darkweb', value: 10 },
];

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#71717a'];

const StatCard = ({ icon: Icon, label, value, trend }: any) => (
  <div className="bg-surface p-6 rounded-lg border border-border">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-muted mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
      <div className="p-2 bg-zinc-800 rounded-md text-zinc-400">
        <Icon size={20} />
      </div>
    </div>
    <div className="mt-4 flex items-center text-xs">
      <span className={trend > 0 ? "text-emerald-400" : "text-red-400"}>
        {trend > 0 ? '+' : ''}{trend}%
      </span>
      <span className="text-muted ml-2">from last week</span>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} label="Targets Profiling" value="1,284" trend={12} />
        <StatCard icon={Activity} label="Active Scans" value="24" trend={-5} />
        <StatCard icon={ShieldAlert} label="Vulnerabilities" value="89" trend={8} />
        <StatCard icon={Globe} label="Data Points" value="14.2M" trend={24} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Activity Chart */}
        <div className="lg:col-span-2 bg-surface p-6 rounded-lg border border-border min-w-0">
          <h3 className="text-lg font-semibold mb-6">Investigation Activity</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" stroke="#71717a" />
                <YAxis stroke="#71717a" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-surface p-6 rounded-lg border border-border min-w-0">
          <h3 className="text-lg font-semibold mb-6">Tool Usage Distribution</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataCategories}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dataCategories.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {dataCategories.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2 text-sm text-muted">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                <span>{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <div className="bg-surface rounded-lg border border-border overflow-hidden">
          <div className="p-6 border-b border-border">
            <h3 className="text-lg font-semibold">Recent High-Priority Alerts</h3>
          </div>
          <div className="divide-y divide-border">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between hover:bg-zinc-900/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-red-500/10 text-red-500 rounded">
                    <ShieldAlert size={18} />
                  </div>
                  <div>
                    <p className="font-medium text-zinc-200">New Data Leak Detected</p>
                    <p className="text-xs text-muted">Source: Pastebin • Target: user_admin_{i}</p>
                  </div>
                </div>
                <span className="text-xs text-muted">2h ago</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Reports Widget */}
        <div className="bg-surface rounded-lg border border-border overflow-hidden">
           <div className="p-6 border-b border-border flex items-center justify-between">
            <h3 className="text-lg font-semibold">Latest Reports</h3>
            <Link to="/reports" className="text-xs text-primary hover:underline">View All</Link>
          </div>
          <div className="p-6 text-center space-y-4">
             <div className="p-4 border border-dashed border-zinc-700 rounded-lg bg-zinc-900/30">
                <FileText className="mx-auto text-zinc-500 mb-2" size={32} />
                <h4 className="font-medium text-zinc-300">Active Session Report</h4>
                <p className="text-xs text-muted mb-4">Contains 2 evidence items</p>
                <Link 
                  to="/reports" 
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-md text-sm hover:bg-primary/20 transition-colors"
                >
                  <Plus size={16} />
                  Generate Analysis
                </Link>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
