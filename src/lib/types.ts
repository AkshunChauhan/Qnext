import type { Timestamp } from "firebase/firestore";

export interface Presentation {
  id: string;
  userId: string;
  title: string;
  description: string;
  fileUrl: string;
  createdAt: Timestamp;
  theme?: {
    name: string;
    primary: string;
    background: string;
    accent: string;
  };
}

export interface TeamMember {
  id:string;
  name: string;
  title: string;
  photoUrl?: string;
  description?: string;
  linkedin?: string;
  email?: string;
  phone?: string;
}

export interface QAConfig {
  title: string;
  description: string;
}

export interface Question {
  id: string;
  question: string;
  email: string;
  category: string;
  createdAt: Timestamp | Date; // Allow both for optimistic updates
}
