import React, { useState, useEffect } from 'react';
import { generateDailyQuestions, analyzeQuizResults } from '../geminiService';
import { Question, QuizResult } from '../types';
import { Loader2, Check, X, Sparkles, RefreshCw } from 'lucide-react';

interface Props {
  partnerName: string;
}

export const Quiz: React.FC<Props> = ({ partnerName }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    setLoading(true);
    setResults([]);
    setCurrentQuestionIndex(0);
    setAnalysis(null);
    const q = await generateDailyQuestions(partnerName);
    setQuestions(q);
    setLoading(false);
  };

  const handleAnswer = async (answer: boolean) => {
    const currentQ = questions[currentQuestionIndex];
    const newResults = [...results, { 
        questionId: currentQ.id, 
        questionText: currentQ.text, 
        answer 
    }];
    setResults(newResults);

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Quiz finished
      setAnalyzing(true);
      const summary = await analyzeQuizResults(newResults);
      setAnalysis(summary);
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="animate-spin text-rose-500" size={40} />
        <p className="text-slate-400 animate-pulse">Consulting Gemini for questions...</p>
      </div>
    );
  }

  // Summary View
  if (analysis) {
    return (
      <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl animate-fade-in text-center">
         <div className="mb-6 flex justify-center">
             <div className="p-4 bg-gradient-to-tr from-yellow-400 to-orange-500 rounded-full shadow-lg shadow-orange-500/30">
                 <Sparkles className="text-white fill-white" size={32} />
             </div>
         </div>
         <h2 className="text-3xl font-bold text-white mb-4">Relationship Insight</h2>
         <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 mb-8 text-left">
             <p className="text-slate-200 leading-relaxed text-lg">{analysis}</p>
         </div>
         
         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
             {results.map((r, i) => (
                 <div key={i} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                     <span className="text-xs text-slate-400 truncate w-3/4 text-left">{r.questionText}</span>
                     <span className={`text-xs font-bold px-2 py-1 rounded ${r.answer ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                         {r.answer ? 'YES' : 'NO'}
                     </span>
                 </div>
             ))}
         </div>

         <button 
            onClick={loadQuestions}
            className="flex items-center justify-center space-x-2 mx-auto px-8 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-xl transition-all"
         >
             <RefreshCw size={18} />
             <span>New Questions</span>
         </button>
      </div>
    );
  }

  if (analyzing) {
      return (
        <div className="h-96 flex flex-col items-center justify-center space-y-4">
            <Sparkles className="animate-bounce text-violet-500" size={40} />
            <p className="text-slate-400">Gemini is analyzing your compatibility...</p>
        </div>
      );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="max-w-xl mx-auto mt-10">
        <div className="mb-4 flex justify-between items-center text-sm text-slate-400">
            <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
            <span className="uppercase tracking-wider text-xs font-semibold px-2 py-1 bg-slate-800 rounded text-rose-400">
                {currentQuestion.category}
            </span>
        </div>

        {/* Progress Bar */}
        <div className="h-2 bg-slate-800 rounded-full mb-8 overflow-hidden">
            <div 
                className="h-full bg-gradient-to-r from-rose-500 to-violet-600 transition-all duration-500"
                style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
            ></div>
        </div>

        <div className="glass-panel p-8 rounded-3xl min-h-[300px] flex flex-col justify-between relative overflow-hidden">
             {/* Background Element */}
             <div className="absolute -right-10 -top-10 w-40 h-40 bg-rose-500/10 rounded-full blur-3xl"></div>

             <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight mb-8 relative z-10">
                 {currentQuestion.text}
             </h2>

             <div className="flex space-x-4 relative z-10">
                 <button 
                    onClick={() => handleAnswer(false)}
                    className="flex-1 py-4 rounded-xl border border-slate-600 hover:bg-red-500/20 hover:border-red-500 hover:text-red-400 text-slate-400 transition-all flex items-center justify-center space-x-2 group"
                 >
                     <X size={24} className="group-hover:scale-125 transition-transform" />
                     <span className="font-semibold text-lg">No</span>
                 </button>
                 <button 
                    onClick={() => handleAnswer(true)}
                    className="flex-1 py-4 rounded-xl bg-slate-100 hover:bg-white text-slate-900 transition-all flex items-center justify-center space-x-2 shadow-lg shadow-white/5 group"
                 >
                     <Check size={24} className="group-hover:scale-125 transition-transform text-green-600" />
                     <span className="font-semibold text-lg">Yes</span>
                 </button>
             </div>
        </div>
    </div>
  );
};
