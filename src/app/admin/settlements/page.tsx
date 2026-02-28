'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { 
  DollarSign, Building2, Stethoscope, Calendar, CheckCircle,
  Clock, Filter, Search, Download, AlertCircle, TrendingUp
} from 'lucide-react';
import { orderAPI } from '@/lib/api';

interface Settlement {
  id: string;
  recipient: {
    id: string;
    name: string;
    role: 'doctor' | 'pharmacy';
    email: string;
    phone: string;
  };
  amount: number;
  orders: number;
  period: {
    start: string;
    end: string;
  };
  status: 'pending' | 'processing' | 'completed';
  createdAt: string;
  processedAt?: string;
}

export default function SettlementProcessingPage() {
  const { user } = useAuth();
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [filteredSettlements, setFilteredSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    fetchSettlements();
  }, []);

  useEffect(() => {
    filterSettlements();
  }, [settlements, searchTerm, statusFilter, roleFilter]);

  const fetchSettlements = async () => {
    try {
      // Mock settlement data - in production, fetch from API
      const mockSettlements: Settlement[] = [
        {
          id: '1',
          recipient: {
            id: 'd1',
            name: 'Dr. Mary Achieng',
            role: 'doctor',
            email: 'mary.achieng@example.com',
            phone: '+254734567890'
          },
          amount: 45000,
          orders: 15,
          period: {
            start: '2025-01-01',
            end: '2025-01-15'
          },
          status: 'pending',
          createdAt: '2025-01-16'
        },
        {
          id: '2',
          recipient: {
            id: 'p1',
            name: 'HealthPlus Pharmacy',
            role: 'pharmacy',
            email: 'info@healthplus.co.ke',
            phone: '+254723456789'
          },
          amount: 125000,
          orders: 32,
          period: {
            start: '2025-01-01',
            end: '2025-01-15'
          },
          status: 'pending',
          createdAt: '2025-01-16'
        },
        {
          id: '3',
          recipient: {
            id: 'd2',
            name: 'Dr. John Kamau',
            role: 'doctor',
            email: 'john.kamau@example.com',
            phone: '+254712345678'
          },
          amount: 38000,
          orders: 12,
          period: {
            start: '2024-12-16',
            end: '2024-12-31'
          },
          status: 'completed',
          createdAt: '2025-01-01',
          processedAt: '2025-01-02'
        }
      ];

      setSettlements(mockSettlements);
    } catch (error) {
      console.error('Error fetching settlements:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterSettlements = () => {
    let filtered = [...settlements];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(s => s.status === statusFilter);
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter(s => s.recipient.role === roleFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(s =>
        s.recipient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.recipient.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setFilteredSettlements(filtered);
  };

  const handleProcessSettlement = async (settlementId: string) => {
    if (!confirm('Are you sure you want to process this settlement?')) return;

    setProcessing(settlementId);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setSettlements(settlements.map(s => 
        s.id === settlementId 
          ? { ...s, status: 'completed' as const, processedAt: new Date().toISOString() }
          : s
      ));
    } catch (error) {
      console.error('Error processing settlement:', error);
      alert('Failed to process settlement');
    } finally {
      setProcessing(null);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-orange-100 text-orange-700 border-orange-200',
      processing: 'bg-blue-100 text-blue-700 border-blue-200',
      completed: 'bg-green-100 text-green-700 border-green-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'processing':
        return <Clock className="w-4 h-4 animate-spin" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getRoleIcon = (role: string) => {
    return role === 'doctor' 
      ? <Stethoscope className="w-5 h-5 text-blue-600" />
      : <Building2 className="w-5 h-5 text-green-600" />;
  };

  const totalPending = settlements.filter(s => s.status === 'pending').reduce((sum, s) => sum + s.amount, 0);
  const totalCompleted = settlements.filter(s => s.status === 'completed').reduce((sum, s) => sum + s.amount, 0);

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Settlement Processing</h1>
            <p className="text-gray-600">Process payments to doctors and pharmacies</p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                KES {totalPending.toLocaleString()}
              </h3>
              <p className="text-sm text-gray-600">Pending Settlements</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                KES {totalCompleted.toLocaleString()}
              </h3>
              <p className="text-sm text-gray-600">Completed This Month</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                {settlements.filter(s => s.status === 'pending').length}
              </h3>
              <p className="text-sm text-gray-600">Pending Count</p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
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
                  <option value="processing">Processing</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none appearance-none capitalize"
                >
                  <option value="all">All Recipients</option>
                  <option value="doctor">Doctors</option>
                  <option value="pharmacy">Pharmacies</option>
                </select>
              </div>
            </div>
          </div>

          {/* Settlements List */}
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading settlements...</p>
            </div>
          ) : filteredSettlements.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {filteredSettlements.map((settlement) => (
                <div
                  key={settlement.id}
                  className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-start space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                            {getRoleIcon(settlement.recipient.role)}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-gray-900">{settlement.recipient.name}</h3>
                            <p className="text-sm text-gray-600 capitalize">{settlement.recipient.role}</p>
                            <p className="text-xs text-gray-500">{settlement.recipient.email}</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border flex items-center space-x-1 ${getStatusColor(settlement.status)}`}>
                          {getStatusIcon(settlement.status)}
                          <span className="capitalize">{settlement.status}</span>
                        </span>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                          <p className="text-xs font-medium text-gray-600 mb-1">Settlement Amount</p>
                          <p className="text-xl font-bold text-green-600">KES {settlement.amount.toLocaleString()}</p>
                        </div>
                        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-xs font-medium text-gray-600 mb-1">Total Orders</p>
                          <p className="text-xl font-bold text-blue-600">{settlement.orders}</p>
                        </div>
                        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                          <p className="text-xs font-medium text-gray-600 mb-1">Period Start</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {new Date(settlement.period.start).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                          <p className="text-xs font-medium text-gray-600 mb-1">Period End</p>
                          <p className="text-sm font-semibold text-gray-900">
                            {new Date(settlement.period.end).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between pt-4 border-t border-gray-200">
                        <div className="text-sm text-gray-600 mb-3 md:mb-0">
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              Created: {new Date(settlement.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {settlement.processedAt && (
                            <div className="flex items-center space-x-2 mt-1">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span>
                                Processed: {new Date(settlement.processedAt).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-wrap gap-3">
                          {settlement.status === 'pending' && (
                            <button
                              onClick={() => handleProcessSettlement(settlement.id)}
                              disabled={processing === settlement.id}
                              className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-semibold disabled:opacity-50"
                            >
                              {processing === settlement.id ? (
                                <>
                                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                                  <span>Processing...</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle className="w-4 h-4" />
                                  <span>Process Settlement</span>
                                </>
                              )}
                            </button>
                          )}
                          <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm font-semibold">
                            <Download className="w-4 h-4" />
                            <span>Download Report</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
              <DollarSign className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No settlements found</h3>
              <p className="text-gray-600">
                {searchTerm || statusFilter !== 'all' || roleFilter !== 'all'
                  ? 'Try adjusting your filters'
                  : 'No settlements to process at this time'}
              </p>
            </div>
          )}

          {/* Info Note */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900 mb-1">Settlement Guidelines</p>
                <ul className="text-xs text-gray-700 space-y-1">
                  <li>• Settlements are processed bi-weekly (1st and 15th of each month)</li>
                  <li>• Platform commission (7%) is automatically deducted</li>
                  <li>• Verify recipient bank details before processing</li>
                  <li>• Download settlement reports for record keeping</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
