import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import { connectDB } from './db/connect.js';
import authRoutes from './routes/auth.js';
import employeeRoutes from './routes/employees.js';
import alertRoutes from './routes/alerts.js';
import caseRoutes from './routes/cases.js';
import dashboardRoutes from './routes/dashboard.js';
import riskRoutes from './routes/risk.js';
import auditRoutes from './routes/audit.js';
import honeytokenRoutes from './routes/honeytokens.js';
import searchRoutes from './routes/search.js';
import { startActivitySimulator } from './services/activitySimulator.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', methods: ['GET', 'POST'] },
});

app.set('io', io);

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_, res) => res.json({ status: 'ok', service: 'sentinel-ai-server' }));

app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/cases', caseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/risk', riskRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/honeytokens', honeytokenRoutes);
app.use('/api/search', searchRoutes);

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      startActivitySimulator(io);
    });
  })
  .catch((err) => {
    console.error('Startup failed:', err.message);
    process.exit(1);
  });
