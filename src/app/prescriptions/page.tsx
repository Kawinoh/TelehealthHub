'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { FileText, Search, Filter, Download, ShoppingCart, Calendar, User } from 'lucide-react';
import { prescriptionAPI } from '@/lib/api';

export default function PrescriptionsPage() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  useEffect(() => {
    filterPrescriptions();
  }, [prescriptions, searchTerm, statusFilter]);

  const fetchPrescriptions = async () => {
    try {
      const response = await prescriptionAPI.getAll();
      setPrescriptions(response.data.data);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPrescriptions = () => {
    let filtered = [...prescriptions];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(p => p.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.prescriptionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.doctor?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredPrescriptions(filtered);
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-orange-100 text-orange-700 border-orange-200',
      dispensed: 'bg-green-100 text-green-700 border-green-200',
      expired: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const isExpired = (validUntil: string) => {
    return new Date(validUntil) < new Date();
  };

  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Prescriptions</h1>
            <p className="text-gray-600">View and manage your digital prescriptions</p>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by prescription number, doctor, or diagnosis..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
                />
              </div>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none appearance-none"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="dispensed">Dispensed</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>
          </div>

          {/* Prescriptions List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading prescriptions...</p>
            </div>
          ) : filteredPrescriptions.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {filteredPrescriptions.map((prescription) => (
                <div
                  key={prescription._id}
                  className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition"
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            Prescription #{prescription.prescriptionNumber}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">Dr. {prescription.doctor?.name}</span>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(prescription.status)}`}>
                          {prescription.status}
                        </span>
                      </div>

                      {/* Diagnosis */}
                      <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-700 mb-1">Diagnosis:</p>
                        <p className="text-sm text-gray-900">{prescription.diagnosis}</p>
                      </div>

                      {/* Medications */}
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">Medications:</p>
                        <div className="space-y-2">
                          {prescription.medications?.map((med: any, index: number) => (
                            <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                                <span className="text-green-700 font-semibold text-sm">{index + 1}</span>
                              </div>
                              <div className="flex-1">
                                <p className="font-semibold text-gray-900">{med.name}</p>
                                <p className="text-sm text-gray-600">
                                  {med.dosage} • {med.frequency} • {med.duration}
                                </p>
                                {med.instructions && (
                                  <p className="text-xs text-gray-500 mt-1">{med.instructions}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Additional Notes */}
                      {prescription.additionalNotes && (
                        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm font-medium text-gray-700 mb-1">Additional Notes:</p>
                          <p className="text-sm text-gray-700">{prescription.additionalNotes}</p>
                        </div>
                      )}

                      {/* Footer */}
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between pt-4 border-t border-gray-200 space-y-3 md:space-y-0">
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>Issued: {new Date(prescription.issuedDate).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span className={isExpired(prescription.validUntil) ? 'text-red-600 font-semibold' : ''}>
                              Valid until: {new Date(prescription.validUntil).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-3">
                          <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold text-sm">
                            <Download className="w-4 h-4" />
                            <span>Download</span>
                          </button>
                          {prescription.status === 'pending' && !isExpired(prescription.validUntil) && (
                            <Link
                              href={`/orders/create?prescription=${prescription._id}`}
                              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-green-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition text-sm font-semibold"
                            >
                              <ShoppingCart className="w-4 h-4" />
                              <span>Order Medicines</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
              <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No prescriptions found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm || statusFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'Book a consultation to receive prescriptions'}
              </p>
              <Link
                href="/consultations/book"
                className="inline-block bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition"
              >
                Book Consultation
              </Link>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}
