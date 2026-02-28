'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  Video, FileText, Users, Calendar, Clock, TrendingUp,
  Activity, DollarSign, CheckCircle, AlertCircle, Plus
} from 'lucide-react';
import { consultationAPI, prescriptionAPI } from '@/lib/api';

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalConsultations: 0,
    todayConsultations: 0,
    totalPrescriptions: 0,
    totalPatients: 0,
    earnings: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [consultRes, prescRes] = await Promise.all([
        consultationAPI.getAll(),
        prescriptionAPI.getAll(),
      ]);

      const allConsultations = consultRes.data.data;
      const allPrescriptions = prescRes.data.data;

      setConsultations(allConsultations.slice(0, 5));
      setPrescriptions(allPrescriptions.slice(0, 5));

      // Calculate stats
      const today = new Date().toDateString();
      const todayCount = allConsultations.filter((c: any) => 
        new Date(c.scheduledDate).toDateString() === today
      ).length;

      const uniquePatients = new Set(allConsultations.map((c: any) => c.patient?._id)).size;
      const totalEarnings = allConsultations
        .filter((c: any) => c.paymentStatus === 'paid')
        .reduce((sum: number, c: any) => sum + (c.consultationFee || 0), 0);

      setStats({
        totalConsultations: allConsultations.length,
        todayConsultations: todayCount,
        totalPrescriptions: allPrescriptions.length,
        totalPatients: uniquePatients,
        earnings: totalEarnings
      });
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
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <ProtectedRoute allowedRoles={['doctor']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, Dr. {user?.name}! 👨‍⚕️
            </h1>
            <p className="text-gray-600">Here's your practice overview for today</p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Video className="w-6 h-6 text-blue-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.todayConsultations}</h3>
              <p className="text-sm text-gray-600">Today's Consultations</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-green-600" />
                </div>
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalConsultations}</h3>
              <p className="text-sm text-gray-600">Total Consultations</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-purple-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalPrescriptions}</h3>
              <p className="text-sm text-gray-600">Prescriptions Issued</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-orange-600" />
                </div>
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{stats.totalPatients}</h3>
              <p className="text-sm text-gray-600">Total Patients</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">KES {stats.earnings.toLocaleString()}</h3>
              <p className="text-sm text-gray-600">Total Earnings</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Link
              href="/doctor/consultations"
              className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <Video className="w-8 h-8" />
                <span className="text-sm opacity-75">Manage</span>
              </div>
              <h3 className="text-xl font-bold mb-2">View Consultations</h3>
              <p className="text-sm opacity-90">Manage your appointments</p>
            </Link>

            <Link
              href="/doctor/prescriptions/create"
              className="bg-gradient-to-br from-green-600 to-green-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <FileText className="w-8 h-8" />
                <Plus className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Create Prescription</h3>
              <p className="text-sm opacity-90">Issue new prescription</p>
            </Link>

            <Link
              href="/doctor/patients"
              className="bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-xl p-6 hover:shadow-lg transition group"
            >
              <div className="flex items-center justify-between mb-4">
                <Users className="w-8 h-8" />
                <span className="text-sm opacity-75">View All</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Patient Records</h3>
              <p className="text-sm opacity-90">Access patient history</p>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Upcoming Consultations */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Upcoming Consultations</h2>
                <Link href="/doctor/consultations" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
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
                          <h3 className="font-semibold text-gray-900">{consultation.patient?.name}</h3>
                          <p className="text-sm text-gray-600">{consultation.symptoms?.substring(0, 60)}...</p>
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
                  <p className="text-gray-600">No upcoming consultations</p>
                </div>
              )}
            </div>

            {/* Recent Prescriptions */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Recent Prescriptions</h2>
                <Link href="/doctor/prescriptions/create" className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                  Create New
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
                          <p className="text-sm text-gray-600">{prescription.patient?.name}</p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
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
                  <p className="text-gray-600">No prescriptions issued yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Performance Tip */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl p-6 text-white">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold mb-2">Professional Tip</h3>
                <p className="text-blue-50">
                  Keep detailed consultation notes and follow up with patients regularly to improve treatment outcomes and patient satisfaction.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
