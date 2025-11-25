const express = require('express');
const cors = require('cors');
require('dotenv').config();

const propertyManagerRoutes = require('./routes/propertymanager.routes.js'); // 👈 import router
const residentRoutes = require('./routes/resident.routes.js');
const maintenanceRoutes = require('./routes/maintenance.routes.js')
const authRoutes = require('./routes/auth.routes.js');

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
const port = 3000;

// Mount the router
app.use('/api', propertyManagerRoutes); // 👈 use it
app.use('/api', residentRoutes); // Resident routes
app.use('/api', maintenanceRoutes);
app.use('/api/auth', authRoutes);

// Central error handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  console.error(err.message, err.stack);
  res.status(statusCode).json({ message: err.message });
});

// Start server
app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});

