import express from 'express';
import Scan from '../models/Scan.js';
import { protect } from '../middleware/auth.js';
import { validate, scanValidation } from '../middleware/validate.js';

const router = express.Router();

const mockVehicleData = {
  makes: ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'BMW', 'Mercedes-Benz', 'Audi', 'Tesla', 'Nissan', 'Hyundai'],
  models: {
    Toyota: ['Camry', 'Corolla', 'RAV4', 'Highlander', 'Prius'],
    Honda: ['Accord', 'Civic', 'CR-V', 'Pilot', 'Odyssey'],
    Ford: ['F-150', 'Mustang', 'Explorer', 'Escape', 'Bronco'],
    Chevrolet: ['Silverado', 'Equinox', 'Malibu', 'Tahoe', 'Corvette'],
    BMW: ['3 Series', '5 Series', 'X3', 'X5', 'M3'],
    'Mercedes-Benz': ['C-Class', 'E-Class', 'GLC', 'GLE', 'S-Class'],
    Audi: ['A4', 'A6', 'Q5', 'Q7', 'RS5'],
    Tesla: ['Model 3', 'Model Y', 'Model S', 'Model X'],
    Nissan: ['Altima', 'Rogue', 'Sentra', 'Pathfinder', 'GT-R'],
    Hyundai: ['Elantra', 'Sonata', 'Tucson', 'Santa Fe', 'Kona']
  },
  colors: ['White', 'Black', 'Silver', 'Gray', 'Blue', 'Red', 'Green'],
  states: ['CA', 'NY', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI']
};

function generateMockVehicle(plate, state) {
  const make = mockVehicleData.makes[Math.floor(Math.random() * mockVehicleData.makes.length)];
  const model = mockVehicleData.models[make][Math.floor(Math.random() * mockVehicleData.models[make].length)];
  const year = Math.floor(Math.random() * (2024 - 2010 + 1)) + 2010;
  const color = mockVehicleData.colors[Math.floor(Math.random() * mockVehicleData.colors.length)];
  const baseValue = 15000 + Math.random() * 60000;
  
  return {
    make,
    model,
    year,
    trim: ['Base', 'LE', 'XLE', 'Limited', 'Sport', 'Premium'][Math.floor(Math.random() * 6)],
    bodyStyle: ['Sedan', 'SUV', 'Coupe', 'Hatchback', 'Truck', 'Wagon'][Math.floor(Math.random() * 6)],
    engine: ['2.0L I4', '2.5L I4', '3.5L V6', '5.0L V8', '3.0L Turbo I6', 'Electric'][Math.floor(Math.random() * 6)],
    transmission: ['Automatic', 'CVT', 'Manual', 'Dual-Clutch'][Math.floor(Math.random() * 4)],
    drivetrain: ['FWD', 'RWD', 'AWD', '4WD'][Math.floor(Math.random() * 4)],
    fuelType: ['Gasoline', 'Hybrid', 'Electric', 'Diesel'][Math.floor(Math.random() * 4)],
    color,
    vin: '1HGCM82633A' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0'),
    licensePlate: plate,
    state,
    registrationExpiry: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000),
    mileage: Math.floor(Math.random() * 150000),
    marketValue: {
      low: Math.round(baseValue * 0.85),
      high: Math.round(baseValue * 1.15),
      currency: 'USD'
    },
    recalls: Math.random() > 0.7 ? [{
      id: 'RCALL-' + Math.floor(Math.random() * 10000),
      title: 'Airbag Inflator Replacement',
      severity: 'High',
      status: 'Open',
      issuedDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000)
    }] : [],
    specifications: {
      dimensions: {
        length: `${180 + Math.random() * 40}.${Math.floor(Math.random() * 10)} in`,
        width: `${70 + Math.random() * 10}.${Math.floor(Math.random() * 10)} in`,
        height: `${55 + Math.random() * 20}.${Math.floor(Math.random() * 10)} in`,
        wheelbase: `${105 + Math.random() * 20}.${Math.floor(Math.random() * 10)} in`,
        weight: `${3000 + Math.random() * 3000} lbs`
      },
      performance: {
        horsepower: 150 + Math.floor(Math.random() * 400),
        torque: 150 + Math.floor(Math.random() * 400),
        acceleration: `${(4 + Math.random() * 6).toFixed(1)}s 0-60`,
        topSpeed: `${120 + Math.floor(Math.random() * 80)} mph`
      },
      fuelEconomy: {
        city: 15 + Math.floor(Math.random() * 35),
        highway: 20 + Math.floor(Math.random() * 40),
        combined: 18 + Math.floor(Math.random() * 35)
      }
    }
  };
}

router.post('/', protect, scanValidation, validate, async (req, res, next) => {
  try {
    const { licensePlate, state, imageUrl, notes, tags } = req.body;
    const plate = licensePlate.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const stateCode = state.toUpperCase();

    let scan = await Scan.findOne({ user: req.user.id, licensePlate: plate, state: stateCode });
    
    if (scan) {
      scan.notes = notes || scan.notes;
      scan.tags = tags || scan.tags;
      if (imageUrl) scan.imageUrl = imageUrl;
      await scan.save();
      return res.json({ scan, isNew: false });
    }

    const vehicleInfo = generateMockVehicle(plate, stateCode);

    scan = await Scan.create({
      user: req.user.id,
      licensePlate: plate,
      state: stateCode,
      vehicleInfo,
      source: 'mock',
      imageUrl,
      notes,
      tags
    });

    res.status(201).json({ scan, isNew: true });
  } catch (error) {
    next(error);
  }
});

router.get('/', protect, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search, favorite, sort = '-createdAt' } = req.query;
    const query = { user: req.user.id };

    if (favorite === 'true') query.isFavorite = true;
    if (search) {
      query.$or = [
        { licensePlate: { $regex: search, $options: 'i' } },
        { 'vehicleInfo.make': { $regex: search, $options: 'i' } },
        { 'vehicleInfo.model': { $regex: search, $options: 'i' } }
      ];
    }

    const scans = await Scan.find(query)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Scan.countDocuments(query);

    res.json({
      scans,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/stats', protect, async (req, res, next) => {
  try {
    const total = await Scan.countDocuments({ user: req.user.id });
    const favorites = await Scan.countDocuments({ user: req.user.id, isFavorite: true });
    const makes = await Scan.aggregate([
      { $match: { user: req.user._id } },
      { $group: { _id: '$vehicleInfo.make', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    const recent = await Scan.find({ user: req.user.id })
      .sort('-createdAt')
      .limit(5)
      .lean();

    res.json({ total, favorites, makes, recent });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const scan = await Scan.findOne({ _id: req.params.id, user: req.user.id });
    if (!scan) return res.status(404).json({ message: 'Scan not found' });
    res.json({ scan });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const { isFavorite, notes, tags } = req.body;
    const scan = await Scan.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { isFavorite, notes, tags },
      { new: true, runValidators: true }
    );
    if (!scan) return res.status(404).json({ message: 'Scan not found' });
    res.json({ scan });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const scan = await Scan.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!scan) return res.status(404).json({ message: 'Scan not found' });
    res.json({ message: 'Scan deleted' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/favorite', protect, async (req, res, next) => {
  try {
    const scan = await Scan.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: { isFavorite: true } },
      { new: true }
    );
    if (!scan) return res.status(404).json({ message: 'Scan not found' });
    
    await req.user.populate('favorites');
    if (!req.user.favorites.some(f => f._id.equals(scan._id))) {
      req.user.favorites.push(scan._id);
      await req.user.save();
    }
    
    res.json({ scan });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/favorite', protect, async (req, res, next) => {
  try {
    const scan = await Scan.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: { isFavorite: false } },
      { new: true }
    );
    if (!scan) return res.status(404).json({ message: 'Scan not found' });
    
    req.user.favorites = req.user.favorites.filter(f => !f.equals(scan._id));
    await req.user.save();
    
    res.json({ scan });
  } catch (error) {
    next(error);
  }
});

export default router;