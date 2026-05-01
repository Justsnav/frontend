import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Marker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Home, Phone, ArrowLeft, HeartPulse, Search, PlusCircle, AlertTriangle, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { connectSocket, getSocket } from '../services/socket'; // ← use your singleton

function MapFlyTo({ position, enabled }) {
  const map = useMap();
  useEffect(() => {
    if (position && enabled) map.flyTo(position, 15, { animate: true, duration: 1 });
  }, [position, enabled, map]);
  return null;
}

export default function ParentDashboard() {
  const {
    riskZones,
    activeUsers,
    trackedUserId,
    trackedUserPhone,
    setTrackedUserId,
    setTrackedUserPhone,
  } = useAppStore();

  const [searchInput, setSearchInput] = useState(trackedUserId || 'Daughter-1');
  const [phoneInput, setPhoneInput] = useState(trackedUserPhone || '');
  const [liveData, setLiveData] = useState(null);
  const [lastPing, setLastPing] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);

  // ── Wire up the singleton socket ─────────────────────────────────────────
  useEffect(() => {
    const socket = connectSocket();   // reuses existing connection if already open

    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    const onLocationUpdate = (payload) => {
      console.log('📡 Live update:', payload);

      // Accept the update if it matches the user we're tracking,
      // or if we haven't locked onto anyone yet.
      setTrackedUserId((current) => {
        const isRelevant = !current || current === payload.userId;
        if (isRelevant) {
          setLiveData({
            ...payload,
            lastUpdated: payload.lastUpdated ?? new Date().toISOString(),
          });
          setLastPing(new Date().toLocaleTimeString());
        }
        // Auto-adopt the first userId we ever hear about
        return current || payload.userId;
      });
    };

    // Attach listeners (safe to call even if already connected)
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('location-update', onLocationUpdate);

    // Sync initial connected state (socket may already be open)
    setIsConnected(socket.connected);

    // Clean up ONLY the listeners, not the socket itself
    // (other parts of the app may still need the connection)
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('location-update', onLocationUpdate);
    };
  }, []); // run once on mount

  // ── Merge: live socket data wins over store data ─────────────────────────
  const storeUser = trackedUserId ? activeUsers[trackedUserId] : null;
  const trackedUser = liveData ?? storeUser;

  const handleTrack = (e) => {
    e.preventDefault();
    setLiveData(null);   // clear stale data from the previous user
    setTrackedUserId(searchInput);
    setTrackedUserPhone(phoneInput);
  };

  const simulateSOS = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/user-location`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: searchInput || 'Daughter-1',
          lat: 12.9176,
          lng: 77.6239,
        }),
      });
      if (!trackedUserId) setTrackedUserId(searchInput || 'Daughter-1');
    } catch (err) {
      console.error(err);
    }
  };

  const mapCenter = trackedUser
    ? [trackedUser.currentLocation.lat, trackedUser.currentLocation.lng]
    : [12.9716, 77.5946];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">

      {/* ── Header ───────────────────────────────────────────────────── */}
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="bg-emerald-500 p-2 rounded-lg shadow-md shadow-emerald-200">
              <Home className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Family Tracker</h1>
          </div>

          {/* Live connection badge */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setAutoFollow(!autoFollow)}
              className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border transition-all ${autoFollow ? 'bg-emerald-500 text-white border-emerald-400 shadow-sm' : 'bg-white text-slate-400 border-slate-200'}`}
            >
              Auto-Follow {autoFollow ? 'ON' : 'OFF'}
            </button>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors
                          ${isConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
              {isConnected ? 'Live' : 'Connecting…'}
            </div>
          </div>
        </div>
      </header>

      {/* ── Main grid ────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1000px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* ── Left panel ───────────────────────────────────────────── */}
        <div className="md:col-span-1 space-y-6">

          {/* Track form */}
          <div className="bg-white/60 backdrop-blur-md rounded-3xl shadow-lg shadow-slate-200/40 border border-slate-100 p-6">
            <h2 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-wide flex items-center gap-2">
              <Search className="w-4 h-4 text-emerald-500" /> Locate Member
            </h2>

            <form onSubmit={handleTrack} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">User ID</label>
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="e.g. Daughter-1"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Emergency Contact</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                  />
                  {phoneInput && <PlusCircle className="w-5 h-5 text-emerald-500 absolute right-3 top-3" />}
                </div>
              </div>
              <button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm py-3 rounded-xl shadow-lg shadow-emerald-500/30 transition-all active:scale-[0.98]"
              >
                Start Tracking
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-200">
              <button
                onClick={simulateSOS}
                className="w-full flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs uppercase tracking-wider py-2.5 rounded-lg border border-rose-200 transition-colors"
              >
                <AlertTriangle className="w-4 h-4" /> Simulate SOS Ping
              </button>
              <p className="text-[10px] text-slate-400 text-center mt-2">
                Sends a test location to the backend instantly.
              </p>
            </div>
          </div>

          {/* Status panel */}
          {trackedUserId && (
            <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/60 p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <HeartPulse className="w-24 h-24 text-emerald-500" />
              </div>
              <h2 className="text-sm font-bold text-slate-900 mb-6 uppercase tracking-wide">Live Status</h2>

              {trackedUser ? (
                <div className="relative z-10 space-y-4">

                  {/* Alert / Safe */}
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Location Health</p>
                    {trackedUser.alert ? (
                      <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl">
                        <p className="font-bold text-sm flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" /> Danger Zone Proximity
                        </p>
                        <p className="text-xs mt-1">{trackedUser.alert}</p>
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl">
                        <p className="font-bold text-sm flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Safe Area
                        </p>
                        <p className="text-xs mt-1">No immediate risks detected.</p>
                      </div>
                    )}
                  </div>

                  {/* Risk scores */}
                  {(trackedUser.effectiveScore != null || trackedUser.userRiskScore != null) && (
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-2">Risk Scores</p>
                      <div className="space-y-1.5">
                        {trackedUser.userRiskScore != null && (
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Device score</span>
                            <span className="font-bold text-slate-700">{trackedUser.userRiskScore}</span>
                          </div>
                        )}
                        {trackedUser.nearestRiskZone && (
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Zone score</span>
                            <span className="font-bold text-slate-700">{trackedUser.nearestRiskZone.score}</span>
                          </div>
                        )}
                        {trackedUser.effectiveScore != null && (
                          <div className="flex justify-between text-xs border-t border-slate-100 pt-1 mt-1">
                            <span className="text-slate-600 font-semibold">Effective</span>
                            <span className={`font-bold ${trackedUser.effectiveScore > 70 ? 'text-rose-600'
                                : trackedUser.effectiveScore > 40 ? 'text-amber-600'
                                  : 'text-emerald-600'
                              }`}>
                              {trackedUser.effectiveScore}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Nearest zone name */}
                  {trackedUser.nearestRiskZone && (
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Nearest Zone</p>
                      <p className="text-xs text-slate-700 font-medium">{trackedUser.nearestRiskZone.address}</p>
                    </div>
                  )}

                  {/* Last sync */}
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">Last Sync</p>
                    <p className="text-slate-900 font-medium text-sm">
                      {lastPing ?? new Date(trackedUser.lastUpdated).toLocaleTimeString()}
                    </p>
                  </div>

                </div>
              ) : (
                <div className="text-center py-6">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
                    <MapPin className="w-5 h-5 text-slate-400" />
                  </div>
                  <p className="text-sm text-slate-500 font-medium">Waiting for signal…</p>
                  <p className="text-xs text-slate-400 mt-1">Make sure the device has internet and the app is open.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Map ──────────────────────────────────────────────────── */}
        <div className="md:col-span-2 bg-white/40 backdrop-blur-sm rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/60 p-2 flex flex-col min-h-[500px]">
          <div className="flex-1 rounded-[1.25rem] overflow-hidden relative shadow-inner">
            <MapContainer
              center={mapCenter}
              zoom={trackedUser ? 14 : 11}
              style={{ height: '100%', width: '100%', background: '#f8fafc' }}
            >
              <TileLayer
                attribution="&copy; OpenStreetMap"
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />

              {trackedUser && (
                <MapFlyTo position={[trackedUser.currentLocation.lat, trackedUser.currentLocation.lng]} enabled={autoFollow} />
              )}

              {riskZones.map((zone, idx) => {
                const color = zone.score >= 70 ? '#f43f5e' : zone.score >= 40 ? '#f59e0b' : '#10b981';
                return (
                  <CircleMarker
                    key={`zone-${idx}`}
                    center={[zone.lat, zone.lng]}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.15, weight: 1.5 }}
                    radius={zone.score >= 70 ? 30 : 15}
                  >
                    <Popup>
                      <div className="text-xs p-1">
                        <strong className="block mb-0.5">{zone.address}</strong>
                        <span className={`font-bold ${zone.score >= 70 ? 'text-rose-600'
                            : zone.score >= 40 ? 'text-amber-600'
                              : 'text-emerald-600'
                          }`}>
                          Risk: {zone.score}
                        </span>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}

              {trackedUser && (
                <Marker position={[trackedUser.currentLocation.lat, trackedUser.currentLocation.lng]}>
                  <Popup>
                    <div className="text-xs p-2 text-center">
                      <strong className="text-slate-900 text-sm block mb-1">{trackedUserId}</strong>
                      {trackedUserPhone && <p className="text-slate-500 font-mono mb-2">{trackedUserPhone}</p>}
                      {trackedUser.alert
                        ? <span className="text-white font-bold px-3 py-1 bg-rose-500 rounded-full">At Risk</span>
                        : <span className="text-emerald-700 font-bold px-3 py-1 bg-emerald-100 rounded-full">Safe</span>
                      }
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        </div>

      </main>
    </div>
  );
}