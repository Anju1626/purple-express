import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const Routes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    routeName: '',
    startLocation: '',
    endLocation: '',
    distance: '',
    estimatedTravelTime: '',
    trafficLevel: 'low'
  });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const response = await api.getRoutes();
      setRoutes(response.data?.routes || []);
    } catch (error) {
      toast.error('Failed to fetch routes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateRoute(editingId, formData);
        toast.success('Route updated successfully');
      } else {
        await api.createRoute(formData);
        toast.success('Route created successfully');
      }
      setShowModal(false);
      setFormData({
        routeName: '',
        startLocation: '',
        endLocation: '',
        distance: '',
        estimatedTravelTime: '',
        trafficLevel: 'low'
      });
      setEditingId(null);
      fetchRoutes();
    } catch (error) {
      toast.error(error.message || 'Failed to save route');
    }
  };

  const handleEdit = (route) => {
    setFormData({
      routeName: route.routeName || '',
      startLocation: route.startLocation || '',
      endLocation: route.endLocation || '',
      distance: route.distance || '',
      estimatedTravelTime: route.estimatedTravelTime || '',
      trafficLevel: route.trafficLevel || 'low'
    });
    setEditingId(route.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this route?')) {
      try {
        await api.deleteRoute(id);
        toast.success('Route deleted successfully');
        fetchRoutes();
      } catch (error) {
        toast.error('Failed to delete route');
      }
    }
  };

  const openModal = () => {
    setFormData({
      routeName: '',
      startLocation: '',
      endLocation: '',
      distance: '',
      estimatedTravelTime: '',
      trafficLevel: 'low'
    });
    setEditingId(null);
    setShowModal(true);
  };

  const getTrafficColor = (level) => {
    switch (level) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateFuelCost = (distance, trafficLevel) => {
    const baseRate = 5; // ₹5 per km
    const multiplier = trafficLevel === 'low' ? 1 : trafficLevel === 'medium' ? 1.2 : 1.5;
    return (distance * baseRate * multiplier).toFixed(2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Route Management</h1>
          <p className="mt-2 text-gray-600">
            Manage delivery routes and traffic conditions
          </p>
        </div>
        <button 
          onClick={openModal}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
        >
          Add New Route
        </button>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            Active Routes ({routes.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Route</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Distance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Traffic</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fuel Cost</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {routes.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No routes found. Add your first route to get started.
                  </td>
                </tr>
              ) : (
                routes.map((route) => (
                  <tr key={route.id}>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {route.routeName || `${route.startLocation} → ${route.endLocation}`}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {route.distance} km
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${getTrafficColor(route.trafficLevel)}`}>
                        {route.trafficLevel}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      ₹{route.baseFuelCost || calculateFuelCost(route.distance, route.trafficLevel)}
                    </td>
                    <td className="px-6 py-4 text-sm space-x-2">
                      <button onClick={() => handleEdit(route)} className="text-blue-600">Edit</button>
                      <button onClick={() => handleDelete(route.id)} className="text-red-600">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg w-96">
            <h3 className="text-lg font-medium mb-4">
              {editingId ? 'Edit Route' : 'Add New Route'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Route Name"
                value={formData.routeName}
                onChange={(e) => setFormData({...formData, routeName: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="text"
                placeholder="Start Location"
                value={formData.startLocation}
                onChange={(e) => setFormData({...formData, startLocation: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="text"
                placeholder="End Location"
                value={formData.endLocation}
                onChange={(e) => setFormData({...formData, endLocation: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
              <input
                type="number"
                step="0.1"
                placeholder="Distance (km)"
                value={formData.distance}
                onChange={(e) => setFormData({...formData, distance: e.target.value})}
                className="w-full p-2 border rounded"
                required
              />
              <select
                value={formData.trafficLevel}
                onChange={(e) => setFormData({...formData, trafficLevel: e.target.value})}
                className="w-full p-2 border rounded"
              >
                <option value="low">Low Traffic</option>
                <option value="medium">Medium Traffic</option>
                <option value="high">High Traffic</option>
              </select>
              <div className="flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Routes;
