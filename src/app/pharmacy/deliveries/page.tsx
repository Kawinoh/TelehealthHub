'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import { 
  Truck, MapPin, Phone, User, Package, Clock,
  CheckCircle, Navigation, Search, Filter
} from 'lucide-react';
import { orderAPI } from '@/lib/api';

export default function DeliveryTrackingPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    fetchDeliveries();
  }, []);

  useEffect(() => {
    filterOrders();
  }, [orders, searchTerm, statusFilter]);

  const fetchDeliveries = async () => {
    try {
      const response = await orderAPI.getAll();
      // Filter only delivery orders
      const deliveryOrders = response.data.data.filter((o: any) => o.deliveryMethod === 'delivery');
      setOrders(deliveryOrders);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterOrders = () => {
    let filtered = [...orders];

    if (statusFilter !== 'all') {
      filtered = filtered.filter(o => o.status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(o =>
        o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        o.deliveryAddress?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setFilteredOrders(filtered);
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-orange-100 text-orange-700 border-orange-200',
      confirmed: 'bg-blue-100 text-blue-700 border-blue-200',
      processing: 'bg-purple-100 text-purple-700 border-purple-200',
      'out-for-delivery': 'bg-indigo-100 text-indigo-700 border-indigo-200',
      delivered: 'bg-green-100 text-green-700 border-green-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const addTrackingUpdate = async (orderId: string, message: string, location?: string) => {
    try {
      // In production, this would call the API
      const order = orders.find(o => o._id === orderId);
      if (order) {
        const update = {
          message,
          location,
          timestamp: new Date().toISOString()
        };
        
        // Update local state
        const updatedOrders = orders.map(o => {
          if (o._id === orderId) {
            return {
              ...o,
              trackingUpdates: [...(o.trackingUpdates || []), update]
            };
          }
          return o;
        });
        
        setOrders(updatedOrders);
        if (selectedOrder?._id === orderId) {
          setSelectedOrder({
            ...selectedOrder,
            trackingUpdates: [...(selectedOrder.trackingUpdates || []), update]
          });
        }
      }
    } catch (error) {
      console.error('Error adding tracking update:', error);
    }
  };

  return (
    <ProtectedRoute allowedRoles={['pharmacy']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Delivery Tracking</h1>
            <p className="text-gray-600">Monitor and update order deliveries</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Delivery List */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                {/* Filters */}
                <div className="p-4 border-b border-gray-200">
                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search deliveries..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none text-sm appearance-none"
                    >
                      <option value="all">All Status</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="processing">Processing</option>
                      <option value="out-for-delivery">Out for Delivery</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                </div>

                {/* Delivery List */}
                <div className="overflow-y-auto max-h-[calc(100vh-350px)]">
                  {loading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                    </div>
                  ) : filteredOrders.length > 0 ? (
                    <div className="divide-y divide-gray-200">
                      {filteredOrders.map((order) => (
                        <button
                          key={order._id}
                          onClick={() => setSelectedOrder(order)}
                          className={`w-full p-4 text-left hover:bg-gray-50 transition ${
                            selectedOrder?._id === order._id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-semibold text-gray-900">#{order.orderNumber}</p>
                              <p className="text-xs text-gray-600">{order.patient?.name}</p>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-semibold border ${getStatusColor(order.status)}`}>
                              {order.status.replace('-', ' ')}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <MapPin className="w-3 h-3" />
                            <span className="truncate">{order.deliveryAddress?.substring(0, 30)}...</span>
                          </div>
                          <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Truck className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 text-sm">No deliveries found</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="lg:col-span-2">
              {selectedOrder ? (
                <div className="space-y-6">
                  {/* Order Info Card */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-2xl font-bold text-gray-900">Order #{selectedOrder.orderNumber}</h2>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(selectedOrder.status)}`}>
                        {selectedOrder.status.replace('-', ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Customer</p>
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-900">{selectedOrder.patient?.name}</span>
                        </div>
                        <div className="flex items-center space-x-2 mt-1">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <a href={`tel:${selectedOrder.patient?.phone}`} className="text-blue-600 hover:text-blue-700">
                            {selectedOrder.patient?.phone}
                          </a>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500 mb-1">Order Details</p>
                        <p className="text-sm text-gray-700">Items: {selectedOrder.items?.length || 0}</p>
                        <p className="text-sm text-gray-700">Total: KES {selectedOrder.totalAmount}</p>
                        <p className="text-sm text-gray-700">
                          Ordered: {new Date(selectedOrder.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Delivery Address */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                      <MapPin className="w-5 h-5 text-green-600" />
                      <span>Delivery Address</span>
                    </h3>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-gray-900">{selectedOrder.deliveryAddress}</p>
                      {selectedOrder.deliveryNotes && (
                        <p className="text-sm text-gray-600 mt-2">
                          <strong>Notes:</strong> {selectedOrder.deliveryNotes}
                        </p>
                      )}
                    </div>
                    <button className="mt-4 flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-semibold text-sm">
                      <Navigation className="w-4 h-4" />
                      <span>Open in Maps</span>
                    </button>
                  </div>

                  {/* Tracking Timeline */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                      <Truck className="w-5 h-5 text-blue-600" />
                      <span>Tracking History</span>
                    </h3>

                    {selectedOrder.trackingUpdates && selectedOrder.trackingUpdates.length > 0 ? (
                      <div className="relative">
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                        <div className="space-y-6">
                          {selectedOrder.trackingUpdates.map((update: any, index: number) => (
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
                        <p className="text-gray-600">No tracking updates yet</p>
                      </div>
                    )}

                    {/* Add Tracking Update */}
                    {selectedOrder.status !== 'delivered' && selectedOrder.status !== 'cancelled' && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <h4 className="font-semibold text-gray-900 mb-3">Add Tracking Update</h4>
                        <div className="space-y-3">
                          <button
                            onClick={() => addTrackingUpdate(selectedOrder._id, 'Order is being prepared', user?.pharmacyName)}
                            className="w-full text-left px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
                          >
                            Order is being prepared
                          </button>
                          <button
                            onClick={() => addTrackingUpdate(selectedOrder._id, 'Order dispatched for delivery', user?.pharmacyName)}
                            className="w-full text-left px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
                          >
                            Order dispatched for delivery
                          </button>
                          <button
                            onClick={() => addTrackingUpdate(selectedOrder._id, 'Out for delivery', 'En route to customer')}
                            className="w-full text-left px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
                          >
                            Out for delivery
                          </button>
                          <button
                            onClick={() => addTrackingUpdate(selectedOrder._id, 'Delivered successfully', 'Customer location')}
                            className="w-full text-left px-4 py-3 border border-green-300 bg-green-50 rounded-lg hover:bg-green-100 transition text-sm font-semibold text-green-700"
                          >
                            Mark as Delivered
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Order Items */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                      <Package className="w-5 h-5 text-purple-600" />
                      <span>Order Items</span>
                    </h3>
                    <div className="space-y-2">
                      {selectedOrder.items?.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                              <Package className="w-4 h-4 text-purple-600" />
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{item.medicationName}</p>
                              <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                            </div>
                          </div>
                          <span className="font-semibold text-gray-900">KES {item.price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
                  <Truck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Select a Delivery</h3>
                  <p className="text-gray-600">Choose a delivery from the list to view tracking details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
