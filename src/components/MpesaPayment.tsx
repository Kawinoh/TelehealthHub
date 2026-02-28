'use client';

import { useState } from 'react';
import axios from 'axios';
import { Smartphone, CreditCard, CheckCircle, XCircle, Loader } from 'lucide-react';

interface MpesaPaymentProps {
  amount: number;
  orderId?: string;
  consultationId?: string;
  description?: string;
  onSuccess?: (paymentId: string) => void;
  onError?: (error: string) => void;
}

export default function MpesaPayment({
  amount,
  orderId,
  consultationId,
  description,
  onSuccess,
  onError
}: MpesaPaymentProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const [message, setMessage] = useState('');
  const [paymentId, setPaymentId] = useState('');

  const formatPhoneNumber = (phone: string) => {
    // Remove any non-digit characters
    phone = phone.replace(/\D/g, '');
    
    // Format as 07XX XXX XXX or 01XX XXX XXX
    if (phone.length === 10) {
      return phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
    }
    return phone;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setPhoneNumber(value);
    }
  };

  const initiatePayment = async () => {
    if (!phoneNumber || phoneNumber.length !== 10) {
      setMessage('Please enter a valid phone number');
      return;
    }

    if (!orderId && !consultationId) {
      setMessage('Invalid payment request');
      return;
    }

    setLoading(true);
    setStatus('processing');
    setMessage('Initiating payment...');

    try {
      const token = localStorage.getItem('token');

      const response = await axios.post(
        'http://localhost:5000/api/payments/mpesa/initiate',
        {
          phoneNumber,
          amount,
          orderId,
          consultationId,
          description: description || 'TechHealth Hub Payment'
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const { paymentId: id } = response.data.data;
      setPaymentId(id);
      setMessage('Check your phone for M-Pesa prompt...');

      // Poll for payment status
      pollPaymentStatus(id);
    } catch (error: any) {
      console.error('Payment error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to initiate payment';
      setMessage(errorMessage);
      setStatus('failed');
      setLoading(false);
      
      if (onError) {
        onError(errorMessage);
      }
    }
  };

  const pollPaymentStatus = async (id: string) => {
    let attempts = 0;
    const maxAttempts = 30; // Poll for 2 minutes (30 * 4 seconds)

    const interval = setInterval(async () => {
      attempts++;

      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `http://localhost:5000/api/payments/${id}/status`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const payment = response.data.data;

        if (payment.status === 'completed') {
          clearInterval(interval);
          setStatus('success');
          setMessage('Payment successful!');
          setLoading(false);
          
          if (onSuccess) {
            onSuccess(id);
          }
        } else if (payment.status === 'failed') {
          clearInterval(interval);
          setStatus('failed');
          setMessage(payment.failureReason || 'Payment failed');
          setLoading(false);
          
          if (onError) {
            onError(payment.failureReason || 'Payment failed');
          }
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          setStatus('failed');
          setMessage('Payment timeout. Please check your payment status.');
          setLoading(false);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        
        if (attempts >= maxAttempts) {
          clearInterval(interval);
          setStatus('failed');
          setMessage('Failed to verify payment status');
          setLoading(false);
        }
      }
    }, 4000); // Check every 4 seconds
  };

  const resetPayment = () => {
    setStatus('idle');
    setMessage('');
    setPhoneNumber('');
    setPaymentId('');
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-green-100 p-3 rounded-full">
          <Smartphone className="text-green-600" size={24} />
        </div>
        <div>
          <h3 className="font-semibold text-lg">M-Pesa Payment</h3>
          <p className="text-sm text-gray-600">Pay securely with M-Pesa</p>
        </div>
      </div>

      {status === 'idle' && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount to Pay
            </label>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-2xl font-bold text-gray-900">KES {amount.toLocaleString()}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              M-Pesa Phone Number
            </label>
            <div className="relative">
              <input
                type="tel"
                value={formatPhoneNumber(phoneNumber)}
                onChange={handlePhoneChange}
                placeholder="0712 345 678"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
              <Smartphone className="absolute right-3 top-3.5 text-gray-400" size={20} />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Enter the phone number registered with M-Pesa
            </p>
          </div>

          {message && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-600">{message}</p>
            </div>
          )}

          <button
            onClick={initiatePayment}
            disabled={loading || phoneNumber.length !== 10}
            className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <CreditCard size={20} />
            Pay with M-Pesa
          </button>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">How it works:</h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Enter your M-Pesa phone number</li>
              <li>Click "Pay with M-Pesa"</li>
              <li>Check your phone for M-Pesa prompt</li>
              <li>Enter your M-Pesa PIN to complete payment</li>
            </ol>
          </div>
        </div>
      )}

      {status === 'processing' && (
        <div className="text-center py-8">
          <Loader className="animate-spin text-green-600 mx-auto mb-4" size={48} />
          <h4 className="font-semibold text-lg mb-2">Processing Payment</h4>
          <p className="text-gray-600 mb-4">{message}</p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-left">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> Check your phone for the M-Pesa payment prompt.
              Enter your PIN to complete the transaction.
            </p>
          </div>
        </div>
      )}

      {status === 'success' && (
        <div className="text-center py-8">
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-green-600" size={32} />
          </div>
          <h4 className="font-semibold text-lg mb-2 text-green-600">Payment Successful!</h4>
          <p className="text-gray-600 mb-4">{message}</p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">
              Payment ID: <span className="font-mono">{paymentId}</span>
            </p>
          </div>
        </div>
      )}

      {status === 'failed' && (
        <div className="text-center py-8">
          <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <XCircle className="text-red-600" size={32} />
          </div>
          <h4 className="font-semibold text-lg mb-2 text-red-600">Payment Failed</h4>
          <p className="text-gray-600 mb-4">{message}</p>
          <button
            onClick={resetPayment}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
