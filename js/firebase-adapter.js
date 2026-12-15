/* =========================================================
   firebase-adapter.js — เชื่อมเว็บกับ Firebase และ Google Drive
   ไฟล์นี้สร้าง window.claude.use(...) ให้หน้าเว็บอื่น ๆ ใช้ได้เหมือนเดิม:
     use('db')     -> Cloud Firestore
     use('user')   -> Firebase Authentication (ล็อกอินด้วย Google)
     use('assets') -> ย่อรูปแล้วเก็บเป็นข้อมูลในฐานข้อมูล (ไม่ต้องใช้ Firebase Storage)
     use('mcp')    -> Google Drive API (อัปโหลด แชร์ ย้ายไปถังขยะ)
   ========================================================= */
(() => {
const CFG = window.FIREBASE_CONFIG || {};
const ready = !!(CFG.apiKey && CFG.projectId && !/ใส่ค่า/.test(CFG.apiKey + CFG.projectId) && window.firebase);
const FB = window.FB = { ready, user: null };
if (!ready) { window.claude = { use: async () => null }; return; }

firebase.initializeApp(CFG);
const auth = firebase.auth();
const fs = firebase.firestore();
try { fs.settings({ ignoreUndefinedProperties: true }); } catch {}
const ADMINS = (window.ADMIN_EMAILS || []).map(e => String(e).toLowerCase());
const isAdmin = u => !!u && u.emailVerified !== false && ADMINS.includes(String(u.email || '').toLowerCase());

/* ---------- ล็อกอิน ---------- */
let first = true, resolveUser;
const userReady = new Promise(r => resolveUser = r);
auth.onAuthStateChanged(u => {
  FB.user = u;
  if (first) { first = false; resolveUser(u); }
  else location.reload();                       // เปลี่ยนบัญชีแล้วโหลดหน้าใหม่ให้สิทธิ์ถูกต้อง
});
const provider = new firebase.auth.GoogleAuthProvider();
provider.setCustomParameters({ prompt: 'select_account' });
const LOGIN_CLIENT_ID = window.GOOGLE_CLIENT_ID && !/ใส่ค่า/.test(window.GOOGLE_CLIENT_ID) ? window.GOOGLE_CLIENT_ID : '';
/* ล็อกอินผ่าน Google Identity Services บนหน้าเว็บนี้โดยตรง แล้วส่งสิทธิ์ให้ Firebase
   (ไม่ผ่านโดเมน firebaseapp.com ซึ่งเบราว์เซอร์รุ่นใหม่มักบล็อก) */
FB.signIn = () => {
  if (LOGIN_CLIENT_ID && window.google?.accounts?.oauth2) {
    return new Promise((res, rej) => {
      const tc = google.accounts.oauth2.initTokenClient({
        client_id: LOGIN_CLIENT_ID, scope: 'openid email profile', prompt: 'select_account',
        callback: r => {
          if (r.error) return rej(Object.assign(new Error(r.error_description || r.error), { code: r.error }));
          auth.signInWithCredential(firebase.auth.GoogleAuthProvider.credential(null, r.access_token)).then(res, rej);
        },
        error_callback: e => { if (e?.type === 'popup_closed') res(); else rej(Object.assign(new Error(e?.message || e?.type || 'popup'), { code: e?.type })); }
      });
      tc.requestAccessToken();
    });
  }
  return auth.signInWithPopup(provider).catch(e => {   // สำรอง: ถ้าระบบของ Google ยังโหลดไม่เสร็จ
    if (e && e.code === 'auth/popup-closed-by-user') return;
    throw e;
  });
};
FB.signOut = () => auth.signOut();
FB.isAdmin = () => isAdmin(FB.user);
FB.userReady = userReady;

/* ---------- ฐานข้อมูล ---------- */
const db = { doc: p => fs.doc(p), collection: p => fs.collection(p) };

/* ---------- ผู้ใช้ ---------- */
const user = {
  canEdit: async () => isAdmin(await userReady),
  isOwner: async () => isAdmin(await userReady),
  id: async () => (await userReady)?.uid || null,
  can: async () => null,
  me: async () => { const u = await userReady; return u ? { id: u.uid, name: u.displayName || '', email: u.email || '' } : null; }
};

/* ---------- รูป: ย่อแล้วเก็บเป็น data URL ในเอกสาร ---------- */
const toDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(b); });
const assets = {
  async upload(blob) {
    const url = await toDataURL(blob);
    if (url.length > 700000) throw Object.assign(new Error('รูปใหญ่เกินไป ลองใช้รูปที่เล็กลง'), { code: 'too_large' });
    return { id: url, url, sizeBytes: blob.size, contentType: blob.type };
  },
  async list() { return { assets: [], usage: {} }; },
  async delete() {}
};

/* ---------- Google Drive ---------- */
const err = (code, message) => Object.assign(new Error(message || code), { code });
const CLIENT_ID = window.GOOGLE_CLIENT_ID && !/ใส่ค่า/.test(window.GOOGLE_CLIENT_ID) ? window.GOOGLE_CLIENT_ID : '';
const SCOPE = 'https://www.googleapis.com/auth/drive.file';
let token = '', exp = 0, tokenClient = null, pending = null;
function getToken() {
  if (token && Date.now() < exp - 60000) return Promise.resolve(token);
  if (!CLIENT_ID) return Promise.reject(err('server_not_connected', 'ยังไม่ได้ตั้งค่า GOOGLE_CLIENT_ID ใน js/firebase-config.js'));
  if (!window.google?.accounts?.oauth2) return Promise.reject(err('server_unavailable', 'ยังโหลดระบบของ Google ไม่เสร็จ ลองใหม่อีกครั้ง'));
  if (pending) return pending;
  pending = new Promise((res, rej) => {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: SCOPE, hint: FB.user?.email || undefined,
      callback: r => { pending = null; if (r.error) return rej(err('approval_required', r.error)); token = r.access_token; exp = Date.now() + (r.expires_in || 3600) * 1000; res(token); },
      error_callback: e => { pending = null; rej(err('approval_required', e?.type || 'popup')); }
    });
    tokenClient.requestAccessToken();
  });
  return pending;
}
FB.connectDrive = getToken;                      // เรียกจากปุ่ม เพื่อขออนุญาตล่วงหน้า
FB.driveConnected = () => !!token && Date.now() < exp - 60000;
async function raw(url, opt = {}) {
  const t = await getToken();
  const r = await fetch(url, { ...opt, headers: { ...(opt.headers || {}), Authorization: 'Bearer ' + t } });
  if (r.status === 401) { token = ''; throw err('needs_reauth', 'สิทธิ์ Google Drive หมดอายุ'); }
  if (!r.ok) { let m = r.statusText; try { m = (await r.json()).error?.message || m; } catch {} throw err('tool_error', m); }
  return r;
}
async function api(url, opt = {}) { const r = await raw(url, opt); return r.status === 204 ? {} : r.json(); }
const b64ToBlob = (b64, type) => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type }); };
async function createFile(input) {
  const meta = { name: input.title || 'ไฟล์' };
  if (input.parentId) meta.parents = [input.parentId];
  const FIELDS = 'fields=id,name,webViewLink';
  if (input.contentMimeType === 'application/vnd.google-apps.folder' && input.base64Content == null && input.textContent == null) {
    meta.mimeType = input.contentMimeType;
    const f = await api('https://www.googleapis.com/drive/v3/files?' + FIELDS, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(meta) });
    return { id: f.id, title: f.name, viewUrl: f.webViewLink };
  }
  const type = input.contentMimeType || 'application/octet-stream';
  let media;
  if (input.textContent != null) {
    media = new Blob([input.textContent], { type });
    if (type === 'text/csv' && !input.disableConversionToGoogleType) meta.mimeType = 'application/vnd.google-apps.spreadsheet';
  } else if (input.base64Content && input.base64Content.$file) media = input.base64Content.$file.data instanceof Blob ? input.base64Content.$file.data : new Blob([input.base64Content.$file.data], { type });
  else if (typeof input.base64Content === 'string') media = b64ToBlob(input.base64Content, type);
  else throw err('bad_request', 'ไม่มีเนื้อไฟล์');
  if (media.size > 5 * 1024 * 1024) {           // ไฟล์ใหญ่: อัปโหลดแบบ resumable
    const init = await raw('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&' + FIELDS, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type }, body: JSON.stringify(meta) });
    const loc = init.headers.get('Location');
    if (!loc) throw err('tool_error', 'Drive ไม่ส่งที่อยู่สำหรับอัปโหลดกลับมา');
    const f = await api(loc, { method: 'PUT', headers: { 'Content-Type': type }, body: media });
    return { id: f.id, title: f.name, viewUrl: f.webViewLink };
  }
  const boundary = 'b' + Math.random().toString(36).slice(2);
  const body = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n`,
    `--${boundary}\r\nContent-Type: ${type}\r\n\r\n`, media, `\r\n--${boundary}--`]);
  const f = await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&' + FIELDS, { method: 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + boundary }, body });
  return { id: f.id, title: f.name, viewUrl: f.webViewLink };
}
const TOOLS = {
  create_file: createFile,
  async share_file(i) {
    await api(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(i.fileId)}/permissions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'anyone', role: i.role || 'reader' }) });
    const f = await api(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(i.fileId)}?fields=webViewLink`);
    return { shareableLink: f.webViewLink };
  },
  async trash_file(i) {
    await api(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(i.fileId)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: true }) });
    return {};
  }
};
const mcp = {
  async listTools() { return { fileArgs: true, servers: CLIENT_ID ? [{ server: 'Google Drive', authStatus: 'connected', tools: Object.keys(TOOLS).map(name => ({ name, description: '' })) }] : [] }; },
  async callTool(server, tool, input) {
    if (server !== 'Google Drive' || !TOOLS[tool]) throw err('not_in_manifest', 'ใช้คำสั่งนี้ไม่ได้');
    const payload = await TOOLS[tool](input || {});
    return { content: [], payload };
  }
};

window.claude = { use: async n => ({ db, user, assets, mcp })[n] || null };
})();
