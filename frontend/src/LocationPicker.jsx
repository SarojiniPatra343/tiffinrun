import { useState } from 'react';

export default function LocationPicker() {
  const [address, setAddress] = useState('');
  const [shown, setShown] = useState('');
  const [message, setMessage] = useState('');

  const locate = () => {
    if (!navigator.geolocation) return setMessage('Location is not supported');
    setMessage('Finding your location...');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const point = `${coords.latitude.toFixed(6)},${coords.longitude.toFixed(6)}`;
        setAddress(point);
        setShown(point);
        setMessage('');
      },
      () => setMessage('Could not get your location. Type your address instead.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return <div style={{ width: '100%' }}>
        <input name="address" placeholder="Search your location" maxLength="255" required
      value={address} onChange={e => setAddress(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); setShown(address); } }} />
    <button type="button" onClick={() => setShown(address)}>Search map</button>
    <button type="button" onClick={locate}>Use my location</button>
    <p>{message}</p>
    {shown && <iframe title="Delivery location" width="100%" height="300" style={{ border: 0 }}
      src={`https://www.google.com/maps?q=${encodeURIComponent(shown)}&output=embed`} />}
  </div>;
}