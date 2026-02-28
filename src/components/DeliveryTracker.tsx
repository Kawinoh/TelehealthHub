'use client';

import { useEffect, useState } from 'react';
import { GoogleMap, LoadScript, Marker, Polyline, InfoWindow } from '@react-google-maps/api';
import { Package, MapPin, Clock, CheckCircle } from 'lucide-react';

interface Location {
  lat: number;
  lng: number;
}

interface DeliveryTrackerProps {
  orderId: string;
  pickupLocation: Location;
  deliveryLocation: Location;
  currentLocation?: Location;
  status: 'pending' | 'confirmed' | 'picked_up' | 'in_transit' | 'delivered';
  estimatedTime?: string;
  driverName?: string;
  driverPhone?: string;
}

const mapContainerStyle = {
  width: '100%',
  height: '400px'
};

const statusInfo = {
  pending: { label: 'Order Pending', color: 'gray', icon: Clock },
  confirmed: { label: 'Order Confirmed', color: 'blue', icon: CheckCircle },
  picked_up: { label: 'Picked Up', color: 'yellow', icon: Package },
  in_transit: { label: 'In Transit', color: 'orange', icon: Package },
  delivered: { label: 'Delivered', color: 'green', icon: CheckCircle }
};

export default function DeliveryTracker({
  orderId,
  pickupLocation,
  deliveryLocation,
  currentLocation,
  status,
  estimatedTime,
  driverName,
  driverPhone
}: DeliveryTrackerProps) {
  const [showDriverInfo, setShowDriverInfo] = useState(false);
  const [mapCenter, setMapCenter] = useState<Location>(deliveryLocation);

  useEffect(() => {
    // Center map on current location if available, otherwise delivery location
    if (currentLocation) {
      setMapCenter(currentLocation);
    }
  }, [currentLocation]);

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  if (!apiKey) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          Google Maps API key not configured.
        </p>
      </div>
    );
  }

  const pathCoordinates = currentLocation
    ? [pickupLocation, currentLocation, deliveryLocation]
    : [pickupLocation, deliveryLocation];

  const StatusIcon = statusInfo[status].icon;

  return (
    <div className="space-y-4">
      {/* Status Header */}
      <div className={`bg-${statusInfo[status].color}-50 border border-${statusInfo[status].color}-200 rounded-lg p-4`}>
        <div className="flex items-center gap-3">
          <StatusIcon className={`text-${statusInfo[status].color}-600`} size={24} />
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">{statusInfo[status].label}</h3>
            {estimatedTime && status !== 'delivered' && (
              <p className="text-sm text-gray-600">Estimated delivery: {estimatedTime}</p>
            )}
          </div>
        </div>

        {driverName && status !== 'pending' && status !== 'confirmed' && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Driver: <span className="font-medium text-gray-800">{driverName}</span>
            </p>
            {driverPhone && (
              <a
                href={`tel:${driverPhone}`}
                className="text-sm text-blue-600 hover:underline"
              >
                {driverPhone}
              </a>
            )}
          </div>
        )}
      </div>

      {/* Map */}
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
          {/* Pickup Location Marker */}
          <Marker
            position={pickupLocation}
            icon={{
              url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
            }}
            title="Pickup Location (Pharmacy)"
          />

          {/* Delivery Location Marker */}
          <Marker
            position={deliveryLocation}
            icon={{
              url: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
            }}
            title="Delivery Location"
          />

          {/* Current Location Marker (Driver) */}
          {currentLocation && status !== 'delivered' && (
            <Marker
              position={currentLocation}
              icon={{
                url: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
              }}
              title="Driver Location"
              onClick={() => setShowDriverInfo(true)}
            />
          )}

          {/* Route Polyline */}
          <Polyline
            path={pathCoordinates}
            options={{
              strokeColor: statusInfo[status].color === 'green' ? '#22c55e' : '#3b82f6',
              strokeOpacity: 0.8,
              strokeWeight: 4,
            }}
          />

          {/* Driver Info Window */}
          {showDriverInfo && currentLocation && driverName && (
            <InfoWindow
              position={currentLocation}
              onCloseClick={() => setShowDriverInfo(false)}
            >
              <div className="p-2">
                <h4 className="font-semibold mb-1">Driver Location</h4>
                <p className="text-sm text-gray-600">{driverName}</p>
                {driverPhone && (
                  <a
                    href={`tel:${driverPhone}`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    Call Driver
                  </a>
                )}
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </LoadScript>

      {/* Delivery Timeline */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h4 className="font-semibold mb-3">Delivery Timeline</h4>
        <div className="space-y-3">
          {Object.entries(statusInfo).map(([key, info], index) => {
            const isCompleted = Object.keys(statusInfo).indexOf(status) >= index;
            const isCurrent = status === key;
            const Icon = info.icon;

            return (
              <div key={key} className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isCompleted ? `bg-${info.color}-100` : 'bg-gray-100'
                }`}>
                  <Icon
                    size={16}
                    className={isCompleted ? `text-${info.color}-600` : 'text-gray-400'}
                  />
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-medium ${
                    isCurrent ? 'text-gray-900' : isCompleted ? 'text-gray-700' : 'text-gray-400'
                  }`}>
                    {info.label}
                  </p>
                </div>
                {isCompleted && (
                  <CheckCircle size={16} className={`text-${info.color}-600`} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
