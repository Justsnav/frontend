import { useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ShieldAlert, Users, Activity, Bell, MapPin, ArrowLeft, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';

export default function PoliceDashboard() {
  const { riskZones, activeUsers, isLoading, resolveAlert } = useAppStore();

  const usersArray = Object.values(activeUsers);
  const activeAlerts = usersArray.filter((u) => u.alert);
  
  const riskDistribution = useMemo(() => {
    const dist = { 'Low (0-30)': 0, 'Moderate (31-60)': 0, 'High (61-100)': 0 };
    riskZones.forEach(zone => {
      if (zone.score <= 30) dist['Low (0-30)']++;
      else if (zone.score <= 60) dist['Moderate (31-60)']++;
      else dist['High (61-100)']++;
    });
    return Object.keys(dist).map(key => ({ name: key, count: dist[key] }));
  }, [riskZones]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans overflow-hidden">
      <header className="bg-white/80 backdrop-blur-lg border-b border-slate-200 shadow-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="bg-indigo-600 p-2 rounded-lg shadow-md shadow-indigo-200">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Police Command Center</h1>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            Live Monitoring
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-4rem)]">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-1 space-y-6 flex flex-col h-full overflow-y-auto pr-2 pb-6">
          <div className="grid grid-cols-2 gap-4 shrink-0">
            <div className="bg-white/60 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100 p-5">
              <MapPin className="w-5 h-5 text-indigo-500 mb-3" />
              <p className="text-3xl font-black text-slate-900">{riskZones.length}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-1">Risk Zones</p>
            </div>
            <div className="bg-white/60 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100 p-5">
              <Users className="w-5 h-5 text-indigo-500 mb-3" />
              <p className="text-3xl font-black text-slate-900">{usersArray.length}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-1">Active Users</p>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg shadow-slate-200/40 border border-slate-100 flex flex-col flex-1 min-h-[300px] overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-white/50 flex items-center justify-between shrink-0">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 uppercase tracking-wide">
                <Bell className="w-4 h-4 text-rose-500" /> System Alerts
              </h2>
              <span className="bg-rose-100 text-rose-700 py-0.5 px-2 rounded-full text-xs font-bold">
                {activeAlerts.length}
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {activeAlerts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                  <ShieldAlert className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm font-medium">Clear Feed</p>
                </div>
              ) : (
                activeAlerts.map((user) => (
                  <div key={user.userId} className="p-4 bg-rose-50/80 backdrop-blur-sm border border-rose-100/50 rounded-xl shadow-sm relative overflow-hidden group">
                    <div className="flex justify-between items-start mb-2 relative z-10">
                      <span className="font-bold text-slate-900 text-sm">{user.userId}</span>
                      <span className="text-[10px] uppercase tracking-wider bg-rose-200 text-rose-800 px-2 py-0.5 rounded-full font-bold">
                        {Math.round(user.distanceToRisk * 100000)}m
                      </span>
                    </div>
                    <p className="text-xs text-rose-700 font-medium mb-4 leading-relaxed relative z-10">{user.alert}</p>
                    <div className="flex justify-between items-center relative z-10">
                      <div className="text-[10px] text-slate-500 font-mono bg-white/50 px-2 py-1 rounded-md">
                        {user.currentLocation.lat.toFixed(4)}, {user.currentLocation.lng.toFixed(4)}
                      </div>
                      <button 
                        onClick={() => resolveAlert(user.userId)}
                        className="flex items-center gap-1 text-[10px] bg-slate-800 hover:bg-slate-700 text-white font-bold px-3 py-1.5 rounded-md transition-all active:scale-95 shadow-md shadow-slate-900/20"
                      >
                        <CheckCircle className="w-3 h-3" /> Resolve
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white/60 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100 p-5 shrink-0">
             <h2 className="text-xs font-bold text-slate-900 flex items-center gap-2 mb-6 uppercase tracking-wide">
                <Activity className="w-4 h-4 text-indigo-500" /> Zone Distribution
              </h2>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={riskDistribution}>
                    <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b'}} axisLine={false} tickLine={false} />
                    <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
          </div>
        </div>

        {/* Main Map */}
        <div className="lg:col-span-3 bg-white/40 backdrop-blur-sm rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-200/60 p-2 flex flex-col h-full overflow-hidden relative">
          {isLoading && (
            <div className="absolute inset-0 z-20 bg-white/50 backdrop-blur-sm flex items-center justify-center">
               <span className="text-sm font-bold text-slate-500 uppercase tracking-widest animate-pulse">Initializing Geospatial Data...</span>
            </div>
          )}
          
          <div className="flex-1 rounded-[1.25rem] overflow-hidden relative z-10 shadow-inner">
            <MapContainer 
              center={[12.9716, 77.5946]} 
              zoom={11} 
              style={{ height: "100%", width: "100%", background: '#f8fafc' }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />
              
              {riskZones.map((zone, idx) => {
                const isHighRisk = zone.score >= 70;
                const isModerateRisk = zone.score >= 40 && zone.score < 70;
                const color = isHighRisk ? '#f43f5e' : isModerateRisk ? '#f59e0b' : '#10b981';
                
                return (
                  <CircleMarker 
                    key={`zone-${idx}`}
                    center={[zone.lat, zone.lng]} 
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.15, weight: 2 }}
                    radius={isHighRisk ? 35 : 20}
                  >
                    <Popup className="rounded-xl overflow-hidden shadow-lg border-none">
                      <div className="text-xs p-1 min-w-[150px]">
                        <strong className="text-slate-900 text-sm block mb-1">{zone.address}</strong>
                        <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-100">
                          <span className="text-slate-500">Risk Factor</span>
                          <span style={{color}} className="font-black text-sm">{zone.score}/100</span>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                )
              })}

              {usersArray.map((user) => (
                 <Marker 
                  key={user.userId} 
                  position={[user.currentLocation.lat, user.currentLocation.lng]}
                 >
                    <Popup className="rounded-xl">
                      <div className="text-xs p-1">
                        <strong className="text-slate-900 block mb-2 text-sm">{user.userId}</strong>
                        <div className="space-y-1">
                          <p>Status: {user.alert ? <span className="text-rose-500 font-bold px-2 py-0.5 bg-rose-50 rounded-md">Critical</span> : <span className="text-emerald-500 font-bold px-2 py-0.5 bg-emerald-50 rounded-md">Safe</span>}</p>
                          <p className="text-slate-400">Ping: {new Date(user.lastUpdated).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    </Popup>
                 </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      </main>
    </div>
  );
}
