import ActivityLog from '../models/ActivityLog.js';
import User from '../models/User.js';
import { calculateRisk } from './riskService.js';

const ACTIONS = [
  { action: 'Login',           module: 'Auth',       weight: 1 },
  { action: 'Logout',          module: 'Auth',       weight: 1 },
  { action: 'Punch In',        module: 'Attendance', weight: 1 },
  { action: 'Punch Out',       module: 'Attendance', weight: 1 },
  { action: 'View Employee',   module: 'HR',         weight: 2 },
  { action: 'View Payroll',    module: 'Payroll',    weight: 3 },
  { action: 'Download Report', module: 'Reports',    weight: 3 },
  { action: 'Update Salary',   module: 'Payroll',    weight: 4 },
  { action: 'Generate Report', module: 'Reports',    weight: 2 },
  { action: 'View Dashboard',  module: 'Analytics',  weight: 1 },
  { action: 'Access File Share',module: 'Files',     weight: 2 },
  { action: 'Export Data',     module: 'Reports',    weight: 4 },
];

const IPS = ['192.168.1.10', '192.168.1.22', '192.168.1.45', '10.0.0.15', '203.45.12.88'];
const DEVICES = ['Corporate-Laptop', 'Corporate-Desktop', 'Mobile-Device', 'Unknown-Device-XP'];

let rahulSuspiciousPhase = 0;

export function startActivitySimulator(io) {
  console.log('🔄 Activity simulator started');

  setInterval(async () => {
    try {
      // findAll instead of find
      const employees = await User.findAll({ where: { role: 'employee', isActive: true } });
      if (!employees.length) return;

      let employee;
      const rahul = employees.find(e => e.name === 'Rahul Sharma');
      if (rahul && Math.random() < 0.4) {
        employee = rahul;
      } else {
        employee = employees[Math.floor(Math.random() * employees.length)];
      }

      let actionDef;
      let ip = IPS[Math.floor(Math.random() * 3)];
      let device = DEVICES[Math.floor(Math.random() * 2)];

      if (employee.name === 'Rahul Sharma') {
        rahulSuspiciousPhase++;
        if (rahulSuspiciousPhase > 5 && rahulSuspiciousPhase < 15) {
          actionDef = { action: 'View Payroll', module: 'Payroll' };
          ip = '203.45.12.88';
          device = 'Unknown-Device-XP';
        } else if (rahulSuspiciousPhase >= 15 && rahulSuspiciousPhase < 25) {
          actionDef = { action: 'Download Report', module: 'Reports' };
          ip = '203.45.12.88';
          device = 'Unknown-Device-XP';
        } else if (rahulSuspiciousPhase >= 25) {
          actionDef = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
          if (Math.random() < 0.5) {
            actionDef = { action: 'Export Data', module: 'Reports' };
            ip = '203.45.12.88';
            device = 'Unknown-Device-XP';
          }
        } else {
          actionDef = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
        }
      } else {
        actionDef = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
      }

      const log = await ActivityLog.create({
        userId: employee.id,       // integer id
        employeeName: employee.name,
        action: actionDef.action,
        module: actionDef.module,
        ip,
        device,
        timestamp: new Date(),
      });

      if (io) {
        io.emit('activity:new', {
          id: log.id,
          _id: log.id,
          userId: employee.id,
          employeeName: employee.name,
          action: actionDef.action,
          module: actionDef.module,
          ip,
          device,
          timestamp: log.timestamp,
        });
      }

      await calculateRisk(employee.id, io);   // integer id
    } catch (err) {
      console.error('Simulator error:', err.message);
    }
  }, 4000);
}
