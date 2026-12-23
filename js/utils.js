// Fenstergröße zwischengespeichert (VP.w/VP.h): innerWidth/innerHeight erzwingen ein sofortiges Layout, wenn sich gerade etwas
// geändert hat – in Bildschleifen und render teuer (Tablet, bin/perfprobe.js). Ändert sich nur mit resize.
const VP = { w: 0, h: 0 };
if (typeof window !== 'undefined' && window.addEventListener) { const vpUpd = () => { VP.w = window.innerWidth; VP.h = window.innerHeight; }; vpUpd(); window.addEventListener('resize', vpUpd, true); }
// JS-Fehler sichtbar melden, ohne die Bedienung zu blockieren: Banner lässt Klicks durch, schließbar, blendet nach 12 s aus
window.onerror = function(msg, url, line) {
    const b = document.getElementById("error-banner");
    if (b) {
        b.style.display = "block"; b.textContent = `JS-Fehler (Z.${line}): ${msg}`;
        const x = document.createElement("button"); x.textContent = "✕"; x.title = "OK"; x.onclick = () => { b.style.display = "none"; }; b.appendChild(x);
        clearTimeout(b._hide); b._hide = setTimeout(() => { b.style.display = "none"; }, 12000);
    }
    console.error("Game Error:", msg, "at:", line);
};

function esc(str) { return String(str == null ? '' : str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
// pid: Spieler, dem die Zeile gehört – Spieler 1 (du, unten) blau, Spieler 2 rot; 'log-sep' = Trennlinie beim Zugwechsel
function addLog(msg, cls = "", pid = 0) {
    if (cls !== 'log-sep' && typeof dlogUi === 'function') dlogUi(msg, cls, pid);              // Detail-Log: Zeilen außerhalb der Engine (Engine-Zeilen schreibt L selbst)
    const box = typeof document !== "undefined" ? document.getElementById("log-area") : null; if (!box) return;   // ohne Oberfläche (Node-Tests): nur der Detail-Log
    if (cls === 'log-sep') { if (box.firstChild && !box.firstChild.classList.contains('log-sep')) { const sep = document.createElement("div"); sep.className = "log-sep"; box.prepend(sep); } return; }
    const row = document.createElement("div"); row.className = "log-entry " + cls + (pid === 1 ? ' log-me' : pid === 2 ? ' log-opp' : ''); row.textContent = msg; box.prepend(row);
}
function triggerShake(el) { if (!el) return; el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); }
function showFloatingText(x, y, text, type = 'hit') { const el = document.createElement("div"); el.className = `floating-text ${type}`; el.textContent = text; el.style.left = x + 'px'; el.style.top = y + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 1200); }
function showTurnBanner(text) { const b = document.getElementById("turn-banner"); if (!b) return; b.textContent = text; b.classList.add("show"); setTimeout(() => b.classList.remove("show"), 1500); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Kartengeräusche (WebAudio, aus gefiltertem Rauschen statt Pieptönen): Karte gleitet, schnippt, landet auf dem Tisch.
// Kampf und Schaden klingen über spellfx.js (WoW-Originalsounds, spxCombatFx) – 'hit' ist hier nur noch Vibration.
//   hover  Papier-Tick (Deck-Builder, Vorschau; gedrosselt, leicht verstimmt)   click  Menüknopf (Karte schnippt)
//   draw   Karte gleitet vom Stapel (mehrere gleichzeitig: nacheinander)        play   Karte gleitet und landet auf dem Tisch
//   flip   Karte umdrehen                                                       deal   Karte austeilen (kurz)
//   shuffle Karten mischen                                                      turn   Zugende (Karte klopft auf den Tisch)
const SFX_CARD_VOL = 0.5;   // Grundlautstärke der Kartengeräusche (subtil unter den WoW-Sounds)
class SoundManager {
    constructor() { this.ctx = null; this.out = null; this.muted = false; this.noise = null; this.next = {}; this.last = {}; this.bus = null; this.v = { p: 1, d: 1, g: 1 }; }
    init() {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        if (this.ctx && !this.bus) {                                                     // sanfter Kompressor: viele Geräusche gleichzeitig übersteuern nicht
            const c = this.ctx.createDynamicsCompressor(); c.threshold.value = -14; c.knee.value = 10; c.ratio.value = 4; c.attack.value = 0.003; c.release.value = 0.2;
            this.out = this.ctx.createGain(); this.out.gain.value = fxGain(); this.out.connect(this.ctx.destination);   // Effekt-Lautstärke (Optionen → Audio)
            c.connect(this.out); this.bus = c;
        }
    }
    // Effekt-Lautstärke neu setzen (Schieberegler, Spiel im Hintergrund); kurz geglättet, damit es nicht knackt
    setFxVol() { if (this.out) this.out.gain.setTargetAtTime(fxGain(), this.ctx.currentTime, 0.03); }
    noiseBuf() {
        if (this.noise) return this.noise;
        const n = Math.floor(this.ctx.sampleRate * 1.2), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
        let p = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p = 0.82 * p + 0.18 * w; d[i] = w * 0.55 + p * 1.1; }   // weiß + etwas rosa: Papier statt Zischen
        return (this.noise = b);
    }
    // gefiltertes Rauschen: f0 → f1 (Bandpass), Hüllkurve mit Anstieg att und exponentiellem Abklingen
    nz(t, dur, o) {
        const c = this.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        const V = this.v; dur *= V.d; src.buffer = this.noiseBuf(); src.playbackRate.value = (o.rate || 1) * V.p;
        f.type = o.type || 'bandpass'; f.Q.value = o.q || 1;
        f.frequency.setValueAtTime(o.f0 * V.p, t); if (o.f1 && o.f1 !== o.f0) f.frequency.exponentialRampToValueAtTime(o.f1 * V.p, t + dur);
        const att = (o.att || 0.004) * V.d;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, o.vol * V.g), t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        src.connect(f); f.connect(g); g.connect(this.bus);
        src.start(t, Math.random() * 0.8, dur + 0.05);
    }
    // kurzer tiefer Körper (Karte trifft den Tisch)
    tone(t, f0, f1, dur, vol) {
        const c = this.ctx, o = c.createOscillator(), g = c.createGain(), V = this.v; dur *= V.d;
        o.type = 'sine'; o.frequency.setValueAtTime(f0 * V.p, t); o.frequency.exponentialRampToValueAtTime(f1 * V.p, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * V.g), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + dur + 0.02);
    }
    tick(t, vol, f = 2800) { this.nz(t, 0.03, { f0: f, q: 1.6, vol, att: 0.002 }); }
    slide(t, dur, vol, f0 = 700, f1 = 2600) { this.nz(t, dur, { f0, f1, q: 0.8, vol, att: dur * 0.35 }); }
    thock(t, vol) { this.nz(t, 0.08, { type: 'lowpass', f0: 1400, f1: 500, q: 0.7, vol, att: 0.002 }); this.tone(t, 165, 80, 0.09, vol * 0.6); }
    // Mehrere gleiche Geräusche im selben Augenblick (7 Karten ziehen) nacheinander statt übereinander
    slot(type, gap) {
        const now = this.ctx.currentTime, t = Math.max(now, Math.min(this.next[type] || 0, now + 0.6));
        this.next[type] = t + gap; return t;
    }
    // Raste des Zahlen-Schiebereglers (ui.js xsShow): kurzes, helles Klicken, höher je größer der Wert; schnelles Ziehen gedrosselt
    notch(f) {
        if (this.muted) return;
        try {
            this.init(); if (!this.ctx) return;
            const now = this.ctx.currentTime; if (now - (this.last.notch || 0) < 0.022) return; this.last.notch = now;
            this.v = { p: 1, d: 1, g: SFX_CARD_VOL };
            this.tick(now, 0.075, 2200 + f * 1800); this.tone(now, 700 + f * 500, 520 + f * 380, 0.028, 0.03);
        } catch (e) {}
    }
    play(type) {
        haptic(type);                                                                     // Vibration (Einstellung, Standard aus) – auch bei stummem Ton
        if (this.muted) return;
        try {
            this.init(); if (!this.ctx) return;
            const now = this.ctx.currentTime, r = (a, b) => a + Math.random() * (b - a);
            // Jedes Mal etwas anders: Tonhöhe ±20 %, Tempo ±15 %, Lautstärke 65–100 % – und insgesamt leise (SFX_CARD_VOL)
            this.v = { p: r(0.8, 1.22), d: r(0.85, 1.18), g: r(0.65, 1) * SFX_CARD_VOL };
            if (type === 'hover') {
                const dt = now - (this.last.hover || 0); if (dt < 0.07) return;          // Maus fährt schnell über viele Karten: nicht jedes Mal
                this.last.hover = now;
                this.v.g *= 0.6; this.tick(now, dt < 0.2 ? 0.03 : 0.055, r(2300, 3600));
            } else if (type === 'click') {
                this.tick(now, 0.13, r(2000, 2500)); this.tone(now, 240, 150, 0.05, 0.06);
            } else if (type === 'draw') {
                const t = this.slot('draw', 0.085); this.slide(t, 0.15, 0.17, r(650, 800), r(2400, 3000)); this.tick(t + 0.13, 0.05, 3200);
            } else if (type === 'deal') {
                const t = this.slot('deal', 0.06); this.slide(t, 0.1, 0.12, 900, 3200);
            } else if (type === 'play') {
                const t = this.slot('play', 0.12); this.slide(t, 0.1, 0.12, 1000, 2600); this.thock(t + 0.085, 0.3);
            } else if (type === 'flip') {
                this.nz(now, 0.07, { f0: 1600, f1: 4200, q: 0.9, vol: 0.13, att: 0.02 }); this.tick(now + 0.075, 0.12, 3400); this.tone(now + 0.075, 300, 180, 0.04, 0.04);
            } else if (type === 'turn') {
                this.thock(now, 0.26); this.thock(now + 0.11, 0.18);
            } else if (type === 'shuffle') {
                for (let i = 0; i < 16; i++) this.v.p = r(0.85, 1.15), this.tick(now + i * 0.028 + r(0, 0.01), 0.05 + Math.sin(i / 15 * Math.PI) * 0.05, r(2400, 3800));
                this.thock(now + 0.5, 0.15);
            }
        } catch(e) {}
    }
}
const sfx = new SoundManager();
// Lautstärke (Optionen → Audio): Musik und Effekte getrennt, stufenlos 0–100 % (gemerkt); 100 % = bisherige Lautstärke.
// Quadratisch umgerechnet – so wirkt jeder Schritt am Regler etwa gleich groß. „Im Hintergrund stumm“: Tab/App verdeckt → 0.
const VOL_KEYS = { music: 'wow_tcg_vol_music', fx: 'wow_tcg_vol_fx' }, BG_MUTE_KEY = 'wow_tcg_bg_mute';
function volPct(k) { try { const v = localStorage.getItem(VOL_KEYS[k]); return v === null || v === '' || isNaN(+v) ? 100 : Math.max(0, Math.min(100, Math.round(+v))); } catch (e) { return 100; } }
function bgMuteOn() { try { return localStorage.getItem(BG_MUTE_KEY) !== '0'; } catch (e) { return true; } }
const bgMuted = () => typeof document !== 'undefined' && document.hidden && bgMuteOn();
function musicGain() { return bgMuted() ? 0 : (volPct('music') / 100) ** 2; }   // Menü- und Raid-Musik multiplizieren ihre Lautstärke damit
function fxGain() { return bgMuted() ? 0 : (volPct('fx') / 100) ** 2; }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => sfx.setFxVol());
// Vibration auf Touch-Geräten (Einstellung „Vibration“, gemerkt; Standard: aus). Kurze Impulse zu denselben Ereignissen wie die Töne.
const HAPTIC_KEY = 'wow_tcg_vibrate';
const HAPTIC_MS = { play: 12, hit: 35, destroy: 25 };
const hapticOn = () => { try { return localStorage.getItem(HAPTIC_KEY) === '1'; } catch (e) { return false; } };
const hapticAvailable = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function' && typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
function haptic(type) { const ms = HAPTIC_MS[type]; if (ms && hapticOn() && hapticAvailable()) try { navigator.vibrate(ms); } catch (e) {} }

function shuffleDeck(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Namen vergleichbar machen: Groß/klein, Apostrophe, Anführungszeichen ("Chipper" Ironbane), Punkte („Junk . . .“), Satzzeichen und Leerzeichen egal
// Name, wie er auf dem Bildschirm steht (Kartensprache, cardlang.js) – zum Sortieren und Suchen; intern bleibt c.name englisch
const cardNm = c => typeof CLANG !== 'undefined' && CLANG.on && CLANG.ready && clNames()[c.name] || c.name;
const cardByNm = (a, b) => cardNm(a).localeCompare(cardNm(b));
const cardDe = (c, full) => typeof cardDeText === 'function' ? cardDeText(c, full) : '';
const dbNorm = s => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/["“”„.…]/g, ' ').replace(/[^a-z0-9äöüß'!?,:-]+/g, ' ').replace(/\s+/g, ' ').trim();
// Epochen des Spiels für den Filter im Meta-Ordner: 0 = Upper Deck (2006–2010: Heroes of Azeroth bis Icecrown, Raid-Beute
// Onyxia/Molten Core/Magtheridon/Black Temple/Naxxramas, Arena Grand Melee, Crafted/Badges dieser Blöcke, Starter und Promos),
// 1 = Cryptozoic (2010–2013: Worldbreaker bis Reign of Fire, Timewalkers, Icecrown Citadel, Battle of the Aspects, Caverns of
// Time, Dungeon Treasure, Klassen- und Champion-Decks), 2 = nach dem Ende des Spiels (Fan-Sets ab Set 96, z. B. Mists).
// Eine Karte gehört zur frühesten Epoche, in der es sie (unter diesem Namen) gab – ein späterer Nachdruck ändert das nicht.
const SET_ERA_CZ = new Set([19, 30, 31, 35, 40, 42, 44, 52, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67,
    68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95]);
const setEra = n => (n || 1) >= 96 ? 2 : SET_ERA_CZ.has(n) ? 1 : 0;
let ERA_BY_NAME = null;
function cardEra(c) {
    if (!ERA_BY_NAME) { ERA_BY_NAME = new Map(); Object.values(CARDS).forEach(x => { if (x.isToken) return; const k = dbNorm(x.name), e = setEra(x.set); if (!ERA_BY_NAME.has(k) || e < ERA_BY_NAME.get(k)) ERA_BY_NAME.set(k, e); }); }
    const e = ERA_BY_NAME.get(dbNorm(c.name)); return e === undefined ? setEra(c.set) : e;
}
