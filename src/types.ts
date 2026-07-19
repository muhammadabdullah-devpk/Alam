/**
 * Academy Performance Portal - Shared Types & Interfaces
 */

export type UserRole = 'admin' | 'teacher' | 'student';

export type SubmissionStatus = 'submitted' | 'late' | 'pending' | 'rejected' | 'approved';

export type GradeType = 'Excellent' | 'Very Good' | 'Good' | 'Average' | 'Poor' | 'Need Improvement';

export interface User {
  id: string;
  email: string;
  name: string;
  fatherName?: string;
  role: UserRole;
  passwordHash: string;
  isFirstLogin: boolean;
  avatarUrl?: string;
  // Student Specific
  rollNumber?: string;
  classId?: string;
  section?: string;
  attendanceRate?: number; // e.g. 94 for 94%
  performanceScore?: number; // e.g. 88 out of 100
  createdAt?: string;
}

export interface Class {
  id: string;
  name: string; // e.g. "Grade 10"
  section: string; // e.g. "A"
}

export interface Subject {
  id: string;
  name: string; // e.g. "Mathematics"
  classId: string;
}

export interface Unit {
  id: string;
  subjectId: string;
  name: string; // e.g. "Unit 1: Algebra"
}

export interface Exercise {
  id: string;
  unitId: string;
  name: string; // e.g. "Exercise 1.1"
}

export interface Assignment {
  id: string;
  subjectId: string;
  unitId: string;
  exerciseId: string;
  title: string;
  description: string;
  deadlineDate: string; // YYYY-MM-DD
  deadlineTime: string; // HH:MM
  maxMarks: number;
  published: boolean;
  teacherId: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string; // ISO string
  status: SubmissionStatus;
  fileUrl?: string;
  fileName?: string;
  fileType?: string; // 'image' | 'pdf' | 'docx' | 'zip' | 'link'
  linkUrl?: string;
  comment?: string;
  // Grading fields
  marks?: number;
  grade?: GradeType;
  feedback?: string;
  aiFeedback?: string;
  aiScore?: number;
  aiSuggestedGrade?: GradeType;
  isBestAssignment?: boolean; //🥇 Best Assignment of the Week
}

export interface Reward {
  id: string;
  weekId: string; // YYYY-WW
  studentId: string;
  position: 1 | 2 | 3; // 1st, 2nd, 3rd Position
  score: number;
  subjectName: string;
  aiRationale: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'assignment' | 'grade' | 'reward' | 'announcement' | 'warning';
  timestamp: string; // ISO string
  isRead: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  attachmentUrl?: string;
  attachmentName?: string;
  priority: 'High' | 'Medium' | 'Low';
  targetAudience: 'All' | string; // 'All' or specific classId
  teacherId: string;
  teacherName: string;
  createdAt: string;
}

export interface LoginSession {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  role: UserRole;
  loginDate: string; // YYYY-MM-DD
  loginTime: string; // HH:MM:SS
  logoutTime?: string;
  ipAddress: string;
  browser: string;
  os: string;
  device: string;
  status: 'Online' | 'Offline';
  lastActive: string; // ISO string
}

export interface AIPerformanceReport {
  weekId: string;
  topWinners: {
    id: string;
    name: string;
    score: number;
    reason: string;
  }[];
  mostImproved: {
    id: string;
    name: string;
    previousScore: number;
    currentScore: number;
    reason: string;
  };
  weakStudents: {
    id: string;
    name: string;
    attendance: number;
    averageScore: number;
    reason: string;
  }[];
  studentsNeedingAttention: {
    id: string;
    name: string;
    reason: string;
  }[];
}
