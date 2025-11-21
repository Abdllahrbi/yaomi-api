// Load environment variables FIRST
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(helmet()); // Set various security HTTP headers
app.use(express.json()); // Parse incoming requests with JSON payloads
app.use(express.urlencoded({ extended: true }));

// --- Health Check Endpoint ---
app.get('/', (req, res) => {
  res.send('Yaomi API is running!');
});

// --- API Routes ---
const authRoutes = require('./api/auth/auth.routes');
const scanRoutes = require('./api/scan/scan.routes');
const inventoryRoutes = require('./api/inventory/inventory.routes');
const recipesRoutes = require('./api/recipes/recipes.routes');
const paymentRoutes = require('./api/payment/payment.routes');
const notificationsApiRoutes = require('./api/notifications/notifications.routes');
const adminRoutes = require('./routes/admin');
const contactRoutes = require('./routes/contact');
const notificationsRoutes = require('./routes/notifications');

app.use('/api/auth', authRoutes);
app.use('/api/scan', scanRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/recipes', recipesRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/notifications-api', notificationsApiRoutes); // Old notifications
app.use('/api/notifications', notificationsRoutes); // New notifications system
app.use('/api/contact', contactRoutes); // Contact & complaints
app.use('/api/admin', adminRoutes);


// --- Error Handling Middleware ---
// TODO: Add a centralized error handler


app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;
