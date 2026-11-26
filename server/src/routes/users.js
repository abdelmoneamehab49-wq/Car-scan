import express from 'express';
import User from '../models/User.js';
import Scan from '../models/Scan.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/profile', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('favorites', 'licensePlate state vehicleInfo.make vehicleInfo.model vehicleInfo.year vehicleInfo.color isFavorite createdAt')
      .lean();
    
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

router.get('/favorites', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: 'favorites',
      options: { sort: { createdAt: -1 } }
    });
    res.json({ favorites: user.favorites });
  } catch (error) {
    next(error);
  }
});

router.delete('/account', protect, async (req, res, next) => {
  try {
    await Scan.deleteMany({ user: req.user.id });
    await User.findByIdAndDelete(req.user.id);
    
    res.cookie('token', 'none', {
      httpOnly: true,
      expires: new Date(Date.now() + 10 * 1000)
    });
    
    res.json({ message: 'Account deleted' });
  } catch (error) {
    next(error);
  }
});

router.get('/export', protect, async (req, res, next) => {
  try {
    const scans = await Scan.find({ user: req.user.id }).sort('-createdAt').lean();
    
    const csvHeaders = [
      'Date', 'License Plate', 'State', 'Make', 'Model', 'Year', 'Trim',
      'Color', 'VIN', 'Mileage', 'Market Value Low', 'Market Value High',
      'Fuel Type', 'Transmission', 'Drivetrain', 'Is Favorite', 'Notes'
    ];
    
    const csvRows = scans.map(scan => [
      scan.createdAt.toISOString().split('T')[0],
      scan.licensePlate,
      scan.state,
      scan.vehicleInfo?.make || '',
      scan.vehicleInfo?.model || '',
      scan.vehicleInfo?.year || '',
      scan.vehicleInfo?.trim || '',
      scan.vehicleInfo?.color || '',
      scan.vehicleInfo?.vin || '',
      scan.vehicleInfo?.mileage || '',
      scan.vehicleInfo?.marketValue?.low || '',
      scan.vehicleInfo?.marketValue?.high || '',
      scan.vehicleInfo?.fuelType || '',
      scan.vehicleInfo?.transmission || '',
      scan.vehicleInfo?.drivetrain || '',
      scan.isFavorite ? 'Yes' : 'No',
      (scan.notes || '').replace(/"/g, '""')
    ]);
    
    const csv = [csvHeaders.join(','), ...csvRows.map(row => row.map(cell => `"${cell}"`).join(','))].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=car-scans-${Date.now()}.csv`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

export default router;