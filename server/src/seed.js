import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Scan from './models/Scan.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/car-scan';

const demoUser = {
  email: 'demo@carscan.app',
  password: 'demo123456',
  name: 'Demo User'
};

const demoScans = [
  { licensePlate: 'ABC1234', state: 'CA', notes: 'Daily driver' },
  { licensePlate: 'XYZ7890', state: 'NY', notes: 'Weekend car', isFavorite: true },
  { licensePlate: 'CAR5678', state: 'TX', notes: 'Family SUV' },
  { licensePlate: 'FAST999', state: 'FL', isFavorite: true },
  { licensePlate: 'TRUCK01', state: 'IL' }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Scan.deleteMany({});
    console.log('Cleared existing data');

    const user = await User.create(demoUser);
    console.log('Created demo user:', user.email);

    for (const scanData of demoScans) {
      const make = ['Toyota', 'Honda', 'Ford', 'BMW', 'Tesla'][Math.floor(Math.random() * 5)];
      const year = 2015 + Math.floor(Math.random() * 10);
      const vehicleInfo = {
        make,
        model: make === 'Tesla' ? 'Model 3' : make === 'BMW' ? 'X5' : 'Camry',
        year,
        trim: 'Base',
        bodyStyle: 'SUV',
        engine: '2.0L Turbo',
        transmission: 'Automatic',
        drivetrain: 'AWD',
        fuelType: 'Gasoline',
        color: 'Blue',
        licensePlate: scanData.licensePlate,
        state: scanData.state,
        marketValue: { low: 25000, high: 35000, currency: 'USD' },
        mileage: 30000 + Math.floor(Math.random() * 50000)
      };

      await Scan.create({
        user: user._id,
        ...scanData,
        vehicleInfo,
        source: 'mock'
      });
    }
    console.log('Created demo scans');

    console.log('\n✅ Seed complete!');
    console.log('Login with: demo@carscan.app / demo123456');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();