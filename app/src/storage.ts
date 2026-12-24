// 保存フォルダへの読み書き（File System Access API: ユーザーが許可したフォルダに読み書きできるブラウザの機能）
// フォルダの場所（ハンドル）は次回起動用に IndexedDB（ブラウザ内の保存領域）に覚えておく

type Mode = { mode: "readwrite" };
type Dir = FileSystemDirectoryHandle & {
  queryPermission(m: Mode): Promise<PermissionState>;
  requestPermission(m: Mode): Promise<PermissionState>;
};
declare global {
  interface Window {
    showDirectoryPicker(o?: { id?: string; mode?: "readwrite" }): Promise<Dir>;
  }
}
export type Folder = Dir;

const FILE = "ankipan.json";
const rw: Mode = { mode: "readwrite" };

export const supported = () => "showDirectoryPicker" in window;

function kv<T>(write: boolean, op: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("ankipan", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const req = op(
        open.result.transaction("kv", write ? "readwrite" : "readonly").objectStore("kv"),
      );
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    };
  });
}

export const savedFolder = () => kv<Folder | undefined>(false, (s) => s.get("dir"));

/** フォルダ選択ダイアログを開き、選ばれたフォルダを覚える（キャンセル時は AbortError） */
export async function pickFolder(): Promise<Folder> {
  const dir = await window.showDirectoryPicker({ id: "ankipan", mode: "readwrite" });
  await kv(true, (s) => s.put(dir, "dir"));
  return dir;
}

export const hasPermission = async (d: Folder) => (await d.queryPermission(rw)) === "granted";
/** ボタン操作の中で呼ぶ必要がある（ブラウザの制約） */
export const requestPermission = async (d: Folder) => (await d.requestPermission(rw)) === "granted";

/** 保存ファイルの中身。まだ無ければ null */
export async function readData(d: Folder): Promise<string | null> {
  try {
    return await (await (await d.getFileHandle(FILE)).getFile()).text();
  } catch (e) {
    if (e instanceof DOMException && e.name === "NotFoundError") return null;
    throw e;
  }
}

/** createWritable は一時ファイルに書いて close で置き換えるので、途中で失敗しても元のファイルは壊れない */
export async function writeData(d: Folder, text: string) {
  const w = await (await d.getFileHandle(FILE, { create: true })).createWritable();
  await w.write(text);
  await w.close();
}
