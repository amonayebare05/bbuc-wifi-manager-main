import { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Download,
  Upload,
  Users,
  Clock
} from 'lucide-react';
import { 
  getBandwidthLogs,
  getUsers,
  getDevices,
  getAccessPoints,
  BandwidthLog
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
  Filler
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const BandwidthPage = () => {
  const [bandwidthLogs, setBandwidthLogs] = useState<BandwidthLog[]>([]);
  const [timeRange, setTimeRange] = useState('24h');
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalDevices, setTotalDevices] = useState(0);
  const [totalAPs, setTotalAPs] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setBandwidthLogs(getBandwidthLogs());
    setTotalUsers(getUsers().filter(u => u.status === 'online').length);
    setTotalDevices(getDevices().filter(d => d.status === 'online').length);
    setTotalAPs(getAccessPoints().filter(ap => ap.status === 'online').length);
  };

  // Calculate stats
  const latestLogs = bandwidthLogs.slice(-12);
  const avgDownload = latestLogs.length > 0 
    ? latestLogs.reduce((acc, log) => acc + log.download, 0) / latestLogs.length 
    : 0;
  const avgUpload = latestLogs.length > 0 
    ? latestLogs.reduce((acc, log) => acc + log.upload, 0) / latestLogs.length 
    : 0;
  const peakDownload = Math.max(...bandwidthLogs.map(log => log.download), 0);
  const peakUpload = Math.max(...bandwidthLogs.map(log => log.upload), 0);
  const avgUsers = latestLogs.length > 0
    ? Math.round(latestLogs.reduce((acc, log) => acc + log.activeUsers, 0) / latestLogs.length)
    : 0;

  // Get data based on time range
  const getFilteredLogs = () => {
    switch (timeRange) {
      case '6h':
        return bandwidthLogs.slice(-12);
      case '12h':
        return bandwidthLogs.slice(-24);
      case '24h':
      default:
        return bandwidthLogs;
    }
  };

  const filteredLogs = getFilteredLogs();

  // Bandwidth Chart Data
  const bandwidthChartData = {
    labels: filteredLogs.map(log => {
      const date = new Date(log.timestamp);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }),
    datasets: [
      {
        label: 'Download (Mbps)',
        data: filteredLogs.map(log => log.download),
        borderColor: 'hsl(174, 72%, 46%)',
        backgroundColor: 'hsla(174, 72%, 46%, 0.2)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      },
      {
        label: 'Upload (Mbps)',
        data: filteredLogs.map(log => log.upload),
        borderColor: 'hsl(217, 91%, 60%)',
        backgroundColor: 'hsla(217, 91%, 60%, 0.2)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      },
    ],
  };

  // Active Users Chart Data
  const usersChartData = {
    labels: filteredLogs.map(log => {
      const date = new Date(log.timestamp);
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }),
    datasets: [
      {
        label: 'Active Users',
        data: filteredLogs.map(log => log.activeUsers),
        backgroundColor: 'hsl(38, 92%, 50%)',
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: 'hsl(215, 20%, 55%)',
          usePointStyle: true,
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
          maxRotation: 45,
          minRotation: 45,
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

  const stats = [
    {
      label: 'Avg Download',
      value: `${avgDownload.toFixed(1)} Mbps`,
      icon: Download,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Avg Upload',
      value: `${avgUpload.toFixed(1)} Mbps`,
      icon: Upload,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/10',
    },
    {
      label: 'Peak Download',
      value: `${peakDownload.toFixed(1)} Mbps`,
      icon: TrendingUp,
      color: 'text-green-400',
      bgColor: 'bg-green-400/10',
    },
    {
      label: 'Peak Upload',
      value: `${peakUpload.toFixed(1)} Mbps`,
      icon: TrendingUp,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-400/10',
    },
    {
      label: 'Avg Active Users',
      value: avgUsers.toString(),
      icon: Users,
      color: 'text-purple-400',
      bgColor: 'bg-purple-400/10',
    },
    {
      label: 'Online APs',
      value: totalAPs.toString(),
      icon: Clock,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-primary" />
            Bandwidth Analytics
          </h1>
          <p className="text-muted-foreground">Monitor network bandwidth usage and trends</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40 bg-muted/50">
            <SelectValue placeholder="Time Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="6h">Last 6 Hours</SelectItem>
            <SelectItem value="12h">Last 12 Hours</SelectItem>
            <SelectItem value="24h">Last 24 Hours</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="stat-card p-4">
            <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Main Bandwidth Chart */}
      <div className="chart-container">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Bandwidth Usage Over Time
          </h2>
        </div>
        <div className="h-80">
          <Line data={bandwidthChartData} options={chartOptions} />
        </div>
      </div>

      {/* Active Users Chart */}
      <div className="chart-container">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Active Users Over Time
          </h2>
        </div>
        <div className="h-64">
          <Bar data={usersChartData} options={chartOptions} />
        </div>
      </div>

      {/* Real-time Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Current Usage */}
        <div className="glass-card rounded-xl p-5">
          <h2 className="font-semibold mb-4">Current Network Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-primary" />
                <span>Current Download</span>
              </div>
              <span className="font-bold text-lg">
                {bandwidthLogs.length > 0 ? bandwidthLogs[bandwidthLogs.length - 1].download.toFixed(1) : 0} Mbps
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <Upload className="w-5 h-5 text-blue-400" />
                <span>Current Upload</span>
              </div>
              <span className="font-bold text-lg">
                {bandwidthLogs.length > 0 ? bandwidthLogs[bandwidthLogs.length - 1].upload.toFixed(1) : 0} Mbps
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-yellow-400" />
                <span>Active Users Now</span>
              </div>
              <span className="font-bold text-lg">{totalUsers}</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span>Active Devices</span>
              </div>
              <span className="font-bold text-lg">{totalDevices}</span>
            </div>
          </div>
        </div>

        {/* Usage Summary */}
        <div className="glass-card rounded-xl p-5">
          <h2 className="font-semibold mb-4">Usage Summary</h2>
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-gradient-to-r from-primary/20 to-primary/5 border border-primary/20">
              <p className="text-sm text-muted-foreground">Total Bandwidth Used (24h)</p>
              <p className="text-3xl font-bold gradient-text mt-1">
                {((avgDownload + avgUpload) * 24 * 60 / 1024).toFixed(2)} TB
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Download (24h)</p>
                <p className="text-xl font-bold text-primary">
                  {(avgDownload * 24 * 60 / 1024).toFixed(2)} TB
                </p>
              </div>
              <div className="p-3 rounded-lg bg-muted/30">
                <p className="text-xs text-muted-foreground">Upload (24h)</p>
                <p className="text-xl font-bold text-blue-400">
                  {(avgUpload * 24 * 60 / 1024).toFixed(2)} TB
                </p>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-muted/30">
              <p className="text-xs text-muted-foreground">Network Efficiency</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-primary to-blue-400"
                    style={{ width: `${Math.min(((avgDownload + avgUpload) / 500) * 100, 100)}%` }}
                  />
                </div>
                <span className="text-sm font-medium">
                  {Math.min(((avgDownload + avgUpload) / 500) * 100, 100).toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BandwidthPage;
