// Lapisan data. Dua mod dengan fungsi yang sama: Supabase (sebenar) dan pelayar (cubaan).
(function () {
  const C = window.IW_CONFIG || {}, remote = !!(C.url && C.key), base = (C.url || "").replace(/\/+$/, "");
  const mem = {};
  const ls = {
    get(k, d) { try { const v = localStorage.getItem("iw_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { mem[k] = v; try { localStorage.setItem("iw_" + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { delete mem[k]; try { localStorage.removeItem("iw_" + k); } catch (e) {} }
  };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const day = t => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur", year: "numeric", month: "2-digit", day: "2-digit" }).format(t);
  const lastDays = n => Array.from({ length: n }, (_, i) => day(Date.now() - (n - 1 - i) * 864e5));

  /* ---------- Supabase ---------- */
  const errMsg = async r => {
    let j = {}; try { j = await r.json(); } catch (e) {}
    const m = j.msg || j.message || j.error_description || "";
    if (/invalid login/i.test(m)) return "E-mel atau kata laluan salah.";
    if (/email not confirmed/i.test(m)) return "E-mel belum disahkan. Sahkan pengguna itu dalam Supabase.";
    if (r.status === 401 || r.status === 403) return "Akaun ini tiada kebenaran, atau sesi sudah tamat. Log masuk semula.";
    return m || "Pelayan tidak menjawab (kod " + r.status + "). Cuba lagi.";
  };
  async function token() {
    const s = ls.get("session"); if (!s) return null;
    if (s.exp > Date.now() + 60e3) return s.at;
    const r = await fetch(base + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: s.rt }) });
    if (!r.ok) { if (r.status < 500) ls.del("session"); return null; }
    return keep(await r.json());
  }
  let refreshing = null;
  const getToken = () => refreshing || (refreshing = token().finally(() => { refreshing = null; }));
  function keep(j) { ls.set("session", { at: j.access_token, rt: j.refresh_token, exp: Date.now() + j.expires_in * 1000 }); return j.access_token; }
  async function api(path, o = {}) {
    const h = { apikey: C.key, "Content-Type": "application/json", ...(o.headers || {}) };
    if (o.auth) { const t = await getToken(); if (!t) throw new Error("Sesi sudah tamat. Log masuk semula."); h.Authorization = "Bearer " + t; }
    const r = await fetch(base + "/rest/v1/" + path, { method: o.method || "GET", headers: h, body: o.body ? JSON.stringify(o.body) : undefined, keepalive: !!o.keepalive, signal: o.signal });
    if (!r.ok) throw new Error(await errMsg(r));
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  const toRow = (a, sort) => { const { id, published, sort: s, vids, pos, created_at, ...data } = a; return { id, published: !!published, sort: sort ?? s ?? 0, data }; };
  const fromRow = r => ({ ...r.data, id: r.id, published: r.published, sort: r.sort, created_at: r.created_at });

  const R = {
    async load(admin) {
      const o = admin ? { auth: true } : { signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined };
      const [a, s, c, v, k, q, w, l, z, t, y, g, b, n] = await Promise.all([api("apps?select=*&order=sort.asc,id.asc", o), api("settings?select=data&id=eq.1", o), api("social?select=data,checked_at&id=eq.1", o).catch(() => []), api("videos?select=app_id,list,total,data", o).catch(() => []), admin ? api("link_checks?select=*", o).catch(() => []) : [], admin ? api("requests?select=*&order=votes.desc,id.asc", o).catch(() => []) : [], api("rpc/code_counts", { ...o, method: "POST", body: {} }).catch(() => []), admin ? api("video_links?select=*&order=id.desc", o).catch(() => []) : [], admin ? [] : api("rpc/app_rank", { ...o, method: "POST", body: {} }).catch(() => []), api("questions?select=id,app_id,body,answer,status,created_at" + (admin ? "&order=id.desc" : "&status=eq.tunjuk&order=id.asc&limit=400"), o).catch(() => []), api("stories?select=id,app_id,caption,teks,created_at,expires_at" + (admin ? ",thumb" : "") + "&order=id.asc&limit=20", o).catch(() => []), api("collections?select=id,sort,published,data&order=sort.asc,id.asc", o).catch(() => []), admin ? api("story_replies?select=id,story_id,about,body,seen,created_at&order=id.desc&limit=500", o).catch(() => []) : [], admin ? api("icon_checks?select=*", o).catch(() => []) : []]);
      const vids = new Map(v.map(x => [x.app_id, x]));
      const join = x => { const w = vids.get(x.id); return w && w.list === IW.listId(x.playlist) ? { ...x, vids: { total: w.total, data: w.data } } : x; };
      return { icons: Object.fromEntries(n.map(x => [x.id, x])), links: Object.fromEntries(k.map(x => [x.app_id, x])), requests: q, works: Object.fromEntries((w || []).map(x => [x.app, x])), vlinks: l, hot: z || [], questions: t || [], stories: y || [], replies: b || [], collections: (g || []).map(x => ({ ...x.data, id: x.id, sort: x.sort, published: x.published })), apps: a.map(fromRow).map(join), settings: { ...IW_SEED.settings, ...(s[0] ? s[0].data : {}) }, social: c[0] ? { ...c[0].data, at: c[0].checked_at } : {} };
    },
    async social() { const c = await api("social?select=youtube:data->youtube,tiktok:data->tiktok,at:checked_at&id=eq.1"); return c[0]; },
    async saveApp(a) { await api("apps", { method: "POST", auth: true, headers: { Prefer: "resolution=merge-duplicates" }, body: toRow(a) }); },
    async saveCollections(l) { await api("collections", { method: "POST", auth: true, headers: { Prefer: "resolution=merge-duplicates" }, body: l.map((k, i) => { const { id, sort, published, ...data } = k; return { id, sort: i, published: !!published, data }; }) }); },
    async removeCollection(id) { await api("collections?id=eq." + encodeURIComponent(id), { method: "DELETE", auth: true }); },
    titles: () => api("videos?select=app_id,list,titles"),
    requests: () => api("requests?select=id,name,votes&status=eq.tunjuk&order=votes.desc,id.asc&limit=12"),
    requestApp: (name, visitor) => api("rpc/request_app", { method: "POST", body: { app_name: name, visitor } }),
    voteApp: (id, visitor) => api("rpc/vote_app", { method: "POST", body: { rid: id, visitor } }),
    voteCode: (id, visitor, ok) => api("rpc/vote_code", { method: "POST", body: { aid: id, visitor, worked: ok } }),
    async clearVotes(id) { await api("code_votes?app_id=eq." + encodeURIComponent(id), { method: "DELETE", auth: true }); },
    async addLink(x) { return (await api("video_links", { method: "POST", auth: true, headers: { Prefer: "return=representation" }, body: x }))[0]; },
    async removeLink(id) { await api("video_links?id=eq." + id, { method: "DELETE", auth: true }); },
    backups: () => api("backups?select=id,at,note,apps&order=at.desc&limit=6", { auth: true }),
    backup: () => api("rpc/admin_backup", { method: "POST", auth: true, body: {} }),
    async backupData(id) { return (await api("backups?select=at,note,data&id=eq." + id, { auth: true }))[0]; },
    restore: id => api("rpc/restore_backup", { method: "POST", auth: true, body: { bid: id } }),
    async storyImg(id) { const r = await api("stories?select=img&id=eq." + id, ls.get("session") ? { auth: true } : {}).catch(() => api("stories?select=img&id=eq." + id)); return r[0] ? r[0].img : ""; },
    async addStory(x) { return (await api("stories?select=id,app_id,caption,teks,created_at,expires_at,thumb", { method: "POST", auth: true, headers: { Prefer: "return=representation" }, body: x }))[0]; },
    async removeStory(id) { await api("stories?id=eq." + id, { method: "DELETE", auth: true }); },
    storySeen: (id, visitor) => api("rpc/story_seen", { method: "POST", body: { sid: id, visitor } }),
    async storyCounts() { return Object.fromEntries((await api("rpc/story_counts", { method: "POST", auth: true, body: {} })).map(x => [x.id, x.n])); },
    likeStory: (id, on, visitor) => api("rpc/like_story", { method: "POST", body: { sid: id, liked: on, visitor } }),
    async storyLikes() { return Object.fromEntries((await api("rpc/story_like_counts", { method: "POST", auth: true, body: {} })).map(x => [x.id, x.n])); },
    replyStory: (id, reply, visitor) => api("rpc/reply_story", { method: "POST", body: { sid: id, reply, visitor } }),
    async seeReplies() { await api("story_replies?seen=is.false", { method: "PATCH", auth: true, body: { seen: true } }); },
    async removeReply(id) { await api("story_replies?id=eq." + id, { method: "DELETE", auth: true }); },
    askApp: (id, question, visitor) => api("rpc/ask_question", { method: "POST", body: { aid: id, question, visitor } }),
    async saveQuestion(q) { const { id, app_id, ...x } = q; return (await api(id ? "questions?id=eq." + id + "&select=id" : "questions?select=id", { method: id ? "PATCH" : "POST", auth: true, headers: { Prefer: "return=representation" }, body: id ? x : { app_id, ...x } }))[0]; },
    async removeQuestion(id) { await api("questions?id=eq." + id, { method: "DELETE", auth: true }); },
    async setRequest(id, status) { await api("requests?id=eq." + id, { method: "PATCH", auth: true, body: { status } }); },
    async removeRequest(id) { await api("requests?id=eq." + id, { method: "DELETE", auth: true }); },
    async checkLinks() {
      const t = await getToken(); if (!t) throw new Error("Sesi sudah tamat. Log masuk semula.");
      const r = await fetch(base + "/functions/v1/semak-link", { method: "POST", headers: { apikey: C.key, Authorization: "Bearer " + t } }); if (!r.ok) throw new Error("Semakan link gagal. Cuba lagi sebentar.");
      return Object.fromEntries((await api("link_checks?select=*", { auth: true })).map(x => [x.app_id, x]));
    },
    // Logo app dari App Store atau Google Play, dibaca oleh pelayan kerana pelayar tidak dibenarkan
    async appLogo(url) {
      const t = await getToken(); if (!t) throw new Error("Sesi sudah tamat. Log masuk semula.");
      const r = await fetch(base + "/functions/v1/logo-app", { method: "POST", headers: { apikey: C.key, Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ url }) }), j = await r.json().catch(() => ({}));
      if (!r.ok || !j.image) throw new Error(j.error || "Logo tidak dapat diambil. Cuba lagi sebentar."); return j;
    },
    // Minta pelayan baca playlist sekarang, tanpa tunggu jadual
    async syncVideos() {
      const t = await getToken(); if (!t) return;
      await fetch(base + "/functions/v1/video-playlist", { method: "POST", headers: { apikey: C.key, Authorization: "Bearer " + t } });
    },
    async removeApp(id) {
      const r = await api("apps?id=eq." + encodeURIComponent(id), { method: "DELETE", auth: true, headers: { Prefer: "return=representation" } });
      if (!r || !r.length) throw new Error("App tidak dapat dibuang. Log masuk semula dan cuba lagi.");
    },
    async reorder(list) { await api("apps", { method: "POST", auth: true, headers: { Prefer: "resolution=merge-duplicates" }, body: list.map((a, i) => toRow(a, i)) }); },
    async saveSettings(d) { await api("settings", { method: "POST", auth: true, headers: { Prefer: "resolution=merge-duplicates" }, body: { id: 1, data: d } }); },
    send(e) { return api("rpc/track", { method: "POST", keepalive: true, body: { e } }); },
    stats: n => api("rpc/stats", { method: "POST", auth: true, body: { days: n } }),
    async login(email, password) {
      const r = await fetch(base + "/auth/v1/token?grant_type=password", { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (!r.ok) throw new Error(await errMsg(r));
      keep(await r.json());
      let ok; try { ok = await api("rpc/is_admin", { method: "POST", auth: true, body: {} }); } catch (e) { ls.del("session"); throw e; }
      if (!ok) { ls.del("session"); throw new Error("Akaun ini bukan admin laman ini."); }
    },
    logout() { ls.del("session"); },
    loggedIn: () => !!ls.get("session")
  };

  /* ---------- Mod cubaan ---------- */
  const db = () => ls.get("demo") || JSON.parse(JSON.stringify(IW_SEED));
  const put = d => { if (!ls.set("demo", d)) throw new Error("Storan pelayar penuh atau disekat. Cuba logo yang lebih kecil."); };
  const L = {
    async load(admin) { const d = db(); d.settings = { ...IW_SEED.settings, ...d.settings }; if (!admin) d.apps = d.apps.filter(a => a.published); d.links = IW_SEED.links || {}; d.requests = ls.get("req") || []; d.works = ls.get("works") || IW_SEED.works || {}; d.vlinks = ls.get("vl") || IW_SEED.vlinks || []; d.social = IW_SEED.social; d.hot = IW_SEED.hot || []; d.stories = ls.get("cerita") || IW_SEED.stories || []; d.replies = admin ? ls.get("balas") || IW_SEED.replies || [] : []; d.collections = (ls.get("koleksi") || JSON.parse(JSON.stringify(IW_SEED.collections || []))).filter(k => admin || k.published); d.questions = (ls.get("soal") || IW_SEED.questions || []).filter(q => admin || q.status === "tunjuk"); const V = IW_SEED.videos || {}; d.apps = d.apps.map(a => V[a.id] && a.playlist ? { ...a, vids: V[a.id] } : a); return d; },
    async saveCollections(l) { const o = ls.get("koleksi") || JSON.parse(JSON.stringify(IW_SEED.collections || [])), m = new Map(l.map(k => [k.id, k])); const n = [...l, ...o.filter(k => !m.has(k.id))]; if (!ls.set("koleksi", n)) throw new Error("Storan pelayar penuh. Cuba logo yang lebih kecil."); },
    async removeCollection(id) { ls.set("koleksi", (ls.get("koleksi") || IW_SEED.collections || []).filter(k => k.id !== id)); },
    async syncVideos() {},
    async titles() { return Object.entries(IW_SEED.videos || {}).map(([app_id, v]) => ({ app_id, titles: v.data })); },
    async requests() { return (ls.get("req") || []).filter(r => r.status === "tunjuk").sort((a, b) => b.votes - a.votes); },
    async requestApp(name) { const l = ls.get("req") || [], q = l.find(r => r.name.toLowerCase() === name.toLowerCase()); if (q) q.votes++; else l.push({ id: Date.now(), name, votes: 1, status: "menunggu" }); ls.set("req", l); return { state: q ? q.status : "menunggu" }; },
    async voteApp(id) { const l = ls.get("req") || [], q = l.find(r => r.id === id); if (!q) return null; q.votes++; ls.set("req", l); return q.votes; },
    async voteCode(id, v, ok) { const w = ls.get("works") || IW_SEED.works || {}, x = w[id] || (w[id] = { yes: 0, yes14: 0, no14: 0 }), old = (ls.get("kod") || {})[id]; if (old) old.ok ? (x.yes--, x.yes14--) : x.no14--; ok ? (x.yes++, x.yes14++) : x.no14++; ls.set("works", w); return x.yes; },
    async clearVotes(id) { const w = ls.get("works") || IW_SEED.works || {}; delete w[id]; ls.set("works", w); },
    async addLink(x) { const l = ls.get("vl") || IW_SEED.vlinks || [], id = Math.max(0, ...l.map(y => y.id)) + 1, n = { ...x, id, code: x.platform[0] + id }; ls.set("vl", [n, ...l]); return n; },
    async removeLink(id) { ls.set("vl", (ls.get("vl") || IW_SEED.vlinks || []).filter(x => x.id !== id)); },
    async backups() { return (ls.get("bak") || []).map(({ data, ...x }) => x); },
    async backup() { const d = db(), l = ls.get("bak") || []; l.unshift({ id: Date.now(), at: new Date().toISOString(), note: "Manual", apps: d.apps.length, data: { apps: d.apps, settings: d.settings } }); if (!ls.set("bak", l.slice(0, 2))) ls.del("bak"); },
    async backupData(id) { return (ls.get("bak") || []).find(x => x.id === id); },
    async restore(id) { const b = await this.backupData(id), d = db(); put({ ...d, ...b.data }); return b.apps; },
    async storyImg(id) { const x = (ls.get("cerita") || IW_SEED.stories || []).find(y => y.id === id); return x ? x.img : ""; },
    async addStory(x) { const l = ls.get("cerita") || IW_SEED.stories || [], n = { ...x, id: Date.now(), created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 864e5).toISOString() }; if (!ls.set("cerita", [...l, n])) throw new Error("Storan pelayar penuh. Buang story lama dahulu."); return n; },
    async removeStory(id) { ls.set("cerita", (ls.get("cerita") || IW_SEED.stories || []).filter(x => x.id !== id)); },
    async storySeen() {}, async storyCounts() { return Object.fromEntries((IW_SEED.stories || []).map((x, i) => [x.id, 41 - i * 9])); },
    async likeStory(id, on) { const l = ls.get("suka_n") || {}; l[id] = on ? 1 : 0; ls.set("suka_n", l); },
    async storyLikes() { const l = ls.get("suka_n") || {}; return Object.fromEntries((ls.get("cerita") || IW_SEED.stories || []).map((x, i) => [x.id, (x.id < 100 ? 17 - i * 4 : 0) + (l[x.id] || 0)])); },
    async replyStory(id, body) { const l = ls.get("balas") || IW_SEED.replies || [], x = (ls.get("cerita") || IW_SEED.stories || []).find(y => y.id === id) || {}; if (/https?:|www\.|@/.test(body)) return { state: "link" }; if (/\d{8,}/.test(body.replace(/[\s-]/g, ""))) return { state: "nombor" }; ls.set("balas", [{ id: Date.now(), story_id: id, about: x.caption || "Story", body, seen: false, created_at: new Date().toISOString() }, ...l]); return { state: "ok" }; },
    async seeReplies() { ls.set("balas", (ls.get("balas") || IW_SEED.replies || []).map(x => ({ ...x, seen: true }))); },
    async removeReply(id) { ls.set("balas", (ls.get("balas") || IW_SEED.replies || []).filter(x => x.id !== id)); },
    async askApp(id, body) { const l = ls.get("soal") || IW_SEED.questions || [], n = { id: Date.now(), app_id: id, body, answer: "", status: "menunggu", created_at: new Date().toISOString() }; if (/https?:|www\.|@/.test(body)) return { state: "link" }; if (/\d{8,}/.test(body.replace(/[\s-]/g, ""))) return { state: "nombor" }; if (body.length < 5) return { state: "salah" }; ls.set("soal", [n, ...l]); return { state: "ok", id: n.id }; },
    async saveQuestion(q) { const l = ls.get("soal") || IW_SEED.questions || [], o = l.find(x => x.id === q.id); if (o) Object.assign(o, q); else l.unshift(q = { ...q, id: Date.now(), created_at: new Date().toISOString() }); ls.set("soal", l); return q; },
    async removeQuestion(id) { ls.set("soal", (ls.get("soal") || IW_SEED.questions || []).filter(x => x.id !== id)); },
    async setRequest(id, status) { const l = ls.get("req") || []; l.find(r => r.id === id).status = status; ls.set("req", l); },
    async removeRequest(id) { ls.set("req", (ls.get("req") || []).filter(r => r.id !== id)); },
    async checkLinks() { return IW_SEED.links || {}; },
    // Mod cubaan tiada pelayan: hanya app yang logonya sudah ada dalam data contoh
    async appLogo(url) {
      const d = db(), k = IW.store(url), a = k && [...d.apps, ...(d.collections || IW_SEED.collections || []).flatMap(x => x.items)].find(x => x.icon && [x.link, x.link_ios].some(l => IW.store(l) === k));
      await new Promise(r => setTimeout(r, 700)); const img = a ? a.icon : (IW_SEED.logos || {})[k]; if (!img) throw new Error("Mod cubaan hanya ada logo beberapa app. Di laman sebenar, semua app boleh."); return { image: img, from: /^\d/.test(k) ? "App Store" : "Google Play" };
    },
    async social() { return null; },
    async saveApp(a) { const d = db(), i = d.apps.findIndex(x => x.id === a.id); i < 0 ? d.apps.push(a) : (d.apps[i] = a); put(d); },
    async removeApp(id) { const d = db(); d.apps = d.apps.filter(a => a.id !== id); put(d); },
    async reorder(list) { const d = db(); d.apps = list; put(d); },
    async saveSettings(s) { const d = db(); d.settings = s; put(d); },
    async send(e) { const v = ls.get("events", []); v.push({ ...e, t: Date.now() }); ls.set("events", v.slice(-5000)); },
    async stats(n) {
      const ds = lastDays(2 * n), cur = new Set(ds.slice(n)), prev = new Set(ds.slice(0, n)), g = {}, vis = new Set(); let prev_clicks = 0;
      for (const e of ls.get("events", [])) {
        const d = day(e.t);
        if (prev.has(d) && e.action !== "view") prev_clicks++;
        if (!cur.has(d)) continue;
        vis.add(e.visitor);
        const k = [d, e.action, e.app, e.place, e.source, e.device, e.via].join("|");
        (g[k] = g[k] || { d, action: e.action, app: e.app, place: e.place, source: e.source, device: e.device, via: e.via, country: null, n: 0 }).n++;
      }
      return { rows: Object.values(g), visitors: vis.size, prev_clicks };
    },
    async login() {}, logout() {}, loggedIn: () => true
  };
  const S = remote ? R : L;

  /* ---------- Link pendek: /luno membuka tiket Luno, /luno/t3 turut mengira klik daripada video t3 ---------- */
  const CODE = /^[ytl]\d{1,6}$/;
  function route() {
    const p = remote ? location.pathname : new URLSearchParams(location.search).get("p") || "";
    let s = []; try { s = decodeURIComponent(p).toLowerCase().split("/").filter(x => x && !/\.html?$/.test(x)); } catch (e) {}
    const via = s.find(x => CODE.test(x)); if (via) try { sessionStorage.setItem("iw_via", via); } catch (e) {}
    return { app: s.find(x => !CODE.test(x)) || "", via };
  }
  const via = () => { try { return sessionStorage.getItem("iw_via"); } catch (e) { return null; } };

  /* ---------- Pengesanan klik ---------- */
  function source() {
    let s = null; try { s = sessionStorage.getItem("iw_src"); } catch (e) {}
    const q = new URLSearchParams(location.search).get("dari");
    if (s && !q) return s;
    const ref = document.referrer, ua = navigator.userAgent;
    let host = ""; try { host = new URL(ref).hostname; } catch (e) {}
    const known = { yt: "youtube", youtube: "youtube", tt: "tiktok", tiktok: "tiktok", ig: "instagram", instagram: "instagram", fb: "facebook", facebook: "facebook", threads: "threads", tg: "telegram", telegram: "telegram", wa: "whatsapp", whatsapp: "whatsapp" };
    const at = d => host === d || host.endsWith("." + d);
    s = (q && known[q.toLowerCase()]) ||
      (at("youtube.com") || at("youtu.be") ? "youtube" : at("tiktok.com") || /musical_ly|BytedanceWebview|trill_/i.test(ua) ? "tiktok" :
       at("instagram.com") || /Instagram/.test(ua) ? "instagram" : at("facebook.com") || /FBAN|FBAV/.test(ua) ? "facebook" :
       at("threads.net") || at("threads.com") ? "threads" : at("t.me") || at("telegram.org") ? "telegram" :
       /(^|\.)(google|bing|duckduckgo|yahoo)\./.test(host) ? "carian" : host && host !== location.hostname ? "laman lain" : { y: "youtube", t: "tiktok" }[(via() || "")[0]] || "terus");
    try { sessionStorage.setItem("iw_src", s); } catch (e) {}
    return s;
  }
  const visitor = () => { let v = ls.get("visitor"); if (!v) { v = uid(); ls.set("visitor", v); } return v; };
  function track(action, app, place) {
    if (remote && R.loggedIn()) return;            // klik admin sendiri tidak dikira
    const ua = navigator.userAgent;
    const device = IW.ios ? "iPhone / iPad" : /Android/.test(ua) ? "Android" : "Komputer";
    S.send({ action, app: app || null, place: place || null, source: source(), device, visitor: visitor(), via: via() }).catch(() => {});
  }

  window.IW = {
    ...S, remote, track, visitor, lastDays, ls, route, CODE,
    home: remote ? location.origin : "https://imranwafi.my",
    slug: a => a.slug || a.id,
    short: (a, code) => IW.home + (a ? "/" + IW.slug(a) : "") + (code ? "/" + code : ""),
    // Kod mungkin gagal: sekurang-kurangnya 3 "Tidak" dalam 14 hari dan melebihi "Ya"
    failing: w => !!w && +w.no14 >= 3 && +w.no14 > +w.yes14,
    async loadPublic() {
      if (!remote) return S.load();
      try { const d = await R.load(); ls.set("cache", d); return d; }
      catch (e) { const c = ls.get("cache"); if (c) return c; return { settings: IW_SEED.settings, apps: [], failed: true }; }
    },
    esc: s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])),
    url: u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch (e) { return ""; } },
    // iPhone dan iPad guna link App Store jika ada, peranti lain guna link biasa
    ios: /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
    link: a => (IW.ios && IW.url(a.link_ios)) || IW.url(a.link) || IW.url(a.link_ios),
    // ID playlist daripada link YouTube
    listId: u => { const m = /[?&]list=([\w-]{10,64})/.exec(u || "") || /^((?:PL|UU|FL|OL)[\w-]{8,64})$/.exec((u || "").trim()); return m ? m[1] : ""; },
    img: s => (/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s || "") ? s : IW.url(s)),
    // ID app dalam link kedai: nombor untuk App Store, nama pakej untuk Google Play. Kosong jika bukan link kedai.
    store: u => { const m = /^https?:\/\/(?:apps|itunes)\.apple\.com\/.*\/id(\d+)/i.exec(u || "") || /^https?:\/\/play\.google\.com\/store\/apps\/details\?(?:.*&)?id=([\w.]+)/i.exec(u || ""); return m ? m[1] : ""; },
    hex: c => (/^#[0-9a-f]{6}$/i.test(c || "") ? c : "#FFC93C"),
    // Warna app yang hampir sama dengan latar dicerahkan supaya tiket tidak hilang
    tint(c) {
      c = IW.hex(c); const v = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), p = v(c), g = v(document.documentElement.dataset.theme === "gelap" ? "#061C38" : "#E9F1F4");
      if (Math.hypot(p[0] - g[0], p[1] - g[1], p[2] - g[2]) > 95) return c;
      const [r, y, b] = p.map(x => x / 255), hi = Math.max(r, y, b), lo = Math.min(r, y, b), d = hi - lo, l = (hi + lo) / 2;
      const h = !d ? 0 : hi === r ? ((y - b) / d + 6) % 6 : hi === y ? (b - r) / d + 2 : (r - y) / d + 4, sat = d ? Math.min(.85, d / (1 - Math.abs(2 * l - 1))) : 0;
      const L = l < .5 ? .64 : .4, f = n => { const k = (n + h * 2) % 12; return Math.round(255 * (L - sat * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0"); };
      return "#" + f(0) + f(8) + f(4);
    },
    ink(c) {  // pilih warna teks yang paling jelas di atas warna app
      const L = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
      const l = L(IW.hex(c)), d = L("#06234A"); return 1.05 / (l + .05) > (l + .05) / (d + .05) ? "#FFFFFF" : "#06234A";
    },
    logo: a => { const i = IW.img(a.icon); return i ? `<img class="logo" src="${IW.esc(i)}" alt="" width="56" height="56">` : `<span class="logo" aria-hidden="true">${IW.esc((a.name || "?").trim()[0].toUpperCase())}</span>`; },
    expired: a => !!a.expires && a.expires < day(Date.now()),
    // Baki hari promosi. null = tiada tarikh, 0 = tamat hari ini, negatif = sudah tamat
    left: a => (a.expires ? Math.round((Date.parse(a.expires) - Date.parse(day(Date.now()))) / 864e5) : null),
    soon(a) { const n = IW.left(a); return n !== null && n >= 0 && n <= 7 ? (n === 0 ? "Tamat hari ini" : "Tinggal " + n + " hari") : ""; },
    date: s => new Date(s + "T00:00:00").toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" })
  };
})();
