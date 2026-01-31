import { useState, useEffect } from 'react';
import { 
  Radio, 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  Wifi,
  WifiOff,
  Settings,
  Signal,
  Users
} from 'lucide-react';
import { 
  getAccessPoints, 
  addAccessPoint, 
  updateAccessPoint, 
  deleteAccessPoint,
  AccessPoint
} from '@/lib/localStorage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';

const AccessPointsPage = () => {
  const [accessPoints, setAccessPoints] = useState<AccessPoint[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAP, setEditingAP] = useState<AccessPoint | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    macAddress: '',
    ipAddress: '',
    status: 'offline' as 'online' | 'offline' | 'maintenance',
    maxCapacity: 50,
    signalStrength: 80,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setAccessPoints(getAccessPoints());
  };

  const resetForm = () => {
    setFormData({
      name: '',
      location: '',
      macAddress: '',
      ipAddress: '',
      status: 'offline',
      maxCapacity: 50,
      signalStrength: 80,
    });
    setEditingAP(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (ap: AccessPoint) => {
    setEditingAP(ap);
    setFormData({
      name: ap.name,
      location: ap.location,
      macAddress: ap.macAddress,
      ipAddress: ap.ipAddress,
      status: ap.status,
      maxCapacity: ap.maxCapacity,
      signalStrength: ap.signalStrength,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.location.trim()) {
      toast.error('Name and location are required');
      return;
    }

    if (editingAP) {
      updateAccessPoint(editingAP.id, formData);
      toast.success('Access Point updated successfully');
    } else {
      addAccessPoint({
        ...formData,
        connectedDevices: 0,
        bandwidthUsage: 0,
      });
      toast.success('Access Point added successfully');
    }

    setIsModalOpen(false);
    resetForm();
    loadData();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this access point?')) {
      deleteAccessPoint(id);
      toast.success('Access Point deleted successfully');
      loadData();
    }
  };

  const handleStatusChange = (ap: AccessPoint, newStatus: 'online' | 'offline' | 'maintenance') => {
    updateAccessPoint(ap.id, { 
      status: newStatus,
      connectedDevices: newStatus === 'maintenance' || newStatus === 'offline' ? 0 : ap.connectedDevices,
      signalStrength: newStatus === 'maintenance' || newStatus === 'offline' ? 0 : ap.signalStrength,
    });
    toast.success(`Access Point ${newStatus === 'maintenance' ? 'set to maintenance' : newStatus === 'online' ? 'brought online' : 'set offline'}`);
    loadData();
  };

  const filteredAPs = accessPoints.filter(ap => {
    const matchesSearch = ap.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ap.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || ap.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getSignalColor = (strength: number) => {
    if (strength >= 80) return 'text-green-400';
    if (strength >= 50) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getCapacityColor = (current: number, max: number) => {
    const percentage = (current / max) * 100;
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 70) return 'bg-yellow-500';
    return 'bg-primary';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Radio className="w-7 h-7 text-primary" />
            Access Points
          </h1>
          <p className="text-muted-foreground">Monitor and manage WiFi zones</p>
        </div>
        <Button onClick={openAddModal} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Add Access Point
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-muted/50"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40 bg-muted/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="online">Online</SelectItem>
            <SelectItem value="offline">Offline</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Access Points Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAPs.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No access points found
          </div>
        ) : (
          filteredAPs.map((ap) => (
            <div key={ap.id} className="stat-card p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${
                    ap.status === 'online' ? 'bg-green-400/10 border border-green-400/20' :
                    ap.status === 'maintenance' ? 'bg-yellow-400/10 border border-yellow-400/20' :
                    'bg-muted border border-border'
                  }`}>
                    {ap.status === 'online' ? (
                      <div className="relative">
                        <Wifi className="w-6 h-6 text-green-400" />
                        <div className="absolute inset-0 signal-wave" />
                      </div>
                    ) : ap.status === 'maintenance' ? (
                      <Settings className="w-6 h-6 text-yellow-400 animate-spin" style={{ animationDuration: '3s' }} />
                    ) : (
                      <WifiOff className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{ap.name}</p>
                    <p className="text-xs text-muted-foreground">{ap.location}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  ap.status === 'online' ? 'badge-online' :
                  ap.status === 'maintenance' ? 'badge-warning' :
                  'badge-offline'
                }`}>
                  {ap.status}
                </span>
              </div>

              {/* Network Details */}
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MAC Address:</span>
                  <span className="font-mono text-xs">{ap.macAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">IP Address:</span>
                  <span className="font-mono text-xs">{ap.ipAddress}</span>
                </div>
              </div>

              {/* Capacity */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Users className="w-4 h-4" /> Capacity
                  </span>
                  <span>{ap.connectedDevices}/{ap.maxCapacity}</span>
                </div>
                <Progress 
                  value={(ap.connectedDevices / ap.maxCapacity) * 100} 
                  className={`h-2 ${getCapacityColor(ap.connectedDevices, ap.maxCapacity)}`}
                />
              </div>

              {/* Signal Strength */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Signal className="w-4 h-4" /> Signal Strength
                  </span>
                  <span className={getSignalColor(ap.signalStrength)}>{ap.signalStrength}%</span>
                </div>
                <Progress value={ap.signalStrength} className="h-2" />
              </div>

              {/* Bandwidth */}
              <div className="flex items-center justify-between text-sm p-2 rounded bg-muted/30">
                <span className="text-muted-foreground">Bandwidth:</span>
                <span className="font-medium">{ap.bandwidthUsage} Mbps</span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-border">
                {ap.status !== 'online' && ap.status !== 'maintenance' && (
                  <button
                    onClick={() => handleStatusChange(ap, 'online')}
                    className="action-btn action-btn-primary flex-1"
                  >
                    <Wifi className="w-3 h-3 mr-1" /> Online
                  </button>
                )}
                {ap.status === 'online' && (
                  <button
                    onClick={() => handleStatusChange(ap, 'maintenance')}
                    className="action-btn action-btn-secondary flex-1"
                  >
                    <Settings className="w-3 h-3 mr-1" /> Maintenance
                  </button>
                )}
                {ap.status === 'maintenance' && (
                  <button
                    onClick={() => handleStatusChange(ap, 'online')}
                    className="action-btn action-btn-primary flex-1"
                  >
                    <Wifi className="w-3 h-3 mr-1" /> Online
                  </button>
                )}
                {ap.status !== 'offline' && (
                  <button
                    onClick={() => handleStatusChange(ap, 'offline')}
                    className="action-btn action-btn-danger"
                  >
                    <WifiOff className="w-3 h-3" />
                  </button>
                )}
                <button
                  onClick={() => openEditModal(ap)}
                  className="action-btn action-btn-secondary"
                >
                  <Edit className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDelete(ap.id)}
                  className="action-btn action-btn-danger"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingAP ? 'Edit Access Point' : 'Add New Access Point'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">AP Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., AP-Library-Main"
                  className="bg-muted/50"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g., Main Library"
                  className="bg-muted/50"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="macAddress">MAC Address</Label>
                <Input
                  id="macAddress"
                  value={formData.macAddress}
                  onChange={(e) => setFormData({ ...formData, macAddress: e.target.value })}
                  placeholder="AA:BB:CC:DD:EE:FF"
                  className="bg-muted/50 font-mono"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ipAddress">IP Address</Label>
                <Input
                  id="ipAddress"
                  value={formData.ipAddress}
                  onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                  placeholder="192.168.1.1"
                  className="bg-muted/50 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(v: 'online' | 'offline' | 'maintenance') => setFormData({ ...formData, status: v })}>
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxCapacity">Max Capacity</Label>
                <Input
                  id="maxCapacity"
                  type="number"
                  value={formData.maxCapacity}
                  onChange={(e) => setFormData({ ...formData, maxCapacity: parseInt(e.target.value) || 50 })}
                  className="bg-muted/50"
                  min={1}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="signalStrength">Signal Strength (%)</Label>
              <Input
                id="signalStrength"
                type="number"
                value={formData.signalStrength}
                onChange={(e) => setFormData({ ...formData, signalStrength: parseInt(e.target.value) || 0 })}
                className="bg-muted/50"
                min={0}
                max={100}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {editingAP ? 'Update AP' : 'Add AP'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AccessPointsPage;
