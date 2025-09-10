import { Timestamp } from "firebase/firestore";

export interface Presentation {
  id: string;
  title: string;
  description: string;
  fileUrl: string;
  userId: string;
  theme?: {
    name: string;
    primary: string;
    primaryForeground: string;
    background: string;
    accent: string;
  } | null;
}

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  photoUrl?: string;
  description?: string;
  linkedin?: string;
  email?: string;
  phone?: string;
}

export interface Question {
  id: string;
  question: string;
  email: string;
  createdAt: any; // Can be Date or Firestore Timestamp
}

export interface QAConfig {
  title: string;
  description: string;
}
