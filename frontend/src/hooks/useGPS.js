import { useState } from 'react';
export function useGPS() {
  const [position, setPosition] = useState(null); const [error, setError] = useState('');
  const locate = () => new Promise((resolve, reject) => { if (!navigator.geolocation) { const e = new Error('GPS is unavailable in this browser'); setError(e.message); reject(e); return; } navigator.geolocation.getCurrentPosition(p => { const point = { latitude: p.coords.latitude, longitude: p.coords.longitude }; setPosition(point); setError(''); resolve(point); }, e => { setError(e.message || 'Location permission was not granted'); reject(e); }, { enableHighAccuracy: true, timeout: 12000 }); });
  return { position, error, locate };
}