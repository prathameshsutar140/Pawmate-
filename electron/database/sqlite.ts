import Database from 'better-sqlite3';
import path from 'node:path';
import type {
  ChatMessage,
  CustomPetProfile,
  PawMateSettings,
  PersistedTimerState,
  ProductivitySession,
} from '../../types/pawmate';
import {
  createInitialTimerState,
  DEFAULT_SETTINGS,
  restoreTimerState,
} from '../../services/timerEngine';

export class PawMateDatabase {
  private db: Database.Database;

  constructor(dbFilePath: string) {
    this.db = new Database(dbFilePath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
    this.migrate();
  }

  private migrate(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS timer_state (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        payload TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        phase TEXT NOT NULL CHECK (phase IN ('work', 'break')),
        planned_minutes INTEGER NOT NULL,
        actual_seconds INTEGER NOT NULL,
        status TEXT NOT NULL CHECK (status IN ('completed', 'skipped')),
        started_at TEXT NOT NULL,
        ended_at TEXT NOT NULL,
        break_activity TEXT,
        note TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_ended_at ON sessions(ended_at DESC);

      CREATE TABLE IF NOT EXISTS chat_history (
        id TEXT PRIMARY KEY,
        role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
        content TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        source TEXT NOT NULL CHECK (source IN ('gemini', 'offline'))
      );

      CREATE TABLE IF NOT EXISTS custom_pets (
        id TEXT PRIMARY KEY,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_custom_pets_created ON custom_pets(created_at DESC);
    `);
  }

  getSettings(): PawMateSettings {
    const row = this.db
      .prepare('SELECT value FROM settings WHERE key = ?')
      .get('pawmate_settings') as { value: string } | undefined;

    if (!row) {
      this.saveSettings(DEFAULT_SETTINGS);
      return { ...DEFAULT_SETTINGS };
    }

    try {
      const parsed = JSON.parse(row.value) as Partial<PawMateSettings>;
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  saveSettings(patch: Partial<PawMateSettings>): PawMateSettings {
    const current = this.db
      .prepare('SELECT value FROM settings WHERE key = ?')
      .get('pawmate_settings') as { value: string } | undefined;

    const base = current
      ? { ...DEFAULT_SETTINGS, ...(JSON.parse(current.value) as Partial<PawMateSettings>) }
      : { ...DEFAULT_SETTINGS };

    const merged: PawMateSettings = { ...base, ...patch };
    this.db
      .prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
      )
      .run('pawmate_settings', JSON.stringify(merged));

    return merged;
  }

  getTimerState(): PersistedTimerState {
    const settings = this.getSettings();
    const row = this.db
      .prepare('SELECT payload FROM timer_state WHERE id = 1')
      .get() as { payload: string } | undefined;

    if (!row) {
      const initial = createInitialTimerState(settings, Date.now());
      this.saveTimerState(initial);
      return initial;
    }

    try {
      const parsed = JSON.parse(row.payload) as PersistedTimerState;
      return restoreTimerState(parsed, settings, Date.now());
    } catch {
      return createInitialTimerState(settings, Date.now());
    }
  }

  saveTimerState(state: PersistedTimerState): void {
    this.db
      .prepare(
        'INSERT INTO timer_state (id, payload, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at'
      )
      .run(JSON.stringify(state), Date.now());
  }

  getSessions(limit: number = 500): ProductivitySession[] {
    const rows = this.db
      .prepare(
        `SELECT id, phase, planned_minutes, actual_seconds, status, started_at, ended_at, break_activity, note
         FROM sessions
         ORDER BY ended_at DESC
         LIMIT ?`
      )
      .all(limit) as Array<{
      id: string;
      phase: 'work' | 'break';
      planned_minutes: number;
      actual_seconds: number;
      status: 'completed' | 'skipped';
      started_at: string;
      ended_at: string;
      break_activity: ProductivitySession['breakActivity'] | null;
      note: string | null;
    }>;

    return rows.map((r) => ({
      id: r.id,
      phase: r.phase,
      plannedMinutes: r.planned_minutes,
      actualSeconds: r.actual_seconds,
      status: r.status,
      startedAt: r.started_at,
      endedAt: r.ended_at,
      breakActivity: r.break_activity ?? undefined,
      note: r.note ?? undefined,
    }));
  }

  recordSession(session: ProductivitySession): ProductivitySession[] {
    this.db
      .prepare(
        `INSERT OR REPLACE INTO sessions
         (id, phase, planned_minutes, actual_seconds, status, started_at, ended_at, break_activity, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        session.id,
        session.phase,
        session.plannedMinutes,
        session.actualSeconds,
        session.status,
        session.startedAt,
        session.endedAt,
        session.breakActivity ?? null,
        session.note ?? null
      );

    return this.getSessions();
  }

  clearSessions(): void {
    this.db.prepare('DELETE FROM sessions').run();
    const settings = this.getSettings();
    this.saveTimerState(createInitialTimerState(settings, Date.now()));
  }

  getCustomPets(): CustomPetProfile[] {
    const rows = this.db
      .prepare('SELECT payload FROM custom_pets ORDER BY created_at DESC LIMIT 40')
      .all() as Array<{ payload: string }>;

    const saved: CustomPetProfile[] = [];
    for (const row of rows) {
      try {
        saved.push(JSON.parse(row.payload) as CustomPetProfile);
      } catch {
        // Ignore corrupted row cleanly
      }
    }

    return saved;
  }

  saveCustomPet(pet: CustomPetProfile): CustomPetProfile[] {
    this.db
      .prepare(
        `INSERT INTO custom_pets (id, payload, created_at)
         VALUES (?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET payload = excluded.payload`
      )
      .run(pet.id, JSON.stringify(pet), pet.createdAt);

    return this.getCustomPets();
  }

  deleteCustomPet(id: string): CustomPetProfile[] {
    this.db.prepare('DELETE FROM custom_pets WHERE id = ?').run(id);
    return this.getCustomPets();
  }

  getChatHistory(limit: number = 60): ChatMessage[] {
    const rows = this.db
      .prepare(
        `SELECT id, role, content, timestamp, source
         FROM chat_history
         ORDER BY timestamp ASC
         LIMIT ?`
      )
      .all(limit) as ChatMessage[];
    return rows;
  }

  appendChatMessage(message: ChatMessage): ChatMessage[] {
    this.db
      .prepare(
        `INSERT OR REPLACE INTO chat_history (id, role, content, timestamp, source)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(
        message.id,
        message.role,
        message.content,
        message.timestamp,
        message.source
      );
    return this.getChatHistory();
  }

  clearChatHistory(): void {
    this.db.prepare('DELETE FROM chat_history').run();
  }

  close(): void {
    this.db.close();
  }
}

export function resolveDatabasePath(userDataDir: string): string {
  return path.join(userDataDir, 'pawmate.db');
}
