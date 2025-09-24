// localStorage utilities for MRV OPS Dashboard
export interface Farmer {
  id: string;
  name: string;
  village: string;
  project: string;
  land: number;
  trees: number;
  credits: number;
}

export interface FieldReport {
  id: string;
  farmerId: string;
  farmerName: string;
  phone: string;
  village: string;
  landSize: number;
  cropType: string;
  plantCount: number;
  date: string;
  geoCoords: string;
  notes?: string;
  photo?: string | null;
  status: 'offline' | 'synced';
  createdAt: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

// Default data for the tactical dashboard - Empty farmers list for custom entries
const defaultFarmers: Farmer[] = [];

const defaultLogs: LogEntry[] = [
  {
    id: "1",
    timestamp: "05/09/2025 10:23",
    message: "Farmer F-01 submitted field data (geo-tagged)",
    type: "info"
  },
  {
    id: "2", 
    timestamp: "05/09/2025 10:30",
    message: "Sentinel-2 NDVI processed for Village Chitrakoot",
    type: "success"
  },
  {
    id: "3",
    timestamp: "05/09/2025 11:00", 
    message: "Carbon estimation updated: +1.2 tCO2e",
    type: "success"
  }
];

// Storage keys
const STORAGE_KEYS = {
  FARMERS: 'mrv_farmers',
  FIELD_REPORTS: 'mrv_field_reports', 
  LOGS: 'mrv_logs',
  CREDITS_DATA: 'mrv_credits_data',
  USER_SETTINGS: 'mrv_user_settings'
} as const;

// Farmers
export const getFarmers = (): Farmer[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.FARMERS);
  return stored ? JSON.parse(stored) : defaultFarmers;
};

export const saveFarmers = (farmers: Farmer[]): void => {
  localStorage.setItem(STORAGE_KEYS.FARMERS, JSON.stringify(farmers));
};

export const addFarmer = (farmer: Farmer): void => {
  const farmers = getFarmers();
  farmers.push(farmer);
  saveFarmers(farmers);
};

export const updateFarmer = (updatedFarmer: Farmer): void => {
  const farmers = getFarmers();
  const index = farmers.findIndex(f => f.id === updatedFarmer.id);
  if (index !== -1) {
    farmers[index] = updatedFarmer;
    saveFarmers(farmers);
  }
};

// Field Reports
export const getFieldReports = (): FieldReport[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.FIELD_REPORTS);
  return stored ? JSON.parse(stored) : [];
};

export const saveFieldReports = (reports: FieldReport[]): void => {
  localStorage.setItem(STORAGE_KEYS.FIELD_REPORTS, JSON.stringify(reports));
};

export const addFieldReport = (report: FieldReport): void => {
  const reports = getFieldReports();
  reports.push(report);
  saveFieldReports(reports);
};

// Logs
export const getLogs = (): LogEntry[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.LOGS);
  return stored ? JSON.parse(stored) : defaultLogs;
};

export const saveLogs = (logs: LogEntry[]): void => {
  localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
};

export const addLog = (message: string, type: LogEntry['type'] = 'info'): void => {
  const logs = getLogs();
  const newLog: LogEntry = {
    id: Date.now().toString(),
    timestamp: new Date().toLocaleString('en-GB', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    message,
    type
  };
  logs.unshift(newLog); // Add to beginning
  saveLogs(logs.slice(0, 50)); // Keep only last 50 logs
};

// Credits Data (weekly data for charts)
export const getCreditsData = (): number[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.CREDITS_DATA);
  return stored ? JSON.parse(stored) : [120, 180, 250, 300, 280, 350];
};

export const saveCreditsData = (data: number[]): void => {
  localStorage.setItem(STORAGE_KEYS.CREDITS_DATA, JSON.stringify(data));
};

// User Settings
export interface UserSettings {
  theme: 'dark' | 'light';
  username: string;
  email: string;
}

export const getUserSettings = (): UserSettings => {
  const stored = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
  return stored ? JSON.parse(stored) : {
    theme: 'dark',
    username: 'ADMIN_001',
    email: 'ops@mrv-tactical.mil'
  };
};

export const saveUserSettings = (settings: UserSettings): void => {
  localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
};

// Clear all data (for reset functionality)
export const clearAllData = (): void => {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};

// Sample field reports for demo
const sampleFieldReports: FieldReport[] = [
  {
    id: 'FR-001',
    farmerId: 'F-01',
    farmerName: 'Ramesh',
    phone: '+919876543210',
    village: 'Chitrakoot',
    landSize: 1.2,
    cropType: 'Agroforestry',
    plantCount: 50,
    date: '2025-01-20',
    geoCoords: '25.3176, 82.9739',
    notes: 'First planting season completed successfully',
    photo: 'field_photo_001.jpg',
    status: 'offline',
    createdAt: new Date().toISOString()
  },
  {
    id: 'FR-002',
    farmerId: 'F-03',
    farmerName: 'Manoj',
    phone: '+919876543211',
    village: 'Prayagraj',
    landSize: 2.5,
    cropType: 'Teak',
    plantCount: 120,
    date: '2025-01-19',
    geoCoords: '25.4358, 81.8463',
    notes: 'Excellent growth observed in the new plantation',
    photo: null,
    status: 'synced',
    createdAt: new Date().toISOString()
  }
];

// Initialize default data if not present
export const initializeData = (): void => {
  if (!localStorage.getItem(STORAGE_KEYS.FARMERS)) {
    saveFarmers(defaultFarmers);
  }
  if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
    saveLogs(defaultLogs);
  }
  if (!localStorage.getItem(STORAGE_KEYS.FIELD_REPORTS)) {
    saveFieldReports(sampleFieldReports);
  }
};