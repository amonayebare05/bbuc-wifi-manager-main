import { useState, useEffect } from 'react';
import { 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Clock,
  Search,
  Filter
} from 'lucide-react';
import { 
  getIntrusionLogs,
  resolveIntrusionLog,
  IntrusionLog
} from '@/lib/localStorage';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

const IntrusionsPage = () => {
  const [logs, setLogs] = useState<IntrusionLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLogs(getIntrusionLogs());
  };

  const handleResolve = (id: string) => {
    resolveIntrusionLog(id);
    toast.success('Security alert marked as resolved');
    loadData();
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.sourceIP.includes(searchTerm) ||
                         log.sourceMac.includes(searchTerm);
    const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'resolved' && log.resolved) ||
                         (filterStatus === 'active' && !log.resolved);
    return matchesSearch && matchesSeverity && matchesStatus;
  });

  const stats = {
    total: logs.length,
    active: logs.filter(l => !l.resolved).length,
    critical: logs.filter(l => l.severity === 'critical' && !l.resolved).length,
    high: logs.filter(l => l.severity === 'high' && !l.resolved).length,
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'badge-blocked animate-pulse';
      case 'high':
        return 'badge-blocked';
      case 'medium':
        return 'badge-warning';
      case 'low':
        return 'badge-offline';
      default:
        return 'badge-offline';
    }
  };

  const getTypeLabel = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="w-7 h-7 text-primary" />
          Intrusion Detection
        </h1>
        <p className="text-muted-foreground">Monitor and respond to security threats</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted">
              <Shield className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Alerts</p>
            </div>
          </div>
        </div>
        <div className="stat-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-400/10">
              <AlertTriangle className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.active}</p>
              <p className="text-xs text-muted-foreground">Active Alerts</p>
            </div>
          </div>
        </div>
        <div className="stat-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-red-400/10">
              <AlertTriangle className="w-5 h-5 text-red-400 animate-pulse" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.critical}</p>
              <p className="text-xs text-muted-foreground">Critical</p>
            </div>
          </div>
        </div>
        <div className="stat-card p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-orange-400/10">
              <AlertTriangle className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats.high}</p>
              <p className="text-xs text-muted-foreground">High Priority</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by description, IP, or MAC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-muted/50"
          />
        </div>
        <Select value={filterSeverity} onValueChange={setFilterSeverity}>
          <SelectTrigger className="w-40 bg-muted/50">
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severity</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40 bg-muted/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Logs List */}
      <div className="space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground glass-card rounded-xl">
            <Shield className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No security alerts found</p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div 
              key={log.id} 
              className={`glass-card rounded-xl p-4 transition-all ${
                !log.resolved ? 'border-l-4 border-l-red-500' : ''
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                {/* Severity & Type */}
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getSeverityBadge(log.severity)}`}>
                    {log.severity}
                  </span>
                  <span className="text-sm font-medium">{getTypeLabel(log.type)}</span>
                </div>

                {/* Description */}
                <div className="flex-1">
                  <p className="text-sm">{log.description}</p>
                  <div className="flex flex-wrap gap-4 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                    <span className="font-mono">IP: {log.sourceIP}</span>
                    <span className="font-mono">MAC: {log.sourceMac}</span>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex items-center gap-3">
                  {log.resolved ? (
                    <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs badge-online">
                      <CheckCircle className="w-3 h-3" />
                      Resolved
                    </span>
                  ) : (
                    <button
                      onClick={() => handleResolve(log.id)}
                      className="action-btn action-btn-primary flex items-center gap-1"
                    >
                      <CheckCircle className="w-3 h-3" />
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Legend */}
      <div className="glass-card rounded-xl p-4">
        <h3 className="font-semibold mb-3">Severity Levels</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs badge-blocked font-bold">CRITICAL</span>
            <span className="text-sm text-muted-foreground">Immediate action required</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs badge-blocked font-bold">HIGH</span>
            <span className="text-sm text-muted-foreground">Urgent attention needed</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs badge-warning font-bold">MEDIUM</span>
            <span className="text-sm text-muted-foreground">Should be investigated</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-xs badge-offline font-bold">LOW</span>
            <span className="text-sm text-muted-foreground">Monitor for patterns</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntrusionsPage;
