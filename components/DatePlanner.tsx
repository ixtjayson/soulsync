import React, { useState } from 'react';
import { generateDateIdeas } from '../geminiService';
import { DateIdea } from '../types';
import { Sparkles, MapPin, DollarSign, CalendarHeart, X, ExternalLink } from 'lucide-react';

export const DatePlanner: React.FC = () => {
  const [city, setCity] = useState('');
  const [ideas, setIdeas] = useState<DateIdea[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIdea, setSelectedIdea] = useState<DateIdea | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const results = await generateDateIdeas(city || null);
    setIdeas(results);
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
       <div className="text-center mb-8">
           <h2 className="text-3xl font-bold text-white mb-2">Date Night, Solved.</h2>
           <p className="text-slate-400">Let Gemini curate the perfect outing for you two.</p>
       </div>

       <form onSubmit={handleGenerate} className="max-w-xl mx-auto flex gap-2">
           <input 
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter your city (optional)"
              className="flex-1 px-5 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-violet-500 outline-none placeholder-slate-500"
           />
           <button 
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-violet-500/25 flex items-center gap-2 disabled:opacity-50"
           >
               {loading ? 'Thinking...' : <><Sparkles size={18} /> Plan</>}
           </button>
       </form>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
           {ideas.map((idea, index) => (
               <div 
                  key={index} 
                  onClick={() => setSelectedIdea(idea)}
                  className="glass-panel p-6 rounded-2xl flex flex-col h-full hover:bg-slate-800/60 transition-all duration-300 border border-slate-700/50 cursor-pointer group hover:scale-[1.02] hover:shadow-xl hover:shadow-violet-500/10"
               >
                   <div className="flex items-start justify-between mb-4">
                       <div className="p-3 bg-violet-500/10 rounded-lg group-hover:bg-violet-500/20 transition-colors">
                           <CalendarHeart className="text-violet-400" size={24} />
                       </div>
                       <span className="text-xs font-bold px-2 py-1 bg-slate-700 rounded text-slate-300 uppercase tracking-wider border border-slate-600">
                           {idea.vibe}
                       </span>
                   </div>
                   
                   <h3 className="text-xl font-bold text-white mb-3 group-hover:text-violet-300 transition-colors">{idea.title}</h3>
                   <p className="text-slate-400 text-sm leading-relaxed mb-6 flex-1 line-clamp-3">
                       {idea.description}
                   </p>

                   <div className="mt-auto pt-4 border-t border-slate-700/50 flex items-center justify-between text-sm">
                       <div className="text-green-400 font-medium flex items-center">
                            <DollarSign size={16} className="mr-1" />
                            {idea.estimatedCost}
                       </div>
                       <span className="text-slate-500 text-xs flex items-center group-hover:text-violet-400 transition-colors">
                           View Details <ExternalLink size={12} className="ml-1" />
                       </span>
                   </div>
               </div>
           ))}
       </div>

       {ideas.length === 0 && !loading && (
           <div className="text-center py-20 opacity-50">
               <CalendarHeart size={64} className="mx-auto mb-4 text-slate-600" />
               <p className="text-slate-500">Enter a city to generate ideas.</p>
           </div>
       )}

       {/* Detail Modal */}
       {selectedIdea && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setSelectedIdea(null)}></div>
            <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl overflow-hidden shadow-2xl">
                
                {/* Header Graphic */}
                <div className="h-32 bg-gradient-to-r from-violet-600 to-indigo-600 relative overflow-hidden">
                    <div className="absolute -right-10 -top-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-black/10 rounded-full blur-xl"></div>
                    <button 
                        onClick={() => setSelectedIdea(null)}
                        className="absolute right-4 top-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full backdrop-blur-md transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-8 -mt-10 relative">
                    <div className="flex items-start justify-between mb-6">
                        <div className="flex items-end gap-4">
                            <div className="p-4 bg-slate-900 rounded-2xl shadow-xl border border-slate-800">
                                <CalendarHeart className="text-violet-500" size={32} />
                            </div>
                            <div className="mb-1">
                                <h3 className="text-2xl font-bold text-white leading-tight">{selectedIdea.title}</h3>
                                <p className="text-violet-400 text-sm font-medium flex items-center mt-1">
                                    <Sparkles size={14} className="mr-1" /> {selectedIdea.vibe} Experience
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50 mb-8">
                        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-3">About this Date</h4>
                        <p className="text-slate-200 text-lg leading-relaxed">
                            {selectedIdea.description}
                        </p>
                        <div className="mt-4 pt-4 border-t border-slate-700/50 flex items-center text-green-400 font-medium">
                            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider mr-2">Est. Cost:</span>
                            <DollarSign size={16} className="mr-0.5" />
                            {selectedIdea.estimatedCost}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <a 
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedIdea.title + (city ? " " + city : ""))}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-blue-900/20"
                        >
                            <MapPin size={18} /> Find on Google Maps
                        </a>
                        <button 
                            onClick={() => setSelectedIdea(null)}
                            className="py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl transition-colors border border-slate-700"
                        >
                            Close Details
                        </button>
                    </div>
                </div>
            </div>
        </div>
       )}
    </div>
  );
};
