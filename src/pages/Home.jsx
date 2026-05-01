import { Link } from 'react-router-dom';
import { ShieldAlert, Home as HomeIcon } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-16">
          <div className="inline-flex bg-indigo-600 p-4 rounded-2xl mb-6 shadow-lg shadow-indigo-200">
            <ShieldAlert className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
            SafeCircle Platform
          </h1>
          <p className="text-lg text-gray-500 mt-4 max-w-2xl mx-auto">
            Select your portal to continue. The Command Center provides global oversight for law enforcement, while the Family Portal allows parents to securely track their loved ones.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Police Portal Card */}
          <Link 
            to="/police" 
            className="group relative bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-gray-200/40 hover:shadow-2xl hover:shadow-indigo-500/20 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-indigo-600 group-hover:scale-110 transition-transform">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Police Command</h2>
              <p className="text-gray-500 flex-1">
                Access the global operations map. Monitor all high-risk zones, track active users, and receive real-time SOS alerts.
              </p>
              <div className="mt-8 text-indigo-600 font-semibold flex items-center gap-2 group-hover:gap-4 transition-all">
                Enter Portal &rarr;
              </div>
            </div>
          </Link>

          {/* Parent Portal Card */}
          <Link 
            to="/parent" 
            className="group relative bg-white rounded-3xl p-8 border border-gray-100 shadow-xl shadow-gray-200/40 hover:shadow-2xl hover:shadow-green-500/20 transition-all duration-300 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="bg-green-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-green-600 group-hover:scale-110 transition-transform">
                <HomeIcon className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">Family Tracker</h2>
              <p className="text-gray-500 flex-1">
                Securely track your family member's location in real-time. Update emergency contacts and receive alerts if they enter dangerous areas.
              </p>
              <div className="mt-8 text-green-600 font-semibold flex items-center gap-2 group-hover:gap-4 transition-all">
                Enter Portal &rarr;
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
