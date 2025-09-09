export interface Presentation {
  title: string;
  description: string;
  fileUrl: string;
}

export interface TeamMember {
  name: string;
  title: string;
  photoUrl: string;
  description?: string;
  linkedin?: string;
  email?: string;
  phone?: string;
}

export interface QAConfig {
  title: string;
  description: string;
}

export interface SubmittedQuestion {
  question: string;
  email: string;
  category: string;
}
