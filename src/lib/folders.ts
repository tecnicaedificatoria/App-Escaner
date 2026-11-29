import { File } from 'expo-file-system';

import { listDocuments, moveDocument, newId, rootDir } from './documents';

/**
 * Carpetas para organizar documentos. Un solo nivel (sin subcarpetas).
 * Se guardan en documents/folders.json; cada documento apunta a su carpeta con `folderId`.
 * Las imágenes no se mueven nunca de sitio.
 */
export type Folder = {
  id: string;
  name: string;
  createdAt: string;
};

function foldersFile(): File {
  return new File(rootDir(), 'folders.json');
}

function writeFolders(folders: Folder[]): void {
  foldersFile().write(JSON.stringify(folders));
}

export function listFolders(): Folder[] {
  const file = foldersFile();
  if (!file.exists) return [];
  try {
    const folders = JSON.parse(file.textSync()) as Folder[];
    return folders.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }));
  } catch {
    return [];
  }
}

export function getFolder(id: string): Folder | null {
  return listFolders().find((folder) => folder.id === id) ?? null;
}

export function createFolder(name: string): Folder | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const folder: Folder = { id: newId(), name: trimmed, createdAt: new Date().toISOString() };
  writeFolders([...listFolders(), folder]);
  return folder;
}

export function renameFolder(id: string, name: string): void {
  const trimmed = name.trim();
  if (!trimmed) return;
  writeFolders(listFolders().map((folder) => (folder.id === id ? { ...folder, name: trimmed } : folder)));
}

/** Elimina la carpeta. Sus documentos NO se borran: pasan a «Sin carpeta». */
export function deleteFolder(id: string): void {
  for (const doc of listDocuments()) {
    if (doc.folderId === id) moveDocument(doc, null);
  }
  writeFolders(listFolders().filter((folder) => folder.id !== id));
}
