import React, { useState, useEffect } from 'react';
import { UserProfile, ViewState, Coordinates } from './types';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { Quiz } from './components/Quiz';
import { LocationTracker } from './components/LocationTracker';
import { DatePlanner } from './components/DatePlanner';
import { Activity, Heart, MapPin, Calendar, Menu, X } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [view, setView] = useState<ViewState>('auth');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Location state
  const [myLocation, setMyLocation] = useState<Coordinates | null>(null);
  const [partnerLocation, setPartnerLocation] = useState<Coordinates | null>(null);

  useEffect(() => {
    // Check local storage for user
    const savedUser = localStorage.getItem('soulSyncUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setView('dashboard');
    }

    // Initialize geolocation for User (Real Data)
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setMyLocation({ latitude, longitude });
        },
        (err) => console.error("Error fetching location", err),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('soulSyncUser');
    setUser(null);
    setPartnerLocation(null);
    setView('auth');
  };

  const NavItem = ({ target, icon: Icon, label }: { target: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => {
        setView(target);
        setMobileMenuOpen(false);
      }}
      className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all duration-200 ${
        view === target 
          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.3)]' 
          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[url('https://images.unsplash.com/photo-1518176258769-f227c798150e?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-fixed bg-center">
      <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm z-0"></div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col flex-1 h-full overflow-hidden">
        
        {/* Header */}
        {user && (
          <header className="glass-panel sticky top-0 z-50 border-b border-white/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center cursor-pointer" onClick={() => setView('dashboard')}>
                  <div className="p-2 bg-gradient-to-tr from-rose-500 to-violet-600 rounded-lg mr-3 shadow-lg shadow-rose-500/20">
                    <Heart className="text-white fill-white" size={20} />
                  </div>
                  <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                    SoulSync
                  </h1>
                </div>

                {/* Desktop Nav */}
                <nav className="hidden md:flex space-x-2">
                  <NavItem target="dashboard" icon={Activity} label="Dashboard" />
                  <NavItem target="quiz" icon={Heart} label="Daily Quiz" />
                  <NavItem target="location" icon={MapPin} label="Together" />
                  <NavItem target="dates" icon={Calendar} label="Date Ideas" />
                </nav>

                <div className="hidden md:flex items-center space-x-4">
                    <div className="flex flex-col items-end">
                        <span className="text-sm font-medium text-white">{user.name}</span>
                        {user.partnerName && <span className="text-xs text-rose-400">& {user.partnerName}</span>}
                    </div>
                    <button onClick={handleLogout} className="text-xs text-slate-500 hover:text-white transition-colors">
                        Sign Out
                    </button>
                </div>

                {/* Mobile Menu Button */}
                <div className="md:hidden">
                  <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-300">
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Nav Dropdown */}
            {mobileMenuOpen && (
              <div className="md:hidden glass-panel border-t border-white/5 px-4 pt-2 pb-4 space-y-2">
                 <NavItem target="dashboard" icon={Activity} label="Dashboard" />
                  <NavItem target="quiz" icon={Heart} label="Daily Quiz" />
                  <NavItem target="location" icon={MapPin} label="Together" />
                  <NavItem target="dates" icon={Calendar} label="Date Ideas" />
                  <div className="pt-4 mt-4 border-t border-slate-700">
                      <button onClick={handleLogout} className="w-full text-left text-sm text-rose-400 py-2">
                          Sign Out
                      </button>
                  </div>
              </div>
            )}
          </header>
        )}

        {/* Main Body */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto w-full">
            {!user ? (
              <Onboarding onComplete={(profile) => {
                setUser(profile);
                localStorage.setItem('soulSyncUser', JSON.stringify(profile));
                setView('dashboard');
              }} />
            ) : (
              <div className="animate-fade-in">
                {view === 'dashboard' && <Dashboard user={user} setView={setView} myLocation={myLocation} partnerLocation={partnerLocation} />}
                {view === 'quiz' && <Quiz partnerName={user.partnerName || 'Partner'} />}
                {view === 'location' && <LocationTracker myLocation={myLocation} partnerLocation={partnerLocation} setPartnerLocation={setPartnerLocation} />}
                {view === 'dates' && <DatePlanner />}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
