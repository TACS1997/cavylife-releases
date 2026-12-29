// Reads the backup the phone app keeps in the hidden app folder of the user's own Google Drive. Nothing is written.
import { readZipEntry } from '../zip.js';
const API = 'https://www.googleapis.com/drive/v3/files';

async function get(url, token) {
  const r = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
  if (!r.ok) throw new Error(`Drive ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r;
}

/** { files, saved, tasks, notes }: how many files the page can see, and what the phone's copy holds (saved null = no copy seen). */
export async function look(token) {
  const { files = [] } = await (await get(`${API}?spaces=appDataFolder&pageSize=1000&fields=files(id,name,modifiedTime)`, token)).json();
  const f = files.find((x) => x.name === 'cavylife-data.zip');
  if (!f) return { files: files.length, saved: null };
  const text = await readZipEntry(await (await get(`${API}/${f.id}?alt=media`, token)).arrayBuffer(), 'data.json');
  if (!text) throw new Error('The copy on Drive has no data.json');
  const s = JSON.parse(text);
  return { files: files.length, saved: f.modifiedTime, tasks: s.tasks?.items?.length ?? 0, notes: s.notes?.items?.length ?? 0 };
}
