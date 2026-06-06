export type TopicType = "co-hoc" | "ap-suat" | "nhiet-hoc" | "dien-hoc";

export interface PredictAnswer {
  id: string;
  text: string;
  correct: boolean;
}

export interface SimInput {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface Simulation {
  id: string;
  topic: TopicType;
  title: string;
  description: string;
  difficulty: "DỄ" | "TRUNG BÌNH" | "KHÓ";
  predictQuestion: string;
  predictAnswers: PredictAnswer[];
  lecture: string;
  inputs: SimInput[];
}

export interface QuizQuestion {
  topic: TopicType;
  question: string;
  options: string[];
  correct: number;
}

export interface TeacherConfig {
  difficulty: "DỄ" | "TRUNG BÌNH" | "KHÓ";
  gravity: number;
  showVector: boolean;
  showGraph: boolean;
  maxMass: number;
  defaultEnv: "air" | "water" | "vacuum";
}

export interface ChatMessage {
  role: "user" | "model" | "system";
  text: string;
}
