import { useState, useEffect } from 'react';
import { 
  Globe2, 
  Plus, 
  Search, 
  Edit, 
  Trash2,
  Users,
  Radio,
  UserPlus,
  UserMinus,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { 
  getZones, 
  addZone, 
  updateZone, 
  deleteZone,
  getUsers,
  getAccessPoints,
  getDepartments,
  enrollUserToZone,
  removeUserFromZone,
  Zone,
  NetworkUser,
  AccessPoint
} from '@/lib/localStorage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

const ZonesPage = () => {
  const [zones, setZones] = useState<Zone[]>([]);
  const [users, setUsers] = useState<NetworkUser[]>([]);
  const [accessPoints, setAccessPoints] = useState<AccessPoint[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [editingZone, setEditingZone] = useState<Zone | null>(null);
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    department: '',
    description: '',
    maxEnrollment: 50,
    status: 'active' as 'active' | 'inactive',
    accessPointIds: [] as string[],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setZones(getZones());
    setUsers(getUsers());
    setAccessPoints(getAccessPoints());
    setDepartments(getDepartments());
  };

  const resetForm = () => {
    setFormData({
      name: '',
      department: '',
      description: '',
      maxEnrollment: 50,
      status: 'active',
      accessPointIds: [],
    });
    setEditingZone(null);
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (zone: Zone) => {
    setEditingZone(zone);
    setFormData({
      name: zone.name,
      department: zone.department,
      description: zone.description,
      maxEnrollment: zone.maxEnrollment,
      status: zone.status,
      accessPointIds: zone.accessPointIds,
    });
    setIsModalOpen(true);
  };

  const openEnrollModal = (zone: Zone) => {
    setSelectedZone(zone);
    setIsEnrollModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.department.trim()) {
      toast.error('Name and department are required');
      return;
    }

    if (editingZone) {
      updateZone(editingZone.id, formData);
      toast.success('Zone updated successfully');
    } else {
      addZone({
        ...formData,
        enrolledUserIds: [],
      });
      toast.success('Zone created successfully');
    }

    setIsModalOpen(false);
    resetForm();
    loadData();
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this zone?')) {
      deleteZone(id);
      toast.success('Zone deleted successfully');
      loadData();
    }
  };

  const handleStatusToggle = (zone: Zone) => {
    const newStatus = zone.status === 'active' ? 'inactive' : 'active';
    updateZone(zone.id, { status: newStatus });
    toast.success(`Zone ${newStatus === 'active' ? 'activated' : 'deactivated'}`);
    loadData();
  };

  const handleEnrollUser = (userId: string) => {
    if (selectedZone) {
      enrollUserToZone(selectedZone.id, userId);
      toast.success('User enrolled to zone');
      loadData();
      setSelectedZone(getZones().find(z => z.id === selectedZone.id) || null);
    }
  };

  const handleRemoveUser = (userId: string) => {
    if (selectedZone) {
      removeUserFromZone(selectedZone.id, userId);
      toast.success('User removed from zone');
      loadData();
      setSelectedZone(getZones().find(z => z.id === selectedZone.id) || null);
    }
  };

  const handleAPToggle = (apId: string) => {
    setFormData(prev => ({
      ...prev,
      accessPointIds: prev.accessPointIds.includes(apId)
        ? prev.accessPointIds.filter(id => id !== apId)
        : [...prev.accessPointIds, apId]
    }));
  };

  const filteredZones = zones.filter(zone => {
    const matchesSearch = zone.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         zone.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDepartment === 'all' || zone.department === filterDepartment;
    return matchesSearch && matchesDept;
  });

  const getEnrolledUsers = (zone: Zone) => {
    return users.filter(u => zone.enrolledUserIds.includes(u.id));
  };

  const getAvailableUsers = (zone: Zone) => {
    return users.filter(u => !zone.enrolledUserIds.includes(u.id));
  };

  const getZoneAPs = (zone: Zone) => {
    return accessPoints.filter(ap => zone.accessPointIds.includes(ap.id));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Globe2 className="w-7 h-7 text-primary" />
            Network Zones
          </h1>
          <p className="text-muted-foreground">Create and manage zones by department/course</p>
        </div>
        <Button onClick={openAddModal} className="bg-primary hover:bg-primary/90 text-primary-foreground">
          <Plus className="w-4 h-4 mr-2" />
          Create Zone
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search zones..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-muted/50"
          />
        </div>
        <Select value={filterDepartment} onValueChange={setFilterDepartment}>
          <SelectTrigger className="w-48 bg-muted/50">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map(dept => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Zones Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredZones.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No zones found. Create your first zone to organize network access.
          </div>
        ) : (
          filteredZones.map((zone) => (
            <div key={zone.id} className="stat-card p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${
                    zone.status === 'active' 
                      ? 'bg-green-400/10 border border-green-400/20' 
                      : 'bg-muted border border-border'
                  }`}>
                    <Globe2 className={`w-6 h-6 ${zone.status === 'active' ? 'text-green-400' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className="font-medium">{zone.name}</p>
                    <p className="text-xs text-muted-foreground">{zone.department}</p>
                  </div>
                </div>
                <Badge variant={zone.status === 'active' ? 'default' : 'secondary'}>
                  {zone.status}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2">{zone.description}</p>

              {/* Enrollment */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Users className="w-4 h-4" /> Enrollment
                  </span>
                  <span>{zone.enrolledUserIds.length}/{zone.maxEnrollment}</span>
                </div>
                <Progress 
                  value={(zone.enrolledUserIds.length / zone.maxEnrollment) * 100} 
                  className="h-2"
                />
              </div>

              {/* Access Points */}
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Radio className="w-4 h-4" /> Access Points ({zone.accessPointIds.length})
                </div>
                <div className="flex flex-wrap gap-1">
                  {getZoneAPs(zone).slice(0, 3).map(ap => (
                    <span key={ap.id} className="px-2 py-0.5 rounded text-xs bg-muted">
                      {ap.name}
                    </span>
                  ))}
                  {zone.accessPointIds.length > 3 && (
                    <span className="px-2 py-0.5 rounded text-xs bg-muted text-muted-foreground">
                      +{zone.accessPointIds.length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 pt-2 border-t border-border">
                <button
                  onClick={() => openEnrollModal(zone)}
                  className="action-btn action-btn-primary flex-1"
                >
                  <UserPlus className="w-3 h-3 mr-1" /> Manage Users
                </button>
                <button
                  onClick={() => handleStatusToggle(zone)}
                  className={`action-btn ${zone.status === 'active' ? 'action-btn-danger' : 'action-btn-primary'}`}
                >
                  {zone.status === 'active' ? <XCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                </button>
                <button
                  onClick={() => openEditModal(zone)}
                  className="action-btn action-btn-secondary"
                >
                  <Edit className="w-3 h-3" />
                </button>
                <button
                  onClick={() => handleDelete(zone.id)}
                  className="action-btn action-btn-danger"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create/Edit Zone Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-card border-border max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingZone ? 'Edit Zone' : 'Create New Zone'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Zone Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., CS-Zone-A"
                  className="bg-muted/50"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department *</Label>
                <Select 
                  value={formData.department} 
                  onValueChange={(v) => setFormData({ ...formData, department: v })}
                >
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                    <SelectItem value="General">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the purpose of this zone..."
                className="bg-muted/50"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="maxEnrollment">Max Enrollment</Label>
                <Input
                  id="maxEnrollment"
                  type="number"
                  value={formData.maxEnrollment}
                  onChange={(e) => setFormData({ ...formData, maxEnrollment: parseInt(e.target.value) || 50 })}
                  className="bg-muted/50"
                  min={1}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(v: 'active' | 'inactive') => setFormData({ ...formData, status: v })}
                >
                  <SelectTrigger className="bg-muted/50">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Access Points Selection */}
            <div className="space-y-2">
              <Label>Assign Access Points</Label>
              <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-muted/30 rounded-lg">
                {accessPoints.map(ap => (
                  <label
                    key={ap.id}
                    className="flex items-center gap-2 p-2 rounded hover:bg-muted/50 cursor-pointer text-sm"
                  >
                    <Checkbox
                      checked={formData.accessPointIds.includes(ap.id)}
                      onCheckedChange={() => handleAPToggle(ap.id)}
                    />
                    <span className="truncate">{ap.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                {editingZone ? 'Update Zone' : 'Create Zone'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Enroll Users Modal */}
      <Dialog open={isEnrollModalOpen} onOpenChange={setIsEnrollModalOpen}>
        <DialogContent className="bg-card border-border max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Manage Users - {selectedZone?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedZone && (
            <Tabs defaultValue="enrolled" className="flex-1 overflow-hidden flex flex-col">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="enrolled">
                  Enrolled ({selectedZone.enrolledUserIds.length})
                </TabsTrigger>
                <TabsTrigger value="available">
                  Available ({getAvailableUsers(selectedZone).length})
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="enrolled" className="flex-1 overflow-y-auto space-y-2 mt-4">
                {getEnrolledUsers(selectedZone).length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No users enrolled</p>
                ) : (
                  getEnrolledUsers(selectedZone).map(user => (
                    <div key={user.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email} • {user.role}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveUser(user.id)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <UserMinus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                )}
              </TabsContent>
              
              <TabsContent value="available" className="flex-1 overflow-y-auto space-y-2 mt-4">
                {getAvailableUsers(selectedZone).length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">All users are enrolled</p>
                ) : (
                  getAvailableUsers(selectedZone).map(user => (
                    <div key={user.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          <Users className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email} • {user.department}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEnrollUser(user.id)}
                        className="text-primary hover:text-primary hover:bg-primary/10"
                      >
                        <UserPlus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ZonesPage;
