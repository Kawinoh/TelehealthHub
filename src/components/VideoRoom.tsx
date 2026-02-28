'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Monitor, AlertCircle } from 'lucide-react';

interface VideoRoomProps {
  token: string;
  roomName: string;
  onDisconnect: () => void;
  userName: string;
}

export default function VideoRoom({ token, roomName, onDisconnect, userName }: VideoRoomProps) {
  const [room, setRoom] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);
  const screenShareRef = useRef<HTMLDivElement>(null);

  // Connect to Twilio room
  useEffect(() => {
    let twilioVideo: any;
    
    const connectToRoom = async () => {
      try {
        // Dynamically import Twilio Video
        twilioVideo = (await import('twilio-video')).default;
        
        const connectedRoom = await twilioVideo.connect(token, {
          name: roomName,
          audio: true,
          video: { width: 640, height: 480 }
        });

        setRoom(connectedRoom);
        setIsConnecting(false);

        // Attach local video
        if (localVideoRef.current) {
          connectedRoom.localParticipant.videoTracks.forEach((publication: any) => {
            if (localVideoRef.current) {
              localVideoRef.current.appendChild(publication.track.attach());
            }
          });
        }

        // Handle existing participants
        connectedRoom.participants.forEach((participant: any) => {
          handleParticipantConnected(participant);
        });

        // Handle new participants
        connectedRoom.on('participantConnected', handleParticipantConnected);
        connectedRoom.on('participantDisconnected', handleParticipantDisconnected);

        // Handle disconnection
        connectedRoom.on('disconnected', () => {
          connectedRoom.localParticipant.tracks.forEach((publication: any) => {
            publication.track.stop();
          });
          onDisconnect();
        });

      } catch (err: any) {
        console.error('Error connecting to room:', err);
        setError(err.message || 'Failed to connect to video room');
        setIsConnecting(false);
      }
    };

    connectToRoom();

    // Cleanup
    return () => {
      if (room) {
        room.disconnect();
      }
    };
  }, [token, roomName]);

  const handleParticipantConnected = (participant: any) => {
    setParticipants(prev => [...prev, participant]);

    participant.tracks.forEach((publication: any) => {
      if (publication.isSubscribed) {
        attachTrack(publication.track);
      }
    });

    participant.on('trackSubscribed', attachTrack);
    participant.on('trackUnsubscribed', detachTrack);
  };

  const handleParticipantDisconnected = (participant: any) => {
    setParticipants(prev => prev.filter(p => p.identity !== participant.identity));
  };

  const attachTrack = (track: any) => {
    if (track.kind === 'video' && remoteVideoRef.current) {
      const videoElement = track.attach();
      remoteVideoRef.current.innerHTML = '';
      remoteVideoRef.current.appendChild(videoElement);
    } else if (track.kind === 'audio') {
      track.attach();
    }
  };

  const detachTrack = (track: any) => {
    track.detach().forEach((element: any) => {
      element.remove();
    });
  };

  const toggleVideo = useCallback(() => {
    if (room) {
      room.localParticipant.videoTracks.forEach((publication: any) => {
        if (isVideoEnabled) {
          publication.track.disable();
        } else {
          publication.track.enable();
        }
      });
      setIsVideoEnabled(!isVideoEnabled);
    }
  }, [room, isVideoEnabled]);

  const toggleAudio = useCallback(() => {
    if (room) {
      room.localParticipant.audioTracks.forEach((publication: any) => {
        if (isAudioEnabled) {
          publication.track.disable();
        } else {
          publication.track.enable();
        }
      });
      setIsAudioEnabled(!isAudioEnabled);
    }
  }, [room, isAudioEnabled]);

  const toggleScreenShare = useCallback(async () => {
    if (!room) return;

    try {
      if (isScreenSharing) {
        // Stop screen sharing
        room.localParticipant.videoTracks.forEach((publication: any) => {
          if (publication.trackName === 'screen') {
            publication.track.stop();
            room.localParticipant.unpublishTrack(publication.track);
          }
        });
        setIsScreenSharing(false);
      } else {
        // Start screen sharing
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        
        const screenTrack = stream.getVideoTracks()[0];
        const twilioVideo = (await import('twilio-video')).default;
        const localVideoTrack = new twilioVideo.LocalVideoTrack(screenTrack, {
          name: 'screen'
        });

        await room.localParticipant.publishTrack(localVideoTrack);

        if (screenShareRef.current) {
          screenShareRef.current.appendChild(localVideoTrack.attach());
        }

        screenTrack.onended = () => {
          toggleScreenShare();
        };

        setIsScreenSharing(true);
      }
    } catch (err: any) {
      console.error('Error toggling screen share:', err);
      setError('Failed to share screen');
    }
  }, [room, isScreenSharing]);

  const disconnect = useCallback(() => {
    if (room) {
      room.disconnect();
    }
  }, [room]);

  if (isConnecting) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white text-lg">Connecting to video consultation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="bg-red-500/10 border border-red-500 rounded-lg p-6 max-w-md">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="text-red-500" size={24} />
            <h3 className="text-red-500 font-semibold text-lg">Connection Error</h3>
          </div>
          <p className="text-white mb-4">{error}</p>
          <button
            onClick={onDisconnect}
            className="w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 p-4 flex items-center justify-between">
        <div>
          <h2 className="text-white font-semibold">Video Consultation</h2>
          <p className="text-gray-400 text-sm">
            {participants.length > 0 ? `${participants.length + 1} participants` : 'Waiting for others...'}
          </p>
        </div>
        <div className="text-gray-400 text-sm">
          Room: {roomName.split('-').pop()?.substring(0, 8)}
        </div>
      </div>

      {/* Video Grid */}
      <div className="flex-1 p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Remote Video */}
        <div className="relative bg-gray-800 rounded-lg overflow-hidden">
          <div ref={remoteVideoRef} className="w-full h-full flex items-center justify-center">
            {participants.length === 0 && (
              <div className="text-center">
                <Video className="text-gray-600 mx-auto mb-2" size={48} />
                <p className="text-gray-400">Waiting for other participant...</p>
              </div>
            )}
          </div>
          {participants.length > 0 && (
            <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded-full">
              <p className="text-white text-sm">{participants[0]?.identity?.split('-')[0]}</p>
            </div>
          )}
        </div>

        {/* Local Video */}
        <div className="relative bg-gray-800 rounded-lg overflow-hidden">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-4 left-4 bg-black/50 px-3 py-1 rounded-full">
            <p className="text-white text-sm">You ({userName})</p>
          </div>
          {!isVideoEnabled && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <VideoOff className="text-gray-400" size={48} />
            </div>
          )}
        </div>

        {/* Screen Share */}
        {isScreenSharing && (
          <div className="col-span-full relative bg-gray-800 rounded-lg overflow-hidden">
            <div ref={screenShareRef} className="w-full h-full" />
            <div className="absolute top-4 left-4 bg-blue-500 px-3 py-1 rounded-full">
              <p className="text-white text-sm">Screen Sharing</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-6 flex items-center justify-center gap-4">
        <button
          onClick={toggleAudio}
          className={`p-4 rounded-full transition-colors ${
            isAudioEnabled
              ? 'bg-gray-700 hover:bg-gray-600'
              : 'bg-red-500 hover:bg-red-600'
          }`}
          title={isAudioEnabled ? 'Mute' : 'Unmute'}
        >
          {isAudioEnabled ? (
            <Mic className="text-white" size={24} />
          ) : (
            <MicOff className="text-white" size={24} />
          )}
        </button>

        <button
          onClick={toggleVideo}
          className={`p-4 rounded-full transition-colors ${
            isVideoEnabled
              ? 'bg-gray-700 hover:bg-gray-600'
              : 'bg-red-500 hover:bg-red-600'
          }`}
          title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
        >
          {isVideoEnabled ? (
            <Video className="text-white" size={24} />
          ) : (
            <VideoOff className="text-white" size={24} />
          )}
        </button>

        <button
          onClick={toggleScreenShare}
          className={`p-4 rounded-full transition-colors ${
            isScreenSharing
              ? 'bg-blue-500 hover:bg-blue-600'
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
          title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
        >
          <Monitor className="text-white" size={24} />
        </button>

        <button
          onClick={disconnect}
          className="p-4 rounded-full bg-red-500 hover:bg-red-600 transition-colors"
          title="End call"
        >
          <PhoneOff className="text-white" size={24} />
        </button>
      </div>
    </div>
  );
}
