'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { 
  ArrowLeft, FileText, Building2, MapPin, Truck, Home,
  CreditCard, Loader2, AlertCircle, CheckCircle, Search,
  Package, Navigation, Phone
} from 'lucide-react';
import { prescriptionAPI, orderAPI } from '@/lib/api';

export default function CreateOrderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Data
  const [prescription, setPrescription] = useState<any>(null);
  const [pharmacies, setPharmacies] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Form data
  const [selectedPharmacy, setSelectedPharmacy] = useState<any>(null);
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'mpesa' | 'cash'>('mpesa');

  useEffect(() => {
    const prescriptionId = searchParams.get('prescription');
    if (prescriptionId) {
      fetchPrescription(prescriptionId);
    }
  }, [searchParams]);

  useEffect(() => {
    if (step === 2) {
      fetchNearbyPharmacies();
    }
  }, [step]);

  const fetchPrescription = async (id: string) => {
    setLoading(true);
    try {
      const response = await prescriptionAPI.getById(id);
      setPrescription(response.data.data);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load prescription');
    } finally {
      setLoading(false);
    }
  };

  const fetchNearbyPharmacies = async () => {
    setLoading(true);
    try {
      // For now, get all pharmacies. In production, use geolocation
      const response = await orderAPI.getNearbyPharmacies(0, 0, 50000);
      setPharmacies(response.data.data);
    } catch (error: any) {
      console.error('Error fetching pharmacies:', error);
      // Mock data for development
      setPharmacies([
        {
          _id: '1',
          pharmacyName: 'HealthPlus Pharmacy',
          phone: '+254712345678',
          email: 'info@healthplus.co.ke',
          location: { address: 'Kisumu, Kenya', coordinates: [0, 0] }
        },
        {
          _id: '2',
          pharmacyName: 'MediCare Pharmacy',
          phone: '+254723456789',
          email: 'contact@medicare.co.ke',
          location: { address: 'Homa Bay, Kenya', coordinates: [0, 0] }
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredPharmacies = pharmacies.filter(pharmacy =>
    pharmacy.pharmacyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pharmacy.location?.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmitOrder = async () => {
    if (!selectedPharmacy) {
      setError('Please select a pharmacy');
      return;
    }

    if (deliveryMethod === 'delivery' && !deliveryAddress) {
      setError('Please provide a delivery address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const orderData = {
        prescription: prescription._id,
        pharmacy: selectedPharmacy._id,
        items: prescription.medications.map((med: any) => ({
          medicationName: med.name,
          quantity: 1, // Default quantity
          dosage: med.dosage,
          price: 500 // Placeholder price
        })),
        deliveryMethod,
        deliveryAddress: deliveryMethod === 'delivery' ? deliveryAddress : selectedPharmacy.location?.address,
        deliveryNotes,
        paymentMethod,
        totalAmount: prescription.medications.length * 500 + (deliveryMethod === 'delivery' ? 200 : 0)
      };

      await orderAPI.create(orderData);
      router.push('/orders?success=true');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to create order');
      setLoading(false);
    }
  };

  const renderPrescriptionReview = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Review Prescription</h2>
        <p className="text-gray-600">Verify the prescription details before proceeding</p>
      </div>

      {prescription ? (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Prescription #{prescription.prescriptionNumber}
              </h3>
              <p className="text-sm text-gray-600">Dr. {prescription.doctor?.name}</p>
            </div>
            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
              {prescription.status}
            </span>
          </div>

          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-1">Diagnosis:</p>
            <p className="text-sm text-gray-900">{prescription.diagnosis}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Medications:</p>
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
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading prescription...</p>
        </div>
      )}

      <button
        onClick={() => setStep(2)}
        disabled={!prescription}
        className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
      >
        Continue to Select Pharmacy
      </button>
    </div>
  );

  const renderPharmacySelection = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Pharmacy</h2>
        <p className="text-gray-600">Select a pharmacy to fulfill your prescription</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search pharmacies by name or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
        />
      </div>

      {loading ? (
        <div className="text-center py-8">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Finding nearby pharmacies...</p>
        </div>
      ) : filteredPharmacies.length > 0 ? (
        <div className="grid grid-cols-1 gap-4">
          {filteredPharmacies.map((pharmacy) => (
            <button
              key={pharmacy._id}
              onClick={() => {
                setSelectedPharmacy(pharmacy);
                setStep(3);
              }}
              className={`p-4 border-2 rounded-xl text-left transition hover:shadow-lg ${
                selectedPharmacy?._id === pharmacy._id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-400'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">{pharmacy.pharmacyName}</h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                    <MapPin className="w-4 h-4" />
                    <span>{pharmacy.location?.address || 'Address not available'}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{pharmacy.phone}</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No pharmacies found</p>
        </div>
      )}

      <button
        onClick={() => setStep(1)}
        className="w-full py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition"
      >
        Back
      </button>
    </div>
  );

  const renderDeliveryDetails = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Delivery & Payment</h2>
        <p className="text-gray-600">Choose delivery method and payment option</p>
      </div>

      {/* Selected Pharmacy */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm font-medium text-gray-700 mb-2">Selected Pharmacy:</p>
        <div className="flex items-center space-x-3">
          <Building2 className="w-5 h-5 text-blue-600" />
          <div>
            <p className="font-semibold text-gray-900">{selectedPharmacy?.pharmacyName}</p>
            <p className="text-sm text-gray-600">{selectedPharmacy?.location?.address}</p>
          </div>
        </div>
      </div>

      {/* Delivery Method */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Delivery Method</label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setDeliveryMethod('delivery')}
            className={`p-4 border-2 rounded-lg transition ${
              deliveryMethod === 'delivery'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-blue-400'
            }`}
          >
            <Truck className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <p className="font-semibold text-gray-900">Home Delivery</p>
            <p className="text-xs text-gray-600 mt-1">KES 200</p>
          </button>
          <button
            type="button"
            onClick={() => setDeliveryMethod('pickup')}
            className={`p-4 border-2 rounded-lg transition ${
              deliveryMethod === 'pickup'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-blue-400'
            }`}
          >
            <Home className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <p className="font-semibold text-gray-900">Pickup</p>
            <p className="text-xs text-gray-600 mt-1">Free</p>
          </button>
        </div>
      </div>

      {/* Delivery Address */}
      {deliveryMethod === 'delivery' && (
        <div>
          <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
            Delivery Address *
          </label>
          <div className="relative">
            <Navigation className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <textarea
              id="address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              rows={3}
              required
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
              placeholder="Enter your full delivery address..."
            />
          </div>
        </div>
      )}

      {/* Delivery Notes */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
          Delivery Notes (Optional)
        </label>
        <textarea
          id="notes"
          value={deliveryNotes}
          onChange={(e) => setDeliveryNotes(e.target.value)}
          rows={2}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none"
          placeholder="Any special instructions for delivery..."
        />
      </div>

      {/* Payment Method */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">Payment Method</label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setPaymentMethod('mpesa')}
            className={`p-4 border-2 rounded-lg transition ${
              paymentMethod === 'mpesa'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-blue-400'
            }`}
          >
            <CreditCard className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <p className="font-semibold text-gray-900">M-Pesa</p>
            <p className="text-xs text-gray-600 mt-1">Pay via mobile money</p>
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('cash')}
            className={`p-4 border-2 rounded-lg transition ${
              paymentMethod === 'cash'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-blue-400'
            }`}
          >
            <Package className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <p className="font-semibold text-gray-900">Cash on Delivery</p>
            <p className="text-xs text-gray-600 mt-1">Pay when you receive</p>
          </button>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 mb-3">Order Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Items ({prescription?.medications?.length || 0})</span>
            <span className="font-medium text-gray-900">KES {(prescription?.medications?.length || 0) * 500}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Delivery Fee</span>
            <span className="font-medium text-gray-900">KES {deliveryMethod === 'delivery' ? 200 : 0}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-gray-300">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="text-lg font-bold text-blue-600">
              KES {(prescription?.medications?.length || 0) * 500 + (deliveryMethod === 'delivery' ? 200 : 0)}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-4">
        <button
          type="button"
          onClick={() => setStep(2)}
          className="flex-1 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmitOrder}
          disabled={loading || (deliveryMethod === 'delivery' && !deliveryAddress)}
          className="flex-1 bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50 flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Placing Order...</span>
            </>
          ) : (
            <>
              <CheckCircle className="w-5 h-5" />
              <span>Place Order</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <ProtectedRoute allowedRoles={['patient']}>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Back Button */}
          <Link
            href="/prescriptions"
            className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Prescriptions</span>
          </Link>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center space-x-4">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      step >= s
                        ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {step > s ? <CheckCircle className="w-6 h-6" /> : s}
                  </div>
                  {s < 3 && (
                    <div
                      className={`w-20 h-1 ${
                        step > s ? 'bg-gradient-to-r from-blue-600 to-green-600' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-16 mt-2">
              <span className="text-xs text-gray-600">Prescription</span>
              <span className="text-xs text-gray-600">Pharmacy</span>
              <span className="text-xs text-gray-600">Delivery</span>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            {step === 1 && renderPrescriptionReview()}
            {step === 2 && renderPharmacySelection()}
            {step === 3 && renderDeliveryDetails()}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
