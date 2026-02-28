'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import VideoRoom from '@/components/VideoRoom';
import { Video, AlertCircle, Clock } from 'lucide-react';

export default function VideoConsultationPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [token, setToken] = useState<string | null>(null);
  const [roomName, setRoomName] = useState<string | null>(null);
  const [consultation, setConsultation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userName, setUserName] = useState('');
  const [inCall, setInCall] = useState(false);

  useEffect(() => {
    fetchConsultationDetails();
  }, [id]);

  const fetchConsultationDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setUserName(user.name || 'User');

      if (!token) {
        router.push('/login');
        return;
      }

      const response = await axios.get(
        `http://localhost:5000/api/video-consultations/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setConsultation(response.data.data);
      setLoading(false);
    } catch (err: any) {
      console.error('Error fetching consultation:', err);
      setError(err.response?.data?.message || 'Failed to load consultation');
      setLoading(false);
    }
  };

  const joinCall = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      // Get access token
      const tokenResponse = await axios.post(
        `http://localhost:5000/api/video-consultations/${id}/token`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      const { token: accessToken, roomName: room } = tokenResponse.data.data;

      // Start consultation
      await axios.post(
        `http://localhost:5000/api/video-consultations/${id}/start`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setToken(accessToken);
      setRoomName(room);
      setInCall(true);
      setLoading(false);
    } catch (err: any) {
      console.error('Error joining call:', err);
      
      // Better error messages
      let errorMessage = 'Failed to join call';
      
      if (err.response?.status === 503) {
        errorMessage = 'Video consultation service is not configured yet. Please contact the administrator to set up Twilio credentials. See TWILIO_SETUP_QUICK_START.md for instructions.';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      const token = localStorage.getItem('token');

      await axios.post(
        `http://localhost:5000/api/video-consultations/${id}/end`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      router.push('/consultations');
    } catch (err) {
      console.error('Error ending consultation:', err);
      router.push('/consultations');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading consultation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <div className="flex items-center gap-3 mb-4 text-red-500">
            <AlertCircle size={24} />
            <h2 className="text-xl font-semibold">Error</h2>
          </div>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => router.push('/consultations')}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600"
          >
            Back to Consultations
          </button>
        </div>
      </div>
    );
  }

  if (inCall && token && roomName) {
    return (
      <VideoRoom
        token={token}
        roomName={roomName}
        onDisconnect={handleDisconnect}
        userName={userName}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl w-full">
        <div className="text-center mb-8">
          <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Video className="text-blue-500" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Video Consultation
          </h1>
          <p className="text-gray-600">
            Ready to start your video consultation
          </p>
        </div>

        {consultation && (
          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-gray-800 mb-4">Consultation Details</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Clock className="text-gray-400" size={20} />
                <div>
                  <p className="text-sm text-gray-500">Scheduled Time</p>
                  <p className="text-gray-800">
                    {new Date(consultation.scheduledTime).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Video className="text-gray-400" size={20} />
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <p className="text-gray-800 capitalize">{consultation.status}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h4 className="font-semibold text-blue-800 mb-2">Before you join:</h4>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• Make sure your camera and microphone are working</li>
            <li>• Find a quiet, well-lit location</li>
            <li>• Check your internet connection</li>
            <li>• Have your medical records ready if needed</li>
          </ul>
        </div>

        <button
          onClick={joinCall}
          disabled={loading}
          className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Joining...' : 'Join Video Call'}
        </button>

        <button
          onClick={() => router.push('/consultations')}
          className="w-full mt-3 bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
