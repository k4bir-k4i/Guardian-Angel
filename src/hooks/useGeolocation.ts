import { useState, useEffect, useCallback } from 'react';
import type { Coordinates } from '../types';

interface GeolocationState {
  position: Coordinates | null;
  error: string | null;
  isTracking: boolean;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    isTracking: false,
  });

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      setState(prev => ({ ...prev, error: 'Geolocation is not supported by your browser' }));
      return;
    }

    setState(prev => ({ ...prev, isTracking: true, error: null }));

    // Get initial position
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState(prev => ({
          ...prev,
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          error: null,
        }));
      },
      (err) => {
        setState(prev => ({ ...prev, error: err.message }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  const stopTracking = useCallback(() => {
    setState(prev => ({ ...prev, isTracking: false }));
  }, []);

  // Watch position when tracking
  useEffect(() => {
    if (!state.isTracking || !navigator.geolocation) return;

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setState(prev => ({
          ...prev,
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          error: null,
        }));
      },
      (err) => {
        setState(prev => ({ ...prev, error: err.message }));
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [state.isTracking]);

  return {
    position: state.position,
    error: state.error,
    isTracking: state.isTracking,
    startTracking,
    stopTracking,
  };
}
