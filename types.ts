export interface UserProfile {
  id: string;
  name: string;
  email: string;
  partnerName?: string;
  anniversary?: string;
  connectionCode: string;
  isConnected: boolean;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Question {
  id: number;
  text: string;
  category: 'communication' | 'intimacy' | 'future' | 'fun';
}

export interface QuizResult {
  questionId: number;
  questionText: string;
  answer: boolean; // true = yes, false = no
}

export interface DateIdea {
  title: string;
  description: string;
  estimatedCost: string;
  vibe: string;
}

export interface TravelInfo {
  distanceText: string;
  durationText: string;
  mode: string;
}

export type ViewState = 'auth' | 'connect' | 'setup' | 'dashboard' | 'quiz' | 'location' | 'dates';
