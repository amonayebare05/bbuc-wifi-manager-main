import { useEffect, useState } from 'react';
import { 
  Users, 
  Laptop, 
  Radio, 
  Wifi, 
  AlertTriangle, 
  TrendingUp,
  Activity,
  Shield
} from 'lucide-react';
import { 
  getUsers, 
  getDevices, 
  getAccessPoints, 
  getBandwidthLogs,
  getIntrusionLogs,
  initializeSampleData,
  NetworkUser,
  Device,
  AccessPoint,
  BandwidthLog,
  IntrusionLog
} from '@/lib/localStorage';
import { 
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

const Dashboard = () => {
  const [users, setUsers] = useState<NetworkUser[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [accessPoints, setAccessPoints] = useState<AccessPoint[]>([]);
  const [bandwidthLogs, setBandwidthLogs] = useState<BandwidthLog[]>([]);
  const [intrusionLogs, setIntrusionLogs] = useState<IntrusionLog[]>([]);

  useEffect(() => {
    initializeSampleData();
    setUsers(getUsers());
    setDevices(getDevices());
    setAccessPoints(getAccessPoints());
    setBandwidthLogs(getBandwidthLogs());
    setIntrusionLogs(getIntrusionLogs());
  }, []);

  const onlineUsers = users.filter(u => u.status === 'online').length;
  const onlineDevices = devices.filter(d => d.status === 'online').length;
  const onlineAPs = accessPoints.filter(ap => ap.status === 'online').length;
  const unresolvedIntrusions = intrusionLogs.filter(i => !i.resolved).length;

  const stats = [
    { 
      label: 'Online Users', 
      value: onlineUsers, 
      total: users.length, 
      icon: Users, 
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
      borderColor: 'border-green-400/20'
    },
    { 
      label: 'Active Devices', 
      value: onlineDevices, 
      total: devices.length, 
      icon: Laptop, 
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
      borderColor: 'border-blue-400/20'
    },
    { 
      label: 'Access Points', 
      value: onlineAPs, 
      total: accessPoints.length, 
      icon: Radio, 
      color: 'text-primary',
      bgColor: 'bg-primary/10',
      borderColor: 'border-primary/20'
    },
    { 
      label: 'Security Alerts', 
      value: unresolvedIntrusions, 
      total: intrusionLogs.length, 
      icon: Shield, 
      color: unresolvedIntrusions > 0 ? 'text-red-400' : 'text-green-400',
      bgColor: unresolvedIntrusions > 0 ? 'bg-red-400/10' : 'bg-green-400/10',
      borderColor: unresolvedIntrusions > 0 ? 'border-red-400/20' : 'border-green-400/20'
    },
  ];

  // Bandwidth Chart Data
  const bandwidthChartData = {
    labels: bandwidthLogs.slice(-12).map(log => {
      const date = new Date(log.timestamp);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }),
    datasets: [
      {
        label: 'Download (Mbps)',
        data: bandwidthLogs.slice(-12).map(log => log.download),
        borderColor: 'hsl(174, 72%, 46%)',
        backgroundColor: 'hsla(174, 72%, 46%, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Upload (Mbps)',
        data: bandwidthLogs.slice(-12).map(log => log.upload),
        borderColor: 'hsl(217, 91%, 60%)',
        backgroundColor: 'hsla(217, 91%, 60%, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const bandwidthChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'hsl(215, 20%, 55%)',
        },
      },
    },
    scales: {
      x: {
        grid: {
          color: 'hsla(222, 47%, 16%, 0.5)',
        },
        ticks: {
          color: 'hsl(215, 20%, 55%)',
        },
      },
      y: {
        grid: {
          color: 'hsla(222, 47%, 16%, 0.5)',
        },
        ticks: {
          color: 'hsl(215, 20%, 55%)',
        },
      },
    },
  };

  // User Distribution Chart
  const userDistributionData = {
    labels: ['Students', 'Lecturers', 'Staff'],
    datasets: [
      {
        data: [
          users.filter(u => u.role === 'student').length,
          users.filter(u => u.role === 'lecturer').length,
          users.filter(u => u.role === 'staff').length,
        ],
        backgroundColor: [
          'hsl(174, 72%, 46%)',
          'hsl(217, 91%, 60%)',
          'hsl(38, 92%, 50%)',
        ],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: 'hsl(215, 20%, 55%)',
          padding: 20,
        },
      },
    },
  };

  // Recent Intrusions
  const recentIntrusions = intrusionLogs.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-muted-foreground">Real-time network monitoring and statistics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
                <p className="text-3xl font-bold mt-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">of {stat.total} total</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor} border ${stat.borderColor}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bandwidth Chart */}
        <div className="lg:col-span-2 chart-container">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Bandwidth Usage
            </h2>
            <span className="text-xs text-muted-foreground">Last 6 hours</span>
          </div>
          <div className="h-64">
            <Line data={bandwidthChartData} options={bandwidthChartOptions} />
          </div>
        </div>

        {/* User Distribution */}
        <div className="chart-container">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-primary" />
            User Distribution
          </h2>
          <div className="h-64">
            <Doughnut data={userDistributionData} options={doughnutOptions} />
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Access Points Status */}
        <div className="glass-card rounded-xl p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <Radio className="w-5 h-5 text-primary" />
            Access Points Status
          </h2>
          <div className="space-y-3">
            {accessPoints.slice(0, 5).map((ap) => (
              <div 
                key={ap.id} 
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`status-dot ${ap.status === 'online' ? 'status-online' : ap.status === 'maintenance' ? 'status-warning' : 'status-offline'}`} />
                  <div>
                    <p className="font-medium text-sm">{ap.name}</p>
                    <p className="text-xs text-muted-foreground">{ap.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{ap.connectedDevices}/{ap.maxCapacity}</p>
                  <p className="text-xs text-muted-foreground">devices</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Intrusions */}
        <div className="glass-card rounded-xl p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-primary" />
            Recent Security Alerts
          </h2>
          <div className="space-y-3">
            {recentIntrusions.length === 0 ? (
              <p className="text-muted-foreground text-sm text-center py-8">No security alerts</p>
            ) : (
              recentIntrusions.map((intrusion) => (
                <div 
                  key={intrusion.id} 
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className={`mt-1 px-2 py-0.5 rounded text-xs font-medium ${
                    intrusion.severity === 'critical' ? 'badge-blocked' :
                    intrusion.severity === 'high' ? 'badge-blocked' :
                    intrusion.severity === 'medium' ? 'badge-warning' :
                    'badge-offline'
                  }`}>
                    {intrusion.severity.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{intrusion.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</p>
                    <p className="text-xs text-muted-foreground truncate">{intrusion.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(intrusion.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className={`px-2 py-0.5 rounded text-xs ${intrusion.resolved ? 'badge-online' : 'badge-warning'}`}>
                    {intrusion.resolved ? 'Resolved' : 'Active'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
