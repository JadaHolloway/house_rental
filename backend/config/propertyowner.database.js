// backend/config/propertyowner.database.js

module.exports = {
  ...require('./property-owner.database/analyticsFeature.js'),
  ...require('./property-owner.database/billFeature.js'),
  ...require('./property-owner.database/bookingFeature.js'),
  ...require('./property-owner.database/messageFeature.js'),
  ...require('./property-owner.database/paymentAnalytics.js'),
  ...require('./property-owner.database/residentFeature.js'), 
  ...require('./property-owner.database/unitFeature.js'),
  ...require('./property-owner.database/maintenanceWorkersFeature.js'),
  ...require('./property-owner.database/propertyManager.js')
};
