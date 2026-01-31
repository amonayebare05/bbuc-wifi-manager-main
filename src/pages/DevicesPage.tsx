import { useState, useEffect } from 'react';
import { 
  Laptop, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Ban, 
  CheckCircle,
  Wifi,
  WifiOff,
  Smartphone,
  Tablet,
  Monitor,
  Cpu
} from 'lucide-react';
import { 
  getDevices, 
  addDevice, 
  updateDevice, 
  deleteDevice,
  Device,
  getAccessPoints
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

const deviceTypeIcons: Record<string, React.ReactNode> = {
  laptop: <Laptop className="w-4 h-4" />,
  smartphone: <Smartphone className="w-4 h-4" />,
  tablet: <Tablet className="w-4 h-4" />,
  desktop: <Monitor className="w-4 h-4" />,
  iot: <Cpu className="w-4 h-4" />,
  other: <Laptop className="w-4 h-4" />,
};

const DevicesPage = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [accessPoints, setAccessPoints] = useState<string[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    macAddress: '',
    ipAddress: '',
    type: 'laptop' as Device['type'],
    userName: '',
    status: 'offline' as 'online' | 'offline' | 'blocked',
    connectedAP: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setDevices(getDevices());
    const aps = getAccessPoints();
    setAccessPoints(aps.map(ap => ap.name));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      macAddress: '',
      ipAddress: '',
      type: 'laptop',
      userName: '',
      status: 'offline',
      connectedAP: '',
    });
    setEditingDevice(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (device: Device) => {
    setEditingDevice(device);
    setFormData({
      name: device.name,
      macAddress: device.macAddress,
      ipAddress: device.ipAddress,
      type: device.type,
      userName: device.userName,
      status: device.status,
      connectedAP: device.connectedAP,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.macAddress.trim()) {
      toast.error('Device name and MAC address are required');
      return;
    }

    if (editingDevice) {
      updateDevice(editingDevice.id, {
        ...formData,
        lastSeen: new Date().toISOString(),
      });
      toast.success('Device updated successfully');
    } else {
      addDevice({
        ...formData,
        userId: '',
        bandwidthUsed: 0,
        lastSeen: new Date().toISOString(),
      });
      toast.success('Device added successfully');
    }

    setIsModalOpen(false);
    resetForm();
    loadData();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this device?')) {
      deleteDevice(id);
      toast.success('Device deleted successfully');
      loadData();
    }
  };

  const handleStatusChange = (device: Device, newStatus: 'online' | 'offline' | 'blocked') => {
    updateDevice(device.id, { status: newStatus, lastSeen: new Date().toISOString() });
    toast.success(`Device ${newStatus === 'blocked' ? 'blocked' : newStatus === 'online' ? 'set online' : 'set offline'}`);
    loadData();
  };

  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.macAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         device.userName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || device.status === filterStatus;
    const matchesType = filterType === 'all' || device.type === filterType;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Laptop className="w-7 h-7 text-primary" />
            Device Management
          </h1>
          <p className="text-muted-foreground">Track and manage connected devices</p>
        </div>
        <Button onClick={openAddModal} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Add Device
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, MAC address, or owner..."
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
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-40 bg-muted/50">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="laptop">Laptop</SelectItem>
            <SelectItem value="smartphone">Smartphone</SelectItem>
            <SelectItem value="tablet">Tablet</SelectItem>
            <SelectItem value="desktop">Desktop</SelectItem>
            <SelectItem value="iot">IoT Device</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDevices.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No devices found
          </div>
        ) : (
          filteredDevices.map((device) => (
            <div key={device.id} className="stat-card p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                    {deviceTypeIcons[device.type]}
                  </div>
                  <div>
                    <p className="font-medium">{device.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{device.type}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  device.status === 'online' ? 'badge-online' :
                  device.status === 'blocked' ? 'badge-blocked' :
                  'badge-offline'
                }`}>
                  {device.status}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">MAC:</span>
                  <span className="font-mono text-xs">{device.macAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">IP:</span>
                  <span className="font-mono text-xs">{device.ipAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Owner:</span>
                  <span>{device.userName || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Connected AP:</span>
                  <span className="text-xs">{device.connectedAP || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bandwidth:</span>
                  <span>{(device.bandwidthUsed / 1024).toFixed(2)} GB</span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-border">
                {device.status !== 'online' && (
                  <button
                    onClick={() => handleStatusChange(device, 'online')}
                    className="action-btn action-btn-primary flex-1"
                    title="Set Online"
                  >
                    <Wifi className="w-3 h-3 mr-1" /> Online
                  </button>
                )}
                {device.status !== 'blocked' && (
                  <button
                    onClick={() => handleStatusChange(device, 'blocked')}
                    className="action-btn action-btn-danger flex-1"
                    title="Block"
                  >
                    <Ban className="w-3 h-3 mr-1" /> Block
                  </button>
                )}
                {device.status === 'blocked' && (
                  <button
                    onClick={() => handleStatusChange(device, 'offline')}
                    className="action-btn action-btn-primary flex-1"
                    title="Unblock"
                  >
                    <CheckCircle className="w-3 h-3 mr-1" /> Unblock
                  </button>
                )}
                <button
                  onClick={() => openEditModal(device)}
                  className="action-btn action-btn-secondary"
                  title="Edit"
                >
                  <Edit className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDelete(device.id)}
                  className="action-btn action-btn-danger"
                  title="Delete"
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
            <DialogTitle>{editingDevice ? 'Edit Device' : 'Add New Device'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Device Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-muted/50"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Device Type</Label>
                <Select value={formData.type} onValueChange={(v: Device['type']) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="laptop">Laptop</SelectItem>
                    <SelectItem value="smartphone">Smartphone</SelectItem>
                    <SelectItem value="tablet">Tablet</SelectItem>
                    <SelectItem value="desktop">Desktop</SelectItem>
                    <SelectItem value="iot">IoT Device</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="macAddress">MAC Address *</Label>
                <Input
                  id="macAddress"
                  value={formData.macAddress}
                  onChange={(e) => setFormData({ ...formData, macAddress: e.target.value })}
                  placeholder="00:1A:2B:3C:4D:5E"
                  className="bg-muted/50 font-mono"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ipAddress">IP Address</Label>
                <Input
                  id="ipAddress"
                  value={formData.ipAddress}
                  onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                  placeholder="192.168.1.100"
                  className="bg-muted/50 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="userName">Owner Name</Label>
                <Input
                  id="userName"
                  value={formData.userName}
                  onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(v: 'online' | 'offline' | 'blocked') => setFormData({ ...formData, status: v })}>
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">Offline</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="connectedAP">Connected Access Point</Label>
              <Select value={formData.connectedAP} onValueChange={(v) => setFormData({ ...formData, connectedAP: v })}>
                <SelectTrigger className="bg-muted/50">
                  <SelectValue placeholder="Select AP" />
                </SelectTrigger>
                <SelectContent>
                  {accessPoints.map((ap) => (
                    <SelectItem key={ap} value={ap}>{ap}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {editingDevice ? 'Update Device' : 'Add Device'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DevicesPage;
