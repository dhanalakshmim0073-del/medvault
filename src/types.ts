export type UserRole = 'patient' | 'doctor';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  onboarded: boolean;
  createdAt: any; // Firestore Timestamp
  
  // Patient specific
  age?: number;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  sharingEnabled?: boolean;
  
  // Doctor specific
  degree?: string;
}

export type RecordType = 'prescription' | 'report';

export interface MedicalRecord {
  id: string;
  patientId: string;
  fileURL: string;
  type: RecordType;
  fileName: string;
  createdAt: any; // Firestore Timestamp
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  time: string;
  completed: boolean;
  createdAt: any;
}
