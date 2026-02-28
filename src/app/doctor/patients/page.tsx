'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { 
  Users, Search, Filter, User, Phone, Mail, Calendar,
  FileText, Activity, AlertTriangle, Heart, Pill
} from 'lucide-react';
import { consultationAPI, prescriptionAPI } from '@/lib/api';

export default function PatientRecordsPage() {
  const { user } = useAuth();
  const [patients, setPatients] = useState<any[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [patientHistory, setPatientHistory] = useState<any>({ consultations: [], prescriptions: [] });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    filterPatients();
  }, [patients, searchTerm, genderFilter]);

  const fetchPatients = async () => {
    try {
      // Get all consultations to extract unique patients
      const consultRes = await consultationAPI.getAll();
      const consultations = consultRes.data.data;
      
      // Extract unique patients
      const uniquePatients = Array.from(
        new Map(consultations.map((c: any) => [c.patient?._id, c.patient])).values()
      ).filter(p => p);

      setPatients(uniquePatients as any[]);
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPatients = () => {
    let filtered = [...patients];

    if (genderFilter !== 'all') {
      filtered = filtered.filter(p => p.gender === genderFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phone?.includes(searchTerm)
      );
    }

    setFilteredPatients(filtered);
  };

  const fetchPatientHistory = async (patientId: string) => {
    try {
      const [consultRes, prescRes] = await Promise.all([
        consultationAPI.getAll(),
        prescriptionAPI.getAll()
      ]);

      const consultations = consultRes.data.data.filter((c: any) => c.patient?._id === patientId);
      const prescriptions = prescRes.data.data.filter((p: any) => p.patient?._id === patientId);

      setPatientHistory({ consultations, prescriptions });
    } catch (error) {
      console.error('Error fetching patient history:', error);
    }
  };

  const handleSelectPatient = (patient: any) => {
    setSelectedPatient(patient);
    fetchPatientHistory(patient._id);
  };

  const calculateAge = (dateOfBirth: string) => {
    if (!dateOfBirth) return 'N/A';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <ProtectedRoute allowedRoles={['doctor']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Patient Records</h1>
            <p className="text-gray-600">View and manage your patient medical records</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Patient List */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                {/* Search and Filter */}
                <div className="p-4 border-b border-gray-200">
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search patients..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={genderFilter}
                      onChange={(e) => setGenderFilter(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm appearance-none"
                    >
                      <option value="all">All Genders</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Patient List */}
                <div className="overflow-y-auto max-h-[calc(100vh-300px)]">
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                    </div>
                  ) : filteredPatients.length > 0 ? (
                    <div className="divide-y divide-gray-200">
                      {filteredPatients.map((patient) => (
                        <button
                          key={patient._id}
                          onClick={() => handleSelectPatient(patient)}
                          className={`w-full p-4 text-left hover:bg-gray-50 transition ${
                            selectedPatient?._id === patient._id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-white font-bold">
                                {patient.name?.charAt(0)}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-gray-900 truncate">{patient.name}</p>
                              <p className="text-xs text-gray-600 truncate">{patient.email}</p>
                              <p className="text-xs text-gray-500">
                                {patient.gender && `${patient.gender} • `}
                                {calculateAge(patient.dateOfBirth)} yrs
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 text-sm">No patients found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Patient Details */}
            <div className="lg:col-span-2">
              {selectedPatient ? (
                <div className="space-y-6">
                  {/* Patient Info Card */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-start space-x-4 mb-6">
                      <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-3xl">
                          {selectedPatient.name?.charAt(0)}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedPatient.name}</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <Mail className="w-4 h-4" />
                            <span>{selectedPatient.email}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4" />
                            <span>{selectedPatient.phone}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" />
                            <span className="capitalize">{selectedPatient.gender || 'N/A'}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>{calculateAge(selectedPatient.dateOfBirth)} years old</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Medical Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedPatient.bloodGroup && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                          <div className="flex items-center space-x-2 mb-1">
                            <Heart className="w-4 h-4 text-red-600" />
                            <span className="text-sm font-medium text-gray-700">Blood Group</span>
                          </div>
                          <p className="text-lg font-bold text-red-600">{selectedPatient.bloodGroup}</p>
                        </div>
                      )}
                      
                      {selectedPatient.allergies && selectedPatient.allergies.length > 0 && (
                        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <div className="flex items-center space-x-2 mb-1">
                            <AlertTriangle className="w-4 h-4 text-yellow-600" />
                            <span className="text-sm font-medium text-gray-700">Allergies</span>
                          </div>
                          <p className="text-sm text-gray-900">{selectedPatient.allergies.join(', ')}</p>
                        </div>
                      )}
                      
                      {selectedPatient.chronicConditions && selectedPatient.chronicConditions.length > 0 && (
                        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg md:col-span-2">
                          <div className="flex items-center space-x-2 mb-1">
                            <Activity className="w-4 h-4 text-purple-600" />
                            <span className="text-sm font-medium text-gray-700">Chronic Conditions</span>
                          </div>
                          <p className="text-sm text-gray-900">{selectedPatient.chronicConditions.join(', ')}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Consultation History */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <span>Consultation History ({patientHistory.consultations.length})</span>
                    </h3>
                    {patientHistory.consultations.length > 0 ? (
                      <div className="space-y-3">
                        {patientHistory.consultations.map((consultation: any) => (
                          <div key={consultation._id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {new Date(consultation.scheduledDate).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </p>
                                <p className="text-sm text-gray-600 capitalize">{consultation.type} consultation</p>
                              </div>
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                consultation.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                              }`}>
                                {consultation.status}
                              </span>
                            </div>
                            {consultation.symptoms && (
                              <div className="mb-2">
                                <p className="text-xs font-medium text-gray-500">Symptoms:</p>
                                <p className="text-sm text-gray-700">{consultation.symptoms}</p>
                              </div>
                            )}
                            {consultation.diagnosis && (
                              <div className="bg-green-50 border border-green-200 rounded p-2">
                                <p className="text-xs font-medium text-gray-700">Diagnosis:</p>
                                <p className="text-sm text-gray-900">{consultation.diagnosis}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-gray-500 py-4">No consultation history</p>
                    )}
                  </div>

                  {/* Prescription History */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                      <Pill className="w-5 h-5 text-green-600" />
                      <span>Prescription History ({patientHistory.prescriptions.length})</span>
                    </h3>
                    {patientHistory.prescriptions.length > 0 ? (
                      <div className="space-y-3">
                        {patientHistory.prescriptions.map((prescription: any) => (
                          <div key={prescription._id} className="border border-gray-200 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="font-semibold text-gray-900">#{prescription.prescriptionNumber}</p>
                                <p className="text-sm text-gray-600">
                                  {new Date(prescription.issuedDate).toLocaleDateString()}
                                </p>
                              </div>
                              <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                prescription.status === 'dispensed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                              }`}>
                                {prescription.status}
                              </span>
                            </div>
                            <div className="mb-2">
                              <p className="text-xs font-medium text-gray-500">Diagnosis:</p>
                              <p className="text-sm text-gray-700">{prescription.diagnosis}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-gray-500 mb-1">Medications:</p>
                              <div className="space-y-1">
                                {prescription.medications?.map((med: any, idx: number) => (
                                  <div key={idx} className="text-sm bg-gray-50 rounded p-2">
                                    <p className="font-semibold text-gray-900">{med.name}</p>
                                    <p className="text-xs text-gray-600">
                                      {med.dosage} • {med.frequency} • {med.duration}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-gray-500 py-4">No prescription history</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Patient</h3>
                  <p className="text-gray-600">Choose a patient from the list to view their medical records</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
