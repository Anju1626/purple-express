const mongoose = require('mongoose');

const simulationResultSchema = new mongoose.Schema({
  simulationId: {
    type: String,
    required: [true, 'Please provide simulation ID'],
    unique: true,
    uppercase: true,
    default: function() {
      return 'SIM' + Date.now().toString().slice(-8);
    }
  },
  // Input parameters
  inputs: {
    numDrivers: {
      type: Number,
      required: [true, 'Number of drivers is required'],
      min: [1, 'Must have at least 1 driver'],
      max: [50, 'Cannot exceed 50 drivers']
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Start time must be in HH:MM format']
    },
    maxHoursPerDay: {
      type: Number,
      required: [true, 'Max hours per day is required'],
      min: [1, 'Must be at least 1 hour'],
      max: [16, 'Cannot exceed 16 hours per day']
    }
  },
  // Simulation results
  results: {
    totalProfit: {
      type: Number,
      required: true,
      default: 0
    },
    totalRevenue: {
      type: Number,
      required: true,
      default: 0
    },
    totalFuelCost: {
      type: Number,
      required: true,
      default: 0
    },
    totalPenalties: {
      type: Number,
      required: true,
      default: 0
    },
    totalBonuses: {
      type: Number,
      required: true,
      default: 0
    },
    efficiencyScore: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Efficiency score cannot be negative'],
      max: [100, 'Efficiency score cannot exceed 100']
    },
    onTimeDeliveries: {
      type: Number,
      required: true,
      default: 0
    },
    lateDeliveries: {
      type: Number,
      required: true,
      default: 0
    },
    totalDeliveries: {
      type: Number,
      required: true,
      default: 0
    },
    averageDeliveryTime: {
      type: Number,
      default: 0
    }
  },
  // Detailed breakdown
  driverPerformance: [{
    driverId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Driver',
      required: true
    },
    driverName: {
      type: String,
      required: true
    },
    ordersAssigned: {
      type: Number,
      default: 0
    },
    ordersCompleted: {
      type: Number,
      default: 0
    },
    hoursWorked: {
      type: Number,
      default: 0
    },
    totalDistance: {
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
    },
    wasFatigued: {
      type: Boolean,
      default: false
    }
  }],
  routePerformance: [{
    routeId: {
      type: mongoose.Schema.ObjectId,
      ref: 'Route',
      required: true
    },
    routeName: {
      type: String,
      required: true
    },
    ordersAssigned: {
      type: Number,
      default: 0
    },
    totalFuelCost: {
      type: Number,
      default: 0
    },
    averageDeliveryTime: {
      type: Number,
      default: 0
    },
    onTimePercentage: {
      type: Number,
      default: 0
    }
  }],
  // Fuel cost breakdown by traffic level
  fuelCostBreakdown: {
    lowTraffic: {
      type: Number,
      default: 0
    },
    mediumTraffic: {
      type: Number,
      default: 0
    },
    highTraffic: {
      type: Number,
      default: 0
    }
  },
  // Simulation metadata
  runDate: {
    type: Date,
    default: Date.now
  },
  runByUser: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: [true, 'User who ran simulation is required']
  },
  executionTime: {
    type: Number, // in milliseconds
    default: 0
  },
  status: {
    type: String,
    enum: ['running', 'completed', 'failed', 'cancelled'],
    default: 'completed'
  },
  errorMessage: {
    type: String,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
simulationResultSchema.index({ simulationId: 1 });
simulationResultSchema.index({ runDate: -1 });
simulationResultSchema.index({ runByUser: 1 });
simulationResultSchema.index({ status: 1 });
simulationResultSchema.index({ 'results.totalProfit': -1 });
simulationResultSchema.index({ 'results.efficiencyScore': -1 });

// Virtual for profit margin percentage
simulationResultSchema.virtual('profitMargin').get(function() {
  if (this.results.totalRevenue === 0) return 0;
  return Math.round((this.results.totalProfit / this.results.totalRevenue) * 100);
});

// Virtual for average orders per driver
simulationResultSchema.virtual('avgOrdersPerDriver').get(function() {
  if (this.inputs.numDrivers === 0) return 0;
  return Math.round(this.results.totalDeliveries / this.inputs.numDrivers);
});

// Method to calculate efficiency score
simulationResultSchema.methods.calculateEfficiencyScore = function() {
  if (this.results.totalDeliveries === 0) {
    this.results.efficiencyScore = 0;
  } else {
    this.results.efficiencyScore = Math.round(
      (this.results.onTimeDeliveries / this.results.totalDeliveries) * 100
    );
  }
  return this.results.efficiencyScore;
};

// Method to add driver performance data
simulationResultSchema.methods.addDriverPerformance = function(driverData) {
  this.driverPerformance.push(driverData);
  return this.save();
};

// Method to add route performance data
simulationResultSchema.methods.addRoutePerformance = function(routeData) {
  this.routePerformance.push(routeData);
  return this.save();
};

// Static method to get recent simulations
simulationResultSchema.statics.getRecentSimulations = function(limit = 10) {
  return this.find({ status: 'completed' })
    .sort({ runDate: -1 })
    .limit(limit)
    .populate('runByUser', 'name email')
    .select('simulationId inputs results runDate executionTime');
};

// Static method to get simulation statistics
simulationResultSchema.statics.getSimulationStats = function() {
  return this.aggregate([
    { $match: { status: 'completed' } },
    {
      $group: {
        _id: null,
        totalSimulations: { $sum: 1 },
        avgProfit: { $avg: '$results.totalProfit' },
        avgEfficiency: { $avg: '$results.efficiencyScore' },
        maxProfit: { $max: '$results.totalProfit' },
        minProfit: { $min: '$results.totalProfit' }
      }
    }
  ]);
};

module.exports = mongoose.model('SimulationResult', simulationResultSchema);
