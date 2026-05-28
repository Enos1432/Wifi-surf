const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const sequelize = require('../src/config/database');
const User = require('../src/models/User');

async function createOrUpdateAdmin(email, password) {
  if (!email || !password) {
    console.error('Usage: node scripts/createAdmin.js <email> <password>');
    process.exit(1);
  }

  try {
    await sequelize.authenticate();

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      existing.role = 'admin';
      existing.password = password; // will be hashed via model hook
      await existing.save();
      console.log(`Updated existing user ${email} to admin.`);
    } else {
      const username = email.split('@')[0];
      await User.create({ username, email, password, role: 'admin' });
      console.log(`Created admin user ${email}.`);
    }

    process.exit(0);
  } catch (err) {
    console.error('Error creating/updating admin:', err);
    process.exit(1);
  }
}

const [,, email, password] = process.argv;
createOrUpdateAdmin(email, password);
