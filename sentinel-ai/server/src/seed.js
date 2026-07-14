import 'dotenv/config';
import bcrypt from 'bcryptjs';
import sequelize from './db/sequelize.js';
import { User, ActivityLog, RiskScore, Alert, Case, AuditLog, Honeytoken } from './models/index.js';
import { createAuditLog } from './services/auditService.js';

const DEPARTMENTS = ['Engineering', 'HR', 'Finance', 'Sales', 'Marketing', 'Operations', 'Legal', 'IT Security'];
const FIRST_NAMES = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Vikram', 'Ananya', 'Karan', 'Divya', 'Arjun', 'Meera', 'Rohan', 'Kavya', 'Aditya', 'Isha', 'Nikhil', 'Pooja', 'Sanjay', 'Neha', 'Deepak', 'Ritu'];
const LAST_NAMES  = ['Sharma', 'Patel', 'Singh', 'Gupta', 'Reddy', 'Nair', 'Iyer', 'Joshi', 'Mehta', 'Kumar', 'Verma', 'Das', 'Rao', 'Malhotra', 'Chopra', 'Bhat', 'Pillai', 'Saxena', 'Agarwal', 'Shah'];
const ACTIONS = [
  { action: 'Login',           module: 'Auth' },
  { action: 'Logout',          module: 'Auth' },
  { action: 'Punch In',        module: 'Attendance' },
  { action: 'Punch Out',       module: 'Attendance' },
  { action: 'View Employee',   module: 'HR' },
  { action: 'View Payroll',    module: 'Payroll' },
  { action: 'Download Report', module: 'Reports' },
  { action: 'Update Salary',   module: 'Payroll' },
  { action: 'Generate Report', module: 'Reports' },
  { action: 'View Dashboard',  module: 'Analytics' },
];

async function seed() {
  // Connect and FORCE sync — drops all tables and recreates them fresh
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
  console.log('✅ Connected to MySQL and tables recreated');

  const password = await bcrypt.hash('password123', 10);

  // Admin + Analyst
  await User.bulkCreate([
    { name: 'Admin User',       email: 'admin@sentinelai.com',   password, role: 'admin',    department: 'IT Security' },
    { name: 'Security Analyst', email: 'analyst@sentinelai.com', password, role: 'analyst',  department: 'IT Security' },
  ]);

  // 20 Employees
  const employees = [];
  for (let i = 0; i < 20; i++) {
    const name = `${FIRST_NAMES[i]} ${LAST_NAMES[i]}`;
    const emp = await User.create({
      name,
      email: `${FIRST_NAMES[i].toLowerCase()}.${LAST_NAMES[i].toLowerCase()}@company.com`,
      password,
      role: 'employee',
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      employeeId: `EMP${String(i + 1).padStart(4, '0')}`,
      riskScore:     i === 0 ? 15 : Math.floor(Math.random() * 25),
      behaviorScore: i === 0 ? 85 : 75 + Math.floor(Math.random() * 25),
      isActive: true,
    });
    employees.push(emp);
  }
  console.log(`✅ Created ${employees.length} employees + 2 staff accounts`);

  // 30 days of activity logs
  const activityBatch = [];
  for (const emp of employees) {
    const isRahul = emp.name === 'Rahul Sharma';

    for (let day = 30; day >= 0; day--) {
      const eventsPerDay = isRahul && day < 3 ? 8 : 3 + Math.floor(Math.random() * 4);

      for (let e = 0; e < eventsPerDay; e++) {
        const date = new Date();
        date.setDate(date.getDate() - day);

        let action, module, ip, device;

        if (isRahul && day < 3) {
          date.setHours(day === 0 ? 2 : 3, Math.floor(Math.random() * 60));
          const suspicious = [
            { action: 'Login',           module: 'Auth' },
            { action: 'View Payroll',    module: 'Payroll' },
            { action: 'Download Report', module: 'Reports' },
            { action: 'Export Data',     module: 'Reports' },
          ];
          const pick = suspicious[Math.floor(Math.random() * suspicious.length)];
          action = pick.action; module = pick.module;
          ip = '203.45.12.88'; device = 'Unknown-Device-XP';
        } else if (isRahul) {
          date.setHours(9, Math.floor(Math.random() * 30));
          const normal = [
            { action: 'Login',          module: 'Auth' },
            { action: 'Punch In',       module: 'Attendance' },
            { action: 'View Employee',  module: 'HR' },
            { action: 'View Dashboard', module: 'Analytics' },
            { action: 'Punch Out',      module: 'Attendance' },
            { action: 'Logout',         module: 'Auth' },
          ];
          const pick = normal[Math.floor(Math.random() * normal.length)];
          action = pick.action; module = pick.module;
          ip = '192.168.1.10'; device = 'Corporate-Laptop';
        } else {
          date.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60));
          const pick = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
          action = pick.action; module = pick.module;
          ip = '192.168.1.' + (10 + Math.floor(Math.random() * 40));
          device = 'Corporate-Laptop';
        }

        activityBatch.push({ userId: emp.id, employeeName: emp.name, action, module, ip, device, timestamp: date });
      }
    }
  }

  await ActivityLog.bulkCreate(activityBatch);
  console.log(`✅ Created ${activityBatch.length} activity logs`);

  // Risk score history for Rahul (escalation) + others
  const rahul = employees[0];
  const riskBatch = [];

  for (let day = 30; day >= 0; day--) {
    const date = new Date();
    date.setDate(date.getDate() - day);
    const score = day < 3 ? 75 + Math.floor(Math.random() * 20) : 10 + Math.floor(Math.random() * 20);
    riskBatch.push({
      userId: rahul.id,
      score,
      level: score > 70 ? 'Critical' : score > 30 ? 'Medium' : 'Safe',
      explanation: day < 3
        ? 'Rahul logged in outside working hours. Accessed Payroll. Downloaded many employee records. Behavior differs from previous history.'
        : 'Normal working hours activity within HR module.',
      factors: [],
      timestamp: date,
    });
  }

  for (const emp of employees.slice(1)) {
    for (let day = 0; day < 7; day += 2) {
      const date = new Date();
      date.setDate(date.getDate() - day);
      const score = Math.floor(Math.random() * 25);
      riskBatch.push({
        userId: emp.id,
        score,
        level: 'Safe',
        explanation: 'Behavior consistent with historical baseline.',
        factors: [],
        timestamp: date,
      });
    }
  }

  await RiskScore.bulkCreate(riskBatch);

  // Update Rahul's current risk to critical
  await User.update({ riskScore: 82, behaviorScore: 18 }, { where: { id: rahul.id } });

  // Sample alert and case for Rahul
  const alert = await Alert.create({
    userId: rahul.id,
    employeeName: rahul.name,
    title: 'Insider Threat Detected - Rahul Sharma',
    description: 'Rahul logged in outside working hours. Accessed Payroll. Downloaded many employee records.',
    severity: 'critical',
    riskScore: 82,
    explanation: 'Behavior differs from previous history.',
    type: 'behavior_anomaly',
  });

  await Case.create({
    alertId: alert.id,
    userId: rahul.id,
    employeeName: rahul.name,
    title: 'Case: Anomalous Behavior - Rahul Sharma',
    description: 'Multiple anomalous activities detected in last 72 hours.',
    priority: 'critical',
    status: 'open',
  });

  // Honeytoken for Rahul
  await Honeytoken.create({
    userId: rahul.id,
    employeeName: rahul.name,
    title: 'Executive Salary Records Q4',
    type: 'salary_record',
    content: 'Confidential executive compensation data.',
    riskAtCreation: 82,
  });

  await createAuditLog({
    action: 'SEED_COMPLETE',
    actor: 'System',
    actorRole: 'system',
    details: 'Database seeded with 20 employees and 30 days activity',
  });

  console.log('\n✅ Seed complete!');
  console.log('\n📋 Demo Accounts:');
  console.log('  Admin:    admin@sentinelai.com    / password123');
  console.log('  Analyst:  analyst@sentinelai.com  / password123');
  console.log('  Employee: rahul.sharma@company.com / password123 (suspicious)');
  console.log('  Employee: priya.patel@company.com  / password123 (normal)');

  await sequelize.close();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
