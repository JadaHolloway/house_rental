// backend/config/resident.database.js

module.exports = {
  ...require('./resident.database/analytics.js'),
  ...require('./resident.database/paymentFeature.js'),
  ...require('./resident.database/bookingFeature.js'),
};
