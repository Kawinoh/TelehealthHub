'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  Users, Building2, Stethoscope, Package, DollarSign,
  TrendingUp, Activity, AlertCircle, CheckCircle, Clock,
  BarChart3, Calendar
} from 'lucide-react';
import { consultationAPI, orderAPI } from '@/lib/api';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    patients: 0,
    doctors: 0,
    pharmacies: 0,
    consultations: 0,
    orders: 0,
    revenue: 0,
    pendingVerifications: 0,
    pendingSettlements: 0
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [consultRes, orderRes] = await Promise.all([
        consultationAPI.getAll(),
        orderAPI.getAll()
      ]);

      const consultations = consultRes.data.data;
      const orders = orderRes.data.data;

      // Calculate revenue
      const totalRevenue = orders
        .filter((o: any) => o.paymentStatus === 'paid')
        .reduce((sum: number, o: any) => sum + (o.totalAmount || 0), 0);

      // Mock user stats - in production, fetch from user API
      setStats({
        totalUsers: 150,
        patients: 100,
        doctors: 25,
        pharmacies: 25,
        consultations: consultations.length,
        orders: orders.length,
        revenue: totalRevenue,
        pendingVerifications: 8,
        pendingSettlements: 12
      });

      // Recent activity
      const activity = [
        ...consultations.slice(0, 3).map((c: any) => ({
          type: 'consultation',
          data: c,
          timestamp: c.createdAt
        })),
        ...orders.slice(0, 3).map((o: any) => ({
          type: 'order',
          data: o,
          timestamp: o.createdAt
        }))
      ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 5);

      setRecentActivity(activity);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Admin Dashboard 🎯
            </h1>
            <p className="text-gray-600">Platform overview and management</p>
          </div>

          {/* Alert Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {stats.pendingVerifications > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-6 h-6 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Pending Verifications</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {stats.pendingVerifications} users awaiting verification
                    </p>
                    <Link
                      href="/admin/users?status=pending"
                      className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      Review Users →
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {stats.pendingSettlements > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <DollarSign className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900 mb-1">Pending Settlements</h3>
                    <p className="text-sm text-gray-600 mb-3">
                      {stats.pendingSettlements} settlements need processing
                    </p>
                    <Link
                      href="/admin/settlements"
                      className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      Process Settlements →
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalUsers}</h3>
              <p className="text-sm text-gray-600">Total Users</p>
              <div className="mt-3 flex items-center space-x-4 text-xs text-gray-500">
                <span>Patients: {stats.patients}</span>
                <span>Doctors: {stats.doctors}</span>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Stethoscope className="w-6 h-6 text-green-600" />
                </div>
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.consultations}</h3>
              <p className="text-sm text-gray-600">Total Consultations</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
              <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.orders}</h3>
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

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-orange-600" />
                </div>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.pharmacies}</h3>
              <p className="text-sm text-gray-600">Active Pharmacies</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.pendingVerifications}</h3>
              <p className="text-sm text-gray-600">Pending Verifications</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.pendingSettlements}</h3>
              <p className="text-sm text-gray-600">Pending Settlements</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">87%</h3>
              <p className="text-sm text-gray-600">Platform Health</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link
              href="/admin/users"
              className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <Users className="w-8 h-8" />
                <span className="text-sm opacity-75">Manage</span>
              </div>
              <h3 className="text-xl font-bold mb-2">User Management</h3>
              <p className="text-sm opacity-90">Verify and manage users</p>
            </Link>

            <Link
              href="/admin/settlements"
              className="bg-gradient-to-br from-green-600 to-green-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-8 h-8" />
                <span className="text-sm opacity-75">Process</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Settlements</h3>
              <p className="text-sm opacity-90">Process payments</p>
            </Link>

            <div className="bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <BarChart3 className="w-8 h-8" />
                <span className="text-sm opacity-75">View</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Analytics</h3>
              <p className="text-sm opacity-90">Platform insights</p>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Platform Activity</h2>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
              </div>
            ) : recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      activity.type === 'consultation' ? 'bg-blue-100' : 'bg-purple-100'
                    }`}>
                      {activity.type === 'consultation' ? (
                        <Stethoscope className={`w-5 h-5 ${
                          activity.type === 'consultation' ? 'text-blue-600' : 'text-purple-600'
                        }`} />
                      ) : (
                        <Package className="w-5 h-5 text-purple-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">
                        {activity.type === 'consultation' ? 'New Consultation' : 'New Order'}
                      </p>
                      <p className="text-sm text-gray-600">
                        {activity.type === 'consultation' 
                          ? `${activity.data.patient?.name} with Dr. ${activity.data.doctor?.name}`
                          : `Order #${activity.data.orderNumber} - ${activity.data.patient?.name}`
                        }
                      </p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                        <Calendar className="w-3 h-3" />
                        <span>{new Date(activity.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
