import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const Simulation = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    numDrivers: 3,
    startTime: '08:00',
    maxHoursPerDay: 9
  });

  useEffect(() => {
    fetchSimulationHistory();
  }, []);

  const fetchSimulationHistory = async () => {
    try {
      const response = await api.getSimulations();
      setHistory(response.data?.simulations || []);
    } catch (error) {
      console.error('Failed to fetch simulation history:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setIsRunning(true);
    
    try {
      toast.loading('Running simulation...', { id: 'simulation' });
      const response = await api.runSimulation(formData);
      const simulation = response.data?.simulation;
      
      if (simulation) {
        setResults(simulation);
        toast.success('Simulation completed successfully!', { id: 'simulation' });
        fetchSimulationHistory();
      }
    } catch (error) {
      toast.error(error.message || 'Simulation failed', { id: 'simulation' });
    } finally {
      setLoading(false);
      setIsRunning(false);
    }
  };

  const resetSimulation = () => {
    setResults(null);
    setFormData({
      numDrivers: 3,
      startTime: '08:00',
      maxHoursPerDay: 9
    });
  };

  const formatCurrency = (amount) => {
    return `₹${Number(amount).toLocaleString()}`;
  };

  const formatTime = (hours) => {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  };

  // Prepare chart data
  const performanceData = history.slice(-10).map((sim, index) => ({
    run: index + 1,
    profit: sim.results?.totalProfit || 0,
    efficiency: sim.results?.efficiencyScore || 0,
    deliveries: sim.results?.totalDeliveries || 0,
    onTimeRate: sim.results?.totalDeliveries 
      ? (sim.results.onTimeDeliveries / sim.results.totalDeliveries * 100) 
      : 0
  }));

  const costBreakdownData = results ? [
    { name: 'Revenue', value: results.results?.totalRevenue || 0, color: '#10B981' },
    { name: 'Fuel Cost', value: results.results?.totalFuelCost || 0, color: '#EF4444' },
    { name: 'Penalties', value: results.results?.totalPenalties || 0, color: '#F59E0B' },
    { name: 'Net Profit', value: results.results?.totalProfit || 0, color: '#3B82F6' }
  ] : [];

  const deliveryData = results ? [
    { name: 'On Time', value: results.results?.onTimeDeliveries || 0, color: '#10B981' },
    { name: 'Late', value: results.results?.lateDeliveries || 0, color: '#EF4444' }
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Delivery Simulation</h1>
          <p className="mt-2 text-gray-600">
            Run delivery simulations to optimize performance and analyze KPIs
          </p>
        </div>
        {results && (
          <button 
            onClick={resetSimulation}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            New Simulation
          </button>
        )}
      </div>

      {!results ? (
        // Simulation Setup Form
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Simulation Parameters</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Number of Drivers</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={formData.numDrivers}
                  onChange={(e) => setFormData({...formData, numDrivers: parseInt(e.target.value)})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Time</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Max Hours per Day</label>
                <input
                  type="number"
                  min="4"
                  max="12"
                  value={formData.maxHoursPerDay}
                  onChange={(e) => setFormData({...formData, maxHoursPerDay: parseInt(e.target.value)})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  required
                />
              </div>
            </div>
            
            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Running Simulation...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-7-9h.01M8 19h.01M16 19h.01M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9z" />
                    </svg>
                    Run Simulation
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        // Simulation Results
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Profit</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatCurrency(results.results?.totalProfit || 0)}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Efficiency Score</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {results.results?.efficiencyScore || 0}%
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Deliveries</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {results.results?.totalDeliveries || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Avg. Delivery Time</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {results.results?.averageDeliveryTime || 0} min
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Cost Breakdown */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Financial Breakdown</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={costBreakdownData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Bar dataKey="value" fill="#10B981" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Delivery Performance */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Delivery Performance</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={deliveryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {deliveryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Simulation Details */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Simulation Details</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Simulation ID</p>
                <p className="font-medium">{results.simulationId}</p>
              </div>
              <div>
                <p className="text-gray-500">Drivers</p>
                <p className="font-medium">{results.inputs?.numDrivers}</p>
              </div>
              <div>
                <p className="text-gray-500">Start Time</p>
                <p className="font-medium">{results.inputs?.startTime}</p>
              </div>
              <div>
                <p className="text-gray-500">Execution Time</p>
                <p className="font-medium">{results.executionTime}ms</p>
              </div>
              <div>
                <p className="text-gray-500">Revenue</p>
                <p className="font-medium">{formatCurrency(results.results?.totalRevenue || 0)}</p>
              </div>
              <div>
                <p className="text-gray-500">Fuel Cost</p>
                <p className="font-medium">{formatCurrency(results.results?.totalFuelCost || 0)}</p>
              </div>
              <div>
                <p className="text-gray-500">Bonuses</p>
                <p className="font-medium">{formatCurrency(results.results?.totalBonuses || 0)}</p>
              </div>
              <div>
                <p className="text-gray-500">Penalties</p>
                <p className="font-medium">{formatCurrency(results.results?.totalPenalties || 0)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Historical Performance */}
      {performanceData.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Historical Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="run" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Line 
                yAxisId="left" 
                type="monotone" 
                dataKey="profit" 
                stroke="#10B981" 
                name="Profit (₹)"
              />
              <Line 
                yAxisId="right" 
                type="monotone" 
                dataKey="efficiency" 
                stroke="#3B82F6" 
                name="Efficiency (%)"
              />
              <Line 
                yAxisId="right" 
                type="monotone" 
                dataKey="onTimeRate" 
                stroke="#F59E0B" 
                name="On-time Rate (%)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Simulation;
