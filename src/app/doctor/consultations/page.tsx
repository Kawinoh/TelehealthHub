'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  Video, Calendar, Clock, Filter, Search, User, Phone,
  FileText, CheckCircle, XCircle, Edit, MessageSquare
} from 'lucide-react';
import { consultationAPI } from '@/lib/api';

export default function DoctorConsultationsPage() {
  const { user } = useAuth();
  const [consultations, setConsultations] = useState<any[]>([]);
  const [filteredConsultations, setFilteredConsultations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    fetchConsultations();
  }, []);

  useEffect(() => {
    filterConsultations();
  }, [consultations, searchTerm, statusFilter, dateFilter]);

  const fetchConsultations = async () => {
    try {
      const response = await consultationAPI.getAll();
      setConsultations(response.data.data);
    } catch (error) {
      console.error('Error fetching consultations:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterConsultations = () => {
    let filtered = [...consultations];

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter(c => c.status === statusFilter);
    }

    // Filter by date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (dateFilter === 'today') {
      filtered = filtered.filter(c => {
        const consultDate = new Date(c.scheduledDate);
        consultDate.setHours(0, 0, 0, 0);
        return consultDate.getTime() === today.getTime();
      });
    } else if (dateFilter === 'upcoming') {
      filtered = filtered.filter(c => new Date(c.scheduledDate) > new Date());
    } else if (dateFilter === 'past') {
      filtered = filtered.filter(c => new Date(c.scheduledDate) < new Date());
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(c =>
        c.patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.symptoms?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime());

    setFilteredConsultations(filtered);
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      scheduled: 'bg-blue-100 text-blue-700 border-blue-200',
      'in-progress': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      completed: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const handleStartConsultation = async (id: string) => {
    try {
      // Update status to in-progress
      await consultationAPI.update(id, { status: 'in-progress' });
      
      // Get video consultation details
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/consultations/${id}/video`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Video consultation not found');
      }

      const data = await response.json();
      const videoConsultationId = data.data._id;

      // Navigate to video consultation page
      window.location.href = `/consultations/video/${videoConsultationId}`;
    } catch (error: any) {
      console.error('Error starting consultation:', error);
      alert(error.message || 'Failed to start video call. Please try again.');
    }
  };

  const handleCompleteConsultation = async (id: string) => {
    try {
      await consultationAPI.update(id, { status: 'completed' });
      fetchConsultations();
    } catch (error) {
      console.error('Error completing consultation:', error);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['doctor']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Consultation Management</h1>
            <p className="text-gray-600">Manage your patient consultations and appointments</p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by patient name or symptoms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none appearance-none"
                >
                  <option value="all">All Status</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Date Filter */}
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none appearance-none"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </select>
              </div>
            </div>
          </div>

          {/* Consultations List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading consultations...</p>
            </div>
          ) : filteredConsultations.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {filteredConsultations.map((consultation) => (
                <div
                  key={consultation._id}
                  className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-lg">
                              {consultation.patient?.name?.charAt(0) || 'P'}
                            </span>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
                              <span>{consultation.patient?.name}</span>
                            </h3>
                            <div className="flex items-center space-x-3 mt-1">
                              <span className="text-sm text-gray-600 flex items-center space-x-1">
                                <Phone className="w-3 h-3" />
                                <span>{consultation.patient?.phone}</span>
                              </span>
                              {consultation.patient?.gender && (
                                <span className="text-sm text-gray-600">
                                  {consultation.patient.gender} • {consultation.patient.age || 'N/A'} yrs
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center space-x-1 ${getStatusColor(consultation.status)}`}>
                          {getStatusIcon(consultation.status)}
                          <span>{consultation.status}</span>
                        </span>
                      </div>

                      {/* Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(consultation.scheduledDate).toLocaleDateString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{new Date(consultation.scheduledDate).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })} ({consultation.duration} min)</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Video className="w-4 h-4" />
                          <span className="capitalize">{consultation.type}</span>
                        </div>
                      </div>

                      {/* Symptoms */}
                      {consultation.symptoms && (
                        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-sm font-medium text-gray-700 mb-1">Symptoms:</p>
                          <p className="text-sm text-gray-900">{consultation.symptoms}</p>
                        </div>
                      )}

                      {/* Diagnosis */}
                      {consultation.diagnosis && (
                        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-sm font-medium text-gray-700 mb-1">Diagnosis:</p>
                          <p className="text-sm text-gray-900">{consultation.diagnosis}</p>
                        </div>
                      )}

                      {/* Patient Medical Info */}
                      {(consultation.patient?.allergies?.length > 0 || consultation.patient?.chronicConditions?.length > 0) && (
                        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm font-medium text-gray-700 mb-2">Medical History:</p>
                          {consultation.patient.allergies?.length > 0 && (
                            <p className="text-xs text-gray-700">
                              <strong>Allergies:</strong> {consultation.patient.allergies.join(', ')}
                            </p>
                          )}
                          {consultation.patient.chronicConditions?.length > 0 && (
                            <p className="text-xs text-gray-700">
                              <strong>Conditions:</strong> {consultation.patient.chronicConditions.join(', ')}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200">
                        {consultation.status === 'scheduled' && (
                          <>
                            <button
                              onClick={() => handleStartConsultation(consultation._id)}
                              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                            >
                              <Video className="w-4 h-4" />
                              <span>Start Consultation</span>
                            </button>
                            <Link
                              href={`/doctor/prescriptions/create?consultation=${consultation._id}`}
                              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-semibold"
                            >
                              <FileText className="w-4 h-4" />
                              <span>Create Prescription</span>
                            </Link>
                          </>
                        )}
                        {consultation.status === 'in-progress' && (
                          <>
                            <button
                              onClick={() => handleCompleteConsultation(consultation._id)}
                              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-semibold"
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span>Complete</span>
                            </button>
                            <Link
                              href={`/doctor/prescriptions/create?consultation=${consultation._id}`}
                              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-semibold"
                            >
                              <FileText className="w-4 h-4" />
                              <span>Create Prescription</span>
                            </Link>
                          </>
                        )}
                        <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm font-semibold">
                          <MessageSquare className="w-4 h-4" />
                          <span>Add Notes</span>
                        </button>
                        <Link
                          href={`/doctor/patients?patient=${consultation.patient?._id}`}
                          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 px-4 py-2 border border-blue-300 rounded-lg hover:bg-blue-50 transition text-sm font-semibold"
                        >
                          <User className="w-4 h-4" />
                          <span>View Patient</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
              <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No consultations found</h3>
              <p className="text-gray-600">
                {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'No consultations scheduled yet'}
              </p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
