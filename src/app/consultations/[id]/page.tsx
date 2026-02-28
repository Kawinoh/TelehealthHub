'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  ArrowLeft, Video, Calendar, Clock, User, FileText, 
  Phone, MessageSquare, CheckCircle, XCircle, Loader2,
  AlertCircle, Stethoscope, Pill, Download
} from 'lucide-react';
import { consultationAPI } from '@/lib/api';

export default function ConsultationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [consultation, setConsultation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchConsultation();
    }
  }, [params.id]);

  const fetchConsultation = async () => {
    try {
      const response = await consultationAPI.getById(params.id as string);
      setConsultation(response.data.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load consultation');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelConsultation = async () => {
    if (!confirm('Are you sure you want to cancel this consultation?')) return;
    
    setCancelling(true);
    try {
      await consultationAPI.cancel(params.id as string);
      router.push('/consultations?cancelled=true');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to cancel consultation');
      setCancelling(false);
    }
  };

  const handleJoinVideoCall = async () => {
    try {
      // Get video consultation details
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/consultations/${params.id}/video`, {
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
      router.push(`/consultations/video/${videoConsultationId}`);
    } catch (error: any) {
      alert(error.message || 'Failed to join video call. Please try again.');
    }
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
        return <CheckCircle className="w-5 h-5" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5" />;
      default:
        return <Clock className="w-5 h-5" />;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5 text-blue-600" />;
      case 'phone':
        return <Phone className="w-5 h-5 text-green-600" />;
      case 'chat':
        return <MessageSquare className="w-5 h-5 text-purple-600" />;
      default:
        return <Video className="w-5 h-5 text-blue-600" />;
    }
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['patient']}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading consultation details...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !consultation) {
    return (
      <ProtectedRoute allowedRoles={['patient']}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Consultation Not Found</h2>
              <p className="text-gray-600 mb-6">{error || 'The consultation you are looking for does not exist.'}</p>
              <Link
                href="/consultations"
                className="inline-block bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition"
              >
                Back to Consultations
              </Link>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Link
            href="/consultations"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Consultations</span>
          </Link>

          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Consultation Details</h1>
                <p className="text-gray-600">View complete consultation information</p>
              </div>
              <div className="mt-4 md:mt-0">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border flex items-center space-x-2 ${getStatusColor(consultation.status)}`}>
                  {getStatusIcon(consultation.status)}
                  <span className="capitalize">{consultation.status.replace('-', ' ')}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Doctor Information */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Stethoscope className="w-6 h-6 text-blue-600" />
              <span>Doctor Information</span>
            </h2>
            <div className="flex items-start space-x-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-3xl">
                  {consultation.doctor?.name?.charAt(0) || 'D'}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  Dr. {consultation.doctor?.name}
                </h3>
                <p className="text-lg text-gray-600 mb-3">{consultation.doctor?.specialization}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <User className="w-4 h-4" />
                    <span>License: {consultation.doctor?.licenseNumber || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{consultation.doctor?.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Consultation Details */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Calendar className="w-6 h-6 text-green-600" />
              <span>Appointment Details</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Date & Time</p>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900 font-semibold">
                      {new Date(consultation.scheduledDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900 font-semibold">
                      {new Date(consultation.scheduledDate).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Duration</p>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900 font-semibold">{consultation.duration} minutes</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Consultation Type</p>
                  <div className="flex items-center space-x-2">
                    {getTypeIcon(consultation.type)}
                    <span className="text-gray-900 font-semibold capitalize">{consultation.type}</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Consultation Fee</p>
                  <p className="text-2xl font-bold text-gray-900">KES {consultation.consultationFee}</p>
                  <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                    consultation.paymentStatus === 'paid' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-orange-100 text-orange-700'
                  }`}>
                    Payment: {consultation.paymentStatus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Symptoms and Diagnosis */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <FileText className="w-6 h-6 text-purple-600" />
              <span>Medical Information</span>
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-2">Symptoms Reported</p>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-gray-900">{consultation.symptoms || 'No symptoms recorded'}</p>
                </div>
              </div>
              {consultation.diagnosis && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Diagnosis</p>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-gray-900">{consultation.diagnosis}</p>
                  </div>
                </div>
              )}
              {consultation.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">Doctor's Notes</p>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-gray-900">{consultation.notes}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Prescription */}
          {consultation.prescription && (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <Pill className="w-6 h-6 text-green-600" />
                <span>Prescription</span>
              </h2>
              <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-2">A prescription has been issued for this consultation</p>
                <Link
                  href={`/prescriptions`}
                  className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Prescription</span>
                </Link>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex flex-col md:flex-row gap-4">
              {consultation.status === 'scheduled' && (
                <>
                  <button
                    onClick={handleJoinVideoCall}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center space-x-2"
                  >
                    <Video className="w-5 h-5" />
                    <span>Join Video Call</span>
                  </button>
                  <button
                    onClick={handleCancelConsultation}
                    disabled={cancelling}
                    className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    {cancelling ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Cancelling...</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-5 h-5" />
                        <span>Cancel Consultation</span>
                      </>
                    )}
                  </button>
                </>
              )}
              {consultation.status === 'completed' && (
                <button className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center space-x-2">
                  <Download className="w-5 h-5" />
                  <span>Download Report</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
