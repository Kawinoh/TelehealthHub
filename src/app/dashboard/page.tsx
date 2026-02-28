'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import {
  Video, FileText, Package, Calendar, Clock, MapPin,
  TrendingUp, Heart, Activity, AlertCircle
} from 'lucide-react';
import { consultationAPI, prescriptionAPI, orderAPI } from '@/lib/api';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [consultRes, prescRes, orderRes] = await Promise.all([
        consultationAPI.getAll(),
        prescriptionAPI.getAll(),
        orderAPI.getAll(),
      ]);

      setConsultations(consultRes.data.data.slice(0, 3));
      setPrescriptions(prescRes.data.data.slice(0, 3));
      setOrders(orderRes.data.data.slice(0, 3));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      scheduled: 'bg-blue-100 text-blue-700',
      'in-progress': 'bg-yellow-100 text-yellow-700',
      completed: 'bg-green-100 text-green-700',
      cancelled: 'bg-red-100 text-red-700',
      pending: 'bg-orange-100 text-orange-700',
      dispensed: 'bg-green-100 text-green-700',
      processing: 'bg-blue-100 text-blue-700',
      delivered: 'bg-green-100 text-green-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-gray-600">Here's your health overview</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Video className="w-6 h-6 text-blue-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{consultations.length}</h3>
              <p className="text-sm text-gray-600">Total Consultations</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{prescriptions.length}</h3>
              <p className="text-sm text-gray-600">Prescriptions</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{orders.length}</h3>
              <p className="text-sm text-gray-600">Medicine Orders</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <Heart className="w-6 h-6 text-red-600" />
                </div>
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {loading ? '...' : consultations.length > 0 ? 'Great' : prescriptions.length > 0 ? 'Healthy' : 'No visits yet'}
              </h3>
              <p className="text-sm text-gray-600">Health Status</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link
              href="/consultations/book"
              className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <Video className="w-8 h-8" />
                <span className="text-sm opacity-75">Quick Action</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Book Consultation</h3>
              <p className="text-sm opacity-90">Connect with a doctor now</p>
            </Link>

            <Link
              href="/prescriptions"
              className="bg-gradient-to-br from-green-600 to-green-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <FileText className="w-8 h-8" />
                <span className="text-sm opacity-75">View All</span>
              </div>
              <h3 className="text-xl font-bold mb-2">My Prescriptions</h3>
              <p className="text-sm opacity-90">View and order medicines</p>
            </Link>

            <Link
              href="/orders"
              className="bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <Package className="w-8 h-8" />
                <span className="text-sm opacity-75">Track</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Track Orders</h3>
              <p className="text-sm opacity-90">Monitor delivery status</p>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upcoming Consultations */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Upcoming Consultations</h2>
                <Link href="/consultations" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                  View All
                </Link>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                </div>
              ) : consultations.length > 0 ? (
                <div className="space-y-4">
                  {consultations.map((consultation) => (
                    <div key={consultation._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">Dr. {consultation.doctor?.name}</h3>
                          <p className="text-sm text-gray-600">{consultation.doctor?.specialization}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(consultation.status)}`}>
                          {consultation.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(consultation.scheduledDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{consultation.duration} min</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Video className="w-4 h-4" />
                          <span className="capitalize">{consultation.type}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 mb-4">No upcoming consultations</p>
                  <Link
                    href="/consultations/book"
                    className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Book Now
                  </Link>
                </div>
              )}
            </div>

            {/* Recent Prescriptions */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Prescriptions</h2>
                <Link href="/prescriptions" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                  View All
                </Link>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full mx-auto"></div>
                </div>
              ) : prescriptions.length > 0 ? (
                <div className="space-y-4">
                  {prescriptions.map((prescription) => (
                    <div key={prescription._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">#{prescription.prescriptionNumber}</h3>
                          <p className="text-sm text-gray-600">Dr. {prescription.doctor?.name}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(prescription.status)}`}>
                          {prescription.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{prescription.diagnosis}</p>
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <span>{prescription.medications?.length || 0} medication(s)</span>
                        <span>{new Date(prescription.issuedDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">No prescriptions yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Health Tips */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl p-6 text-white">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">Health Tip of the Day</h3>
                <p className="text-blue-50">
                  Stay hydrated! Drink at least 8 glasses of water daily to maintain good health and support your body's vital functions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
