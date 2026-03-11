require('dotenv').config(); // must be first

const express      = require('express');
const cors         = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit    = require('express-rate-limit');

const connectDB    = require('./config/db');
const authRoutes   = require('./routes/authRoutes');
const adminRoutes  = require('./routes/adminroutes');
const errorHandler = require('./middleware/errorhandler');

connectDB();

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/v1/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many requests. Try again later.' },
}));

app.use('/api/v1/auth',  authRoutes);
app.use('/api/v1/admin', adminRoutes);

app.get('/health', (_req, res) =>
  res.json({ success: true, message: 'Server is running' })
);

app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

app.use(errorHandler);

app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);