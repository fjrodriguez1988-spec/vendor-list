/* Sign in step in front of the vendor list. One time per device: once someone signs in, this phone or computer
   is remembered (localStorage plus a cookie, renewed on every visit) and the list opens right away.
   LIVE since 2026-12-31. Empty WEB_APP_URL turns it off. Preview it without a backend with ?preview=1 (nothing is sent). */
(() => {
  const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyEja4coas2DaQXGoz8sRjg9xTM5_dCz6dzUXqkeEIz2xdaUu3rSywtkEhLyCkV6aT2xg/exec';
  const KEY = 'edhg_vendor_member';
  const q = new URLSearchParams(location.search);
  const preview = q.has('preview');
  if (!WEB_APP_URL && !preview) return;

  const S = {
    en: { h: 'Welcome. See our local pros', p: 'Sign up and you get our list of local pros: businesses for your home and family, like electricians, handymen, plumbers, lenders, inspectors, cleaners, food and gifts. See their contact info, call or text them directly, search by what you need and find who speaks Spanish.',
      name: 'First and last name', phone: 'Mobile number', email: 'Email (optional)',
      plan: 'Are you thinking about buying or selling?', sell: 'Selling', buy: 'Buying', both: 'Both', no: 'Not right now',
      agent: 'Are you already working with a real estate agent?', yes: 'Yes', nope: 'No',
      know: 'Know someone who is buying or selling?', rname: 'Their name', rphone: 'Their mobile number',
      rok: 'They said it is okay for you to share this and for us to reach out.',
      consent: 'By tapping the button you agree that Francisco (Freddy) and Maria Rodriguez may call, text or email you. Message and data rates may apply. Reply STOP to opt out.',
      go: 'See the list',  raise: 'Thinking of buying or selling?', send: 'Send', thanks: 'Thank you. We will reach out soon.',
      close: 'Close', err: 'Please check your name and 10 digit mobile number.', rerr: 'Add their name and number and check the box, or choose No.' },
    es: { h: 'Bienvenido. Mira nuestros profesionales locales', p: 'Regístrate y recibe nuestra lista de profesionales locales: negocios para tu hogar y tu familia, como electricistas, plomeros, arreglos en casa, prestamistas, inspectores, limpieza, comida y regalos. Mira sus datos de contacto, llámales o mándales un texto, busca lo que necesitas y encuentra quién habla español.',
      name: 'Nombre y apellido', phone: 'Número de celular', email: 'Correo (opcional)',
      plan: '¿Estás pensando en comprar o vender?', sell: 'Vender', buy: 'Comprar', both: 'Las dos', no: 'Por ahora no',
      agent: '¿Ya estás trabajando con un agente de bienes raíces?', yes: 'Sí', nope: 'No',
      know: '¿Conoces a alguien que quiera comprar o vender?', rname: 'Su nombre', rphone: 'Su número de celular',
      rok: 'Me dio permiso para compartirlo y para que ustedes le contacten.',
      consent: 'Al tocar el botón aceptas que Francisco (Freddy) y Maria Rodriguez te llamen, te manden textos o correos. Pueden aplicar cargos de mensajes y datos. Responde STOP para cancelar.',
      go: 'Ver la lista',  raise: '¿Piensas comprar o vender?', send: 'Enviar', thanks: 'Gracias. Te contactaremos pronto.',
      close: 'Cerrar', err: 'Revisa tu nombre y tu celular de 10 dígitos.', rerr: 'Pon su nombre y número y marca la casilla, o escoge No.' }
  };
  const t = k => S[document.documentElement.lang === 'es' ? 'es' : 'en'][k];
  const store = {
    get() {
      try { const v = localStorage.getItem(KEY); if (v) return JSON.parse(v); } catch (e) {}
      const m = document.cookie.match(new RegExp('(?:^|; )' + KEY + '=([^;]*)'));
      try { return m ? JSON.parse(decodeURIComponent(m[1])) : null; } catch (e) { return null; }
    },
    set(o) {
      const v = JSON.stringify(o);
      try { localStorage.setItem(KEY, v); } catch (e) {}
      document.cookie = KEY + '=' + encodeURIComponent(v) + '; max-age=34560000; path=/; SameSite=Lax';
    }
  };
  const digits = s => { const d = String(s || '').replace(/\D/g, ''); return d.length === 11 && d[0] === '1' ? d.slice(1) : d; };
  const lang = () => document.documentElement.lang === 'es' ? 'es' : 'en';
  async function call(body) {
    if (preview) { console.log('preview, not sent', body); return { ok: true }; }
    // text/plain keeps this a simple request so Apps Script accepts it without a preflight
    const r = await fetch(WEB_APP_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) });
    return r.json();
  }

  // A submission is kept on the device until the backend confirms it, so a slow or down backend never loses a lead.
  // Sending it again is safe: the backend matches by email and mobile before creating anything.
  const PENDING = KEY + '_pending';
  async function send(body) {
    try { localStorage.setItem(PENDING, JSON.stringify(body)); } catch (e) {}
    try { if ((await call(body)).ok) localStorage.removeItem(PENDING); } catch (e) {}
  }
  try { const p = localStorage.getItem(PENDING); if (p) send(JSON.parse(p)); } catch (e) {}

  const css = document.createElement('style');
  css.textContent = `.gate{position:fixed;inset:0;z-index:50;overflow:auto;background:rgba(8,31,48,.94);padding:18px}
  .gate form{max-width:440px;margin:3vh auto;background:#FAF6EF;border-radius:22px;padding:22px;display:flex;flex-direction:column;gap:10px}
  .gate .tog{display:flex;align-self:center;border:1px solid #e8e0d0;background:#fff;border-radius:999px;padding:3px}
  .gate .tog button{font:600 13px var(--sans);border:0;background:none;color:#0C2C42;border-radius:999px;padding:7px 18px;cursor:pointer}
  .gate .tog button.on{background:#C9973A}
  .gate h2{font:700 28px/1.1 var(--serif);color:#0C2C42;margin:0}
  .gate p{margin:0;font-size:14px;color:#65727e}
  .gate input[type=text],.gate input[type=tel],.gate input[type=email]{width:100%;font:500 16px var(--sans);padding:12px 14px;border:1px solid #e8e0d0;border-radius:12px;background:#fff;color:#1c2630}
  .gate fieldset{border:0;padding:0;margin:4px 0 0;display:flex;flex-wrap:wrap;gap:8px}
  .gate legend{font-weight:600;font-size:14px;color:#0C2C42;margin-bottom:6px}
  .gate fieldset label{flex:1;min-width:90px;display:flex;gap:6px;align-items:center;justify-content:center;border:1px solid #e8e0d0;background:#fff;border-radius:999px;padding:9px 10px;font-size:14px;cursor:pointer}
  .gate .ref{display:flex;flex-direction:column;gap:8px}
  .gate .ref[hidden],.gate [hidden]{display:none}
  .gate .ok{display:flex;gap:8px;font-size:13px;align-items:flex-start}
  .gate button.go{font:700 16px var(--sans);padding:14px;border:0;border-radius:12px;background:#0C2C42;color:#fff;cursor:pointer}
  .gate button.link{font:600 13px var(--sans);border:0;background:none;color:#8a5a24;text-decoration:underline;cursor:pointer;padding:6px}
  .gate .msg{color:#9b2c2c;font-weight:600}
  .gate small{font-size:11px;color:#65727e}
  .raise{position:fixed;right:14px;bottom:14px;z-index:20;font:700 14px var(--sans);padding:13px 18px;border-radius:999px;border:0;background:#C9973A;color:#0C2C42;box-shadow:0 10px 24px -10px rgba(8,31,48,.7);cursor:pointer}`;
  document.head.appendChild(css);

  const radios = (name, legend, opts) => `<fieldset><legend>${legend}</legend>${opts.map(([v, l]) => `<label><input type="radio" name="${name}" value="${v}">${l}</label>`).join('')}</fieldset>`;
  const field = (name, type, label, auto) => `<input name="${name}" type="${type}" placeholder="${label}" aria-label="${label}" autocomplete="${auto || 'off'}">`;
  const intent = () => radios('plan', t('plan'), [['sell', t('sell')], ['buy', t('buy')], ['both', t('both')], ['no', t('no')]]) +
    radios('agent', t('agent'), [['yes', t('yes')], ['no', t('nope')]]) +
    radios('know', t('know'), [['yes', t('yes')], ['no', t('nope')]]) +
    `<div class="ref" hidden>${field('refName', 'text', t('rname'))}${field('refPhone', 'tel', t('rphone'))}<label class="ok"><input type="checkbox" name="refOk">${t('rok')}</label></div>`;

  function read(form) {
    const d = new FormData(form), o = {};
    ['name', 'phone', 'email', 'plan', 'agent', 'know', 'refName', 'refPhone'].forEach(k => o[k] = String(d.get(k) || '').trim());
    o.refOk = d.has('refOk') ? 'Yes' : '';
    return o;
  }
  const refBad = o => o.know === 'yes' && (!o.refName || digits(o.refPhone).length !== 10 || !o.refOk);

  function remember(o) { store.set({ name: o.name || '', phone: digits(o.phone), email: o.email || '' }); }

  // mode: 'signin' (first visit), 'raise' (already signed in, raising a hand)
  function show(mode, note) {
    document.querySelector('.gate')?.remove();
    const wrap = document.createElement('div'); wrap.className = 'gate';
    const head = mode === 'raise' ? t('raise') : t('h');
    let body = '';
    if (mode === 'signin') body = `<p>${t('p')}</p>${field('name', 'text', t('name'), 'name')}${field('phone', 'tel', t('phone'), 'tel')}${field('email', 'email', t('email'), 'email')}${intent()}`;
    const unknown = mode === 'raise' && !(store.get() || {}).phone;   // came in on a personal link
    if (mode === 'raise') body = (unknown ? field('name', 'text', t('name'), 'name') + field('phone', 'tel', t('phone'), 'tel') : '') + intent();
    const btn = mode === 'signin' ? t('go') : t('send');
    wrap.innerHTML = `<form novalidate role="dialog" aria-modal="true"><div class="tog"><button type="button" data-lang="en">English</button><button type="button" data-lang="es">Español</button></div><h2>${head}</h2><p class="msg" ${note ? '' : 'hidden'}>${note || ''}</p>${body}
      <button class="go">${btn}</button>
      ${mode === 'signin' ? `<small>${t('consent')}</small>` : ''}
      ${mode === 'raise' ? `<button type="button" class="link" data-to="close">${t('close')}</button>` : ''}</form>`;
    document.body.appendChild(wrap);
    document.body.style.overflow = 'hidden';
    const form = wrap.querySelector('form'), msg = wrap.querySelector('.msg');
    const fail = m => { msg.textContent = m; msg.hidden = false; wrap.scrollTo(0, 0); };
    form.addEventListener('change', e => { if (e.target.name === 'know') form.querySelector('.ref').hidden = e.target.value !== 'yes'; });
    form.querySelector('[data-to="close"]')?.addEventListener('click', close);
    // language toggle: switches the form and the page, and keeps whatever was already typed or picked
    form.querySelectorAll('[data-lang]').forEach(b => {
      b.classList.toggle('on', b.dataset.lang === lang());
      b.onclick = () => {
        if (b.dataset.lang === lang()) return;
        const typed = [...form.querySelectorAll('input')].map(i => [i.value, i.checked]);
        document.querySelector(`.lang button[data-l="${b.dataset.lang}"]`).click();
        show(mode);
        const next = document.querySelector('.gate form');
        next.querySelectorAll('input').forEach((i, n) => { i.value = typed[n][0]; i.checked = typed[n][1]; });
        next.querySelector('.ref').hidden = !next.querySelector('input[name=know][value=yes]').checked;
      };
    });
    form.onsubmit = async e => {
      e.preventDefault();
      const o = read(form), go = form.querySelector('.go');
      if (mode === 'signin' && (!o.name || digits(o.phone).length !== 10)) return fail(t('err'));
      if (unknown && (!o.name || digits(o.phone).length !== 10)) return fail(t('err'));
      if (refBad(o)) return fail(t('rerr'));
      go.disabled = true;                                   // one tap, one submission
      const who = mode === 'raise' && !unknown ? store.get() : {};
      const data = Object.assign(o, who, { lang: lang(), from: q.get('from') || '', test: q.get('test') || '' });
      // Never keep someone out of the list because our backend is slow or down
      const sending = send(Object.assign({ action: mode === 'raise' ? 'interest' : 'signin' }, data));
      if (mode === 'signin') { remember(o); close(); return raiseButton(); }
      if (unknown) remember(o);
      await sending; form.innerHTML = `<h2>${t('thanks')}</h2>`; setTimeout(close, 2000);
    };
  }
  function close() { document.querySelector('.gate')?.remove(); document.body.style.overflow = ''; }
  function raiseButton() {
    let b = document.querySelector('.raise');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'raise'; document.body.appendChild(b); b.onclick = () => show('raise'); }
    b.textContent = t('raise');
  }
  new MutationObserver(() => { if (document.querySelector('.raise')) raiseButton(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  const me = store.get();
  if (me) { store.set(me); raiseButton(); return; }          // recognized: straight to the list
  if (q.has('p')) { remember({}); return; }                  // personal link we texted to someone already in our CRM
  show('signin');
})();
