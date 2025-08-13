import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalProfit: 6801,
    efficiencyScore: 93,
    onTimeDeliveries: 95,
    lateDeliveries: 6
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">GreenCart Logistics Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Welcome to your delivery operations control center
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm font-medium text-gray-500">Total Profit</div>
          <div className="text-2xl font-bold text-green-600">₹{stats.totalProfit}</div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm font-medium text-gray-500">Efficiency Score</div>
          <div className="text-2xl font-bold text-blue-600">{stats.efficiencyScore}%</div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm font-medium text-gray-500">On-time Deliveries</div>
          <div className="text-2xl font-bold text-green-600">{stats.onTimeDeliveries}</div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-sm font-medium text-gray-500">Late Deliveries</div>
          <div className="text-2xl font-bold text-red-600">{stats.lateDeliveries}</div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button 
            onClick={() => navigate('/simulation')}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700"
          >
            Run Simulation
          </button>
          <button 
            onClick={() => navigate('/drivers')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
          >
            Add Driver
          </button>
          <button 
            onClick={() => navigate('/routes')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
          >
            Add Route
          </button>
          <button 
            onClick={() => navigate('/orders')}
            className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700"
          >
            Add Order
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
