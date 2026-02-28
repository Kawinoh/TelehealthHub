'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  ArrowLeft, Package, MapPin, Clock, Phone, Mail, 
  CheckCircle, Truck, AlertCircle, Loader2, CreditCard,
  FileText, User, Building2, Navigation
} from 'lucide-react';
import { orderAPI } from '@/lib/api';

export default function OrderDetailsPage() {
  const params = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      fetchOrder();
    }
  }, [params.id]);

  const fetchOrder = async () => {
    try {
      const response = await orderAPI.getById(params.id as string);
      setOrder(response.data.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-orange-100 text-orange-700 border-orange-200',
      confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
      processing: 'bg-purple-100 text-purple-700 border-purple-200',
      'out-for-delivery': 'bg-indigo-100 text-indigo-700 border-indigo-200',
      delivered: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered':
        return <CheckCircle className="w-6 h-6" />;
      case 'out-for-delivery':
        return <Truck className="w-6 h-6" />;
      case 'cancelled':
        return <AlertCircle className="w-6 h-6" />;
      default:
        return <Package className="w-6 h-6" />;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    return status === 'paid' 
      ? 'bg-green-100 text-green-700 border-green-200' 
      : 'bg-orange-100 text-orange-700 border-orange-200';
  };

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={['patient']}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Loading order details...</p>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error || !order) {
    return (
      <ProtectedRoute allowedRoles={['patient']}>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
          <Navbar />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
              <p className="text-gray-600 mb-6">{error || 'The order you are looking for does not exist.'}</p>
              <Link
                href="/orders"
                className="inline-block bg-gradient-to-r from-blue-600 to-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition"
              >
                Back to Orders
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
            href="/orders"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Orders</span>
          </Link>

          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Order #{order.orderNumber}</h1>
                <p className="text-gray-600">Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}</p>
              </div>
              <div className="mt-4 md:mt-0">
                <span className={`px-4 py-2 rounded-full text-sm font-semibold border flex items-center space-x-2 ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  <span className="capitalize">{order.status.replace('-', ' ')}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Timeline */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <Truck className="w-6 h-6 text-blue-600" />
              <span>Delivery Tracking</span>
            </h2>
            
            {order.trackingUpdates && order.trackingUpdates.length > 0 ? (
              <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                
                {/* Timeline Items */}
                <div className="space-y-6">
                  {order.trackingUpdates.map((update: any, index: number) => (
                    <div key={index} className="relative flex items-start space-x-4">
                      <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center ${
                        index === 0 ? 'bg-blue-600' : 'bg-gray-300'
                      }`}>
                        {index === 0 ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <div className="w-3 h-3 bg-white rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 pt-0.5">
                        <p className={`font-semibold ${index === 0 ? 'text-blue-600' : 'text-gray-900'}`}>
                          {update.message}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(update.timestamp).toLocaleString('en-US', {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {update.location && (
                          <p className="text-sm text-gray-600 mt-1 flex items-center space-x-1">
                            <MapPin className="w-4 h-4" />
                            <span>{update.location}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No tracking updates available yet</p>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Package className="w-6 h-6 text-green-600" />
              <span>Order Items</span>
            </h2>
            <div className="space-y-3">
              {order.items?.map((item: any, index: number) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Package className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{item.medicationName}</p>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                      {item.dosage && <p className="text-xs text-gray-500">{item.dosage}</p>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">KES {item.price}</p>
                    <p className="text-xs text-gray-500">per unit</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pharmacy Information */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Building2 className="w-6 h-6 text-blue-600" />
              <span>Pharmacy Information</span>
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">Pharmacy Name</p>
                <p className="text-lg font-semibold text-gray-900">{order.pharmacy?.pharmacyName}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Phone</p>
                  <a href={`tel:${order.pharmacy?.phone}`} className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
                    <Phone className="w-4 h-4" />
                    <span>{order.pharmacy?.phone}</span>
                  </a>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Email</p>
                  <a href={`mailto:${order.pharmacy?.email}`} className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
                    <Mail className="w-4 h-4" />
                    <span>{order.pharmacy?.email}</span>
                  </a>
                </div>
              </div>
              {order.pharmacy?.location?.address && (
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Address</p>
                  <div className="flex items-start space-x-2 text-gray-700">
                    <MapPin className="w-4 h-4 mt-1 flex-shrink-0" />
                    <span>{order.pharmacy.location.address}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Delivery Information */}
          {order.deliveryMethod === 'delivery' && (
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <Navigation className="w-6 h-6 text-green-600" />
                <span>Delivery Information</span>
              </h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-500 mb-1">Delivery Address</p>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-gray-900">{order.deliveryAddress}</p>
                  </div>
                </div>
                {order.deliveryNotes && (
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">Delivery Notes</p>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-gray-900">{order.deliveryNotes}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Payment Details */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <CreditCard className="w-6 h-6 text-purple-600" />
              <span>Payment Details</span>
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold text-gray-900">KES {order.totalAmount - (order.deliveryFee || 0)}</span>
              </div>
              {order.deliveryFee > 0 && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-semibold text-gray-900">KES {order.deliveryFee}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total Amount</span>
                <span className="text-2xl font-bold text-blue-600">KES {order.totalAmount}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-gray-600">Payment Status</span>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getPaymentStatusColor(order.paymentStatus)}`}>
                  {order.paymentStatus}
                </span>
              </div>
              {order.paymentMethod && (
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Payment Method</span>
                  <span className="font-semibold text-gray-900 capitalize">{order.paymentMethod}</span>
                </div>
              )}
            </div>
          </div>

          {/* Prescription Reference */}
          {order.prescription && (
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <FileText className="w-6 h-6 text-green-600" />
                <span>Prescription Reference</span>
              </h2>
              <div className="bg-gradient-to-r from-blue-50 to-green-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-600 mb-2">This order was created from a prescription</p>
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

          {/* Contact Pharmacy Button */}
          <div className="mt-6 flex flex-col md:flex-row gap-4">
            <a
              href={`tel:${order.pharmacy?.phone}`}
              className="flex-1 bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition flex items-center justify-center space-x-2"
            >
              <Phone className="w-5 h-5" />
              <span>Contact Pharmacy</span>
            </a>
            {order.status === 'delivered' && (
              <button className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition flex items-center justify-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>Download Invoice</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
