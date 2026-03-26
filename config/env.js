// Loads environment variables and exports normalized runtime config.
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

module.exports = {
  baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
  defaultUsername: process.env.DEFAULT_USERNAME || 'standard_user',
  defaultPassword: process.env.DEFAULT_PASSWORD || 'secret_sauce'
};
