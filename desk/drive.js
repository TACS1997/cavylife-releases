// The hidden app folder of the user's own Google Drive. The page reads the phone's file and writes only its own.
const API = 'https://www.googleapis.com/drive/v3/files', UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
const PC = 'cavylife-pc.json', EDITS = 'cavylife-pc-edits.json';
const CLIENT = '925608547605-bl16h9se0044244v6pijrooets1c04j9.apps.googleusercontent.com';
let token = null, client = null, answer = null;

/** Loads Google's sign-in; rejects when it is blocked. */
export const ready = () => new Promise((ok, no) => {
  const s = document.createElement('script');
  s.src = 'https://accounts.google.com/gsi/client'; s.onerror = () => no(new Error('gsi'));
  s.onload = () => {
    client = google.accounts.oauth2.initTokenClient({ client_id: CLIENT, scope: 'https://www.googleapis.com/auth/drive.appdata',
      callback: (r) => (r.error ? answer.no(new Error(r.error)) : (token = r.access_token, answer.ok())), error_callback: (e) => answer.no(new Error(e.type || 'closed')) });
    ok();
  };
  document.head.append(s);
});
/** Must be called from a click: Google opens a window. */
export const signIn = (again) => new Promise((ok, no) => { answer = { ok, no }; client.requestAccessToken(again ? { prompt: '' } : {}); });
export function signOut() { if (token) google.accounts.oauth2.revoke(token); token = null; }

async function call(url, o = {}) {
  const r = await fetch(url, { ...o, cache: 'no-store', headers: { ...o.headers, Authorization: 'Bearer ' + token } });
  if (r.ok) return r;
  const e = new Error(`Drive ${r.status}`); e.status = r.status; throw e;
}
let ids = {};
/** name -> { id, version } of every file in the folder. */
async function list() {
  const out = {}; let page = '';
  do {
    const r = await (await call(`${API}?spaces=appDataFolder&pageSize=1000&fields=nextPageToken,files(id,name,version)${page && '&pageToken=' + encodeURIComponent(page)}`)).json();
    for (const f of r.files || []) out[f.name] = f;
    page = r.nextPageToken || '';
  } while (page);
  return (ids = out);
}
const read = async (f) => (await call(`${API}/${f.id}?alt=media`)).json();

let last = null;
/** The phone's file: null when there is none, undefined when it is the one already read. */
export async function phoneFile(always) {
  const f = (await list())[PC];
  if (!f) { last = null; return null; }
  if (!always && f.version === last) return undefined;
  const o = await read(f); last = f.version; return o;
}
export async function readEdits() { const f = (await list())[EDITS]; return f ? read(f) : null; }
export async function writeEdits(o) {
  const body = JSON.stringify(o), f = ids[EDITS];
  if (f) { await call(`${UPLOAD}/${f.id}?uploadType=media`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body }); return; }
  const b = 'cavylife' + Math.random().toString(36).slice(2);
  await call(`${UPLOAD}?uploadType=multipart`, { method: 'POST', headers: { 'Content-Type': `multipart/related; boundary=${b}` },
    body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ name: EDITS, parents: ['appDataFolder'] })}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--` });
}
const photos = {};
export const photo = (name) => (photos[name] ??= (async () => URL.createObjectURL(await (await call(`${API}/${ids['note-' + name].id}?alt=media`)).blob()))());
