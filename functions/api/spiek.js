// Spiekbrief-aanmelding: filtert bots voordat het verzoek naar Brevo gaat.
const BREVO = 'https://a5130788.sibforms.com/serve/MUIFADailxkIVwqhxVRnoU4qhD6YFs-_JvV04UYEFKK0Wf9mDDKKk5kmvKF8aNpFKA-dQ1oU2zNQjI62r_oS7U2WKUnBbc9FFszsCKl17Y25NcbIxrBlFhIoLWL3u0TcwfYiY4MFcVoAVSo1ugTbcHBiPsl4HSJqrseI3QiH9iTAVyS-qSHorvBi1F1pJjBsMT0__Oyl4jF6Ub3PhQ==';

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json' } });

async function overLimit(key, max) {
  const cache = caches.default;
  const req = new Request('https://rl.bonbiniabc.nl/' + encodeURIComponent(key));
  const hit = await cache.match(req);
  const n = hit ? parseInt(await hit.text(), 10) || 0 : 0;
  if (n >= max) return true;
  await cache.put(req, new Response(String(n + 1), { headers: { 'cache-control': 'max-age=86400' } }));
  return false;
}

export async function onRequestPost({ request, env }) {
  let fd;
  try { fd = await request.formData(); } catch (e) { return json({ success: false }, 400); }

  // Bots krijgen een "gelukt" terug, maar er wordt niets verstuurd.
  if ((fd.get('email_address_check') || '') !== '') return json({ success: true });

  const ts = parseInt(fd.get('ts') || '0', 10);
  const age = Date.now() - ts;
  if (!ts || age < 3000 || age > 86400000 || fd.get('js') !== 'ok-' + (ts % 9973)) return json({ success: true });

  const email = String(fd.get('EMAIL') || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(email)) return json({ success: false, message: 'Vul een geldig e-mailadres in.' });

  const ip = request.headers.get('cf-connecting-ip') || 'onbekend';
  if (await overLimit('em/' + email, 1)) return json({ success: true });
  if (await overLimit('ip/' + ip, 3)) return json({ success: true });

  // Met een API-sleutel melden we aan via de Brevo-koppeling (dubbele bevestiging, template 63, lijst 11).
  if (env && env.BREVO_API_KEY) {
    const attrs = {};
    const vertrek = String(fd.get('VERTREK') || '').slice(0, 40);
    if (vertrek) attrs.VERTREK = vertrek;
    const page = String(fd.get('page') || '').slice(0, 120);
    if (page) attrs.AANMELDPAGINA = page;
    const r = await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        email,
        attributes: attrs,
        includeListIds: [11],
        templateId: 63,
        redirectionUrl: 'https://bonbiniabc.nl/spiekbrief/bevestigd/'
      })
    });
    if (r.ok) return json({ success: true });
    return json({ success: false, message: 'Er ging iets mis. Probeer het nog eens.' }, 502);
  }

  // Zonder sleutel: tijdelijk nog via het oude Brevo-formulier.
  fd.delete('ts'); fd.delete('js'); fd.delete('page');
  const r = await fetch(BREVO, { method: 'POST', body: new URLSearchParams(fd) });
  const body = await r.text();
  return new Response(body, { status: r.status, headers: { 'content-type': 'application/json' } });
}

export async function onRequest() {
  return new Response('Method Not Allowed', { status: 405 });
}
