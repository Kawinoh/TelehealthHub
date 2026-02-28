'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import {
  Package, TrendingUp, DollarSign, Clock, CheckCircle,
  AlertCircle, Truck, ShoppingCart, BarChart3, Calendar
} from 'lucide-react';
import { orderAPI } from '@/lib/api';

export default function PharmacyDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    revenue: 0,
    todayOrders: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await orderAPI.getAll();
      const allOrders = response.data.data;

      setOrders(allOrders.slice(0, 5));

      // Calculate stats
      const today = new Date().toDateString();
      const todayCount = allOrders.filter((o: any) =>
        new Date(o.createdAt).toDateString() === today
      ).length;

      const pending = allOrders.filter((o: any) =>
        ['pending', 'confirmed', 'processing'].includes(o.status)
      ).length;

      const completed = allOrders.filter((o: any) =>
        o.status === 'delivered'
      ).length;

      const totalRevenue = allOrders
        .filter((o: any) => o.paymentStatus === 'paid')
        .reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0);

      setStats({
        totalOrders: allOrders.length,
        pendingOrders: pending,
        completedOrders: completed,
        revenue: totalRevenue,
        todayOrders: todayCount
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-orange-100 text-orange-700',
      confirmed: 'bg-blue-100 text-blue-700',
      processing: 'bg-purple-100 text-purple-700',
      'out-for-delivery': 'bg-indigo-100 text-indigo-700',
      delivered: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <ProtectedRoute allowedRoles={['pharmacy']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.pharmacyName || user?.name}! 💊
            </h1>
            <p className="text-gray-600">Here's your pharmacy overview for today</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <ShoppingCart className="w-6 h-6 text-orange-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.todayOrders}</h3>
              <p className="text-sm text-gray-600">Today's Orders</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.pendingOrders}</h3>
              <p className="text-sm text-gray-600">Pending Orders</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.completedOrders}</h3>
              <p className="text-sm text-gray-600">Completed Orders</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalOrders}</h3>
              <p className="text-sm text-gray-600">Total Orders</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">KES {stats.revenue.toLocaleString()}</h3>
              <p className="text-sm text-gray-600">Total Revenue</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Link
              href="/pharmacy/orders"
              className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <Package className="w-8 h-8" />
                <span className="text-sm opacity-75">Manage</span>
              </div>
              <h3 className="text-xl font-bold mb-2">View Orders</h3>
              <p className="text-sm opacity-90">Process customer orders</p>
            </Link>

            <Link
              href="/pharmacy/inventory"
              className="bg-gradient-to-br from-green-600 to-green-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <ShoppingCart className="w-8 h-8" />
                <span className="text-sm opacity-75">Update</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Inventory</h3>
              <p className="text-sm opacity-90">Manage stock levels</p>
            </Link>

            <Link
              href="/pharmacy/deliveries"
              className="bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <Truck className="w-8 h-8" />
                <span className="text-sm opacity-75">Track</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Deliveries</h3>
              <p className="text-sm opacity-90">Track order deliveries</p>
            </Link>

            <Link
              href="/pharmacy/orders"
              className="bg-gradient-to-br from-orange-600 to-orange-700 text-white rounded-xl p-6 hover:shadow-lg transition block"
            >
              <div className="flex items-center justify-between mb-4">
                <BarChart3 className="w-8 h-8" />
                <span className="text-sm opacity-75">View</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Analytics</h3>
              <p className="text-sm opacity-90">View performance</p>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Orders */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Orders</h2>
                <Link href="/pharmacy/orders" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                  View All
                </Link>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">Order #{order.orderNumber}</h3>
                          <p className="text-sm text-gray-600">{order.patient?.name}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{order.items?.length || 0} item(s)</span>
                        <span className="font-semibold text-gray-900">KES {order.totalAmount}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mt-2">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No orders yet</p>
                </div>
              )}
            </div>

            {/* Pending Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Pending Actions</h2>
                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-semibold">
                  {stats.pendingOrders} pending
                </span>
              </div>

              <div className="space-y-4">
                <div className="border border-orange-200 bg-orange-50 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Orders Awaiting Confirmation</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        You have {stats.pendingOrders} orders that need to be confirmed and processed.
                      </p>
                      <Link
                        href="/pharmacy/orders?status=pending"
                        className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        Review Orders →
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <Truck className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Ready for Delivery</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        Check orders that are ready to be dispatched for delivery.
                      </p>
                      <Link
                        href="/pharmacy/deliveries"
                        className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        View Deliveries →
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="border border-green-200 bg-green-50 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <ShoppingCart className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Inventory Management</h3>
                      <p className="text-sm text-gray-600 mb-3">
                        Keep your inventory updated to ensure smooth order fulfillment.
                      </p>
                      <Link
                        href="/pharmacy/inventory"
                        className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                      >
                        Manage Inventory →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Business Tip */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl p-6 text-white">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">Business Tip</h3>
                <p className="text-blue-50">
                  Respond to orders quickly to improve customer satisfaction. Aim to confirm orders within 30 minutes of receipt.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
