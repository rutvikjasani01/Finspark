export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'admin' | 'analyst' | 'employee';
  department?: string;
  employeeId?: string;
  riskScore?: number;
  behaviorScore?: number;
  isActive?: boolean;
  lastLogin?: string;
}

export interface ActivityLog {
  _id: string;
  userId: string;
  employeeName: string;
  action: string;
  module: string;
  ip: string;
  device: string;
  timestamp: string;
}

export interface Alert {
  _id: string;
  userId: string;
  employeeName: string;
  title: string;
  description: string;
  severity: string;
  riskScore: number;
  explanation: string;
  status: string;
  type: string;
  createdAt: string;
}

export interface Case {
  _id: string;
  alertId: string;
  userId: string;
  employeeName: string;
  title: string;
  description: string;
  status: 'open' | 'closed';
  assignedTo?: string;
  assignedToName?: string;
  notes: { text: string; author: string; createdAt: string }[];
  priority: string;
  createdAt: string;
}

export interface Honeytoken {
  _id: string;
  userId: string;
  employeeName: string;
  title: string;
  type: string;
  content: string;
  triggered: boolean;
  triggeredAt?: string;
  riskAtCreation: number;
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  action: string;
  actor: string;
  actorRole: string;
  target: string;
  details: string;
  hash: string;
  timestamp: string;
}

export interface DashboardData {
  kpis: {
    activeEmployees: number;
    activeSessions: number;
    threatsToday: number;
    highRiskEmployees: number;
    totalEmployees: number;
    openCases: number;
    monthlyIncidents: number;
    averageRisk: number;
  };
  recentAlerts: Alert[];
  recentActivity: ActivityLog[];
  departmentRisk: { _id: string; avgRisk: number; count: number }[];
  riskTrend: { _id: string; avgScore: number }[];
}

export interface Notification {
  id: string;
  type: 'alert' | 'risk' | 'activity' | 'honeytoken';
  title: string;
  message: string;
  severity?: string;
  timestamp: Date;
}
