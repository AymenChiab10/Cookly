import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { JournalEntry } from '@/types/domain';
import { zustandStorage } from '@/store/storage';

export type JournalDraft = Omit<JournalEntry, 'id'>;
export const EMPTY_JOURNAL_ENTRIES: readonly JournalEntry[] = [];
type JournalState = {
  entries: JournalEntry[];
  addEntry: (draft: JournalDraft) => string;
  updateEntry: (entryId: string, changes: Partial<JournalDraft>) => void;
  deleteEntry: (userId: string, entryId: string) => void;
  getEntries: (userId: string) => JournalEntry[];
  getStats: (userId: string) => { count: number; averageRating: number };
};
export const useJournalStore = create<JournalState>()(persist((set, get) => ({
  entries: [],
  addEntry: draft => {
    const id = `journal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set(state => ({ entries: [{ ...draft, id }, ...state.entries] }));
    return id;
  },
  updateEntry: (entryId, changes) => set(state => ({ entries: state.entries.map(entry => entry.id === entryId ? { ...entry, ...changes } : entry) })),
  deleteEntry: (userId, entryId) => set(state => ({ entries: state.entries.filter(entry => entry.userId !== userId || entry.id !== entryId) })),
  getEntries: userId => get().entries.filter(entry => entry.userId === userId).sort((a, b) => b.cookedAt.localeCompare(a.cookedAt)),
  getStats: userId => {
    const entries = get().entries.filter(entry => entry.userId === userId);
    return { count: entries.length, averageRating: entries.length ? entries.reduce((sum, entry) => sum + entry.rating, 0) / entries.length : 0 };
  },
}), { name: 'cookly.journal.v1', storage: zustandStorage }));
