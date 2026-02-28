'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { 
  Users, Search, Filter, User, Mail, Phone, Building2,
  Stethoscope, CheckCircle, XCircle, Clock, AlertCircle,
  Shield, Calendar
} from 'lucide-react';

interface UserData {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'patient' | 'doctor' | 'pharmacy' | 'admin';
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  // Doctor specific
  licenseNumber?: string;
  specialization?: string;
  // Pharmacy specific
  pharmacyName?: string;
  pharmacyLicense?: string;
  location?: { address: string };
}

export default function UserVerificationPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);

  // Mock user data - in production, fetch from API
  const [users, setUsers] = useState<UserData[]>([
    {
      id: '1',
      name: 'Dr. John Kamau',
      email: 'john.kamau@example.com',
      phone: '+254712345678',
      role: 'doctor',
      isVerified: false,
      isActive: true,
      createdAt: '2025-01-20',
      licenseNumber: 'MD-12345',
      specialization: 'General Practice'
    },
    {
      id: '2',
      name: 'HealthPlus Pharmacy',
      email: 'info@healthplus.co.ke',
      phone: '+254723456789',
      role: 'pharmacy',
      isVerified: false,
      isActive: true,
      createdAt: '2025-01-18',
      pharmacyName: 'HealthPlus Pharmacy',
      pharmacyLicense: 'PH-67890',
      location: { address: 'Kisumu, Kenya' }
    },
    {
      id: '3',
      name: 'Dr. Mary Achieng',
      email: 'mary.achieng@example.com',
      phone: '+254734567890',
      role: 'doctor',
      isVerified: true,
      isActive: true,
      createdAt: '2025-01-15',
      licenseNumber: 'MD-54321',
      specialization: 'Pediatrics'
    },
    {
      id: '4',
      name: 'Peter Omondi',
      email: 'peter.omondi@example.com',
      phone: '+254745678901',
      role: 'patient',
      isVerified: true,
      isActive: true,
      createdAt: '2025-01-10'
    }
  ]);

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'verified' && u.isVerified) ||
                         (statusFilter === 'pending' && !u.isVerified) ||
                         (statusFilter === 'inactive' && !u.isActive);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleVerifyUser = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, isVerified: true } : u));
    if (selectedUser?.id === userId) {
      setSelectedUser({ ...selectedUser, isVerified: true });
    }
  };

  const handleRejectUser = (userId: string) => {
    if (confirm('Are you sure you want to reject this user?')) {
      setUsers(users.map(u => u.id === userId ? { ...u, isActive: false } : u));
      if (selectedUser?.id === userId) {
        setSelectedUser({ ...selectedUser, isActive: false });
      }
    }
  };

  const handleToggleStatus = (userId: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, isActive: !u.isActive } : u));
    if (selectedUser?.id === userId) {
      setSelectedUser({ ...selectedUser, isActive: !selectedUser.isActive });
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'doctor':
        return <Stethoscope className="w-5 h-5 text-blue-600" />;
      case 'pharmacy':
        return <Building2 className="w-5 h-5 text-green-600" />;
      case 'patient':
        return <User className="w-5 h-5 text-purple-600" />;
      default:
        return <Shield className="w-5 h-5 text-orange-600" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: any = {
      doctor: 'bg-blue-100 text-blue-700',
      pharmacy: 'bg-green-100 text-green-700',
      patient: 'bg-purple-100 text-purple-700',
      admin: 'bg-orange-100 text-orange-700'
    };
    return colors[role] || 'bg-gray-100 text-gray-700';
  };

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
            <p className="text-gray-600">Verify and manage platform users</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* User List */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                {/* Filters */}
                <div className="p-4 border-b border-gray-200">
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={roleFilter}
                      onChange={(e) => setRoleFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm appearance-none capitalize"
                    >
                      <option value="all">All Roles</option>
                      <option value="patient">Patient</option>
                      <option value="doctor">Doctor</option>
                      <option value="pharmacy">Pharmacy</option>
                    </select>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm appearance-none"
                    >
                      <option value="all">All Status</option>
                      <option value="verified">Verified</option>
                      <option value="pending">Pending</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                {/* User List */}
                <div className="overflow-y-auto max-h-[calc(100vh-350px)]">
                  {filteredUsers.length > 0 ? (
                    <div className="divide-y divide-gray-200">
                      {filteredUsers.map((u) => (
                        <button
                          key={u.id}
                          onClick={() => setSelectedUser(u)}
                          className={`w-full p-4 text-left hover:bg-gray-50 transition ${
                            selectedUser?.id === u.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              {getRoleIcon(u.role)}
                              <div>
                                <p className="font-semibold text-gray-900 text-sm">{u.name}</p>
                                <p className="text-xs text-gray-600">{u.email}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${getRoleBadgeColor(u.role)}`}>
                              {u.role}
                            </span>
                            {u.isVerified ? (
                              <CheckCircle className="w-4 h-4 text-green-600" />
                            ) : (
                              <Clock className="w-4 h-4 text-orange-600" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 text-sm">No users found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* User Details */}
            <div className="lg:col-span-2">
              {selectedUser ? (
                <div className="space-y-6">
                  {/* User Info Card */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-2xl">
                            {selectedUser.name.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900 mb-1">{selectedUser.name}</h2>
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getRoleBadgeColor(selectedUser.role)}`}>
                            {selectedUser.role}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        {selectedUser.isVerified ? (
                          <span className="flex items-center space-x-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                            <CheckCircle className="w-4 h-4" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="flex items-center space-x-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
                            <Clock className="w-4 h-4" />
                            <span>Pending</span>
                          </span>
                        )}
                        {selectedUser.isActive ? (
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                            Active
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
                            Inactive
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Contact Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <p className="text-sm font-medium text-gray-500 mb-2">Contact Information</p>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span>{selectedUser.email}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span>{selectedUser.phone}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500 mb-2">Account Details</p>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <span>Joined: {new Date(selectedUser.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-700">
                            <Shield className="w-4 h-4 text-gray-400" />
                            <span>ID: {selectedUser.id}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Role-specific Information */}
                    {selectedUser.role === 'doctor' && (
                      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-sm font-medium text-gray-700 mb-2">Doctor Credentials</p>
                        <div className="space-y-1 text-sm text-gray-700">
                          <p><strong>License Number:</strong> {selectedUser.licenseNumber}</p>
                          <p><strong>Specialization:</strong> {selectedUser.specialization}</p>
                        </div>
                      </div>
                    )}

                    {selectedUser.role === 'pharmacy' && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm font-medium text-gray-700 mb-2">Pharmacy Details</p>
                        <div className="space-y-1 text-sm text-gray-700">
                          <p><strong>Pharmacy Name:</strong> {selectedUser.pharmacyName}</p>
                          <p><strong>License Number:</strong> {selectedUser.pharmacyLicense}</p>
                          <p><strong>Location:</strong> {selectedUser.location?.address}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {!selectedUser.isVerified && selectedUser.isActive && (
                        <button
                          onClick={() => handleVerifyUser(selectedUser.id)}
                          className="flex items-center justify-center space-x-2 bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold"
                        >
                          <CheckCircle className="w-5 h-5" />
                          <span>Verify User</span>
                        </button>
                      )}
                      {!selectedUser.isVerified && selectedUser.isActive && (
                        <button
                          onClick={() => handleRejectUser(selectedUser.id)}
                          className="flex items-center justify-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition font-semibold"
                        >
                          <XCircle className="w-5 h-5" />
                          <span>Reject User</span>
                        </button>
                      )}
                      <button
                        onClick={() => handleToggleStatus(selectedUser.id)}
                        className={`flex items-center justify-center space-x-2 px-6 py-3 rounded-lg transition font-semibold ${
                          selectedUser.isActive
                            ? 'bg-orange-600 text-white hover:bg-orange-700'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        <AlertCircle className="w-5 h-5" />
                        <span>{selectedUser.isActive ? 'Deactivate' : 'Activate'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Verification Notes */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                    <div className="flex items-start space-x-3">
                      <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 mb-1">Verification Guidelines</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>• Verify doctor licenses with Kenya Medical Practitioners Board</li>
                          <li>• Confirm pharmacy licenses with Pharmacy and Poisons Board</li>
                          <li>• Check contact information and business registration</li>
                          <li>• Review submitted documents before approval</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a User</h3>
                  <p className="text-gray-600">Choose a user from the list to view details and take actions</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
