'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { 
  Package, Search, Plus, Edit, Trash2, AlertTriangle,
  CheckCircle, Pill, Calendar, DollarSign, TrendingDown
} from 'lucide-react';

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  price: number;
  expiryDate: string;
  supplier: string;
  lastRestocked: string;
}

export default function InventoryManagementPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  // Mock inventory data - In production, fetch from API
  const [inventory, setInventory] = useState<InventoryItem[]>([
    {
      id: '1',
      name: 'Amoxicillin 500mg',
      category: 'Antibiotics',
      quantity: 150,
      minQuantity: 50,
      price: 50,
      expiryDate: '2025-12-31',
      supplier: 'MedSupply Kenya',
      lastRestocked: '2025-01-15'
    },
    {
      id: '2',
      name: 'Paracetamol 500mg',
      category: 'Pain Relief',
      quantity: 30,
      minQuantity: 100,
      price: 20,
      expiryDate: '2025-06-30',
      supplier: 'PharmaCare Ltd',
      lastRestocked: '2024-12-20'
    },
    {
      id: '3',
      name: 'Ibuprofen 400mg',
      category: 'Pain Relief',
      quantity: 200,
      minQuantity: 75,
      price: 35,
      expiryDate: '2026-03-15',
      supplier: 'MedSupply Kenya',
      lastRestocked: '2025-01-10'
    },
    {
      id: '4',
      name: 'Metformin 500mg',
      category: 'Diabetes',
      quantity: 80,
      minQuantity: 60,
      price: 45,
      expiryDate: '2025-09-20',
      supplier: 'HealthPlus Distributors',
      lastRestocked: '2025-01-05'
    }
  ]);

  const filteredInventory = inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.supplier.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockItems = inventory.filter(item => item.quantity <= item.minQuantity);
  const expiringItems = inventory.filter(item => {
    const daysUntilExpiry = Math.floor((new Date(item.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0;
  });

  const getStockStatus = (item: InventoryItem) => {
    if (item.quantity === 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-700 border-red-200' };
    if (item.quantity <= item.minQuantity) return { label: 'Low Stock', color: 'bg-orange-100 text-orange-700 border-orange-200' };
    return { label: 'In Stock', color: 'bg-green-100 text-green-700 border-green-200' };
  };

  const categories = ['all', ...Array.from(new Set(inventory.map(item => item.category)))];

  return (
    <ProtectedRoute allowedRoles={['pharmacy']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Inventory Management</h1>
              <p className="text-gray-600">Manage your pharmacy stock and supplies</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 md:mt-0 inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition"
            >
              <Plus className="w-5 h-5" />
              <span>Add Item</span>
            </button>
          </div>

          {/* Alert Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {lowStockItems.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Low Stock Alert</h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {lowStockItems.length} item(s) are running low on stock
                    </p>
                    <div className="space-y-1">
                      {lowStockItems.slice(0, 3).map(item => (
                        <p key={item.id} className="text-xs text-gray-700">
                          • {item.name} ({item.quantity} left)
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {expiringItems.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Expiring Soon</h3>
                    <p className="text-sm text-gray-600 mb-2">
                      {expiringItems.length} item(s) expiring within 90 days
                    </p>
                    <div className="space-y-1">
                      {expiringItems.slice(0, 3).map(item => (
                        <p key={item.id} className="text-xs text-gray-700">
                          • {item.name} (Exp: {new Date(item.expiryDate).toLocaleDateString()})
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by medicine name or supplier..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                />
              </div>

              <div className="relative">
                <Pill className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none appearance-none capitalize"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="capitalize">
                      {cat === 'all' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Medicine
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Stock
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Expiry
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredInventory.length > 0 ? (
                    filteredInventory.map((item) => {
                      const status = getStockStatus(item);
                      const daysUntilExpiry = Math.floor((new Date(item.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                      
                      return (
                        <tr key={item.id} className="hover:bg-gray-50 transition">
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-semibold text-gray-900">{item.name}</p>
                              <p className="text-sm text-gray-600">{item.supplier}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                              {item.category}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="font-semibold text-gray-900">{item.quantity} units</p>
                              <p className="text-xs text-gray-500">Min: {item.minQuantity}</p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-semibold text-gray-900">KES {item.price}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div>
                              <p className="text-sm text-gray-900">{new Date(item.expiryDate).toLocaleDateString()}</p>
                              <p className={`text-xs ${daysUntilExpiry <= 90 ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                                {daysUntilExpiry} days left
                              </p>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                onClick={() => setEditingItem(item)}
                                className="text-blue-600 hover:text-blue-700 p-2 hover:bg-blue-50 rounded transition"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Delete ${item.name}?`)) {
                                    setInventory(inventory.filter(i => i.id !== item.id));
                                  }
                                }}
                                className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center">
                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-600">No inventory items found</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center space-x-3 mb-2">
                <Package className="w-5 h-5 text-blue-600" />
                <p className="text-sm font-medium text-gray-600">Total Items</p>
              </div>
              <p className="text-2xl font-bold text-gray-900">{inventory.length}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center space-x-3 mb-2">
                <TrendingDown className="w-5 h-5 text-orange-600" />
                <p className="text-sm font-medium text-gray-600">Low Stock</p>
              </div>
              <p className="text-2xl font-bold text-orange-600">{lowStockItems.length}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center space-x-3 mb-2">
                <Calendar className="w-5 h-5 text-red-600" />
                <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
              </div>
              <p className="text-2xl font-bold text-red-600">{expiringItems.length}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center space-x-3 mb-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                <p className="text-sm font-medium text-gray-600">Total Value</p>
              </div>
              <p className="text-2xl font-bold text-green-600">
                KES {inventory.reduce((sum, item) => sum + (item.quantity * item.price), 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Note */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> This is a demo inventory management interface. In production, this would be connected to your pharmacy's inventory database with full CRUD operations.
            </p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
