const express = require('express');
const router = express.Router();

// Test data for integration testing (in-memory)
let testData = {
  users: [
    {
      id: 'user1',
      name: 'Test Manager',
      email: 'manager@greencart.com',
      role: 'manager',
      isActive: true,
      createdAt: new Date('2024-01-01')
    }
  ],
  drivers: [
    {
      id: 'driver1',
      name: 'John Smith',
      employeeId: 'DRV0001',
      licenseNumber: 'DL001234',
      phoneNumber: '+1-555-0101',
      currentShiftHours: 0,
      past7DayHours: 0,
      status: 'available',
      isActive: true,
      createdAt: new Date('2024-01-01')
    },
    {
      id: 'driver2', 
      name: 'Sarah Johnson',
      employeeId: 'DRV0002',
      licenseNumber: 'DL005678',
      phoneNumber: '+1-555-0102',
      currentShiftHours: 0,
      past7DayHours: 0,
      status: 'available',
      isActive: true,
      createdAt: new Date('2024-01-01')
    },
    {
      id: 'driver3',
      name: 'Mike Williams', 
      employeeId: 'DRV0003',
      licenseNumber: 'DL009012',
      phoneNumber: '+1-555-0103',
      currentShiftHours: 0,
      past7DayHours: 0,
      status: 'available',
      isActive: true,
      createdAt: new Date('2024-01-01')
    }
  ],
  routes: [
    {
      id: 'route1',
      routeId: 'RT0001',
      name: 'Downtown Express',
      startLocation: 'Warehouse A',
      endLocation: 'Downtown Hub',
      distance: 15.5,
      trafficLevel: 'Medium',
      baseTime: 45,
      isActive: true,
      createdAt: new Date('2024-01-01'),
      baseFuelCost: 77.5
    },
    {
      id: 'route2',
      routeId: 'RT0002', 
      name: 'Suburban Loop',
      startLocation: 'Warehouse B',
      endLocation: 'Suburban Plaza',
      distance: 22.3,
      trafficLevel: 'Medium',
      baseTime: 60,
      isActive: true,
      createdAt: new Date('2024-01-01'),
      baseFuelCost: 111.5
    },
    {
      id: 'route3',
      routeId: 'RT0003',
      name: 'Industrial Zone',
      startLocation: 'Central Hub', 
      endLocation: 'Industrial District',
      distance: 18.7,
      trafficLevel: 'Medium',
      baseTime: 50,
      isActive: true,
      createdAt: new Date('2024-01-01'),
      baseFuelCost: 93.5
    }
  ],
  orders: [],
  simulations: []
};

// @route   GET /api/test/status
// @desc    Get test system status
// @access  Public
router.get('/status', (req, res) => {
  res.json({
    success: true,
    message: 'Integration test system is running',
    data: {
      totalUsers: testData.users.length,
      totalDrivers: testData.drivers.length,
      totalRoutes: testData.routes.length,
      totalOrders: testData.orders.length,
      totalSimulations: testData.simulations.length
    },
    timestamp: new Date().toISOString()
  });
});

// @route   POST /api/test/auth/register
// @desc    Test user registration without database
// @access  Public
router.post('/auth/register', (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Input validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    // Check if user already exists
    const existingUser = testData.users.find(user => user.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Create test user
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      role: role || 'manager',
      isActive: true,
      createdAt: new Date()
    };

    testData.users.push(newUser);

    // Mock JWT token
    const mockToken = `mock_jwt_token_${Date.now()}`;

    res.status(201).json({
      success: true,
      token: mockToken,
      data: {
        user: newUser
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Test registration error',
      error: error.message
    });
  }
});

// @route   POST /api/test/auth/login
// @desc    Test user login without database
// @access  Public
router.post('/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find test user
    const user = testData.users.find(user => user.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Mock JWT token
    const mockToken = `mock_jwt_token_${Date.now()}`;

    res.status(200).json({
      success: true,
      token: mockToken,
      data: {
        user
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Test login error',
      error: error.message
    });
  }
});

// @route   POST /api/test/drivers
// @desc    Test driver creation
// @access  Public
router.post('/drivers', (req, res) => {
  try {
    const { name, employeeId, licenseNumber, phoneNumber } = req.body;

    const newDriver = {
      id: Date.now().toString(),
      name,
      employeeId: employeeId || `DRV${String(testData.drivers.length + 1).padStart(4, '0')}`,
      licenseNumber,
      phoneNumber,
      currentShiftHours: 0,
      past7DayHours: 0,
      status: 'available',
      isActive: true,
      createdAt: new Date()
    };

    testData.drivers.push(newDriver);

    res.status(201).json({
      success: true,
      data: {
        driver: newDriver
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Test driver creation error',
      error: error.message
    });
  }
});

// @route   GET /api/test/drivers
// @desc    Get all test drivers
// @access  Public
router.get('/drivers', (req, res) => {
  res.json({
    success: true,
    count: testData.drivers.length,
    data: {
      drivers: testData.drivers
    }
  });
});

// @route   POST /api/test/routes
// @desc    Test route creation
// @access  Public
router.post('/routes', (req, res) => {
  try {
    const { name, startLocation, endLocation, distance, trafficLevel, baseTime } = req.body;

    const newRoute = {
      id: Date.now().toString(),
      routeId: `RT${String(testData.routes.length + 1).padStart(4, '0')}`,
      name,
      startLocation,
      endLocation,
      distance: parseFloat(distance),
      trafficLevel: trafficLevel || 'Medium',
      baseTime: parseInt(baseTime),
      isActive: true,
      createdAt: new Date(),
      // Calculate fuel cost
      baseFuelCost: parseFloat(distance) * (5 + (trafficLevel === 'High' ? 2 : 0))
    };

    testData.routes.push(newRoute);

    res.status(201).json({
      success: true,
      data: {
        route: newRoute
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Test route creation error',
      error: error.message
    });
  }
});

// @route   GET /api/test/routes
// @desc    Get all test routes
// @access  Public
router.get('/routes', (req, res) => {
  res.json({
    success: true,
    count: testData.routes.length,
    data: {
      routes: testData.routes
    }
  });
});

// @route   POST /api/test/orders
// @desc    Test order creation
// @access  Public
router.post('/orders', (req, res) => {
  try {
    const { customerName, customerAddress, items, routeId, priority, specialInstructions } = req.body;

    // Calculate total value
    const totalValue = items.reduce((sum, item) => sum + (item.value * item.quantity), 0);
    
    // Find route
    const route = testData.routes.find(r => r.id === routeId);
    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found'
      });
    }

    const newOrder = {
      id: Date.now().toString(),
      orderId: `ORD${String(testData.orders.length + 1).padStart(4, '0')}`,
      customerName,
      customerAddress,
      items,
      totalValue,
      routeId,
      priority: priority || 'medium',
      specialInstructions,
      status: 'pending',
      isActive: true,
      createdAt: new Date(),
      estimatedDeliveryTime: new Date(Date.now() + route.estimatedTravelTime * 60000)
    };

    testData.orders.push(newOrder);

    res.status(201).json({
      success: true,
      data: {
        order: newOrder
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Test order creation error',
      error: error.message
    });
  }
});

// @route   POST /api/test/simulate
// @desc    Test simulation execution
// @access  Public
router.post('/simulate', (req, res) => {
  try {
    const { numDrivers, startTime, maxHoursPerDay } = req.body;

    // Input validation
    if (!numDrivers || !startTime || !maxHoursPerDay) {
      return res.status(400).json({
        success: false,
        message: 'Please provide numDrivers, startTime, and maxHoursPerDay'
      });
    }

    // Mock simulation results
    const mockResults = {
      simulationId: `SIM${Date.now()}`,
      inputs: {
        numDrivers: parseInt(numDrivers),
        startTime,
        maxHoursPerDay: parseInt(maxHoursPerDay)
      },
      results: {
        totalProfit: Math.floor(Math.random() * 10000) + 5000,
        totalRevenue: Math.floor(Math.random() * 15000) + 8000,
        totalFuelCost: Math.floor(Math.random() * 2000) + 500,
        totalPenalties: Math.floor(Math.random() * 500),
        totalBonuses: Math.floor(Math.random() * 1000),
        efficiencyScore: Math.floor(Math.random() * 30) + 70,
        onTimeDeliveries: Math.floor(Math.random() * 80) + 20,
        lateDeliveries: Math.floor(Math.random() * 20) + 5,
        totalDeliveries: 0,
        averageDeliveryTime: Math.floor(Math.random() * 30) + 30
      },
      runDate: new Date(),
      status: 'completed',
      executionTime: Math.floor(Math.random() * 5000) + 1000
    };

    // Calculate totals
    mockResults.results.totalDeliveries = 
      mockResults.results.onTimeDeliveries + mockResults.results.lateDeliveries;

    testData.simulations.push(mockResults);

    res.status(200).json({
      success: true,
      message: 'Simulation completed successfully',
      data: {
        simulation: mockResults
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Test simulation error',
      error: error.message
    });
  }
});

// @route   GET /api/test/reset
// @desc    Reset all test data
// @access  Public
router.get('/reset', (req, res) => {
  testData = {
    users: [],
    drivers: [],
    routes: [],
    orders: [],
    simulations: []
  };

  res.json({
    success: true,
    message: 'All test data has been reset'
  });
});

module.exports = router;
