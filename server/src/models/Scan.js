import mongoose from 'mongoose';

const vehicleInfoSchema = new mongoose.Schema({
  make: String,
  model: String,
  year: Number,
  trim: String,
  bodyStyle: String,
  engine: String,
  transmission: String,
  drivetrain: String,
  fuelType: String,
  color: String,
  vin: String,
  licensePlate: String,
  state: String,
  registrationExpiry: Date,
  mileage: Number,
  marketValue: {
    low: Number,
    high: Number,
    currency: { type: String, default: 'USD' }
  },
  recalls: [{
    id: String,
    title: String,
    severity: String,
    status: String,
    issuedDate: Date
  }],
  specifications: {
    dimensions: {
      length: String,
      width: String,
      height: String,
      wheelbase: String,
      weight: String
    },
    performance: {
      horsepower: Number,
      torque: Number,
      acceleration: String,
      topSpeed: String
    },
    fuelEconomy: {
      city: Number,
      highway: Number,
      combined: Number
    }
  }
}, { _id: false });

const scanSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  licensePlate: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  state: {
    type: String,
    required: true,
    uppercase: true,
    trim: true
  },
  vehicleInfo: vehicleInfoSchema,
  source: {
    type: String,
    enum: ['api', 'manual', 'ocr', 'mock'],
    default: 'mock'
  },
  imageUrl: String,
  isFavorite: { type: Boolean, default: false },
  notes: String,
  tags: [String]
}, {
  timestamps: true
});

scanSchema.index({ user: 1, createdAt: -1 });
scanSchema.index({ user: 1, licensePlate: 1, state: 1 }, { unique: true });

scanSchema.virtual('id').get(function() {
  return this._id.toHexString();
});

scanSchema.set('toJSON', { virtuals: true });

export default mongoose.model('Scan', scanSchema);