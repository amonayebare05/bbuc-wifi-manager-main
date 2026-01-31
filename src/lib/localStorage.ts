// Types for the WiFi Network Management System
export interface Admin {
  id: string;
  username: string;
  email: string;
  password: string;
  createdAt: string;
}

export interface NetworkUser {
  id: string;
  name: string;
  email: string;
  department: string;
  role: 'student' | 'lecturer' | 'staff';
  macAddress: string;
  ipAddress: string;
  status: 'online' | 'offline' | 'blocked';
  connectedAP: string;
  assignedAPIds: string[]; // Access points this user is entitled to
  bandwidthUsed: number; // in MB
  lastSeen: string;
  createdAt: string;
}

export interface Device {
  id: string;
  name: string;
  macAddress: string;
  ipAddress: string;
  type: 'laptop' | 'smartphone' | 'tablet' | 'desktop' | 'iot' | 'other';
  userId: string;
  userName: string;
  status: 'online' | 'offline' | 'blocked';
  connectedAP: string;
  bandwidthUsed: number;
  lastSeen: string;
  createdAt: string;
}

export interface AccessPoint {
  id: string;
  name: string;
  location: string;
  macAddress: string;
  ipAddress: string;
  status: 'online' | 'offline' | 'maintenance';
  connectedDevices: number;
  maxCapacity: number;
  signalStrength: number; // 0-100
  bandwidthUsage: number; // in Mbps
  createdAt: string;
}

export interface BandwidthLog {
  timestamp: string;
  download: number; // Mbps
  upload: number; // Mbps
  activeUsers: number;
}

export interface IntrusionLog {
  id: string;
  timestamp: string;
  type: 'unauthorized_access' | 'suspicious_activity' | 'brute_force' | 'mac_spoofing';
  severity: 'low' | 'medium' | 'high' | 'critical';
  sourceIP: string;
  sourceMac: string;
  description: string;
  resolved: boolean;
}

export interface Zone {
  id: string;
  name: string;
  department: string;
  description: string;
  accessPointIds: string[];
  enrolledUserIds: string[];
  maxEnrollment: number;
  status: 'active' | 'inactive';
  createdAt: string;
}

// Storage Keys
const STORAGE_KEYS = {
  ADMINS: 'bbuc_admins',
  CURRENT_ADMIN: 'bbuc_current_admin',
  USERS: 'bbuc_users',
  DEVICES: 'bbuc_devices',
  ACCESS_POINTS: 'bbuc_access_points',
  BANDWIDTH_LOGS: 'bbuc_bandwidth_logs',
  INTRUSION_LOGS: 'bbuc_intrusion_logs',
  ZONES: 'bbuc_zones',
};

// Helper functions
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const getItem = <T>(key: string): T | null => {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : null;
};

const setItem = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

// Admin Functions
export const registerAdmin = (username: string, email: string, password: string): Admin | null => {
  const admins = getItem<Admin[]>(STORAGE_KEYS.ADMINS) || [];
  
  if (admins.some(a => a.email === email || a.username === username)) {
    return null; // Already exists
  }

  const newAdmin: Admin = {
    id: generateId(),
    username,
    email,
    password,
    createdAt: new Date().toISOString(),
  };

  admins.push(newAdmin);
  setItem(STORAGE_KEYS.ADMINS, admins);
  return newAdmin;
};

export const loginAdmin = (emailOrUsername: string, password: string): Admin | null => {
  const admins = getItem<Admin[]>(STORAGE_KEYS.ADMINS) || [];
  const admin = admins.find(
    a => (a.email === emailOrUsername || a.username === emailOrUsername) && a.password === password
  );

  if (admin) {
    setItem(STORAGE_KEYS.CURRENT_ADMIN, admin);
    return admin;
  }
  return null;
};

export const getCurrentAdmin = (): Admin | null => {
  return getItem<Admin>(STORAGE_KEYS.CURRENT_ADMIN);
};

export const logoutAdmin = (): void => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_ADMIN);
};

// User Functions
export const getUsers = (): NetworkUser[] => {
  return getItem<NetworkUser[]>(STORAGE_KEYS.USERS) || [];
};

export const addUser = (user: Omit<NetworkUser, 'id' | 'createdAt'>): NetworkUser => {
  const users = getUsers();
  const newUser: NetworkUser = {
    ...user,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  setItem(STORAGE_KEYS.USERS, users);
  return newUser;
};

export const updateUser = (id: string, updates: Partial<NetworkUser>): NetworkUser | null => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;
  
  users[index] = { ...users[index], ...updates };
  setItem(STORAGE_KEYS.USERS, users);
  return users[index];
};

export const deleteUser = (id: string): boolean => {
  const users = getUsers();
  const filtered = users.filter(u => u.id !== id);
  if (filtered.length === users.length) return false;
  setItem(STORAGE_KEYS.USERS, filtered);
  return true;
};

// Device Functions
export const getDevices = (): Device[] => {
  return getItem<Device[]>(STORAGE_KEYS.DEVICES) || [];
};

export const addDevice = (device: Omit<Device, 'id' | 'createdAt'>): Device => {
  const devices = getDevices();
  const newDevice: Device = {
    ...device,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  devices.push(newDevice);
  setItem(STORAGE_KEYS.DEVICES, devices);
  return newDevice;
};

export const updateDevice = (id: string, updates: Partial<Device>): Device | null => {
  const devices = getDevices();
  const index = devices.findIndex(d => d.id === id);
  if (index === -1) return null;
  
  devices[index] = { ...devices[index], ...updates };
  setItem(STORAGE_KEYS.DEVICES, devices);
  return devices[index];
};

export const deleteDevice = (id: string): boolean => {
  const devices = getDevices();
  const filtered = devices.filter(d => d.id !== id);
  if (filtered.length === devices.length) return false;
  setItem(STORAGE_KEYS.DEVICES, filtered);
  return true;
};

// Access Point Functions
export const getAccessPoints = (): AccessPoint[] => {
  return getItem<AccessPoint[]>(STORAGE_KEYS.ACCESS_POINTS) || [];
};

export const addAccessPoint = (ap: Omit<AccessPoint, 'id' | 'createdAt'>): AccessPoint => {
  const aps = getAccessPoints();
  const newAP: AccessPoint = {
    ...ap,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  aps.push(newAP);
  setItem(STORAGE_KEYS.ACCESS_POINTS, aps);
  return newAP;
};

export const updateAccessPoint = (id: string, updates: Partial<AccessPoint>): AccessPoint | null => {
  const aps = getAccessPoints();
  const index = aps.findIndex(ap => ap.id === id);
  if (index === -1) return null;
  
  aps[index] = { ...aps[index], ...updates };
  setItem(STORAGE_KEYS.ACCESS_POINTS, aps);
  return aps[index];
};

export const deleteAccessPoint = (id: string): boolean => {
  const aps = getAccessPoints();
  const filtered = aps.filter(ap => ap.id !== id);
  if (filtered.length === aps.length) return false;
  setItem(STORAGE_KEYS.ACCESS_POINTS, filtered);
  return true;
};

// Bandwidth Logs
export const getBandwidthLogs = (): BandwidthLog[] => {
  return getItem<BandwidthLog[]>(STORAGE_KEYS.BANDWIDTH_LOGS) || [];
};

export const addBandwidthLog = (log: BandwidthLog): void => {
  const logs = getBandwidthLogs();
  logs.push(log);
  // Keep only last 24 hours of data (288 entries at 5-minute intervals)
  if (logs.length > 288) {
    logs.shift();
  }
  setItem(STORAGE_KEYS.BANDWIDTH_LOGS, logs);
};

// Intrusion Logs
export const getIntrusionLogs = (): IntrusionLog[] => {
  return getItem<IntrusionLog[]>(STORAGE_KEYS.INTRUSION_LOGS) || [];
};

export const addIntrusionLog = (log: Omit<IntrusionLog, 'id'>): IntrusionLog => {
  const logs = getIntrusionLogs();
  const newLog: IntrusionLog = {
    ...log,
    id: generateId(),
  };
  logs.unshift(newLog);
  setItem(STORAGE_KEYS.INTRUSION_LOGS, logs);
  return newLog;
};

export const resolveIntrusionLog = (id: string): boolean => {
  const logs = getIntrusionLogs();
  const index = logs.findIndex(l => l.id === id);
  if (index === -1) return false;
  
  logs[index].resolved = true;
  setItem(STORAGE_KEYS.INTRUSION_LOGS, logs);
  return true;
};

// Zone Functions
export const getZones = (): Zone[] => {
  return getItem<Zone[]>(STORAGE_KEYS.ZONES) || [];
};

export const addZone = (zone: Omit<Zone, 'id' | 'createdAt'>): Zone => {
  const zones = getZones();
  const newZone: Zone = {
    ...zone,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  zones.push(newZone);
  setItem(STORAGE_KEYS.ZONES, zones);
  return newZone;
};

export const updateZone = (id: string, updates: Partial<Zone>): Zone | null => {
  const zones = getZones();
  const index = zones.findIndex(z => z.id === id);
  if (index === -1) return null;
  
  zones[index] = { ...zones[index], ...updates };
  setItem(STORAGE_KEYS.ZONES, zones);
  return zones[index];
};

export const deleteZone = (id: string): boolean => {
  const zones = getZones();
  const filtered = zones.filter(z => z.id !== id);
  if (filtered.length === zones.length) return false;
  setItem(STORAGE_KEYS.ZONES, filtered);
  return true;
};

export const enrollUserToZone = (zoneId: string, userId: string): boolean => {
  const zones = getZones();
  const index = zones.findIndex(z => z.id === zoneId);
  if (index === -1) return false;
  
  if (!zones[index].enrolledUserIds.includes(userId)) {
    zones[index].enrolledUserIds.push(userId);
    setItem(STORAGE_KEYS.ZONES, zones);
  }
  return true;
};

export const removeUserFromZone = (zoneId: string, userId: string): boolean => {
  const zones = getZones();
  const index = zones.findIndex(z => z.id === zoneId);
  if (index === -1) return false;
  
  zones[index].enrolledUserIds = zones[index].enrolledUserIds.filter(id => id !== userId);
  setItem(STORAGE_KEYS.ZONES, zones);
  return true;
};

export const getUsersByDepartment = (): Record<string, NetworkUser[]> => {
  const users = getUsers();
  return users.reduce((acc, user) => {
    if (!acc[user.department]) {
      acc[user.department] = [];
    }
    acc[user.department].push(user);
    return acc;
  }, {} as Record<string, NetworkUser[]>);
};

export const getDepartments = (): string[] => {
  const users = getUsers();
  return [...new Set(users.map(u => u.department))];
};

// Initialize with sample data
export const initializeSampleData = (): void => {
  // Only initialize if no data exists
  if (getUsers().length > 0) return;

  // Sample Access Points
  const sampleAPs: Omit<AccessPoint, 'id' | 'createdAt'>[] = [
    { name: 'AP-Library-Main', location: 'Main Library', macAddress: 'AA:BB:CC:11:22:33', ipAddress: '192.168.1.1', status: 'online', connectedDevices: 45, maxCapacity: 100, signalStrength: 95, bandwidthUsage: 250 },
    { name: 'AP-Admin-Block', location: 'Administration Building', macAddress: 'AA:BB:CC:11:22:44', ipAddress: '192.168.1.2', status: 'online', connectedDevices: 28, maxCapacity: 50, signalStrength: 88, bandwidthUsage: 180 },
    { name: 'AP-Science-Lab', location: 'Science Laboratory', macAddress: 'AA:BB:CC:11:22:55', ipAddress: '192.168.1.3', status: 'online', connectedDevices: 35, maxCapacity: 75, signalStrength: 92, bandwidthUsage: 320 },
    { name: 'AP-Cafeteria', location: 'Student Cafeteria', macAddress: 'AA:BB:CC:11:22:66', ipAddress: '192.168.1.4', status: 'online', connectedDevices: 62, maxCapacity: 80, signalStrength: 78, bandwidthUsage: 420 },
    { name: 'AP-Hostel-A', location: 'Hostel Block A', macAddress: 'AA:BB:CC:11:22:77', ipAddress: '192.168.1.5', status: 'maintenance', connectedDevices: 0, maxCapacity: 120, signalStrength: 0, bandwidthUsage: 0 },
    { name: 'AP-Lecture-Hall', location: 'Main Lecture Hall', macAddress: 'AA:BB:CC:11:22:88', ipAddress: '192.168.1.6', status: 'online', connectedDevices: 85, maxCapacity: 150, signalStrength: 90, bandwidthUsage: 380 },
  ];

  sampleAPs.forEach(ap => addAccessPoint(ap));

  // Get the created APs to reference their IDs
  const createdAPs = getAccessPoints();
  const apByName = (name: string) => createdAPs.find(ap => ap.name === name)?.id || '';

  // Sample Users - assigned to access points based on their department
  const sampleUsers: Omit<NetworkUser, 'id' | 'createdAt'>[] = [
    { name: 'John Mukasa', email: 'john.mukasa@bbuc.ac.ug', department: 'Computer Science', role: 'student', macAddress: '00:1A:2B:3C:4D:01', ipAddress: '192.168.10.101', status: 'online', connectedAP: 'AP-Library-Main', assignedAPIds: [apByName('AP-Library-Main'), apByName('AP-Lecture-Hall'), apByName('AP-Science-Lab')], bandwidthUsed: 2500, lastSeen: new Date().toISOString() },
    { name: 'Dr. Sarah Nambi', email: 'sarah.nambi@bbuc.ac.ug', department: 'Information Technology', role: 'lecturer', macAddress: '00:1A:2B:3C:4D:02', ipAddress: '192.168.10.102', status: 'online', connectedAP: 'AP-Admin-Block', assignedAPIds: [apByName('AP-Admin-Block'), apByName('AP-Library-Main'), apByName('AP-Science-Lab')], bandwidthUsed: 4200, lastSeen: new Date().toISOString() },
    { name: 'Grace Achieng', email: 'grace.achieng@bbuc.ac.ug', department: 'Business Studies', role: 'student', macAddress: '00:1A:2B:3C:4D:03', ipAddress: '192.168.10.103', status: 'offline', connectedAP: 'AP-Cafeteria', assignedAPIds: [apByName('AP-Cafeteria'), apByName('AP-Library-Main'), apByName('AP-Lecture-Hall')], bandwidthUsed: 1800, lastSeen: new Date(Date.now() - 3600000).toISOString() },
    { name: 'Peter Ochieng', email: 'peter.ochieng@bbuc.ac.ug', department: 'Engineering', role: 'student', macAddress: '00:1A:2B:3C:4D:04', ipAddress: '192.168.10.104', status: 'blocked', connectedAP: 'AP-Science-Lab', assignedAPIds: [apByName('AP-Science-Lab'), apByName('AP-Lecture-Hall')], bandwidthUsed: 15000, lastSeen: new Date(Date.now() - 86400000).toISOString() },
    { name: 'Mr. David Okello', email: 'david.okello@bbuc.ac.ug', department: 'IT Services', role: 'staff', macAddress: '00:1A:2B:3C:4D:05', ipAddress: '192.168.10.105', status: 'online', connectedAP: 'AP-Admin-Block', assignedAPIds: createdAPs.map(ap => ap.id), bandwidthUsed: 3500, lastSeen: new Date().toISOString() },
    { name: 'Mary Nakato', email: 'mary.nakato@bbuc.ac.ug', department: 'Library Services', role: 'staff', macAddress: '00:1A:2B:3C:4D:06', ipAddress: '192.168.10.106', status: 'online', connectedAP: 'AP-Library-Main', assignedAPIds: [apByName('AP-Library-Main')], bandwidthUsed: 1200, lastSeen: new Date().toISOString() },
    { name: 'James Ssempala', email: 'james.ssempala@bbuc.ac.ug', department: 'Computer Science', role: 'student', macAddress: '00:1A:2B:3C:4D:07', ipAddress: '192.168.10.107', status: 'online', connectedAP: 'AP-Lecture-Hall', assignedAPIds: [apByName('AP-Library-Main'), apByName('AP-Lecture-Hall'), apByName('AP-Science-Lab')], bandwidthUsed: 890, lastSeen: new Date().toISOString() },
    { name: 'Prof. Agnes Kyomuhendo', email: 'agnes.kyomuhendo@bbuc.ac.ug', department: 'Research', role: 'lecturer', macAddress: '00:1A:2B:3C:4D:08', ipAddress: '192.168.10.108', status: 'online', connectedAP: 'AP-Library-Main', assignedAPIds: [apByName('AP-Library-Main'), apByName('AP-Admin-Block'), apByName('AP-Science-Lab')], bandwidthUsed: 6800, lastSeen: new Date().toISOString() },
  ];

  sampleUsers.forEach(user => addUser(user));

  // Sample Devices
  const sampleDevices: Omit<Device, 'id' | 'createdAt'>[] = [
    { name: 'MacBook Pro', macAddress: '00:1A:2B:3C:4D:01', ipAddress: '192.168.10.101', type: 'laptop', userId: '', userName: 'John Mukasa', status: 'online', connectedAP: 'AP-Library-Main', bandwidthUsed: 1500, lastSeen: new Date().toISOString() },
    { name: 'iPhone 14', macAddress: '00:1A:2B:3C:4D:09', ipAddress: '192.168.10.109', type: 'smartphone', userId: '', userName: 'John Mukasa', status: 'online', connectedAP: 'AP-Library-Main', bandwidthUsed: 1000, lastSeen: new Date().toISOString() },
    { name: 'Dell Latitude', macAddress: '00:1A:2B:3C:4D:02', ipAddress: '192.168.10.102', type: 'laptop', userId: '', userName: 'Dr. Sarah Nambi', status: 'online', connectedAP: 'AP-Admin-Block', bandwidthUsed: 4200, lastSeen: new Date().toISOString() },
    { name: 'Samsung Galaxy S23', macAddress: '00:1A:2B:3C:4D:10', ipAddress: '192.168.10.110', type: 'smartphone', userId: '', userName: 'Grace Achieng', status: 'offline', connectedAP: 'AP-Cafeteria', bandwidthUsed: 800, lastSeen: new Date(Date.now() - 3600000).toISOString() },
    { name: 'iPad Pro', macAddress: '00:1A:2B:3C:4D:11', ipAddress: '192.168.10.111', type: 'tablet', userId: '', userName: 'Grace Achieng', status: 'offline', connectedAP: 'AP-Cafeteria', bandwidthUsed: 1000, lastSeen: new Date(Date.now() - 3600000).toISOString() },
    { name: 'HP Desktop', macAddress: '00:1A:2B:3C:4D:04', ipAddress: '192.168.10.104', type: 'desktop', userId: '', userName: 'Peter Ochieng', status: 'blocked', connectedAP: 'AP-Science-Lab', bandwidthUsed: 15000, lastSeen: new Date(Date.now() - 86400000).toISOString() },
    { name: 'Raspberry Pi', macAddress: '00:1A:2B:3C:4D:12', ipAddress: '192.168.10.112', type: 'iot', userId: '', userName: 'Science Lab', status: 'online', connectedAP: 'AP-Science-Lab', bandwidthUsed: 50, lastSeen: new Date().toISOString() },
    { name: 'Smart Projector', macAddress: '00:1A:2B:3C:4D:13', ipAddress: '192.168.10.113', type: 'iot', userId: '', userName: 'Lecture Hall', status: 'online', connectedAP: 'AP-Lecture-Hall', bandwidthUsed: 200, lastSeen: new Date().toISOString() },
  ];

  sampleDevices.forEach(device => addDevice(device));

  // Sample Bandwidth Logs (last 24 hours)
  const now = Date.now();
  for (let i = 0; i < 48; i++) {
    const timestamp = new Date(now - (47 - i) * 1800000).toISOString(); // Every 30 minutes
    addBandwidthLog({
      timestamp,
      download: 150 + Math.random() * 200,
      upload: 50 + Math.random() * 80,
      activeUsers: Math.floor(50 + Math.random() * 100),
    });
  }

  // Sample Intrusion Logs
  const sampleIntrusions: Omit<IntrusionLog, 'id'>[] = [
    { timestamp: new Date(Date.now() - 3600000).toISOString(), type: 'unauthorized_access', severity: 'high', sourceIP: '192.168.50.99', sourceMac: 'XX:XX:XX:XX:XX:01', description: 'Attempted access from unregistered device', resolved: false },
    { timestamp: new Date(Date.now() - 7200000).toISOString(), type: 'brute_force', severity: 'critical', sourceIP: '192.168.50.100', sourceMac: 'XX:XX:XX:XX:XX:02', description: 'Multiple failed login attempts detected', resolved: false },
    { timestamp: new Date(Date.now() - 86400000).toISOString(), type: 'mac_spoofing', severity: 'medium', sourceIP: '192.168.50.101', sourceMac: '00:1A:2B:3C:4D:01', description: 'Possible MAC address spoofing detected', resolved: true },
    { timestamp: new Date(Date.now() - 172800000).toISOString(), type: 'suspicious_activity', severity: 'low', sourceIP: '192.168.10.104', sourceMac: '00:1A:2B:3C:4D:04', description: 'Unusual bandwidth consumption pattern', resolved: true },
  ];

  sampleIntrusions.forEach(log => addIntrusionLog(log));

  // Sample Zones (only if none exist)
  if (getZones().length === 0) {
    const aps = getAccessPoints();
    const users = getUsers();
    
    const sampleZones: Omit<Zone, 'id' | 'createdAt'>[] = [
      { 
        name: 'CS-Zone-A', 
        department: 'Computer Science', 
        description: 'Primary zone for Computer Science students and staff',
        accessPointIds: aps.slice(0, 2).map(ap => ap.id),
        enrolledUserIds: users.filter(u => u.department === 'Computer Science').map(u => u.id),
        maxEnrollment: 100,
        status: 'active'
      },
      { 
        name: 'IT-Admin-Zone', 
        department: 'Information Technology', 
        description: 'IT Department administrative zone',
        accessPointIds: aps.slice(1, 3).map(ap => ap.id),
        enrolledUserIds: users.filter(u => u.department === 'Information Technology').map(u => u.id),
        maxEnrollment: 50,
        status: 'active'
      },
      { 
        name: 'Library-Zone', 
        department: 'Library Services', 
        description: 'Library access zone for all staff and students',
        accessPointIds: aps.filter(ap => ap.name.includes('Library')).map(ap => ap.id),
        enrolledUserIds: users.filter(u => u.department === 'Library Services').map(u => u.id),
        maxEnrollment: 200,
        status: 'active'
      },
    ];

    sampleZones.forEach(zone => addZone(zone));
  }
};
