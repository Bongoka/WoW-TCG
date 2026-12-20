// Netz-Kürzel für den Monitor: HMAC(NTFY_TOPIC, öffentliche IP; IPv6 nur /64) → 8 Hex-Zeichen. Die IP selbst wird nicht
// weitergegeben; der Monitor berechnet das Kürzel seiner eigenen IP und hebt Meldungen aus dem eigenen Netz hervor.
export async function netTag(request, topic) {
    try {
        let ip = request.headers.get('CF-Connecting-IP') || '';
        if (ip.includes(':')) {
            const [a, b = ''] = ip.split('::'), L = a ? a.split(':') : [], R = b ? b.split(':') : [];
            const g = ip.includes('::') ? [...L, ...Array(8 - L.length - R.length).fill('0'), ...R] : L;
            ip = g.slice(0, 4).map(x => parseInt(x || '0', 16).toString(16)).join(':');
        }
        const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(topic), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
        const sig = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(ip)));
        return [...sig.slice(0, 4)].map(x => x.toString(16).padStart(2, '0')).join('');
    } catch (e) { return '?'; }
}
