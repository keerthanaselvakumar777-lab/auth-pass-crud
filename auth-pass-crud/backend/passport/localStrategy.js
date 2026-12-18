const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/User');

/**
 * Configures Passport.js with Local Strategy (email + password)
 * and session serialization/deserialization.
 */
const configurePassport = (passport) => {
  passport.use(
    new LocalStrategy(
      {
        usernameField: 'email',
        passwordField: 'password'
      },
      async (email, password, done) => {
        try {
          if (!email || !password) {
            return done(null, false, { message: 'Email and password are required' });
          }

          const normalizedEmail = email.toLowerCase().trim();
          const user = await User.findOne({ email: normalizedEmail }).select('+password');

          if (!user) {
            return done(null, false, { message: 'Invalid email or password' });
          }

          const isMatch = await user.comparePassword(password);
          if (!isMatch) {
            return done(null, false, { message: 'Invalid email or password' });
          }

          return done(null, user);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user._id.toString());
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      if (!user) {
        return done(null, false);
      }
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  });
};

module.exports = configurePassport;
