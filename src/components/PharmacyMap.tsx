'use client';

import { useEffect, useState } from 'react';
import { GoogleMap, LoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { MapPin, Phone, Clock, Navigation } from 'lucide-react';

interface Pharmacy {
  _id: string;
  name: string;
  address: string;
  phoneNumber: string;
  location?: {
    type: string;
    coordinates: [number, number]; // [longitude, latitude]
  };
  operatingHours?: string;
  isOpen?: boolean;
}

interface PharmacyMapProps {
  pharmacies: Pharmacy[];
  center?: { lat: number; lng: number };
  onPharmacySelect?: (pharmacy: Pharmacy) => void;
}

const mapContainerStyle = {
  width: '100%',
  height: '500px'
};

const defaultCenter = {
  lat: -0.0917, // Kisumu, Kenya
  lng: 34.7680
};

export default function PharmacyMap({ pharmacies, center, onPharmacySelect }: PharmacyMapProps) {
  const [selectedPharmacy, setSelectedPharmacy] = useState<Pharmacy | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapCenter, setMapCenter] = useState(center || defaultCenter);

  useEffect(() => {
    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          setUserLocation(location);
          if (!center) {
            setMapCenter(location);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  }, [center]);

  const handleMarkerClick = (pharmacy: Pharmacy) => {
    setSelectedPharmacy(pharmacy);
  };

  const handleGetDirections = (pharmacy: Pharmacy) => {
    if (pharmacy.location) {
      const [lng, lat] = pharmacy.location.coordinates;
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      window.open(url, '_blank');
    }
  };

  const handleSelectPharmacy = (pharmacy: Pharmacy) => {
    if (onPharmacySelect) {
      onPharmacySelect(pharmacy);
    }
  };

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          Google Maps API key not configured. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your environment variables.
        </p>
      </div>
    );
  }

  return (
    <LoadScript googleMapsApiKey={apiKey}>
      <GoogleMap
        mapContainerStyle={mapContainerStyle}
        center={mapCenter}
        zoom={13}
        options={{
          zoomControl: true,
          streetViewControl: false,
          mapTypeControl: false,
          fullscreenControl: true,
        }}
      >
        {/* User location marker */}
        {userLocation && (
          <Marker
            position={userLocation}
            icon={{
              url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
            }}
            title="Your Location"
          />
        )}

        {/* Pharmacy markers */}
        {pharmacies.map((pharmacy) => {
          if (!pharmacy.location) return null;
          
          const [lng, lat] = pharmacy.location.coordinates;
          const position = { lat, lng };

          return (
            <Marker
              key={pharmacy._id}
              position={position}
              onClick={() => handleMarkerClick(pharmacy)}
              icon={{
                url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
              }}
              title={pharmacy.name}
            />
          );
        })}

        {/* Info Window */}
        {selectedPharmacy && selectedPharmacy.location && (
          <InfoWindow
            position={{
              lat: selectedPharmacy.location.coordinates[1],
              lng: selectedPharmacy.location.coordinates[0]
            }}
            onCloseClick={() => setSelectedPharmacy(null)}
          >
            <div className="p-2 max-w-xs">
              <h3 className="font-semibold text-lg mb-2">{selectedPharmacy.name}</h3>
              
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <MapPin size={16} className="text-gray-500 mt-1 flex-shrink-0" />
                  <p className="text-gray-700">{selectedPharmacy.address}</p>
                </div>

                {selectedPharmacy.phoneNumber && (
                  <div className="flex items-center gap-2">
                    <Phone size={16} className="text-gray-500 flex-shrink-0" />
                    <a 
                      href={`tel:${selectedPharmacy.phoneNumber}`}
                      className="text-blue-600 hover:underline"
                    >
                      {selectedPharmacy.phoneNumber}
                    </a>
                  </div>
                )}

                {selectedPharmacy.operatingHours && (
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-gray-500 flex-shrink-0" />
                    <p className="text-gray-700">{selectedPharmacy.operatingHours}</p>
                  </div>
                )}

                {selectedPharmacy.isOpen !== undefined && (
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${selectedPharmacy.isOpen ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className={selectedPharmacy.isOpen ? 'text-green-600' : 'text-red-600'}>
                      {selectedPharmacy.isOpen ? 'Open Now' : 'Closed'}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => handleGetDirections(selectedPharmacy)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 text-white text-sm rounded hover:bg-blue-600"
                >
                  <Navigation size={14} />
                  Directions
                </button>
                
                {onPharmacySelect && (
                  <button
                    onClick={() => handleSelectPharmacy(selectedPharmacy)}
                    className="px-3 py-1.5 bg-green-500 text-white text-sm rounded hover:bg-green-600"
                  >
                    Select
                  </button>
                )}
              </div>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>
    </LoadScript>
  );
}
