require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const configurePassport = require('./passport/localStrategy');
const authRoutes = require('./routes/authRoutes');
const passportRoutes = require('./routes/passportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

/**
 * Creates and configures the Express application instance.
 * Accepts optional overrides for testing.
 */
const createApp = (options = {}) => {
  const app = express();

  const clientUrl = options.clientUrl || process.env.CLIENT_URL || 'http://localhost:5173';
  const sessionSecret = process.env.SESSION_SECRET || 'dev_passport_session_secret_change_me';

  // CORS configuration allowing session cookies from the React frontend
  app.use(
    cors({
      origin: clientUrl,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
  }

  const sessionConfig = {
    name: 'connect.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    }
  };

  if (options.sessionStore) {
    sessionConfig.store = options.sessionStore;
  }

  app.use(session(sessionConfig));

  // Initialize Passport.js and connect it to Express Session
  configurePassport(passport);
  app.use(passport.initialize());
  app.use(passport.session());

  // Health check route
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Passport Authentication and Management API is running'
    });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/passports', passportRoutes);
  app.use('/api/admin', adminRoutes);

  // Error Handling
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  const PORT = process.env.PORT || 5000;

  try {
    await connectDB(process.env.MONGO_URI);

    const sessionStore = MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: 'sessions',
      ttl: 24 * 60 * 60
    });

    const app = createApp({ sessionStore });

    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = { createApp, startServer };
