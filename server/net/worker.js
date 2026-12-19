// ============================================================================
// Online-Server des Spiels (Cloudflare Worker + Durable Objects, WebSocket mit Hibernation)
//   /lobby            → Lobby (ein Objekt): Liste der öffentlichen Räume, Push an alle Verbundenen
//   /room/<CODE>      → Raum (ein Objekt je Code): reines Relais zwischen Host und Mitspielern
//   /pdeck/…          → Öffentliche Decks (ein Objekt "pub", SQLite, HTTP statt WebSocket; js/pubdecks.js)
// Die Partie rechnet weiter der Host im Browser. Der Server leitet Nachrichten weiter (Absender setzt immer der Server),
// meldet Kommen/Gehen, merkt sich den letzten vollständigen Zustand des Hosts ("snap", nur für einen Host-Wechsel –
// den bekommt nie ein anderer Spieler zu sehen) und übergibt den Raum an einen Mitspieler, wenn der Host weg ist.
// Deploy: node bin/cfdeploy.js (oder npx wrangler deploy in server/net)
// ============================================================================
import { DurableObject } from 'cloudflare:workers';
import profanity from '../../js/profanity.js';                 // gleicher Schimpfwort-Filter wie im Spiel (CommonJS, esbuild bündelt ihn)

const HOST_GONE_MS = 15000;                     // so lange muss der Host weg sein, bevor ein Mitspieler übernehmen darf
const LOBBY_STALE_MS = 90000;                   // Lobby-Eintrag ohne Lebenszeichen verschwindet
const MAX_MSG = 900000;

export default {
    async fetch(req, env) {
        const url = new URL(req.url);
        const cors = { 'Access-Control-Allow-Origin': '*' };
        if (url.pathname === '/' || url.pathname === '/health') return new Response('wowtcg-net ok', { headers: cors });
        if (/^\/(net\/)?pdeck(\/|$)/.test(url.pathname)) return env.DECKS.get(env.DECKS.idFromName('pub')).fetch(req);
        if (req.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket erwartet', { status: 426, headers: cors });
        if (url.pathname.endsWith('/lobby')) return env.LOBBY.get(env.LOBBY.idFromName('lobby')).fetch(req);
        const m = /\/room\/([A-Z0-9]{4,8})$/.exec(url.pathname);
        if (m) return env.ROOM.get(env.ROOM.idFromName(m[1])).fetch(req);
        return new Response('nicht gefunden', { status: 404, headers: cors });
    }
};

const clean = (v, n) => String(v || '').slice(0, n);

// ---------------------------------------------------------------- Raum
export class Room extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.meta = null;                        // { code, host, hostGoneAt, created, open }
        ctx.blockConcurrencyWhile(async () => { this.meta = (await ctx.storage.get('meta')) || null; });
    }
    async saveMeta() { await this.ctx.storage.put('meta', this.meta); }
    sockets() { return this.ctx.getWebSockets().filter(ws => ws.readyState === 1); }
    att(ws) { try { return ws.deserializeAttachment() || {}; } catch (e) { return {}; } }
    online() { return this.sockets().map(ws => this.att(ws)).filter(a => a.cid); }
    isOn(cid) { return this.online().some(a => a.cid === cid); }
    send(ws, m) { try { ws.send(typeof m === 'string' ? m : JSON.stringify(m)); } catch (e) {} }
    to(cid, m) { const s = JSON.stringify(m); for (const ws of this.sockets()) if (this.att(ws).cid === cid) this.send(ws, s); }
    all(m, except) { const s = JSON.stringify(m); for (const ws of this.sockets()) if (this.att(ws).cid !== except) this.send(ws, s); }

    async fetch(req) {
        const url = new URL(req.url), code = url.pathname.split('/').pop();
        const cid = clean(url.searchParams.get('cid'), 24).replace(/[^a-z0-9]/gi, ''), name = clean(url.searchParams.get('name'), 24) || '?';
        const create = url.searchParams.get('create') === '1';
        if (!cid) return new Response('cid fehlt', { status: 400 });
        const pair = new WebSocketPair(), [client, server] = Object.values(pair);
        this.ctx.acceptWebSocket(server);
        server.serializeAttachment({ cid, name });
        // Gleiche Kennung schon verbunden (Neuverbindung, bevor die alte Leitung zu ist): alte Leitung schließen
        for (const ws of this.ctx.getWebSockets()) if (ws !== server && this.att(ws).cid === cid) { try { ws.close(4000, 'replaced'); } catch (e) {} }
        const live = this.meta && this.meta.open;
        if (create) {
            if (live && this.meta.host !== cid && this.isOn(this.meta.host)) { this.send(server, { t: 'srv:err', why: 'exists' }); server.close(4001, 'exists'); return new Response(null, { status: 101, webSocket: client }); }
            if (!live || this.meta.host !== cid) { this.meta = { code, host: cid, hostGoneAt: 0, created: Date.now(), open: true }; await this.ctx.storage.delete('snap'); }
        } else if (!live) { this.send(server, { t: 'srv:err', why: 'notfound' }); server.close(4004, 'notfound'); return new Response(null, { status: 101, webSocket: client }); }
        if (this.meta.host === cid) this.meta.hostGoneAt = 0;
        await this.saveMeta();
        const members = this.online().filter(a => a.cid !== cid).map(a => ({ cid: a.cid, name: a.name }));
        this.send(server, { t: 'srv:hello', you: cid, host: this.meta.host, hostOn: this.isOn(this.meta.host) || this.meta.host === cid, members });
        this.all({ t: 'srv:presence', cid, name, on: true }, cid);
        return new Response(null, { status: 101, webSocket: client });
    }

    async webSocketMessage(ws, raw) {
        if (typeof raw !== 'string' || raw.length > MAX_MSG) return;
        let m; try { m = JSON.parse(raw); } catch (e) { return; }
        const me = this.att(ws), cid = me.cid;
        if (!cid || !this.meta || !this.meta.open) return;
        const isHost = this.meta.host === cid;
        switch (m.t) {
            case 'srv:ping': this.send(ws, { t: 'srv:pong' }); return;
            case 'srv:snap': if (isHost && typeof m.z === 'string') await this.ctx.storage.put('snap', m.z); return;   // nur gepackter Text, bleibt im Server
            case 'srv:announce':                                                                  // Lobby-Eintrag (null = entfernen)
                if (!isHost) return;
                await this.env.LOBBY.get(this.env.LOBBY.idFromName('lobby')).update(this.meta.code, m.info && typeof m.info === 'object' ? { ...m.info, code: this.meta.code, ts: Date.now() } : null);
                return;
            case 'srv:close':
                if (!isHost) return;
                this.meta.open = false; await this.saveMeta(); await this.ctx.storage.delete('snap');
                await this.env.LOBBY.get(this.env.LOBBY.idFromName('lobby')).update(this.meta.code, null);
                this.all({ t: 'close', from: cid }, cid);
                return;
            case 'srv:claim': {                                                                   // Host ist weg: dieser Spieler übernimmt den Raum
                const gone = !this.isOn(this.meta.host) && this.meta.hostGoneAt && Date.now() - this.meta.hostGoneAt >= HOST_GONE_MS;
                if (isHost || !gone) { this.send(ws, { t: 'srv:claim-no', host: this.meta.host }); return; }
                const old = this.meta.host;
                this.meta.host = cid; this.meta.hostGoneAt = 0; await this.saveMeta();
                const snap = (await this.ctx.storage.get('snap')) || null;
                this.send(ws, { t: 'srv:host', host: cid, old, snap });
                this.all({ t: 'srv:host', host: cid, old }, cid);
                return;
            }
        }
        // Weiterleiten: an einen Spieler (to = Kennung), an den Host (to = 'host') oder an alle anderen (to = '*')
        const to = m.to === 'host' ? this.meta.host : m.to;
        m.from = cid;
        if (to && to !== '*') { if (to !== cid) this.to(to, m); return; }
        this.all(m, cid);
    }

    async webSocketClose(ws) { await this.gone(ws); }
    async webSocketError(ws) { await this.gone(ws); }
    async gone(ws) {
        const a = this.att(ws); if (!a.cid) return;
        if (this.ctx.getWebSockets().some(w => w !== ws && w.readyState === 1 && this.att(w).cid === a.cid)) return;   // neue Leitung läuft schon
        if (this.meta && this.meta.open && this.meta.host === a.cid) { this.meta.hostGoneAt = Date.now(); await this.saveMeta(); }
        this.all({ t: 'srv:presence', cid: a.cid, name: a.name, on: false }, a.cid);
    }
}

// ---------------------------------------------------------------- Lobby
export class Lobby extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.rooms = {};
        ctx.blockConcurrencyWhile(async () => { this.rooms = (await ctx.storage.get('rooms')) || {}; });
    }
    fresh() {
        const now = Date.now(); let changed = false;
        for (const k of Object.keys(this.rooms)) if (now - this.rooms[k].ts > LOBBY_STALE_MS) { delete this.rooms[k]; changed = true; }
        if (changed) this.ctx.storage.put('rooms', this.rooms);
        return this.rooms;
    }
    async update(code, info) {
        if (info) this.rooms[code] = info; else delete this.rooms[code];
        await this.ctx.storage.put('rooms', this.rooms);
        const s = JSON.stringify({ t: 'lobby', code, info: info || null });
        for (const ws of this.ctx.getWebSockets()) { try { ws.send(s); } catch (e) {} }
        return true;
    }
    async fetch() {
        const pair = new WebSocketPair(), [client, server] = Object.values(pair);
        this.ctx.acceptWebSocket(server);
        server.send(JSON.stringify({ t: 'lobby-all', rooms: this.fresh() }));
        return new Response(null, { status: 101, webSocket: client });
    }
    async webSocketMessage(ws, raw) {
        if (raw === 'ping' || raw === '{"t":"srv:ping"}') { try { ws.send('{"t":"srv:pong"}'); } catch (e) {} return; }
        if (raw === '{"t":"list"}') { try { ws.send(JSON.stringify({ t: 'lobby-all', rooms: this.fresh() })); } catch (e) {} }
    }
    async webSocketClose() {}
}

// ---------------------------------------------------------------- Öffentliche Decks (Public Decks)
// Spieler stellen Decks aus dem Deck-Builder öffentlich (js/pubdecks.js). Gespeichert wird nur das Nötigste: Name, Ersteller
// (optional), Held (Karten-ID) und die Karten kompakt als Text "id36*n,…" (Karten-ID zur Basis 36, *n = Anzahl, ohne *n = 1×,
// nach ID sortiert). Aufrufe zählen je Deck einmal je Nutzerkennung und einmal je IP (Tabelle w, IP nur als Hash "ip:…"). Bearbeiten/Zurückziehen nur mit dem
// Besitzer-Schlüssel, den das Spiel beim Veröffentlichen zufällig erzeugt – gespeichert ist nur sein SHA-256-Hash.
//   GET  /pdeck            → {t, d:[[id, name, ersteller, held, karten, aufrufe, erstellt, geändert], …]}
//   POST /pdeck/pub        {id?, k, nm, cr, h, c}  neu (ohne id) oder aktualisieren → {id}
//   POST /pdeck/meta       {id, k, nm, cr}         nur Namen ändern
//   POST /pdeck/del        {id, k}                 zurückziehen
//   POST /pdeck/view       {id, u}                 Aufruf zählen (u = Nutzerkennung) → {v}
// POST-Körper ist JSON als text/plain (einfache Anfrage ohne CORS-Vorabfrage). Fehler: {err:'…'} mit Status 4xx.
const PUB_MAX = 20000, PUB_NAME = 40, PUB_CREATOR = 24;
const PUB_LIMIT = { pub: [12, 600000], meta: [30, 600000], del: [30, 600000], view: [600, 600000] };   // je IP: Anzahl je Zeitraum (ms)
const pubClean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
// Karten prüfen und kanonisch schreiben (nach ID sortiert, Anzahlen zusammengefasst); null = ungültig
function pubCards(c) {
    if (typeof c !== 'string' || c.length > 2000) return null;
    const n = new Map();
    for (const tok of c.split(',')) {
        const m = /^([0-9a-z]{1,4})(?:\*(\d{1,2}))?$/.exec(tok); if (!m) return null;
        const id = parseInt(m[1], 36), k = m[2] ? +m[2] : 1;
        if (!(id > 0 && id < 1e6) || !(k > 0)) return null;
        n.set(id, (n.get(id) || 0) + k);
    }
    const total = [...n.values()].reduce((a, b) => a + b, 0);
    if (total < 60 || total > 200) return null;
    return { str: [...n.keys()].sort((a, b) => a - b).map(id => id.toString(36) + (n.get(id) > 1 ? '*' + n.get(id) : '')).join(','), total };
}
async function pubHash(k) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('wowtcg-pub:' + k));
    return [...new Uint8Array(b)].slice(0, 16).map(x => x.toString(16).padStart(2, '0')).join('');
}
export class Decks extends DurableObject {
    constructor(ctx, env) {
        super(ctx, env);
        this.sql = ctx.storage.sql;
        this.sql.exec(`CREATE TABLE IF NOT EXISTS d (id INTEGER PRIMARY KEY AUTOINCREMENT, nm TEXT NOT NULL, cr TEXT NOT NULL DEFAULT '', h INTEGER NOT NULL,
            c TEXT NOT NULL, v INTEGER NOT NULL DEFAULT 0, ct INTEGER NOT NULL, mt INTEGER NOT NULL, k TEXT NOT NULL)`);
        this.sql.exec('CREATE TABLE IF NOT EXISTS w (d INTEGER NOT NULL, u TEXT NOT NULL, PRIMARY KEY (d, u)) WITHOUT ROWID');
        this.hits = new Map();                                   // Ratenbegrenzung je IP (nur im Speicher, nie gespeichert)
        this.listCache = null;
    }
    limited(ip, op) {
        const [max, win] = PUB_LIMIT[op], key = op + ':' + ip, now = Date.now();
        const arr = (this.hits.get(key) || []).filter(t => now - t < win);
        if (this.hits.size > 5000) this.hits.clear();
        if (arr.length >= max) { this.hits.set(key, arr); return true; }
        arr.push(now); this.hits.set(key, arr); return false;
    }
    owned(id, kh) { const r = this.sql.exec('SELECT k FROM d WHERE id = ?', id).toArray()[0]; return !r ? 'gone' : r.k === kh ? null : 'key'; }
    async fetch(req) {
        const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
        const out = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors, ...extra } });
        if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
        const op = new URL(req.url).pathname.replace(/^\/(net\/)?pdeck\/?/, '');
        if (req.method === 'GET' && !op) {
            if (!this.listCache) this.listCache = JSON.stringify({ t: Date.now(), d: this.sql.exec('SELECT id, nm, cr, h, c, v, ct, mt FROM d ORDER BY id').toArray().map(r => [r.id, r.nm, r.cr, r.h, r.c, r.v, r.ct, r.mt]) });
            return new Response(this.listCache, { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache', ...cors } });
        }
        if (req.method !== 'POST' || !PUB_LIMIT[op]) return out({ err: 'notfound' }, 404);
        const ip = req.headers.get('CF-Connecting-IP') || '?';
        if (this.limited(ip, op)) return out({ err: 'rate' }, 429);
        let b; try { const t = await req.text(); if (t.length > 4000) return out({ err: 'big' }, 413); b = JSON.parse(t); } catch (e) { return out({ err: 'json' }, 400); }
        if (!b || typeof b !== 'object') return out({ err: 'json' }, 400);
        const id = Number.isInteger(b.id) && b.id > 0 ? b.id : null, now = Date.now();
        if (op === 'view') {
            if (!id || typeof b.u !== 'string' || !/^[a-z0-9]{8,16}$/.test(b.u)) return out({ err: 'bad' }, 400);
            // einmal je Deck und Spieler UND je Deck und IP (gespeichert nur als Hash): neue Kennung oder viele Klicks zählen nicht mehr
            const ih = ip === '?' ? null : 'ip:' + (await pubHash('ip:' + ip));
            const cur = this.sql.exec('INSERT OR IGNORE INTO w (d, u) SELECT id, ? FROM d WHERE id = ?', b.u, id);
            const curIp = cur.rowsWritten && ih ? this.sql.exec('INSERT OR IGNORE INTO w (d, u) SELECT id, ? FROM d WHERE id = ?', ih, id) : null;
            if (cur.rowsWritten && (!curIp || curIp.rowsWritten)) { this.sql.exec('UPDATE d SET v = v + 1 WHERE id = ?', id); this.listCache = null; }
            const r = this.sql.exec('SELECT v FROM d WHERE id = ?', id).toArray()[0];
            return r ? out({ v: r.v }) : out({ err: 'gone' }, 404);
        }
        if (typeof b.k !== 'string' || !/^[a-z0-9]{16,32}$/.test(b.k)) return out({ err: 'key' }, 400);
        const kh = await pubHash(b.k);
        if (op === 'del') {
            const e = this.owned(id, kh); if (e) return out({ err: e }, e === 'gone' ? 404 : 403);
            this.sql.exec('DELETE FROM d WHERE id = ?', id); this.sql.exec('DELETE FROM w WHERE d = ?', id); this.listCache = null;
            return out({ ok: 1 });
        }
        const nm = pubClean(b.nm, PUB_NAME + 1), cr = pubClean(b.cr, PUB_CREATOR + 1);
        if (nm.length < 3 || nm.length > PUB_NAME) return out({ err: 'name' }, 400);
        if (cr.length > PUB_CREATOR) return out({ err: 'creator' }, 400);
        if (profanity.profanityHit(nm)) return out({ err: 'bad_name' }, 400);
        if (cr && profanity.profanityHit(cr)) return out({ err: 'bad_creator' }, 400);
        if (op === 'meta') {
            const e = this.owned(id, kh); if (e) return out({ err: e }, e === 'gone' ? 404 : 403);
            this.sql.exec('UPDATE d SET nm = ?, cr = ?, mt = ? WHERE id = ?', nm, cr, now, id); this.listCache = null;
            return out({ id });
        }
        // op === 'pub': neu oder aktualisieren
        const h = Number.isInteger(b.h) && b.h > 0 && b.h < 1e6 ? b.h : 0, cards = pubCards(b.c);
        if (!h) return out({ err: 'hero' }, 400);
        if (!cards) return out({ err: 'cards' }, 400);
        const twin = this.sql.exec('SELECT id, nm FROM d WHERE h = ? AND c = ? AND id IS NOT ?', h, cards.str, id).toArray()[0];
        if (twin) return out({ err: 'dup', id: twin.id, nm: twin.nm }, 409);
        if (id) {
            const e = this.owned(id, kh); if (e) return out({ err: e }, e === 'gone' ? 404 : 403);
            this.sql.exec('UPDATE d SET nm = ?, cr = ?, h = ?, c = ?, mt = ? WHERE id = ?', nm, cr, h, cards.str, now, id); this.listCache = null;
            return out({ id });
        }
        if (this.sql.exec('SELECT COUNT(*) AS n FROM d').one().n >= PUB_MAX) return out({ err: 'full' }, 507);
        const r = this.sql.exec('INSERT INTO d (nm, cr, h, c, ct, mt, k) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id', nm, cr, h, cards.str, now, now, kh).one();
        this.listCache = null;
        return out({ id: r.id });
    }
}
