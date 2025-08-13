const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide driver name'],
    maxlength: [50, 'Name cannot be more than 50 characters'],
    trim: true
  },
  employeeId: {
    type: String,
    required: [true, 'Please provide employee ID'],
    unique: true,
    uppercase: true,
    match: [/^DRV\d{4}$/, 'Employee ID must be in format DRV0001']
  },
  currentShiftHours: {
    type: Number,
    default: 0,
    min: [0, 'Shift hours cannot be negative'],
    max: [16, 'Shift hours cannot exceed 16 hours per day']
  },
  past7DayHours: {
    type: Number,
    default: 0,
    min: [0, 'Hours cannot be negative'],
    max: [112, 'Cannot exceed 112 hours per week (16 hrs/day × 7 days)']
  },
  status: {
    type: String,
    enum: ['available', 'on_duty', 'off_duty', 'break'],
    default: 'available'
  },
  licenseNumber: {
    type: String,
    required: [true, 'Please provide license number'],
    unique: true,
    uppercase: true
  },
  phoneNumber: {
    type: String,
    required: [true, 'Please provide phone number'],
    match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Track daily work hours for fatigue calculation
  dailyHours: [{
    date: {
      type: Date,
      required: true
    },
    hours: {
      type: Number,
      required: true,
      min: 0,
      max: 16
    }
  }],
  // Performance metrics
  totalDeliveries: {
    type: Number,
    default: 0
  },
  onTimeDeliveries: {
    type: Number,
    default: 0
  },
  lateDeliveries: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
driverSchema.index({ employeeId: 1 });
driverSchema.index({ status: 1 });
driverSchema.index({ isActive: 1 });

// Virtual for efficiency score
driverSchema.virtual('efficiencyScore').get(function() {
  if (this.totalDeliveries === 0) return 0;
  return Math.round((this.onTimeDeliveries / this.totalDeliveries) * 100);
});

// Virtual to check if driver is fatigued (worked >8 hours)
driverSchema.virtual('isFatigued').get(function() {
  return this.currentShiftHours > 8;
});

// Method to calculate speed reduction due to fatigue
driverSchema.methods.getSpeedMultiplier = function() {
  return this.isFatigued ? 0.7 : 1.0; // 30% slower if fatigued
};

// Method to add daily hours
driverSchema.methods.addDailyHours = function(hours, date = new Date()) {
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  // Check if entry for today already exists
  const existingEntry = this.dailyHours.find(entry => {
    const entryDate = new Date(entry.date.getFullYear(), entry.date.getMonth(), entry.date.getDate());
    return entryDate.getTime() === today.getTime();
  });
  
  if (existingEntry) {
    existingEntry.hours += hours;
  } else {
    this.dailyHours.push({ date: today, hours });
  }
  
  // Keep only last 7 days
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  this.dailyHours = this.dailyHours.filter(entry => entry.date >= sevenDaysAgo);
  
  // Update past7DayHours
  this.past7DayHours = this.dailyHours.reduce((total, entry) => total + entry.hours, 0);
  
  return this.save();
};

module.exports = mongoose.model('Driver', driverSchema);
