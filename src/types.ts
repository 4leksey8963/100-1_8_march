export interface Answer {
  text: string;
  score: number;
}

export interface Question {
  text: string;
  answers: Answer[];
}

export interface RoundData {
  round: string;
  questions: Question[];
}

export type GamePhase = 'START' | 'PLAYING' | 'BIG_GAME' | 'END';
export type RoundType = 'SIMPLE' | 'DOUBLE' | 'TRIPLE' | 'REVERSE' | 'BIG';

export interface Team {
  name: string;
  score: number;
  strikes: number;
}
