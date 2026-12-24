// CSC337 Lab Final - Campus Resource Booking Service API
// Amar Abdur Rehman - FA23-BCS-141 - Variant 1 (Event / Reservation / 409 "No seats left")
const { createApp } = require('./src/app');
const { logger } = require('./src/logger');

const app = createApp();

// Vercel imports the exported app and runs its own listener.
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => logger.info({ port }, 'booking api listening'));
}

module.exports = app;
