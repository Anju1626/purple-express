const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema({
  routeId: {
    type: String,
    required: [true, 'Please provide route ID'],
    unique: true,
    uppercase: true,
    match: [/^RT\d{4}$/, 'Route ID must be in format RT0001']
  },
  name: {
    type: String,
    required: [true, 'Please provide route name'],
    maxlength: [100, 'Route name cannot be more than 100 characters'],
    trim: true
  },
  startLocation: {
    type: String,
    required: [true, 'Please provide start location'],
    trim: true
  },
  endLocation: {
    type: String,
    required: [true, 'Please provide end location'],
    trim: true
  },
  distance: {
    type: Number,
    required: [true, 'Please provide distance in kilometers'],
    min: [0.1, 'Distance must be at least 0.1 km'],
    max: [500, 'Distance cannot exceed 500 km']
  },
  trafficLevel: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    required: [true, 'Please specify traffic level'],
    default: 'Medium'
  },
  baseTime: {
    type: Number,
    required: [true, 'Please provide base time in minutes'],
    min: [1, 'Base time must be at least 1 minute'],
    max: [480, 'Base time cannot exceed 8 hours (480 minutes)']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Route statistics
  totalDeliveries: {
    type: Number,
    default: 0
  },
  averageDeliveryTime: {
    type: Number,
    default: 0
  },
  // Geographic coordinates for future mapping features
  coordinates: {
    start: {
      latitude: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90']
      },
      longitude: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180']
      }
    },
    end: {
      latitude: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90']
      },
      longitude: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180']
      }
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
routeSchema.index({ routeId: 1 });
routeSchema.index({ trafficLevel: 1 });
routeSchema.index({ isActive: 1 });
routeSchema.index({ distance: 1 });

// Virtual for fuel cost calculation
routeSchema.virtual('baseFuelCost').get(function() {
  const baseRate = 5; // ₹5 per km
  const trafficSurcharge = this.trafficLevel === 'High' ? 2 : 0; // ₹2 per km for high traffic
  return this.distance * (baseRate + trafficSurcharge);
});

// Virtual for estimated delivery time with traffic
routeSchema.virtual('estimatedDeliveryTime').get(function() {
  let multiplier = 1;
  switch (this.trafficLevel) {
    case 'Low':
      multiplier = 0.9;
      break;
    case 'Medium':
      multiplier = 1.0;
      break;
    case 'High':
      multiplier = 1.3;
      break;
  }
  return Math.round(this.baseTime * multiplier);
});

// Method to calculate delivery time with driver fatigue
routeSchema.methods.calculateDeliveryTime = function(driverSpeedMultiplier = 1) {
  const trafficMultiplier = this.trafficLevel === 'Low' ? 0.9 : 
                           this.trafficLevel === 'High' ? 1.3 : 1.0;
  
  // Apply both traffic and driver fatigue effects
  const totalMultiplier = trafficMultiplier / driverSpeedMultiplier;
  return Math.round(this.baseTime * totalMultiplier);
};

// Method to check if delivery is late (base time + 10 minutes buffer)
routeSchema.methods.isDeliveryLate = function(actualDeliveryTime) {
  const allowedTime = this.baseTime + 10; // 10-minute buffer
  return actualDeliveryTime > allowedTime;
};

module.exports = mongoose.model('Route', routeSchema);
