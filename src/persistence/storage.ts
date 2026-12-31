import type { ArchitectureProject, ProjectMeta, SymbolDefinition } from '../types/architecture';

const DB_NAME = 'system_design_studio_db';
const DB_VERSION = 1;
const PROJECTS_STORE = 'projects';
const SYMBOLS_STORE = 'custom_symbols';
const META_STORE = 'app_meta';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
        db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(SYMBOLS_STORE)) {
        db.createObjectStore(SYMBOLS_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE, { keyPath: 'key' });
      }
    };
  });
}

function txPromise<T>(
  storeName: string,
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = executor(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        tx.oncomplete = () => db.close();
        tx.onerror = () => db.close();
      })
  );
}

export async function saveProjectToDB(project: ArchitectureProject): Promise<void> {
  try {
    const cleanProject: ArchitectureProject = {
      ...project,
      nodeCount: project.nodes.length,
      edgeCount: project.edges.length,
      updatedAt: Date.now(),
    };
    await txPromise(PROJECTS_STORE, 'readwrite', (store) => store.put(cleanProject));
  } catch (err) {
    console.warn('IndexedDB save failed, falling back to localStorage:', err);
    try {
      localStorage.setItem(`sds_project_${project.id}`, JSON.stringify(project));
    } catch {
      // Ignore quota errors
    }
  }
}

export async function loadProjectFromDB(id: string): Promise<ArchitectureProject | null> {
  try {
    const project = await txPromise<ArchitectureProject | undefined>(
      PROJECTS_STORE,
      'readonly',
      (store) => store.get(id)
    );
    return project ?? null;
  } catch (err) {
    console.warn('IndexedDB load failed:', err);
    try {
      const raw = localStorage.getItem(`sds_project_${id}`);
      return raw ? (JSON.parse(raw) as ArchitectureProject) : null;
    } catch {
      return null;
    }
  }
}

export async function listProjectsFromDB(): Promise<ProjectMeta[]> {
  try {
    const projects = await txPromise<ArchitectureProject[]>(
      PROJECTS_STORE,
      'readonly',
      (store) => store.getAll()
    );
    return projects
      .map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        nodeCount: p.nodes?.length ?? p.nodeCount ?? 0,
        edgeCount: p.edges?.length ?? p.edgeCount ?? 0,
      }))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  } catch (err) {
    console.warn('IndexedDB list failed:', err);
    return [];
  }
}

export async function deleteProjectFromDB(id: string): Promise<void> {
  try {
    await txPromise(PROJECTS_STORE, 'readwrite', (store) => store.delete(id));
  } catch (err) {
    console.warn('IndexedDB delete failed:', err);
    localStorage.removeItem(`sds_project_${id}`);
  }
}

export async function saveCustomSymbolToDB(symbol: SymbolDefinition): Promise<void> {
  try {
    await txPromise(SYMBOLS_STORE, 'readwrite', (store) => store.put(symbol));
  } catch (err) {
    console.warn('Failed to save custom symbol:', err);
  }
}

export async function loadCustomSymbolsFromDB(): Promise<SymbolDefinition[]> {
  try {
    const items = await txPromise<SymbolDefinition[]>(SYMBOLS_STORE, 'readonly', (store) =>
      store.getAll()
    );
    return items ?? [];
  } catch {
    return [];
  }
}

export async function deleteCustomSymbolFromDB(id: string): Promise<void> {
  try {
    await txPromise(SYMBOLS_STORE, 'readwrite', (store) => store.delete(id));
  } catch (err) {
    console.warn('Failed to delete custom symbol:', err);
  }
}

export async function getAppMeta<T>(key: string): Promise<T | null> {
  try {
    const entry = await txPromise<{ key: string; value: T } | undefined>(
      META_STORE,
      'readonly',
      (store) => store.get(key)
    );
    return entry ? entry.value : null;
  } catch {
    try {
      const raw = localStorage.getItem(`sds_meta_${key}`);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }
}

export async function setAppMeta<T>(key: string, value: T): Promise<void> {
  try {
    await txPromise(META_STORE, 'readwrite', (store) => store.put({ key, value }));
  } catch {
    try {
      localStorage.setItem(`sds_meta_${key}`, JSON.stringify(value));
    } catch {
      // ignore
    }
  }
}
