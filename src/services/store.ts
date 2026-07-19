import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config();
import pg from 'pg';
const { Pool } = pg;
import { 
  User, Class, Subject, Unit, Exercise, Assignment, 
  Submission, Reward, Notification, Announcement, 
  LoginSession, AIPerformanceReport 
} from '../types';

// Path for the JSON-based persistent database
const DB_FILE = path.join(process.cwd(), 'academy_db.json');

let pool: any = null;
if (process.env.DATABASE_URL) {
  try {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    });
    console.log('PostgreSQL Pool successfully initialized.');
  } catch (err) {
    console.error('Failed to initialize PostgreSQL Pool:', err);
  }
}

class DatabaseStore {
  private pgQueue: Promise<any> = Promise.resolve();
  private data: {
    users: User[];
    classes: Class[];
    subjects: Subject[];
    units: Unit[];
    exercises: Exercise[];
    assignments: Assignment[];
    submissions: Submission[];
    rewards: Reward[];
    notifications: Notification[];
    announcements: Announcement[];
    sessions: LoginSession[];
  } = {
    users: [],
    classes: [],
    subjects: [],
    units: [],
    exercises: [],
    assignments: [],
    submissions: [],
    rewards: [],
    notifications: [],
    announcements: [],
    sessions: []
  };

  constructor() {
    this.load();
    this.initPostgres();
  }

  public async connectToDatabase(connectionString: string) {
    process.env.DATABASE_URL = connectionString;
    try {
      if (pool) {
        await pool.end();
      }
    } catch (e) {
      console.error('Error closing previous pg pool:', e);
    }
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false }
    });
    await this.initPostgres();
  }

  public getDbUrl(): string {
    return process.env.DATABASE_URL || '';
  }

  public isDbConnected(): boolean {
    return !!pool;
  }

  public async initPostgres() {
    if (!process.env.DATABASE_URL || !pool) {
      console.log('No DATABASE_URL configured. Local file store active.');
      return;
    }
    try {
      const client = await pool.connect();
      try {
        console.log('Connected to PostgreSQL database. Running migrations...');
        await client.query(`
          CREATE TABLE IF NOT EXISTS classes (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            section TEXT NOT NULL,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            role TEXT NOT NULL,
            "passwordHash" TEXT NOT NULL,
            "isFirstLogin" BOOLEAN DEFAULT true,
            "avatarUrl" TEXT,
            "rollNumber" TEXT,
            "classId" TEXT REFERENCES classes(id) ON DELETE SET NULL,
            section TEXT,
            "attendanceRate" DOUBLE PRECISION,
            "performanceScore" DOUBLE PRECISION,
            "createdAt" TIMESTAMP DEFAULT NOW(),
            "updatedAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS subjects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            "classId" TEXT REFERENCES classes(id) ON DELETE CASCADE,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS units (
            id TEXT PRIMARY KEY,
            "subjectId" TEXT REFERENCES subjects(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS exercises (
            id TEXT PRIMARY KEY,
            "unitId" TEXT REFERENCES units(id) ON DELETE CASCADE,
            name TEXT NOT NULL,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS assignments (
            id TEXT PRIMARY KEY,
            "subjectId" TEXT REFERENCES subjects(id) ON DELETE CASCADE,
            "unitId" TEXT REFERENCES units(id) ON DELETE CASCADE,
            "exerciseId" TEXT REFERENCES exercises(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            "deadlineDate" TEXT NOT NULL,
            "deadlineTime" TEXT NOT NULL,
            "maxMarks" INTEGER DEFAULT 100,
            published BOOLEAN DEFAULT false,
            "teacherId" TEXT NOT NULL,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS submissions (
            id TEXT PRIMARY KEY,
            "assignmentId" TEXT REFERENCES assignments(id) ON DELETE CASCADE,
            "studentId" TEXT REFERENCES users(id) ON DELETE CASCADE,
            "submittedAt" TIMESTAMP DEFAULT NOW(),
            status TEXT NOT NULL,
            "fileUrl" TEXT,
            "fileName" TEXT,
            "fileType" TEXT,
            "linkUrl" TEXT,
            comment TEXT,
            marks DOUBLE PRECISION,
            grade TEXT,
            feedback TEXT,
            "aiFeedback" TEXT,
            "aiScore" DOUBLE PRECISION,
            "aiSuggestedGrade" TEXT,
            "isBestAssignment" BOOLEAN DEFAULT false,
            "createdAt" TIMESTAMP DEFAULT NOW(),
            "updatedAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS rewards (
            id TEXT PRIMARY KEY,
            "weekId" TEXT NOT NULL,
            "studentId" TEXT REFERENCES users(id) ON DELETE CASCADE,
            position INTEGER NOT NULL,
            score DOUBLE PRECISION NOT NULL,
            "subjectName" TEXT NOT NULL,
            "aiRationale" TEXT NOT NULL,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS notifications (
            id TEXT PRIMARY KEY,
            "userId" TEXT REFERENCES users(id) ON DELETE CASCADE,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            type TEXT NOT NULL,
            "isRead" BOOLEAN DEFAULT false,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS announcements (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            message TEXT NOT NULL,
            "attachmentUrl" TEXT,
            "attachmentName" TEXT,
            priority TEXT NOT NULL,
            "targetAudience" TEXT NOT NULL,
            "teacherId" TEXT REFERENCES users(id) ON DELETE CASCADE,
            "createdAt" TIMESTAMP DEFAULT NOW()
          );

          CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY,
            "userId" TEXT REFERENCES users(id) ON DELETE CASCADE,
            "loginDate" TEXT NOT NULL,
            "loginTime" TEXT NOT NULL,
            "logoutTime" TEXT,
            "ipAddress" TEXT NOT NULL,
            browser TEXT NOT NULL,
            os TEXT NOT NULL,
            device TEXT NOT NULL,
            status TEXT DEFAULT 'Offline',
            "lastActive" TIMESTAMP DEFAULT NOW()
          );
        `);

        // Add missing columns to sessions, notifications, and users (safe migrations)
        await client.query(`
          ALTER TABLE sessions ADD COLUMN IF NOT EXISTS "userEmail" TEXT;
          ALTER TABLE sessions ADD COLUMN IF NOT EXISTS "userName" TEXT;
          ALTER TABLE sessions ADD COLUMN IF NOT EXISTS "role" TEXT;
          ALTER TABLE notifications ADD COLUMN IF NOT EXISTS "timestamp" TEXT;
          ALTER TABLE users ADD COLUMN IF NOT EXISTS "fatherName" TEXT;
        `);

        console.log('PostgreSQL database schema tables verified.');

        // Clean up fake seeded data from Postgres tables to ensure a clean start for the user
        await client.query(`
          DELETE FROM submissions WHERE id IN ('sub-aliza-1', 'sub-abdullah-1', 'sub-hamza-1');
          DELETE FROM assignments WHERE id IN ('assign-math-1', 'assign-math-2');
          DELETE FROM rewards WHERE id IN ('rew-1', 'rew-2', 'rew-3');
          DELETE FROM announcements WHERE id IN ('ann-1');
          DELETE FROM notifications WHERE id IN ('not-1', 'not-2', 'not-3');
          DELETE FROM users WHERE id IN ('usr-aliza', 'usr-abdullah', 'usr-ali', 'usr-hamza');
        `);
        console.log('Cleaned up any lingering default fake seeded records from Postgres.');

        // Always ensure classes, subjects, units, and exercises are present to satisfy foreign key constraints
        for (const cls of this.data.classes) {
          await client.query(
            `INSERT INTO classes (id, name, section) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
            [cls.id, cls.name, cls.section]
          );
        }
        for (const sub of this.data.subjects) {
          await client.query(
            `INSERT INTO subjects (id, name, "classId") VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
            [sub.id, sub.name, sub.classId]
          );
        }
        for (const unit of this.data.units) {
          await client.query(
            `INSERT INTO units (id, "subjectId", name) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
            [unit.id, unit.subjectId, unit.name]
          );
        }
        for (const ex of this.data.exercises) {
          await client.query(
            `INSERT INTO exercises (id, "unitId", name) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
            [ex.id, ex.unitId, ex.name]
          );
        }

        const userCount = await client.query('SELECT COUNT(*) FROM users');
        if (parseInt(userCount.rows[0].count, 10) === 0) {
          console.log('No records found in Postgres. Seeding from local database cache...');
          await this.seedToPostgres(client);
        } else {
          console.log('Existing records detected. Synchronizing Postgres to Memory...');
          await this.loadFromPostgres(client);
        }
      } finally {
        client.release();
      }
    } catch (err) {
      console.error('Error during PostgreSQL initialize:', err);
    }
  }

  public async seedToPostgres(client: any) {
    try {
      // Create classes first to satisfy foreign key constraints
      for (const row of this.data.classes) {
        await client.query(
          `INSERT INTO classes (id, name, section) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.name, row.section]
        );
      }
      
      // Users
      for (const row of this.data.users) {
        await client.query(
          `INSERT INTO users (id, email, name, "fatherName", role, "passwordHash", "isFirstLogin", "avatarUrl", "rollNumber", "classId", section, "attendanceRate", "performanceScore")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.email, row.name, row.fatherName || null, row.role, row.passwordHash, row.isFirstLogin, row.avatarUrl, row.rollNumber, row.classId, row.section, row.attendanceRate, row.performanceScore]
        );
      }

      // Subjects
      for (const row of this.data.subjects) {
        await client.query(
          `INSERT INTO subjects (id, name, "classId") VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.name, row.classId]
        );
      }

      // Units
      for (const row of this.data.units) {
        await client.query(
          `INSERT INTO units (id, "subjectId", name) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.subjectId, row.name]
        );
      }

      // Exercises
      for (const row of this.data.exercises) {
        await client.query(
          `INSERT INTO exercises (id, "unitId", name) VALUES ($1, $2, $3) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.unitId, row.name]
        );
      }

      // Assignments
      for (const row of this.data.assignments) {
        await client.query(
          `INSERT INTO assignments (id, "subjectId", "unitId", "exerciseId", title, description, "deadlineDate", "deadlineTime", "maxMarks", published, "teacherId")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.subjectId, row.unitId, row.exerciseId, row.title, row.description, row.deadlineDate, row.deadlineTime, row.maxMarks, row.published, row.teacherId]
        );
      }

      // Submissions
      for (const row of this.data.submissions) {
        await client.query(
          `INSERT INTO submissions (id, "assignmentId", "studentId", status, "fileUrl", "fileName", "fileType", "linkUrl", comment, marks, grade, feedback, "aiFeedback", "aiScore", "aiSuggestedGrade", "isBestAssignment")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.assignmentId, row.studentId, row.status, row.fileUrl, row.fileName, row.fileType, row.linkUrl, row.comment, row.marks, row.grade, row.feedback, row.aiFeedback, row.aiScore, row.aiSuggestedGrade, row.isBestAssignment]
        );
      }

      // Rewards
      for (const row of this.data.rewards) {
        await client.query(
          `INSERT INTO rewards (id, "weekId", "studentId", position, score, "subjectName", "aiRationale")
           VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.weekId, row.studentId, row.position, row.score, row.subjectName, row.aiRationale]
        );
      }

      // Notifications
      for (const row of this.data.notifications) {
        await client.query(
          `INSERT INTO notifications (id, "userId", title, message, type, "isRead")
           VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.userId, row.title, row.message, row.type, row.isRead]
        );
      }

      // Announcements
      for (const row of this.data.announcements) {
        await client.query(
          `INSERT INTO announcements (id, title, message, "attachmentUrl", "attachmentName", priority, "targetAudience", "teacherId")
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.title, row.message, row.attachmentUrl, row.attachmentName, row.priority, row.targetAudience, row.teacherId]
        );
      }

      // Sessions
      for (const row of this.data.sessions) {
        await client.query(
          `INSERT INTO sessions (id, "userId", "loginDate", "loginTime", "logoutTime", "ipAddress", browser, os, device, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (id) DO NOTHING`,
          [row.id, row.userId, row.loginDate, row.loginTime, row.logoutTime, row.ipAddress, row.browser, row.os, row.device, row.status]
        );
      }

      console.log('Seeding Supabase tables completed.');
    } catch (err) {
      console.error('Error seeding data to Postgres:', err);
    }
  }

  public async loadFromPostgres(client: any) {
    try {
      const classesRes = await client.query('SELECT * FROM classes');
      const usersRes = await client.query('SELECT * FROM users');
      const subjectsRes = await client.query('SELECT * FROM subjects');
      const unitsRes = await client.query('SELECT * FROM units');
      const exercisesRes = await client.query('SELECT * FROM exercises');
      const assignmentsRes = await client.query('SELECT * FROM assignments');
      const submissionsRes = await client.query('SELECT * FROM submissions');
      const rewardsRes = await client.query('SELECT * FROM rewards');
      const notificationsRes = await client.query('SELECT * FROM notifications');
      const announcementsRes = await client.query('SELECT * FROM announcements');
      const sessionsRes = await client.query('SELECT * FROM sessions');

      this.data.classes = classesRes.rows;
      this.data.users = usersRes.rows.map((r: any) => ({
        ...r,
        isFirstLogin: r.isFirstLogin === true || r.isFirstLogin === 'true'
      }));
      this.data.subjects = subjectsRes.rows;
      this.data.units = unitsRes.rows;
      this.data.exercises = exercisesRes.rows;
      this.data.assignments = assignmentsRes.rows.map((r: any) => ({
        ...r,
        published: r.published === true || r.published === 'true'
      }));
      this.data.submissions = submissionsRes.rows.map((r: any) => ({
        ...r,
        isBestAssignment: r.isBestAssignment === true || r.isBestAssignment === 'true'
      }));
      this.data.rewards = rewardsRes.rows;
      this.data.notifications = notificationsRes.rows.map((r: any) => ({
        ...r,
        isRead: r.isRead === true || r.isRead === 'true'
      }));
      this.data.announcements = announcementsRes.rows;
      this.data.sessions = sessionsRes.rows;

      this.saveLocal();
    } catch (err) {
      console.error('Failed to load table results from postgres:', err);
    }
  }

  public async saveToPostgres(table: string, item: any) {
    if (!process.env.DATABASE_URL || !pool) return;
    
    // Append to queue to guarantee sequential execution in Postgres
    this.pgQueue = this.pgQueue.then(async () => {
      try {
        const keys = Object.keys(item);
        const values = Object.values(item);
        const columnNames = keys.map(k => `"${k}"`).join(', ');
        const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
        const updates = keys.map((k, i) => `"${k}" = $${i + 1}`).join(', ');

        await pool.query(`
          INSERT INTO ${table} (${columnNames})
          VALUES (${placeholders})
          ON CONFLICT (id) DO UPDATE SET ${updates}
        `, values);
      } catch (err) {
        console.error(`PostgreSQL upsert error for ${table}:`, err);
      }
    });
    return this.pgQueue;
  }

  public async deleteFromPostgres(table: string, id: string) {
    if (!process.env.DATABASE_URL || !pool) return;
    try {
      await pool.query(`DELETE FROM ${table} WHERE id = $1`, [id]);
    } catch (err) {
      console.error(`PostgreSQL delete error for ${table}:`, err);
    }
  }

  private saveLocal() {
    if (process.env.VERCEL) return;
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to write JSON cache:', e);
    }
  }

  public save() {
    this.saveLocal();
  }

  public async sync() {
    if (process.env.DATABASE_URL && pool) {
      await this.pgQueue;
    }
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        this.data = JSON.parse(fileContent);
      } else {
        this.seed();
        this.save();
      }

      // Filter out all fake seed data to make sure it doesn't linger in local cache
      this.data.users = (this.data.users || []).filter(u => u.id !== 'usr-aliza' && u.id !== 'usr-abdullah' && u.id !== 'usr-ali' && u.id !== 'usr-hamza');
      this.data.assignments = (this.data.assignments || []).filter(a => a.id !== 'assign-math-1' && a.id !== 'assign-math-2');
      this.data.submissions = (this.data.submissions || []).filter(s => s.id !== 'sub-aliza-1' && s.id !== 'sub-abdullah-1' && s.id !== 'sub-hamza-1');
      this.data.rewards = (this.data.rewards || []).filter(r => r.id !== 'rew-1' && r.id !== 'rew-2' && r.id !== 'rew-3');
      this.data.announcements = (this.data.announcements || []).filter(a => a.id !== 'ann-1');
      this.data.notifications = (this.data.notifications || []).filter(n => n.id !== 'not-1' && n.id !== 'not-2' && n.id !== 'not-3');
      this.saveLocal();
    } catch (e) {
      console.error('Error loading database file, falling back to seeds', e);
      this.seed();
    }
  }

  private seed() {
    // 1. Classes
    const class9A: Class = { id: 'class-9a', name: 'Grade 9', section: 'A' };
    const class10A: Class = { id: 'class-10a', name: 'Grade 10', section: 'A' };
    const class11A: Class = { id: 'class-11a', name: 'Grade 11', section: 'A' };
    this.data.classes = [class9A, class10A, class11A];

    // 2. Users (Admin, Teachers, Students)
    const admin: User = {
      id: 'usr-admin',
      email: 'admin.abdullah@gamil.com',
      name: 'Abdullah',
      role: 'admin',
      passwordHash: 'mehar1295',
      isFirstLogin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    };

    const teacher: User = {
      id: 'usr-teacher',
      email: 'prof.abdullah@gmail.com',
      name: 'Prof. Abdullah',
      role: 'teacher',
      passwordHash: 'mehar1295',
      isFirstLogin: false,
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150'
    };

    this.data.users = [admin, teacher];

    // 3. Subjects (Mathematics for Grade 9, Grade 10, Grade 11)
    const math9: Subject = { id: 'subj-math-9', name: 'Mathematics', classId: 'class-9a' };
    const math10: Subject = { id: 'subj-math-10', name: 'Mathematics', classId: 'class-10a' };
    const math11: Subject = { id: 'subj-math-11', name: 'Mathematics', classId: 'class-11a' };
    const physics10: Subject = { id: 'subj-physics-10', name: 'Physics', classId: 'class-10a' };
    this.data.subjects = [math9, math10, math11, physics10];

    // 4. Detailed Units and Exercises for Subjects
    const rawUnitsData = [
      // Grade 9 Mathematics (subj-math-9)
      { id: 'u-m9-1', subjectId: 'subj-math-9', name: 'Unit 1: Real Numbers', exercises: ['1.1', '1.2', '1.3'], review: 'Review Exercise 1' },
      { id: 'u-m9-2', subjectId: 'subj-math-9', name: 'Unit 2: Logarithms', exercises: ['2.1', '2.2', '2.3', '2.4'], review: 'Review Exercise 2' },
      { id: 'u-m9-3', subjectId: 'subj-math-9', name: 'Unit 3: Set and Functions', exercises: ['3.1', '3.2', '3.3'], review: 'Review Exercise 3' },
      { id: 'u-m9-4', subjectId: 'subj-math-9', name: 'Unit 4: Factorization and Algebraic Manipulation', exercises: ['4.1', '4.2', '4.3', '4.4'], review: 'Review Exercise 4' },
      { id: 'u-m9-5', subjectId: 'subj-math-9', name: 'Unit 5: Linear Equations and Inequalities', exercises: ['5.1', '5.2'], review: 'Review Exercise 5' },
      
      // Grade 10 Mathematics (subj-math-10)
      { id: 'u-m10-1', subjectId: 'subj-math-10', name: 'Unit 1: Quadratic Equations', exercises: ['1.1', '1.2', '1.3', '1.4'], review: 'Review Exercise 1' },
      { id: 'u-m10-2', subjectId: 'subj-math-10', name: 'Unit 2: Theory of Quadratic Equations', exercises: ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6'], review: 'Review Exercise 2' },
      { id: 'u-m10-3', subjectId: 'subj-math-10', name: 'Unit 3: Variations', exercises: ['3.1', '3.2', '3.3', '3.4'], review: 'Review Exercise 3' },
      { id: 'u-m10-4', subjectId: 'subj-math-10', name: 'Unit 4: Partial Fractions', exercises: ['4.1', '4.2'], review: 'Review Exercise 4' },
      { id: 'u-m10-5', subjectId: 'subj-math-10', name: 'Unit 5: Sets and Functions', exercises: ['5.1', '5.2', '5.3'], review: 'Review Exercise 5' },
      { id: 'u-m10-6', subjectId: 'subj-math-10', name: 'Unit 6: Basic Statistics', exercises: ['6.1', '6.2', '6.3'], review: 'Review Exercise 6' },
      { id: 'u-m10-7', subjectId: 'subj-math-10', name: 'Unit 7: Introduction to Trigonometry', exercises: ['7.1', '7.2', '7.3'], review: 'Review Exercise 7' },

      // Grade 11 Mathematics (subj-math-11)
      { id: 'u-m11-1', subjectId: 'subj-math-11', name: 'Unit 1: Complex Numbers', exercises: ['1.1', '1.2'], review: 'Review Exercise 1' },
      { id: 'u-m11-2', subjectId: 'subj-math-11', name: 'Unit 2: Matrices and Determinants', exercises: ['2.1', '2.2'], review: 'Review Exercise 2' }
    ];

    const mathUnits: Unit[] = [];
    const mathExercises: Exercise[] = [];

    rawUnitsData.forEach((uData) => {
      mathUnits.push({
        id: uData.id,
        subjectId: uData.subjectId,
        name: uData.name
      });

      // Standard Exercises
      uData.exercises.forEach((exNum) => {
        mathExercises.push({
          id: `ex-${uData.id}-${exNum.replace('.', '_')}`,
          unitId: uData.id,
          name: `Exercise ${exNum}`
        });
      });

      // Review Exercise
      mathExercises.push({
        id: `ex-${uData.id}-review`,
        unitId: uData.id,
        name: uData.review
      });
    });

    this.data.units = mathUnits;
    this.data.exercises = mathExercises;

    // 6. Assignments, Submissions, Rewards, Announcements, Sessions, Notifications (Clean start)
    this.data.assignments = [];
    this.data.submissions = [];
    this.data.rewards = [];
    this.data.announcements = [];
    this.data.sessions = [];
    this.data.notifications = [];
  }

  // --- QUERY INTERFACES (CRUD) ---
  public getUsers(): User[] { return this.data.users; }
  public getUserById(id: string): User | undefined { return this.data.users.find(u => u.id === id); }
  public getUserByEmail(email: string): User | undefined { return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  public updateUser(id: string, updates: Partial<User>): User {
    let user = this.getUserById(id);
    if (!user) {
      user = {
        id,
        email: updates.email || '',
        name: updates.name || '',
        role: updates.role || 'student',
        passwordHash: updates.passwordHash || 'student123',
        isFirstLogin: updates.isFirstLogin !== undefined ? updates.isFirstLogin : true
      };
      this.data.users.push(user);
    }
    Object.assign(user, updates);
    this.save();
    this.saveToPostgres('users', user);
    return user;
  }

  public deleteUser(id: string): boolean {
    const originalLength = this.data.users.length;
    this.data.users = this.data.users.filter(u => u.id !== id);
    const deleted = this.data.users.length < originalLength;
    if (deleted) {
      this.save();
      this.deleteFromPostgres('users', id);
    }
    return deleted;
  }

  public getClasses(): Class[] { return this.data.classes; }
  public getSubjects(): Subject[] { return this.data.subjects; }
  public getUnits(): Unit[] { return this.data.units; }
  public getExercises(): Exercise[] { return this.data.exercises; }

  public createSubject(name: string, classId: string): Subject {
    const newSub: Subject = {
      id: `subj-${Date.now()}`,
      name,
      classId
    };
    this.data.subjects.push(newSub);
    this.save();
    this.saveToPostgres('subjects', newSub);
    return newSub;
  }

  public createUnit(subjectId: string, name: string): Unit {
    const newUnit: Unit = {
      id: `unit-${Date.now()}`,
      subjectId,
      name
    };
    this.data.units.push(newUnit);
    this.save();
    this.saveToPostgres('units', newUnit);
    return newUnit;
  }

  public createExercise(unitId: string, name: string): Exercise {
    const newEx: Exercise = {
      id: `ex-${Date.now()}`,
      unitId,
      name
    };
    this.data.exercises.push(newEx);
    this.save();
    this.saveToPostgres('exercises', newEx);
    return newEx;
  }

  public getAssignments(): Assignment[] { return this.data.assignments; }
  public createAssignment(assign: Omit<Assignment, 'id'>): Assignment {
    const newAssign: Assignment = {
      ...assign,
      id: `assign-${Date.now()}`
    };
    this.data.assignments.push(newAssign);
    this.save();
    this.saveToPostgres('assignments', newAssign);
    return newAssign;
  }

  public getSubmissions(): Submission[] { return this.data.submissions; }
  public getSubmissionById(id: string): Submission | undefined { return this.data.submissions.find(s => s.id === id); }
  public createSubmission(sub: Omit<Submission, 'id'>): Submission {
    const newSub: Submission = {
      ...sub,
      id: `sub-${Date.now()}`
    };
    this.data.submissions.push(newSub);
    this.save();
    this.saveToPostgres('submissions', newSub);
    return newSub;
  }

  public updateSubmission(id: string, updates: Partial<Submission>): Submission {
    const sub = this.getSubmissionById(id);
    if (!sub) throw new Error('Submission not found');
    Object.assign(sub, updates);
    this.save();
    this.saveToPostgres('submissions', sub);
    return sub;
  }

  public getRewards(): Reward[] { return this.data.rewards; }
  public createReward(rew: Omit<Reward, 'id'>): Reward {
    const newRew: Reward = {
      ...rew,
      id: `rew-${Date.now()}`
    };
    this.data.rewards.push(newRew);
    this.save();
    this.saveToPostgres('rewards', newRew);
    return newRew;
  }

  public replaceRewards(rewards: Reward[]) {
    this.data.rewards = rewards;
    this.save();
    if (process.env.DATABASE_URL && pool) {
      pool.query('DELETE FROM rewards').then(() => {
        for (const r of rewards) {
          this.saveToPostgres('rewards', r);
        }
      });
    }
  }

  public getAnnouncements(): Announcement[] { return this.data.announcements; }
  public createAnnouncement(ann: Omit<Announcement, 'id'>): Announcement {
    const newAnn: Announcement = {
      ...ann,
      id: `ann-${Date.now()}`
    };
    this.data.announcements.push(newAnn);
    this.save();
    this.saveToPostgres('announcements', newAnn);
    return newAnn;
  }

  public getNotifications(): Notification[] { return this.data.notifications; }
  public createNotification(not: Omit<Notification, 'id'>): Notification {
    const newNot: Notification = {
      ...not,
      id: `not-${Date.now()}`
    };
    this.data.notifications.push(newNot);
    this.save();
    this.saveToPostgres('notifications', newNot);
    return newNot;
  }
  public markNotificationsAsRead(userId: string) {
    this.data.notifications.filter(n => n.userId === userId).forEach(n => {
      n.isRead = true;
      this.saveToPostgres('notifications', n);
    });
    this.save();
  }

  public getSessions(): LoginSession[] { return this.data.sessions; }
  public createSession(sess: Omit<LoginSession, 'id'>): LoginSession {
    const newSess: LoginSession = {
      ...sess,
      id: `sess-${Date.now()}`
    };
    this.data.sessions.push(newSess);
    this.save();
    this.saveToPostgres('sessions', newSess);
    return newSess;
  }
  public updateSessionLogout(userId: string) {
    const active = this.data.sessions.find(s => s.userId === userId && s.status === 'Online');
    if (active) {
      active.status = 'Offline';
      active.logoutTime = new Date().toLocaleTimeString('en-US', { hour12: false });
      this.save();
      this.saveToPostgres('sessions', active);
    }
  }
}

export const db = new DatabaseStore();
