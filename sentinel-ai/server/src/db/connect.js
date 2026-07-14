import sequelize from './sequelize.js';
import '../models/index.js'; // registers all models + associations

export async function connectDB() {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // create tables if they don't exist (no drop)
    console.log('✅ MySQL connected and tables synced');
  } catch (err) {
    console.error('❌ MySQL connection error:', err.message);
    throw err;
  }
}

export async function disconnectDB() {
  await sequelize.close();
}

export default sequelize;
