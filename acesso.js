/* Ecra de entrada (utilizador e password), incluido no <head> de todas as paginas.
   ATENCAO: isto so esconde a pagina no browser. O alojamento e publico, por isso quem souber o endereco de um ficheiro
   (dados, fotografias) continua a conseguir abri-lo. Protecao real: cloudflare-worker-auth.js.
   Os dados abaixo sao escritos por NivelamentoFunchal\definir_acesso.py; sem "hash" o site abre sem pedir entrada. */
(function(){
  const ACESSO = { sal:'ae6c7e116b8de1516cb6303287d520e0', hash:'158344fe922afcd00dde7998d2fa92b3b632139034a6807286d12f2a963ac446', it:600000 };
  const CHAVE = 'acesso', DIAS = 30, d = document, raiz = d.documentElement;
  if(window.__acesso) return;
  window.__acesso = true;
  if(!ACESSO.hash) return;

  const entrou = () => { try { const a = JSON.parse(localStorage.getItem(CHAVE)); return !!a && a.v === ACESSO.hash.slice(0, 16) && a.ate > Date.now(); } catch(e){ return false; } };
  const quando = f => d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', f) : f();
  const sair = () => { try { localStorage.removeItem(CHAVE); } catch(e){} location.reload(); };

  if(entrou()){
    quando(() => {
      const bar = d.querySelector('.topbar');
      if(!bar) return;
      const b = d.createElement('button');
      b.type = 'button'; b.className = 'tb-btn'; b.title = 'Sair'; b.setAttribute('aria-label', 'Sair');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>';
      b.addEventListener('click', sair);
      setTimeout(() => bar.appendChild(b), 0);   // depois dos botoes do fullscreen.js
    });
    return;
  }

  const st = d.createElement('style');
  st.textContent = 'body{visibility:hidden!important}' +
    '#entrada{position:fixed;inset:0;z-index:99999;visibility:visible;display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto;background:#F6F4EF;color:#22252A;font-family:"IBM Plex Sans",system-ui,"Segoe UI",Arial,sans-serif}' +
    '#entrada form{width:min(360px,100%);margin:auto;background:#fff;border:1px solid #E6E1D6;border-radius:16px;box-shadow:0 10px 34px rgba(34,37,42,.12);padding:26px 24px 24px;display:flex;flex-direction:column;gap:12px;box-sizing:border-box}' +
    '#entrada .lg{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}#entrada .lg img{height:46px;width:auto}' +
    '#entrada .gm{display:flex;align-items:center;gap:9px}#entrada .gm svg{width:38px;height:38px}#entrada .gm b{font:800 21px/1 Archivo,sans-serif;color:#AD7C0C}#entrada .gm b i{font-style:normal;color:#6E747A}#entrada .gm small{display:block;font:600 9.5px/1 inherit;letter-spacing:.14em;color:#5B5F65;margin-top:4px;text-transform:uppercase}' +
    '#entrada h1{font:700 17px/1.3 Archivo,sans-serif;margin:0 0 2px}' +
    '#entrada label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600}' +
    '#entrada input{font:400 16px/1.3 inherit;font-family:inherit;color:inherit;background:#F6F4EF;border:1px solid #D6D0C2;border-radius:9px;padding:0 12px;height:44px;box-sizing:border-box;width:100%}' +
    '#entrada input:focus-visible,#entrada button:focus-visible{outline:2px solid #D9A115;outline-offset:1px}' +
    '#entrada button{font-family:inherit;font-size:14.5px;font-weight:700;height:46px;border:none;border-radius:9px;background:#D9A115;color:#2b1e00;cursor:pointer;margin-top:4px}#entrada button:disabled{opacity:.55;cursor:default}' +
    '#entrada p{margin:0;font-size:12.5px;min-height:17px;color:#A32D1E}' +
    '[data-theme=dark] #entrada{background:#17191c;color:#eceae5}[data-theme=dark] #entrada form{background:#212429;border-color:#3a3e45}[data-theme=dark] #entrada input{background:#17191c;border-color:#454a52}[data-theme=dark] #entrada .lg img{background:#fff;border-radius:6px;padding:2px}[data-theme=dark] #entrada p{color:#ff9d8a}[data-theme=dark] #entrada .gm small{color:#a9adb3}';
  d.head.appendChild(st);

  async function calcular(u, p){
    const enc = new TextEncoder(), sal = Uint8Array.from(ACESSO.sal.match(/../g), h => parseInt(h, 16));
    const k = await crypto.subtle.importKey('raw', enc.encode(u.trim().toLowerCase() + '\n' + p), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name:'PBKDF2', hash:'SHA-256', salt:sal, iterations:ACESSO.it }, k, 256);
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }

  quando(() => {
    d.body.inert = true;
    const e = d.createElement('div');
    e.id = 'entrada';
    e.innerHTML = '<form><div class="lg"><div class="gm"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="none" stroke="#D9A115" stroke-width="6"/><circle cx="50" cy="50" r="38" fill="#D9A115"/><path d="M22 66 L40 34 L52 54 L60 42 L78 66 Z" fill="#6E747A"/></svg>' +
      '<div><b>Geo<i>ide</i></b><small>Geosystems</small></div></div><img src="drote-logo.png" alt="DROTE"></div>' +
      '<h1>Nivelamento da Madeira</h1>' +
      '<label>Utilizador<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>' +
      '<label>Password<input name="password" type="password" autocomplete="current-password" required></label>' +
      '<p role="alert"></p><button type="submit">Entrar</button></form>';
    raiz.appendChild(e);
    const f = e.querySelector('form'), m = e.querySelector('p'), b = e.querySelector('button');
    f.username.focus();
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      b.disabled = true; m.textContent = '';
      let h = '';
      try { h = await calcular(f.username.value, f.password.value); } catch(x){ m.textContent = 'Este navegador não permite entrar. Use uma versão recente.'; b.disabled = false; return; }
      b.disabled = false;
      if(h !== ACESSO.hash){ m.textContent = 'Utilizador ou password incorretos.'; f.password.value = ''; f.password.focus(); return; }
      try { localStorage.setItem(CHAVE, JSON.stringify({ v:h.slice(0, 16), ate:Date.now() + DIAS * 864e5 })); location.reload(); }
      catch(x){ st.remove(); e.remove(); d.body.inert = false; }   // sem armazenamento: entra so nesta pagina
    });
  });
})();
