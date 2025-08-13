const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: [true, 'Please provide order ID'],
    unique: true,
    uppercase: true,
    match: [/^ORD\d{6}$/, 'Order ID must be in format ORD000001']
  },
  customerName: {
    type: String,
    required: [true, 'Please provide customer name'],
    trim: true,
    maxlength: [100, 'Customer name cannot exceed 100 characters']
  },
  customerPhone: {
    type: String,
    required: [true, 'Please provide customer phone'],
    match: [/^\+?[1-9]\d{1,14}$/, 'Please provide a valid phone number']
  },
  customerAddress: {
    type: String,
    required: [true, 'Please provide delivery address'],
    trim: true,
    maxlength: [200, 'Address cannot exceed 200 characters']
  },
  valueRs: {
    type: Number,
    required: [true, 'Please provide order value in Rupees'],
    min: [1, 'Order value must be at least ₹1'],
    max: [50000, 'Order value cannot exceed ₹50,000']
  },
  assignedRoute: {
    type: mongoose.Schema.ObjectId,
    ref: 'Route',
    required: [true, 'Please assign a route to this order']
  },
  assignedDriver: {
    type: mongoose.Schema.ObjectId,
    ref: 'Driver',
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'cancelled', 'failed'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  // Delivery tracking
  deliveryTimestamp: {
    type: Date,
    default: null
  },
  actualDeliveryTime: {
    type: Number, // in minutes
    default: null
  },
  isOnTime: {
    type: Boolean,
    default: null
  },
  // Financial calculations
  deliveryFee: {
    type: Number,
    default: 0
  },
  fuelCost: {
    type: Number,
    default: 0
  },
  penalty: {
    type: Number,
    default: 0
  },
  bonus: {
    type: Number,
    default: 0
  },
  totalProfit: {
    type: Number,
    default: 0
  },
  // Order timing
  orderDate: {
    type: Date,
    default: Date.now
  },
  expectedDeliveryDate: {
    type: Date,
    required: [true, 'Please provide expected delivery date']
  },
  pickupTime: {
    type: Date,
    default: null
  },
  // Additional details
  items: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1']
    },
    weight: {
      type: Number, // in kg
      default: 0
    }
  }],
  totalWeight: {
    type: Number, // in kg
    default: 0
  },
  specialInstructions: {
    type: String,
    maxlength: [500, 'Instructions cannot exceed 500 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better performance
orderSchema.index({ orderId: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ assignedRoute: 1 });
orderSchema.index({ assignedDriver: 1 });
orderSchema.index({ orderDate: -1 });
orderSchema.index({ expectedDeliveryDate: 1 });
orderSchema.index({ valueRs: -1 });

// Virtual for checking if order is high value (>₹1000)
orderSchema.virtual('isHighValue').get(function() {
  return this.valueRs > 1000;
});

// Virtual for order age in hours
orderSchema.virtual('orderAgeHours').get(function() {
  return Math.floor((Date.now() - this.orderDate.getTime()) / (1000 * 60 * 60));
});

// Method to calculate profit based on GreenCart rules
orderSchema.methods.calculateProfit = function() {
  let profit = this.valueRs;
  
  // Apply late delivery penalty: ₹50 if late
  if (this.isOnTime === false) {
    this.penalty = 50;
    profit -= this.penalty;
  }
  
  // Apply high-value bonus: 10% bonus if >₹1000 AND delivered on time
  if (this.isHighValue && this.isOnTime === true) {
    this.bonus = Math.round(this.valueRs * 0.1);
    profit += this.bonus;
  }
  
  // Subtract fuel cost
  profit -= this.fuelCost;
  
  this.totalProfit = Math.round(profit);
  return this.totalProfit;
};

// Method to mark order as delivered
orderSchema.methods.markAsDelivered = function(actualDeliveryTime, route) {
  this.status = 'delivered';
  this.deliveryTimestamp = new Date();
  this.actualDeliveryTime = actualDeliveryTime;
  
  // Check if delivery is on time (base time + 10 minutes buffer)
  const allowedTime = route.baseTime + 10;
  this.isOnTime = actualDeliveryTime <= allowedTime;
  
  // Calculate fuel cost
  this.fuelCost = route.baseFuelCost;
  
  // Calculate final profit
  this.calculateProfit();
  
  return this.save();
};

// Pre-save middleware to calculate total weight
orderSchema.pre('save', function(next) {
  if (this.items && this.items.length > 0) {
    this.totalWeight = this.items.reduce((total, item) => total + (item.weight * item.quantity), 0);
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
