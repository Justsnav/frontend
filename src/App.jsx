import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { connectSocket, disconnectSocket } from './services/socket';
import { useAppStore } from './store/useAppStore';

import Home from './pages/Home';
import PoliceDashboard from './pages/PoliceDashboard';
import ParentDashboard from './pages/ParentDashboard';

function App() {
  const { fetchRiskZones, updateUserLocation } = useAppStore();

  useEffect(() => {
    // Fetch global risk zones once
    fetchRiskZones();

    // Setup global socket listener
    const socket = connectSocket();
    socket.on('location-update', (payload) => {
      updateUserLocation(payload);
    });

    return () => {
      disconnectSocket();
    };
  }, [fetchRiskZones, updateUserLocation]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/police" element={<PoliceDashboard />} />
        <Route path="/parent" element={<ParentDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
