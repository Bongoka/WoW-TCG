// Schimpfwort-Filter für öffentliche Namen (Public Decks: Deckname, Ersteller). Genutzt vom Spiel (js/pubdecks.js) und vom
// Server (server/net/worker.js importiert diese Datei). ERZEUGT von bin/profanitygen.js – dort ändern, nicht hier.
// Quelle: LDNOOBW, List of Dirty, Naughty, Obscene and Otherwise Bad Words (en, de; CC BY 4.0,
// https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words) plus eigene Ergänzungen;
// Wörter aus Kartennamen sind ausgenommen. PROF_W: ganze Wörter/Wortgruppen, PROF_S: eindeutige Wortteile.
var PROF_W = [
    "2 girls 1 cup", "2g1c", "acrotomophilia", "alabama hot pocket", "alaskan pipeline", "anal", "analritter", "anilingus", "anus", "apeshit", "arsch", 
    "arschficker", "arschlecker", "arschloch", "arsehole", "ass", "asshole", "assmunch", "auto erotic", "autoerotic", "babeland", "baby batter", 
    "baby juice", "ball gag", "ball gravy", "ball kicking", "ball licking", "ball sack", "ball sucking", "bangbros", "bangbus", "bareback", "barely legal", 
    "barenaked", "bastard", "bastardo", "bbw", "beaner", "beaners", "beastiality", "beaver cleaver", "beaver lips", "bestiality", "big breasts", 
    "big knockers", "big tits", "bimbo", "bimbos", "bitch", "bitches", "black cock", "blonde action", "blonde on blonde action", "blow job", 
    "blow your load", "blowjob", "blue waffle", "blumpkin", "bollocks", "boner", "boob", "boobs", "booty call", "bratze", "brown showers", 
    "brunette action", "bukkake", "bulldyke", "bullet vibe", "bullshit", "bumsen", "bung hole", "bunghole", "buttcheeks", "butthole", "cabron", 
    "camel toe", "camgirl", "camslut", "camwhore", "carpet muncher", "carpetmuncher", "chocolate rosebuds", "chupapollas", "cialis", "circlejerk", 
    "cleveland steamer", "clit", "clitoris", "clover clamps", "clusterfuck", "cock", "cocks", "cocksucker", "connard", "connasse", "cono", "coon", "coons", 
    "coprolagnia", "coprophilia", "cornhole", "creampie", "cum", "cumming", "cumshot", "cumshots", "cunnilingus", "cunt", "darkie", "date rape", 
    "daterape", "deep throat", "deepthroat", "dendrophilia", "dick", "dickhead", "dildo", "dingleberries", "dingleberry", "dirty pillows", "dirty sanchez", 
    "dog style", "doggie style", "doggiestyle", "doggy style", "doggystyle", "dolcett", "dommes", "donkey punch", "double dong", "double penetration", 
    "dp action", "drecksau", "dry hump", "dumbass", "dvda", "dödel", "eat my ass", "ecchi", "ejaculation", "encule", "erotic", "erotism", "fag", "faggot", 
    "fck", "fecal", "felch", "fellatio", "feltch", "female squirting", "femdom", "fick", "fick dich", "fickdich", "ficken", "figging", "fils de pute", 
    "fingerbang", "fingering", "fisting", "flittchen", "foot fetish", "footjob", "fotze", "frotting", "fuck", "fuck buttons", "fucker", "fuckin", 
    "fucking", "fucktards", "fudge packer", "fudgepacker", "fuk", "futanari", "g-spot", "gang bang", "gangbang", "gay sex", "genitals", "giant cock", 
    "gilipollas", "girls gone wild", "goatcx", "goatse", "god damn", "gokkun", "golden shower", "goo girl", "goregasm", "group sex", "guro", "hackfresse", 
    "hand job", "handjob", "heil hitler", "hentai", "hijo de puta", "hitler", "homoerotic", "honkey", "hooker", "horny", "hot carl", "hure", "hurensohn", 
    "incest", "intercourse", "jack off", "jackass", "jail bait", "jailbait", "jerk off", "jigaboo", "jiggaboo", "jiggerboo", "jizz", "judensau", 
    "kackbratze", "kackwurst", "kampflesbe", "kanacke", "kanake", "kike", "kinbaku", "kinderficker", "kinkster", "kkk", "knobbing", "leather restraint", 
    "leather straight jacket", "lemon party", "livesex", "lovemaking", "make me come", "male squirting", "maricon", "masturbate", "masturbating", 
    "masturbation", "menage a trois", "merde", "mierda", "milf", "missgeburt", "missionary position", "mongo", "morgenlatte", "motherfucker", 
    "mound of venus", "mr hands", "muff diver", "muffdiving", "muschi", "möpse", "möse", "nambla", "nawashi", "nazi", "nazis", "neger", "negre", "negro", 
    "neonazi", "nig nog", "nigga", "nigger", "nimphomania", "nippel", "nipple", "nipples", "nique ta mere", "nsfw", "nsfw images", "nude", "nudity", 
    "nutte", "nutten", "nympho", "nymphomania", "octopussy", "omorashi", "onanieren", "one cup two girls", "one guy one jar", "opfer", "orgasm", 
    "orgasmus", "orgy", "paedophile", "paki", "panties", "panty", "pede", "pedobear", "pedophile", "pegging", "pendejo", "penis", "penner", "phone sex", 
    "piece of shit", "pikey", "pimmel", "pimpern", "piss pig", "pissen", "pisser", "pissing", "pisspig", "playboy", "pleasure chest", "pole smoker", 
    "ponyplay", "poof", "poon", "poontang", "poop chute", "poopchute", "poppen", "porn", "porno", "pornography", "pornos", "prince albert piercing", 
    "pthc", "pubes", "punany", "pussy", "puta", "putain", "pute", "puto", "queaf", "queef", "quim", "raghead", "raging boner", "rape", "raper", "raping", 
    "rapist", "rectum", "retard", "retarded", "reverse cowgirl", "rimjob", "rimming", "rosy palm", "rosy palm and her 5 sisters", "rusty trombone", "s&m", 
    "sadism", "salope", "schabracke", "scheiss", "scheisse", "scheisser", "scheiße", "schiesser", "schlampe", "schlong", "schwanzlutscher", "schwuchtel", 
    "scissoring", "semen", "sex", "sexcam", "sexo", "sexual", "sexuality", "sexually", "sexx", "shaved beaver", "shaved pussy", "shemale", "shibari", 
    "shit", "shitblimp", "shithead", "shitty", "shota", "sieg heil", "slanteye", "slut", "smut", "sodomize", "sodomy", "spast", "spasti", "spastic", 
    "spic", "splooge", "splooge moose", "spooge", "spread legs", "spunk", "stfu", "strap on", "strapon", "strappado", "strip club", "style doggy", 
    "suicide girls", "sultry women", "swastika", "tainted love", "tea bagging", "threesome", "throating", "thumbzilla", "tit", "tits", "tittchen", 
    "titten", "titties", "titty", "tosser", "towelhead", "tranny", "transe", "tribadism", "tub girl", "tubgirl", "tunte", "twat", "twink", 
    "two girls one cup", "upskirt", "urethra play", "urophilia", "vagina", "venus mound", "verga", "vergewaltig", "vergewaltigung", "viagra", "vibrator", 
    "violet wand", "vorarephilia", "voyeurweb", "voyuer", "vulva", "vögeln", "wank", "wet dream", "wetback", "white power", "whore", "wichse", "wichsen", 
    "wichser", "wixer", "wixxer", "worldsex", "wrapping men", "wrinkled starfish", "yaoi", "yellow showers", "yiffy", "zigeuner", "zoophilia"
];
var PROF_S = [
    "arschficker", "arschloch", "asshole", "bitch", "blowjob", "bukkake", "chupapollas", "cocksuck", "connard", "cumshot", "cunt", "dildo", "enculé", 
    "faggot", "ficken", "fotze", "fuck", "gangbang", "gilipollas", "hitler", "hurenkind", "hurensohn", "jizz", "judensau", "kanacke", "kanake", 
    "kinderficker", "missgeburt", "motherfuck", "nigga", "nigger", "nutte", "paedophil", "pedophil", "penis", "pimmel", "pussy", "putain", "retard", 
    "salope", "scheis", "scheiss", "schlampe", "schwanzlutscher", "schwuchtel", "shit", "slut", "spast", "titten", "vergewaltig", "wank", "whore", "wichs", 
    "wichser", "wixer", "wixxer"
];
// Kleinbuchstaben, ß → ss, ohne Akzente, Leetspeak (0→o, 1→i, 3→e, 4→a, 5→s, 7→t, @→a, $→s), alles andere = Leerzeichen
function profNorm(s) {
    const L = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '|': 'i' };
    return String(s == null ? '' : s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[0134578@$!|]/g, c => L[c]).replace(/[^a-z]+/g, ' ').trim();
}
const profR2 = t => t.replace(/(.)\1\1+/g, '$1$1');              // „fuuuck“ → „fuuck“, „asssshole“ → „asshole“
const profR1 = t => t.replace(/(.)\1+/g, '$1');                 // „fuuck“ → „fuck“ (nur gegen Wörter ohne doppelte Buchstaben)
let PROF = null;
function profInit() {
    if (PROF) return PROF;
    const W = new Set(), W1 = new Set(), P = [], S = [], S1 = [];
    for (const raw of PROF_W) { const w = profNorm(raw); if (!w) continue; if (w.includes(' ')) P.push(w); else { W.add(w); if (profR1(w) === w) W1.add(w); } }
    for (const raw of PROF_S) { const w = profNorm(raw).replace(/ /g, ''); if (!w) continue; S.push(w); if (profR1(w) === w) S1.push(w); }
    return (PROF = { W, W1, P, S, S1 });
}
// Treffer im Text (das gefundene Wort) oder null. Einzelbuchstaben hintereinander („f u c k“, „f.u.c.k“) zählen als ein Wort.
function profanityHit(text) {
    const { W, W1, P, S, S1 } = profInit(), n = profNorm(text); if (!n) return null;
    const toks = [];
    for (const t of n.split(' ')) { if (t.length === 1 && toks.length && toks[toks.length - 1].single) toks[toks.length - 1].t += t; else toks.push({ t, single: t.length === 1 }); }
    const sp = ' ' + toks.map(x => x.t).join(' ') + ' ';
    for (const p of P) if (sp.includes(' ' + p + ' ')) return p;
    for (const { t } of toks) {
        const a = profR2(t), b = profR1(t);
        for (const v of [t, a]) { if (W.has(v)) return v; if (v.length > 3 && v.endsWith('s') && W.has(v.slice(0, -1))) return v; }
        if (W1.has(b) || (b.endsWith('s') && W1.has(b.slice(0, -1)))) return b;
        for (const w of S) if (t.includes(w) || a.includes(w)) return w;
        for (const w of S1) if (b.includes(w)) return w;
    }
    return null;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { profanityHit, profNorm };
