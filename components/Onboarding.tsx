import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Heart, Sparkles, Copy, Check, ArrowRight, UserPlus, Link as LinkIcon } from 'lucide-react';

interface Props {
  onComplete: (profile: UserProfile) => void;
}

// Helper to generate a random 6-character code
const generateCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

export const Onboarding: React.FC<Props> = ({ onComplete }) => {
  const [step, setStep] = useState<'signup' | 'connect' | 'details'>( 'signup' );
  
  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [partnerCode, setPartnerCode] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [anniversary, setAnniversary] = useState('');
  
  // Generated user state
  const [myCode] = useState(generateCode());
  const [userId] = useState(crypto.randomUUID());

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && email) {
      setStep('connect');
    }
  };

  const handleConnect = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would verify the code against a backend.
    // Here we simulate a successful connection if a code is entered, 
    // OR if the user simulates "Waiting for partner" and proceeds manually.
    if (partnerCode.length > 0) {
        // Simulating finding a partner
        setPartnerName("Partner"); // Default name, user can edit in next step if needed
        setStep('details');
    }
  };

  // Skip connection for demo purposes (simulating the partner joined via the code)
  const simulatePartnerJoin = () => {
      setPartnerName("Your Partner");
      setStep('details');
  };

  const handleDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (partnerName && anniversary) {
      const profile: UserProfile = {
        id: userId,
        name,
        email,
        partnerName,
        anniversary,
        connectionCode: myCode,
        isConnected: true
      };
      onComplete(profile);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="glass-panel p-8 rounded-3xl max-w-md w-full shadow-2xl relative overflow-hidden animate-fade-in">
        
        {/* Step Indicator */}
        <div className="flex justify-center mb-8 space-x-2">
            <div className={`h-1.5 rounded-full transition-all duration-300 ${step === 'signup' ? 'w-8 bg-rose-500' : 'w-2 bg-slate-700'}`}></div>
            <div className={`h-1.5 rounded-full transition-all duration-300 ${step === 'connect' ? 'w-8 bg-rose-500' : 'w-2 bg-slate-700'}`}></div>
            <div className={`h-1.5 rounded-full transition-all duration-300 ${step === 'details' ? 'w-8 bg-rose-500' : 'w-2 bg-slate-700'}`}></div>
        </div>

        {/* Content */}
        {step === 'signup' && (
            <div className="animate-fade-in">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Create Account</h2>
                    <p className="text-slate-400">Start your journey with SoulSync.</p>
                </div>
                <form onSubmit={handleSignup} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Your Name</label>
                        <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 outline-none" placeholder="Enter your name" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                        <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 outline-none" placeholder="Enter your email" />
                    </div>
                    <button type="submit" className="w-full py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl flex items-center justify-center space-x-2 transition-all">
                        <span>Continue</span> <ArrowRight size={18} />
                    </button>
                </form>
            </div>
        )}

        {step === 'connect' && (
            <div className="animate-fade-in">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Connect Partner</h2>
                    <p className="text-slate-400">Link your profiles to sync up.</p>
                </div>
                
                {/* Invite Tab */}
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 mb-6 text-center">
                    <p className="text-xs text-slate-400 uppercase tracking-wide font-bold mb-2">Your Invite Code</p>
                    <div className="flex items-center justify-center space-x-3 mb-2">
                        <span className="text-3xl font-mono font-bold text-white tracking-widest">{myCode}</span>
                        <Copy size={18} className="text-slate-400 cursor-pointer hover:text-white" onClick={() => navigator.clipboard.writeText(myCode)}/>
                    </div>
                    <p className="text-xs text-slate-500">Share this with your partner</p>
                </div>

                <div className="relative flex py-2 items-center mb-6">
                    <div className="flex-grow border-t border-slate-700"></div>
                    <span className="flex-shrink-0 mx-4 text-slate-500 text-xs">OR ENTER THEIR CODE</span>
                    <div className="flex-grow border-t border-slate-700"></div>
                </div>

                <form onSubmit={handleConnect} className="space-y-4">
                    <input type="text" value={partnerCode} onChange={e => setPartnerCode(e.target.value.toUpperCase())} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 outline-none text-center tracking-widest uppercase placeholder-slate-600" placeholder="ENTER CODE" maxLength={6} />
                    <button type="submit" disabled={!partnerCode} className="w-full py-3.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center space-x-2 transition-all">
                        <LinkIcon size={18} /> <span>Connect</span>
                    </button>
                </form>

                {/* Simulation Button for Demo */}
                <button onClick={simulatePartnerJoin} className="w-full mt-4 text-xs text-slate-500 hover:text-slate-300 underline">
                    (Demo: Skip & Connect Manually)
                </button>
            </div>
        )}

        {step === 'details' && (
            <div className="animate-fade-in">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-white mb-2">Relationship Details</h2>
                    <p className="text-slate-400">Customize your shared space.</p>
                </div>
                <form onSubmit={handleDetails} className="space-y-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Partner's Name</label>
                        <input type="text" required value={partnerName} onChange={e => setPartnerName(e.target.value)} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 outline-none" placeholder="Name" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1">Anniversary Date</label>
                        <input type="date" required value={anniversary} onChange={e => setAnniversary(e.target.value)} className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-rose-500 outline-none" />
                    </div>
                    <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-rose-500 to-violet-600 text-white font-semibold rounded-xl flex items-center justify-center space-x-2 shadow-lg shadow-rose-500/20 transition-transform hover:scale-[1.02]">
                        <span>Finish Setup</span> <Check size={18} />
                    </button>
                </form>
            </div>
        )}
      </div>
    </div>
  );
};
