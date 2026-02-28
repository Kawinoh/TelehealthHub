'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  ArrowLeft, Video, Calendar, Clock, User, FileText, 
  Phone, CheckCircle, XCircle, Loader2, AlertCircle, 
  Stethoscope, Edit, Save
} from 'lucide-react';
import { consultationAPI } from '@/lib/api';

export default function DoctorConsultationDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [consultation, setConsultation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [editing, setEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    diagnosis: '',
    notes: '',
    status: 'scheduled'
  });

  useEffect(() => {
    if (params.id) {
      fetchConsultation();
    }
  }, [params.id]);

  const fetchConsultation = async () => {
    try {
      const response = await consultationAPI.getById(params.id as string);
      const data = response.data.data;
      setConsultation(data);
      setFormData({
        diagnosis: data.diagnosis || '',
        notes: data.notes || '',
        status: data.status
      });
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load consultation');
    } finally {
      setLoading(false);
    }
  };

  const handleStartVideoCall = async () => {
    try {
      // Update status to in-progress
      await consultationAPI.update(params.id as string, { status: 'in-progress' });
      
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
      alert(error.message || 'Failed to start video call. Please try again.');
    }
  };

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await consultationAPI.update(params.id as string, formData);
      await fetchConsultation();
      setEditing(false);
      alert('Consultation updated successfully!');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to update consultation');
    } finally {
      setUpdating(false);
    }
  };

  const handleCompleteConsultation = async () => {
    if (!formData.diagnosis) {
      alert('Please add a diagnosis before completing the consultation');
      return;
    }

    if (!confirm('Mark this consultation as completed?')) return;

    setUpdating(true);
    try {
      await consultationAPI.update(params.id as string, {
        ...formData,
        status: 'completed'
      });
      await fetchConsultation();
      alert('Consultation completed! Patient has been notified.');
      router.push('/doctor/consultations');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to complete consultation');
    } finally {
      setUpdating(false);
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

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['doctor']}>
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
      <ProtectedRoute allowedRoles={['doctor']}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Consultation Not Found</h2>
              <p className="text-gray-600 mb-6">{error || 'The consultation you are looking for does not exist.'}</p>
              <Link
                href="/doctor/consultations"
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
    <ProtectedRoute allowedRoles={['doctor']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Link
            href="/doctor/consultations"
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
                <p className="text-gray-600">Manage patient consultation</p>
              </div>
              <div className="mt-4 md:mt-0">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border flex items-center space-x-2 ${getStatusColor(consultation.status)}`}>
                  {getStatusIcon(consultation.status)}
                  <span className="capitalize">{consultation.status.replace('-', ' ')}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Patient Information */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <User className="w-6 h-6 text-blue-600" />
              <span>Patient Information</span>
            </h2>
            <div className="flex items-start space-x-4">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-3xl">
                  {consultation.patient?.name?.charAt(0) || 'P'}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-900 mb-1">
                  {consultation.patient?.name}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{consultation.patient?.phone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <User className="w-4 h-4" />
                    <span>{consultation.patient?.gender || 'N/A'} • {consultation.patient?.age || 'N/A'} years</span>
                  </div>
                </div>
                {(consultation.patient?.allergies?.length > 0 || consultation.patient?.chronicConditions?.length > 0) && (
                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-2">⚠️ Medical History:</p>
                    {consultation.patient.allergies?.length > 0 && (
                      <p className="text-xs text-gray-700 mb-1">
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
              </div>
            </div>
          </div>

          {/* Appointment Details */}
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
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Duration</p>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-900 font-semibold">{consultation.duration} minutes</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Consultation Type</p>
                  <div className="flex items-center space-x-2">
                    <Video className="w-5 h-5 text-blue-600" />
                    <span className="text-gray-900 font-semibold capitalize">{consultation.type}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Symptoms */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Stethoscope className="w-6 h-6 text-purple-600" />
              <span>Symptoms Reported</span>
            </h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-gray-900">{consultation.symptoms || 'No symptoms recorded'}</p>
            </div>
          </div>

          {/* Diagnosis and Notes */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                <FileText className="w-6 h-6 text-green-600" />
                <span>Diagnosis & Notes</span>
              </h2>
              {!editing && consultation.status !== 'completed' && (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
              )}
            </div>

            {editing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Diagnosis *
                  </label>
                  <textarea
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter diagnosis..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Additional notes..."
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleUpdate}
                    disabled={updating}
                    className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{updating ? 'Saving...' : 'Save'}</span>
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {consultation.diagnosis ? (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Diagnosis</p>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-gray-900">{consultation.diagnosis}</p>
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-yellow-800">No diagnosis added yet</p>
                  </div>
                )}
                {consultation.notes && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-2">Notes</p>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-gray-900">{consultation.notes}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex flex-col md:flex-row gap-4">
              {consultation.status === 'scheduled' && (
                <>
                  <button
                    onClick={handleStartVideoCall}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center space-x-2"
                  >
                    <Video className="w-5 h-5" />
                    <span>Start Video Consultation</span>
                  </button>
                  <Link
                    href={`/doctor/prescriptions/create?consultation=${consultation._id}`}
                    className="flex-1 bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition flex items-center justify-center space-x-2"
                  >
                    <FileText className="w-5 h-5" />
                    <span>Create Prescription</span>
                  </Link>
                </>
              )}
              {(consultation.status === 'scheduled' || consultation.status === 'in-progress') && (
                <button
                  onClick={handleCompleteConsultation}
                  disabled={updating}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {updating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Completing...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      <span>Complete Consultation</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
