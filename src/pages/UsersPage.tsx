import { useState, useEffect } from 'react';
import { 
  Users as UsersIcon, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Ban, 
  CheckCircle,
  Wifi,
  WifiOff,
  Radio,
  Info
} from 'lucide-react';
import { 
  getUsers, 
  addUser, 
  updateUser, 
  deleteUser,
  NetworkUser,
  getAccessPoints,
  getZones,
  AccessPoint,
  Zone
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
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';

const UsersPage = () => {
  const [users, setUsers] = useState<NetworkUser[]>([]);
  const [allAccessPoints, setAllAccessPoints] = useState<AccessPoint[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<NetworkUser | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    role: 'student' as 'student' | 'lecturer' | 'staff',
    macAddress: '',
    ipAddress: '',
    status: 'offline' as 'online' | 'offline' | 'blocked',
    connectedAP: '',
    assignedAPIds: [] as string[],
  });

  const departments = [...new Set(users.map(u => u.department).filter(Boolean))];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setUsers(getUsers());
    setAllAccessPoints(getAccessPoints());
    setZones(getZones());
  };

  // Get suggested APs based on department zones
  const getSuggestedAPs = (department: string): string[] => {
    const deptZones = zones.filter(z => z.department === department && z.status === 'active');
    const apIds = new Set<string>();
    deptZones.forEach(zone => {
      zone.accessPointIds.forEach(apId => apIds.add(apId));
    });
    return Array.from(apIds);
  };

  // Auto-assign APs when department changes
  const handleDepartmentChange = (department: string) => {
    const suggestedAPs = getSuggestedAPs(department);
    setFormData(prev => ({
      ...prev,
      department,
      assignedAPIds: suggestedAPs.length > 0 ? suggestedAPs : prev.assignedAPIds,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      department: '',
      role: 'student',
      macAddress: '',
      ipAddress: '',
      status: 'offline',
      connectedAP: '',
      assignedAPIds: [],
    });
    setEditingUser(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (user: NetworkUser) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      department: user.department,
      role: user.role,
      macAddress: user.macAddress,
      ipAddress: user.ipAddress,
      status: user.status,
      connectedAP: user.connectedAP,
      assignedAPIds: user.assignedAPIds || [],
    });
    setIsModalOpen(true);
  };

  const handleAPToggle = (apId: string) => {
    setFormData(prev => ({
      ...prev,
      assignedAPIds: prev.assignedAPIds.includes(apId)
        ? prev.assignedAPIds.filter(id => id !== apId)
        : [...prev.assignedAPIds, apId]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error('Name and email are required');
      return;
    }

    if (formData.assignedAPIds.length === 0) {
      toast.error('Please assign at least one access point');
      return;
    }

    if (editingUser) {
      updateUser(editingUser.id, {
        ...formData,
        lastSeen: new Date().toISOString(),
      });
      toast.success('User updated successfully');
    } else {
      addUser({
        ...formData,
        bandwidthUsed: 0,
        lastSeen: new Date().toISOString(),
      });
      toast.success('User added successfully');
    }

    setIsModalOpen(false);
    resetForm();
    loadData();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUser(id);
      toast.success('User deleted successfully');
      loadData();
    }
  };

  const handleStatusChange = (user: NetworkUser, newStatus: 'online' | 'offline' | 'blocked') => {
    updateUser(user.id, { status: newStatus, lastSeen: new Date().toISOString() });
    toast.success(`User ${newStatus === 'blocked' ? 'blocked' : newStatus === 'online' ? 'set online' : 'set offline'}`);
    loadData();
  };

  const getAPNames = (apIds: string[] = []) => {
    return apIds.map(id => allAccessPoints.find(ap => ap.id === id)?.name).filter(Boolean);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.macAddress.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesDept = filterDepartment === 'all' || user.department === filterDepartment;
    return matchesSearch && matchesStatus && matchesRole && matchesDept;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <UsersIcon className="w-7 h-7 text-primary" />
            User Management
          </h1>
          <p className="text-muted-foreground">Manage network users and their access points</p>
        </div>
        <Button onClick={openAddModal} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, email, or MAC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-muted/50"
          />
        </div>
        <Select value={filterDepartment} onValueChange={setFilterDepartment}>
          <SelectTrigger className="w-40 bg-muted/50">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map(dept => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-32 bg-muted/50">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="online">Online</SelectItem>
            <SelectItem value="offline">Offline</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterRole} onValueChange={setFilterRole}>
          <SelectTrigger className="w-32 bg-muted/50">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="student">Student</SelectItem>
            <SelectItem value="lecturer">Lecturer</SelectItem>
            <SelectItem value="staff">Staff</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
      <div className="data-table overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">User</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Department</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Role</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">MAC/IP</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Assigned APs</th>
              <th className="text-left p-4 text-sm font-medium text-muted-foreground">Bandwidth</th>
              <th className="text-right p-4 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-muted-foreground">
                  No users found
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td className="p-4">
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </td>
                  <td className="p-4 text-sm">{user.department || '-'}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs font-medium bg-secondary text-secondary-foreground capitalize">
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="font-mono text-xs space-y-0.5">
                      <p>{user.macAddress}</p>
                      <p className="text-muted-foreground">{user.ipAddress}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      user.status === 'online' ? 'badge-online' :
                      user.status === 'blocked' ? 'badge-blocked' :
                      'badge-offline'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1">
                      {user.assignedAPIds && user.assignedAPIds.length > 0 ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="flex items-center gap-1 cursor-help">
                              <Radio className="w-3 h-3 text-primary" />
                              <span className="text-sm">{user.assignedAPIds.length} AP{user.assignedAPIds.length > 1 ? 's' : ''}</span>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="max-w-xs">
                            <p className="font-medium mb-1">Assigned Access Points:</p>
                            <div className="flex flex-wrap gap-1">
                              {getAPNames(user.assignedAPIds).map((name, i) => (
                                <Badge key={i} variant="secondary" className="text-xs">{name}</Badge>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <span className="text-xs text-muted-foreground">None</span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-sm">{(user.bandwidthUsed / 1024).toFixed(2)} GB</td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-2">
                      {user.status !== 'online' && (
                        <button
                          onClick={() => handleStatusChange(user, 'online')}
                          className="action-btn action-btn-primary"
                          title="Set Online"
                        >
                          <Wifi className="w-3 h-3" />
                        </button>
                      )}
                      {user.status !== 'offline' && user.status !== 'blocked' && (
                        <button
                          onClick={() => handleStatusChange(user, 'offline')}
                          className="action-btn action-btn-secondary"
                          title="Set Offline"
                        >
                          <WifiOff className="w-3 h-3" />
                        </button>
                      )}
                      {user.status !== 'blocked' && (
                        <button
                          onClick={() => handleStatusChange(user, 'blocked')}
                          className="action-btn action-btn-danger"
                          title="Block User"
                        >
                          <Ban className="w-3 h-3" />
                        </button>
                      )}
                      {user.status === 'blocked' && (
                        <button
                          onClick={() => handleStatusChange(user, 'offline')}
                          className="action-btn action-btn-primary"
                          title="Unblock User"
                        >
                          <CheckCircle className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        onClick={() => openEditModal(user)}
                        className="action-btn action-btn-secondary"
                        title="Edit User"
                      >
                        <Edit className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="action-btn action-btn-danger"
                        title="Delete User"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="bg-muted/50"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="bg-muted/50"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="department">Department/Course</Label>
                <Select 
                  value={formData.department} 
                  onValueChange={handleDepartmentChange}
                >
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                    <SelectItem value="Computer Science">Computer Science</SelectItem>
                    <SelectItem value="Information Technology">Information Technology</SelectItem>
                    <SelectItem value="Business Studies">Business Studies</SelectItem>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Library Services">Library Services</SelectItem>
                    <SelectItem value="Research">Research</SelectItem>
                    <SelectItem value="IT Services">IT Services</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select value={formData.role} onValueChange={(v: 'student' | 'lecturer' | 'staff') => setFormData({ ...formData, role: v })}>
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="lecturer">Lecturer</SelectItem>
                    <SelectItem value="staff">Staff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="macAddress">MAC Address</Label>
                <Input
                  id="macAddress"
                  value={formData.macAddress}
                  onChange={(e) => setFormData({ ...formData, macAddress: e.target.value })}
                  placeholder="00:1A:2B:3C:4D:5E"
                  className="bg-muted/50 font-mono"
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
              <div className="space-y-2">
                <Label htmlFor="connectedAP">Currently Connected</Label>
                <Select value={formData.connectedAP} onValueChange={(v) => setFormData({ ...formData, connectedAP: v })}>
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue placeholder="Select AP" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {allAccessPoints.filter(ap => formData.assignedAPIds.includes(ap.id)).map((ap) => (
                      <SelectItem key={ap.id} value={ap.name}>{ap.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Assigned Access Points */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label>Assigned Access Points *</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>User can only connect to these APs</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              {formData.department && getSuggestedAPs(formData.department).length > 0 && (
                <p className="text-xs text-primary flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Auto-selected based on {formData.department} zones
                </p>
              )}
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-muted/30 rounded-lg border border-border">
                {allAccessPoints.map(ap => {
                  const isSuggested = getSuggestedAPs(formData.department).includes(ap.id);
                  return (
                    <label
                      key={ap.id}
                      className={`flex items-center gap-2 p-2 rounded hover:bg-muted/50 cursor-pointer text-sm ${
                        isSuggested ? 'bg-primary/5 border border-primary/20' : ''
                      }`}
                    >
                      <Checkbox
                        checked={formData.assignedAPIds.includes(ap.id)}
                        onCheckedChange={() => handleAPToggle(ap.id)}
                      />
                      <div className="flex-1 truncate">
                        <span className="truncate">{ap.name}</span>
                        {isSuggested && (
                          <span className="ml-1 text-[10px] text-primary">(zone)</span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                {formData.assignedAPIds.length} access point{formData.assignedAPIds.length !== 1 ? 's' : ''} selected
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {editingUser ? 'Update User' : 'Add User'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UsersPage;
