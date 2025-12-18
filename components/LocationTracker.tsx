import React, { useEffect, useState } from 'react';
import { Coordinates, TravelInfo } from '../types';
import { getTravelEstimate } from '../geminiService';
import { MapPin, Navigation, Car, RefreshCw, AlertTriangle, Settings, Save } from 'lucide-react';

interface Props {
  myLocation: Coordinates | null;
  partnerLocation: Coordinates | null;
  setPartnerLocation: React.Dispatch<React.SetStateAction<Coordinates | null>>;
}

export const LocationTracker: React.FC<Props> = ({ myLocation, partnerLocation, setPartnerLocation }) => {
  const [travelInfo, setTravelInfo] = useState<TravelInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Manual Input State
  const [showInput, setShowInput] = useState(false);
  const [manualLat, setManualLat] = useState('');
  const [manualLng, setManualLng] = useState('');

  const fetchEstimate = async () => {
    if (!myLocation || !partnerLocation) return;
    
    setLoading(true);
    setError(null);
    try {
        const info = await getTravelEstimate(myLocation, partnerLocation);
        setTravelInfo(info);
    } catch (e) {
        setError("Could not calculate route.");
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchEstimate();
  }, [myLocation, partnerLocation]);

  const handleManualUpdate = (e: React.FormEvent) => {
      e.preventDefault();
      const lat = parseFloat(manualLat);
      const lng = parseFloat(manualLng);
      if (!isNaN(lat) && !isNaN(lng)) {
          setPartnerLocation({ latitude: lat, longitude: lng });
          setShowInput(false);
      }
  };

  if (!myLocation) {
      return (
          <div className="glass-panel p-8 text-center rounded-3xl">
              <MapPin className="mx-auto text-slate-500 mb-4" size={48} />
              <h3 className="text-xl font-bold text-white">Location Access Needed</h3>
              <p className="text-slate-400 mt-2">Please enable location services to find your way to your partner.</p>
          </div>
      );
  }

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="glass-panel p-6 rounded-3xl border-l-4 border-indigo-500 flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Navigation className="text-indigo-400" />
                    Journey Together
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                    Real-time distance tracking.
                </p>
            </div>
            <button 
                onClick={() => setShowInput(!showInput)}
                className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 transition-colors"
                title="Manually Set Partner Location"
            >
                <Settings size={20} />
            </button>
        </div>

        {/* Manual Input Form */}
        {showInput && (
            <div className="glass-panel p-6 rounded-2xl animate-fade-in border border-indigo-500/30">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <MapPin size={18} className="text-rose-400" /> Set Partner Location (Real Data)
                </h3>
                <form onSubmit={handleManualUpdate} className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1 w-full">
                        <label className="text-xs text-slate-400 mb-1 block">Latitude</label>
                        <input 
                            type="number" step="any" required 
                            value={manualLat} onChange={e => setManualLat(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                            placeholder="e.g. 40.7128"
                        />
                    </div>
                    <div className="flex-1 w-full">
                        <label className="text-xs text-slate-400 mb-1 block">Longitude</label>
                        <input 
                            type="number" step="any" required 
                            value={manualLng} onChange={e => setManualLng(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                            placeholder="e.g. -74.0060"
                        />
                    </div>
                    <button type="submit" className="w-full md:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center justify-center gap-2 transition-colors">
                        <Save size={16} /> Update
                    </button>
                </form>
            </div>
        )}

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center">
                 <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 border border-slate-600">
                     <span className="text-2xl">📍</span>
                 </div>
                 <h3 className="text-lg font-semibold text-white">You</h3>
                 <p className="text-xs text-slate-500 mt-1 font-mono">
                     {myLocation.latitude.toFixed(4)}, {myLocation.longitude.toFixed(4)}
                 </p>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden">
                 <div className="w-16 h-16 bg-rose-900/20 rounded-full flex items-center justify-center mb-4 border border-rose-500/30">
                     <span className="text-2xl">❤️</span>
                 </div>
                 <h3 className="text-lg font-semibold text-white">Partner</h3>
                 {partnerLocation ? (
                    <div className="mt-1">
                        <p className="text-xs text-slate-500 font-mono">
                            {partnerLocation.latitude.toFixed(4)}, {partnerLocation.longitude.toFixed(4)}
                        </p>
                        <p className="text-[10px] text-green-400 mt-1 uppercase tracking-wide">Connected</p>
                    </div>
                 ) : (
                     <div className="mt-2">
                        <p className="text-sm text-yellow-500 flex items-center justify-center">
                            <AlertTriangle size={14} className="mr-1"/> Location Unknown
                        </p>
                        <button onClick={() => setShowInput(true)} className="text-xs text-indigo-400 mt-2 hover:underline">
                            Set Location
                        </button>
                     </div>
                 )}
            </div>
        </div>

        {/* Travel Info Result */}
        <div className="glass-panel p-8 rounded-3xl relative">
            {loading ? (
                <div className="flex flex-col items-center justify-center py-8">
                     <RefreshCw className="animate-spin text-indigo-500 mb-4" size={32} />
                     <p className="text-slate-300">Calculating best route via Gemini...</p>
                </div>
            ) : travelInfo ? (
                <div className="text-center">
                    <div className="inline-flex items-center justify-center p-3 bg-indigo-500/20 rounded-full mb-6">
                        <Car className="text-indigo-400 mr-2" />
                        <span className="text-indigo-300 font-medium">{travelInfo.mode}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-8 relative">
                        {/* Divider */}
                        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-slate-700 transform -translate-x-1/2"></div>
                        
                        <div>
                            <p className="text-slate-400 text-sm uppercase tracking-wider mb-2">Distance</p>
                            <p className="text-3xl md:text-4xl font-bold text-white">{travelInfo.distanceText}</p>
                        </div>
                        <div>
                            <p className="text-slate-400 text-sm uppercase tracking-wider mb-2">ETA</p>
                            <p className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-400 to-indigo-400">
                                {travelInfo.durationText}
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="text-center text-slate-500 py-8">
                    {partnerLocation ? 
                        (error ? <span className="text-red-400">{error}</span> : "Ready to calculate.") : 
                        "Waiting for partner location data."}
                </div>
            )}
        </div>
    </div>
  );
};
