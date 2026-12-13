import { useEffect, useRef, useState } from 'react';
import type { SavedSession } from '../domain/attempt/savedSession';
import type { AppData } from '../domain/package/backup';
import {
  loadState,
  saveData,
  saveLastBackup,
  saveName,
  saveSession,
  type StoredState,
} from '../storage/appDataRepository';
import {
  requestPersistentStorage,
  type OpenedStore,
} from '../storage/openAppStore';
import type { KeyValueStore } from '../storage/ports/KeyValueStore';
import type { Question } from '../domain/question/Question';

const SAVE_ERROR =
  'Não foi possível salvar no aparelho. Faça um backup agora para não perder dados.';

export interface AppDataStore extends StoredState {
  problems: string[];
  /** `true` quando o navegador prometeu não apagar os dados sozinho. */
  isPersistent: boolean;
  dismissProblems: () => void;
  /** Aplica uma transformação pura aos dados e grava só os campos alterados. */
  update: (change: (data: AppData) => Partial<AppData>) => void;
  setName: (name: string) => void;
  setSession: (session: SavedSession | null) => void;
  markBackup: () => void;
}

/** Carrega os dados do armazenamento escolhido e grava cada mudança. */
export function useAppData(
  openStore: () => Promise<OpenedStore>,
  defaultQuestions: readonly Question[],
): AppDataStore | null {
  const storeRef = useRef<KeyValueStore | null>(null);
  const stateRef = useRef<StoredState | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const [state, setState] = useState<StoredState | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [isPersistent, setPersistent] = useState(false);
  // Abre o armazenamento uma única vez, mesmo que o pai recrie a função.
  const openRef = useRef(openStore);
  const defaultsRef = useRef(defaultQuestions);

  useEffect(() => {
    let active = true;
    void (async () => {
      const opened = await openRef.current();
      const loaded = await loadState(opened.store, defaultsRef.current);
      if (!active) {
        return;
      }
      storeRef.current = opened.store;
      stateRef.current = loaded.state;
      setState(loaded.state);
      setProblems([...opened.warnings, ...loaded.problems]);
      setPersistent(await requestPersistentStorage());
    })();
    return () => {
      active = false;
    };
  }, []);

  if (!state) {
    return null;
  }

  function commit(
    next: Partial<StoredState>,
    write: (store: KeyValueStore) => Promise<void>,
  ) {
    const merged = { ...(stateRef.current as StoredState), ...next };
    stateRef.current = merged;
    setState(merged);
    const store = storeRef.current;
    if (store) {
      queueRef.current = queueRef.current
        .then(() => write(store))
        .catch(() =>
          setProblems((list) => [...new Set([...list, SAVE_ERROR])]),
        );
    }
  }

  return {
    ...state,
    problems,
    isPersistent,
    dismissProblems: () => setProblems([]),
    update: (change) => {
      const current = stateRef.current as StoredState;
      const patch = change(current.data);
      commit({ data: { ...current.data, ...patch } }, (store) =>
        saveData(store, patch),
      );
    },
    setName: (name) => commit({ name }, (store) => saveName(store, name)),
    setSession: (session) =>
      commit({ session }, (store) => saveSession(store, session)),
    markBackup: () => {
      const at = new Date().toISOString();
      commit({ lastBackupAt: at }, (store) => saveLastBackup(store, at));
    },
  };
}
