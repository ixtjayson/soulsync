import React, { useEffect, useState } from 'react';
import { UserProfile, ViewState, Coordinates } from '../types';
import { Heart, MapPin, Calendar, Clock, ArrowRight, Sparkles } from 'lucide-react';
import { getTravelEstimate, generateDateIdeas } from '../geminiService';

interface Props {
  user: UserProfile;
  setView: (view: ViewState) => void;
  myLocation: Coordinates | null;
  partnerLocation: Coordinates | null;
}

export const Dashboard: React.FC<Props> = ({ user, setView, myLocation, partnerLocation }) => {
  const [daysTogether, setDaysTogether] = useState(0);
  const [daysUntil, setDaysUntil] = useState(0);
  const [progress, setProgress] = useState(0);
  const [distanceInfo, setDistanceInfo] = useState<{dist: string, time: string} | null>(null);

  useEffect(() => {
    if (!user.anniversary) return;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Parse anniversary safely from YYYY-MM-DD
    const [y, m, d] = user.anniversary.split('-').map(Number);
    const start = new Date(y, m - 1, d);

    // Calculate days together
    const diffTime = Math.abs(today.getTime() - start.getTime());
    setDaysTogether(Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    // Calculate Progress to Next Anniversary
    let nextAnniv = new Date(today.getFullYear(), m - 1, d);
    if (nextAnniv.getTime() < today.getTime()) {
        nextAnniv.setFullYear(today.getFullYear() + 1);
    }

    const prevAnniv = new Date(nextAnniv);
    prevAnniv.setFullYear(nextAnniv.getFullYear() - 1);

    const totalDuration = nextAnniv.getTime() - prevAnniv.getTime();
    const elapsed = today.getTime() - prevAnniv.getTime();
    
    const calculatedProgress = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));
    const calculatedDaysUntil = Math.ceil((nextAnniv.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    setProgress(calculatedProgress);
    setDaysUntil(calculatedDaysUntil);
  }, [user.anniversary]);

  useEffect(() => {
    // Initial distance check if locations exist
    if (myLocation && partnerLocation) {
       getTravelEstimate(myLocation, partnerLocation).then(res => {
           setDistanceInfo({
               dist: res.distanceText,
               time: res.durationText
           });
       });
    }
  }, [myLocation, partnerLocation]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="glass-panel p-8 rounded-3xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-gradient-to-bl from-rose-500/20 to-transparent pointer-events-none"></div>
        <div className="relative z-10">
            <h2 className="text-3xl font-bold text-white mb-4">Hello, {user.name} 👋</h2>
            
            {user.partnerName ? (
                <>
                    <p className="text-slate-400 mb-6">
                        Ready to make today special for {user.partnerName}? 
                    </p>
                    
                    {user.anniversary && (
                        <div className="bg-slate-800/60 rounded-2xl p-5 border border-slate-700/50 max-w-lg backdrop-blur-sm">
                            <div className="flex justify-between items-end mb-3">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <Sparkles size={16} className="text-yellow-400" />
                                        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Next Anniversary</span>
                                    </div>
                                    <div className="text-white font-medium text-lg">
                                    {daysUntil === 0 ? "It's today! 🎉" : `${daysUntil} days to go`}
                                    </div>
                                </div>
                                <span className="text-sm font-bold text-rose-400">{Math.round(progress)}%</span>
                            </div>
                            
                            <div className="h-3 bg-slate-700/50 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-rose-500 to-violet-600 shadow-[0_0_15px_rgba(244,63,94,0.5)] transition-all duration-1000 ease-out"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            
                            <p className="text-xs text-slate-500 mt-3 text-right">
                                {daysTogether} days of growing together
                            </p>
                        </div>
                    )}
                </>
            ) : (
                <p className="text-slate-400">Invite your partner to unlock full features!</p>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Quick Action: Quiz */}
        <div 
            onClick={() => setView('quiz')}
            className="group glass-panel p-6 rounded-2xl cursor-pointer hover:bg-slate-800/50 transition-all border border-slate-700 hover:border-rose-500/50"
        >
            <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Heart className="text-rose-500" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Daily Quiz</h3>
            <p className="text-sm text-slate-400 mb-4">Answer 5 questions to unlock insights about your relationship.</p>
            <div className="flex items-center text-rose-400 text-sm font-medium">
                Start Quiz <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
        </div>

        {/* Quick Action: Location */}
        <div 
             onClick={() => setView('location')}
             className="group glass-panel p-6 rounded-2xl cursor-pointer hover:bg-slate-800/50 transition-all border border-slate-700 hover:border-indigo-500/50"
        >
             <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <MapPin className="text-indigo-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Live Distance</h3>
            {distanceInfo ? (
                <div className="mb-4">
                     <p className="text-2xl font-bold text-white">{distanceInfo.dist}</p>
                     <p className="text-sm text-indigo-300">~{distanceInfo.time} away</p>
                </div>
            ) : (
                <p className="text-sm text-slate-400 mb-4">Check how far you are from {user.partnerName || 'your partner'} right now.</p>
            )}
            
            <div className="flex items-center text-indigo-400 text-sm font-medium">
                View Map <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
        </div>

        {/* Quick Action: Date Ideas */}
        <div 
             onClick={() => setView('dates')}
             className="group glass-panel p-6 rounded-2xl cursor-pointer hover:bg-slate-800/50 transition-all border border-slate-700 hover:border-violet-500/50"
        >
             <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Calendar className="text-violet-400" size={24} />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">Date Planner</h3>
            <p className="text-sm text-slate-400 mb-4">Get AI-curated date ideas powered by Gemini based on your vibe.</p>
            <div className="flex items-center text-violet-400 text-sm font-medium">
                Plan a Date <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </div>
        </div>

      </div>

      {/* Mini Stats Row */}
      <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
              <div className="p-3 bg-teal-500/10 rounded-full">
                  <Clock className="text-teal-400" size={20} />
              </div>
              <div>
                  <h4 className="text-white font-medium">Next Anniversary</h4>
                  <p className="text-slate-400 text-sm">
                    {user.anniversary ? new Date(user.anniversary).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : 'Not set'}
                  </p>
              </div>
          </div>
           <div className="h-px w-full md:w-px md:h-12 bg-slate-700"></div>
           <div className="text-center md:text-right">
               <p className="text-sm text-slate-400">Powered by</p>
               <div className="flex items-center space-x-2">
                   <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">Gemini 2.5 Flash</span>
               </div>
           </div>
      </div>
    </div>
  );
};
