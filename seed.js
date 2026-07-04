const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Models
const User = require('./models/User');
const Department = require('./models/Department');
const Employee = require('./models/Employee');

// Load environment configurations
dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    console.log('WARNING: Ensure MongoDB is actively running locally on port 27017!');
    process.exit(1); // Exits abruptly if DB is dead because we can't seed it
  }
};

const importData = async () => {
  await connectDB();
  
  try {
    // Phase 1: Wipe DB clean so we don't duplicate on multiple runs
    await User.deleteMany();
    await Department.deleteMany();
    await Employee.deleteMany();
    console.log('Existing Database wiped locally - Ready for fresh injection.');

    // Phase 2: Create mock Departments
    const departments = await Department.insertMany([
      { name: 'Engineering', code: 'ENG', description: 'Software Development and IT' },
      { name: 'Human Resources', code: 'HR', description: 'People Culture & Relations' },
      { name: 'Sales & Marketing', code: 'SLS', description: 'Driving organizational revenue' }
    ]);
    console.log('✅ Departments successfully generated!');

    // Phase 3: Create mock Employees attaching Department foreign keys
    const empData = await Employee.insertMany([
      {
        name: 'Alice Admin',
        email: 'admin@example.com',
        phone: '555-0100',
        departmentId: departments[0]._id,
        designation: 'CTO / System Admin',
        salary: 150000,
        status: 'active'
      },
      {
        name: 'Hannah Resources',
        email: 'hr@example.com',
        phone: '555-0101',
        departmentId: departments[1]._id,
        designation: 'HR Manager',
        salary: 95000,
        status: 'active'
      },
      {
        name: 'Edgar Employee',
        email: 'employee@example.com',
        phone: '555-0102',
        departmentId: departments[2]._id,
        designation: 'Marketing Associate',
        salary: 65000,
        status: 'active'
      }
    ]);
    console.log('✅ Employees successfully populated & linked to departments!');

    // Phase 4: Create associated login Accounts
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    await User.insertMany([
      {
        name: empData[0].name,
        email: empData[0].email,
        passwordHash,
        role: 'admin',
        employeeId: empData[0]._id
      },
      {
        name: empData[1].name,
        email: empData[1].email,
        passwordHash,
        role: 'hr',
        employeeId: empData[1]._id
      },
      {
        name: empData[2].name,
        email: empData[2].email,
        passwordHash,
        role: 'employee',
        employeeId: empData[2]._id
      }
    ]);
    
    console.log('✅ Users successfully populated!');
    console.log('\n======================================');
    console.log('DATA SEEDING COMPLETED!');
    console.log('Login credentials configured:\n');
    console.log('=> Emails: admin@example.com | hr@example.com | employee@example.com');
    console.log('=> Password: password123');
    console.log('======================================\n');
    
    process.exit();
  } catch (error) {
    console.error(`Error during Seeding: ${error.message}`);
    process.exit(1);
  }
};

importData();
