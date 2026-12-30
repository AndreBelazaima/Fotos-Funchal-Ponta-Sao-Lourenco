/* Ficha (monografia) de marca em A4, pronta a imprimir ou guardar em PDF.
   Abre numa janela nova: uma ficha por ponto, com fotografia, dados, mapas de localizacao e marcas adjacentes. */
(function(){
  const CAT_LABEL = { estaca:'Marca', test:'Testemunha', no:'Marco NP', aux:'Ponto auxiliar', sing:'Vértice / estação' };
  const nf = (v, d) => v.toLocaleString('pt-PT', { minimumFractionDigits:d, maximumFractionDigits:d });
  const sgn = (v, d) => (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), d);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  // Mapa de satelite (Esri World Imagery) centrado no ponto, num quadro de lado 2*halfM metros.
  function mapaUrl(lat, lon, halfM, w, h){
    const R = 6378137, x = R * lon * Math.PI / 180, y = R * Math.log(Math.tan(Math.PI/4 + lat * Math.PI / 360));
    const hh = halfM * h / w;
    return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=' +
      [x - halfM, y - hh, x + halfM, y + hh].map(v => v.toFixed(1)).join(',') +
      '&bboxSR=3857&imageSR=3857&size=' + w + ',' + h + '&format=jpg&f=image';
  }

  function mapa(p, halfM, titulo, barraM, barraTxt){
    const larg = 2 * halfM;
    return '<figure class="mapa"><div class="mq"><img src="' + mapaUrl(p.lat, p.lon, halfM, 900, 520) + '" alt="">' +
      '<i class="pin"></i><b class="norte">N<em>&#8593;</em></b>' +
      '<div class="escala" style="width:' + (barraM / larg * 100).toFixed(2) + '%"><span>' + barraTxt + '</span></div></div>' +
      '<figcaption>' + titulo + '</figcaption></figure>';
  }

  function adjacentes(p){
    const i = PROFILE.indexOf(p);
    if(i < 0) return '';
    const lin = (q, rot) => '<tr><td class="rot">' + rot + '</td><td><b>' + esc(q.nome) + '</b></td><td class="r">' + nf(q.e, 2) + '</td><td class="r">' +
      sgn(q.e - p.e, 2) + '</td><td class="r">' + nf(Math.abs(q.dist - p.dist), 0) + '</td></tr>';
    const linhas = (i > 0 ? lin(PROFILE[i-1], 'Anterior · para o Funchal') : '') +
                   (i < PROFILE.length - 1 ? lin(PROFILE[i+1], 'Seguinte · para ' + esc(SECAO.curto)) : '');
    if(!linhas) return '';
    return '<div class="sec">Marcas adjacentes no traçado</div><table><thead><tr><th></th><th>Ponto</th><th class="r">Cota (m)*</th>' +
      '<th class="r">Desnível (m)</th><th class="r">Distância (m)</th></tr></thead><tbody>' + linhas + '</tbody></table>';
  }

  function fichaHtml(p, k, n){
    const cat = CAT_LABEL[p.cat] || 'Ponto';
    const utm = (p.mE != null && p.pN != null)
      ? '<div class="par"><span>E</span><b>' + nf(p.mE, 2) + ' m</b></div><div class="par"><span>N</span><b>' + nf(p.pN, 2) + ' m</b></div>'
      : '<div class="par"><b>—</b></div>';
    const foto = p.hasImg
      ? '<img src="' + esc(p.img) + '" alt="Fotografia da marca ' + esc(p.nome) + '">'
      : '<div class="semfoto">Sem fotografia disponível</div>';
    return '<section class="ficha">' +
      '<header><div class="brand">GEOIDE<small>GEOSYSTEMS, SA</small></div>' +
        '<div class="ent"><div class="tr"><b>Ficha de marca</b><br>' + esc(SECAO.titulo) + '</div><img src="' + esc(new URL('drote-logo.png', location.href).href) + '" alt="DROTE"></div></header>' +
      '<div class="head"><h1>' + esc(p.nome) + '</h1><div class="tags"><span class="tag">' + esc(cat) + '</span></div></div>' +
      (p.desig ? '<div class="desig">' + esc(p.desig) + '</div>' : '') +
      '<div class="grid">' +
        '<div class="fotoq"><div class="foto">' + foto + '</div></div>' +
        '<div class="dados">' +
          '<div class="cota"><span>Cota (z)</span><b>' + nf(p.e, 2) + '<small> m</small></b>' + (p.cotaNota ? '<em>' + esc(p.cotaNota) + '</em>' : '') + '</div>' +
          '<div class="bloco"><span class="rot">Coordenadas UTM 28N</span>' + utm + '</div>' +
          '<div class="bloco"><span class="rot">Latitude / Longitude (WGS84)</span>' +
            '<div class="par"><span>φ</span><b>' + p.lat.toFixed(6) + '°</b></div>' +
            '<div class="par"><span>λ</span><b>' + p.lon.toFixed(6) + '°</b></div></div>' +
        '</div>' +
      '</div>' +
      '<div class="mapas">' + mapa(p, 350, 'Pormenor', 100, '100 m') + mapa(p, 3500, 'Enquadramento', 1000, '1 km') + '</div>' +
      adjacentes(p) +
      '<div class="nota">* Cotas provisórias (não ajustadas), niveladas a partir da marca IH BH 42/11 (cota 3,990 m). Coordenadas WGS84 / UTM 28N. Imagens de satélite: Esri World Imagery.</div>' +
      '<footer><span>Geoide Geosystems, SA · ' + esc(SECAO.doc) + '</span><span>Ficha de ' + new Date().toLocaleDateString('pt-PT') +
        (n > 1 ? ' · ' + (k + 1) + ' de ' + n : '') + '</span></footer>' +
    '</section>';
  }

  const CSS = '@page{size:A4;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    'body{margin:0;font-family:"Segoe UI",Arial,sans-serif;color:#1d1d1b;font-size:10pt;line-height:1.35}' +
    '.ficha{width:210mm;height:296.5mm;padding:9mm 15mm 0;position:relative;page-break-after:always;overflow:hidden}.ficha:last-child{page-break-after:auto}' +
    'header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.4px solid #E5AC14;padding-bottom:5px}' +
    '.ent{display:flex;align-items:flex-end;gap:4mm}.ent img{height:11.5mm;width:auto;display:block}' +
    '.brand{font-weight:800;letter-spacing:.16em;font-size:12pt}.brand small{display:block;color:#8E8F90;font-weight:600;letter-spacing:.22em;font-size:6.6pt;margin-top:1px}' +
    '.tr{font-size:8.2pt;color:#666;text-align:right;line-height:1.4}.tr b{color:#1d1d1b;font-size:9pt;letter-spacing:.04em;text-transform:uppercase}' +
    '.head{display:flex;align-items:center;justify-content:space-between;margin:5.5mm 0 5mm}' +
    '.desig{margin:-3mm 0 4mm;font-size:9.5pt;color:#555}' +
    'h1{font-size:30pt;margin:0;letter-spacing:-.015em;line-height:1}' +
    '.tags{display:flex;gap:6px}.tag{background:#E5AC14;color:#1d1d1b;font-size:8.2pt;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:4px 11px;border-radius:3px}' +
    '.grid{display:grid;grid-template-columns:97mm 1fr;gap:8mm}' +
    '.foto{width:97mm;height:129.5mm;border:1px solid #cfc8b6;background:#f6f4ef;display:flex;align-items:center;justify-content:center;overflow:hidden}' +
    '.foto img{width:100%;height:100%;object-fit:contain;display:block}.semfoto{color:#8E8F90;font-size:10pt}' +
    '.dados{display:flex;flex-direction:column;gap:4mm}' +
    '.cota{background:#faf8f2;border:1px solid #e6e1d6;border-left:4px solid #E5AC14;padding:3mm 4mm}' +
    '.cota span,.rot{display:block;font-size:7.2pt;color:#6b6b6b;text-transform:uppercase;letter-spacing:.07em}' +
    '.cota em{display:block;font-style:normal;font-weight:700;font-size:9.5pt;color:#9a6b00;margin-top:1mm}' +
    '.cota b{font-size:26pt;line-height:1.1;letter-spacing:-.01em}.cota small{font-size:12pt;font-weight:600;color:#555}' +
    '.bloco{border-bottom:1px solid #e6e1d6;padding-bottom:3mm}.par{display:flex;gap:7px;align-items:baseline;margin-top:2px}' +
    '.par span{width:12px;color:#8E8F90;font-size:9pt;font-weight:600}.par b{font-size:10.5pt;font-variant-numeric:tabular-nums}' +
    '.mapas{display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-top:6mm}.mapa{margin:0}' +
    '.mq{position:relative;border:1px solid #cfc8b6;line-height:0;overflow:hidden}.mq img{width:100%;height:auto;display:block}' +
    '.pin{position:absolute;left:50%;top:50%;width:15px;height:15px;margin:-7.5px 0 0 -7.5px;background:#E5AC14;border:2.5px solid #111;border-radius:50%;box-shadow:0 0 0 2px #fff}' +
    '.norte{position:absolute;right:6px;top:5px;background:rgba(255,255,255,.9);width:20px;height:24px;font-size:9pt;line-height:1;text-align:center;padding-top:3px;border-radius:3px}.norte em{display:block;font-style:normal;font-size:9pt;margin-top:1px}' +
    '.escala{position:absolute;left:8px;bottom:8px;height:6px;border:1.6px solid #fff;border-top:none;box-shadow:0 1px 2px rgba(0,0,0,.7)}' +
    '.escala span{position:absolute;left:0;bottom:6px;font-size:7.5pt;line-height:1;color:#fff;font-weight:700;text-shadow:0 0 3px #000,0 0 3px #000}' +
    'figcaption{font-size:8pt;color:#555;margin-top:3px;font-weight:600}' +
    '.sec{margin:6mm 0 2mm;font-size:9.5pt;font-weight:700;padding-left:7px;border-left:4px solid #E5AC14;line-height:1.2}' +
    'table{width:100%;border-collapse:collapse;font-size:9pt}th{text-align:left;font-size:7pt;color:#6b6b6b;text-transform:uppercase;letter-spacing:.05em;border-bottom:1.5px solid #8E8F90;padding:3px 6px}' +
    'td{padding:5px 6px;border-bottom:1px solid #e6e1d6}td.r,th.r{text-align:right;font-variant-numeric:tabular-nums}td.rot{color:#6b6b6b;font-size:8pt}' +
    '.nota{position:absolute;left:15mm;right:15mm;bottom:14mm;font-size:7.8pt;color:#777}' +
    'footer{position:absolute;left:15mm;right:15mm;bottom:7mm;display:flex;justify-content:space-between;font-size:7pt;color:#8E8F90;border-top:1px solid #e6e1d6;padding-top:3px}' +
    '@media screen{body{background:#ddd}.ficha{background:#fff;margin:8px auto;box-shadow:0 1px 6px rgba(0,0,0,.25)}}';

  window.fichaMarca = function(arg){
    const nomes = Array.isArray(arg) ? arg : [arg];
    const pts = nomes.map(n => POINTS.find(p => p.n === n)).filter(Boolean);
    if(!pts.length) return;
    const w = window.open('', '_blank');
    if(!w){ alert('O navegador bloqueou a janela da ficha. Permita janelas pop-up para este site.'); return; }
    const titulo = pts.length === 1 ? 'Ficha ' + pts[0].nome : 'Fichas das marcas (' + pts.length + ')';
    w.document.write('<!doctype html><html lang="pt"><head><meta charset="utf-8"><title>' + esc(titulo) + '</title><style>' + CSS + '</style></head><body>' +
      pts.map((p, k) => fichaHtml(p, k, pts.length)).join('') +
      '<script>window.addEventListener("load",function(){setTimeout(function(){window.focus();window.print()},400)})<\/script></body></html>');
    w.document.close();
  };

  // "Comunicar problema com esta marca": janela com o tipo de problema. Ao reportar, o envio corre em segundo plano
  // para o servico em REPORTAR_URL (servico_reportar\worker.js), que guarda e envia o email. Os enderecos de email
  // estao so no servico. Sem rede, o reporte fica guardado no aparelho e segue quando houver ligacao.
  const REPORTAR_URL = window.REPORTAR_URL || '';
  const PROBLEMAS = ['Marca danificada', 'Marca destruída', 'Outro'];
  const FILA = 'reportes-pendentes';
  let dlg = null, marcaDlg = null, aEnviar = null;

  const lerFila = () => { try { return JSON.parse(localStorage.getItem(FILA)) || []; } catch(e){ return []; } };
  const gravarFila = f => { try { localStorage.setItem(FILA, JSON.stringify(f)); return true; } catch(e){ return false; } };

  function aviso(txt){
    let el = document.getElementById('probAviso');
    if(!el){ el = document.createElement('div'); el.id = 'probAviso'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = txt; el.classList.add('ver');
    clearTimeout(aviso.t); aviso.t = setTimeout(() => el.classList.remove('ver'), 5000);
  }

  // 'ok' = recebido; 'recusado' = o servico nao aceita (nao vale a pena repetir); 'falhou' = tentar mais tarde
  async function enviarUm(rep){
    if(!REPORTAR_URL) return 'falhou';
    try {
      const r = await fetch(REPORTAR_URL, { method:'POST', keepalive:!rep.foto, headers:{ 'Content-Type':'application/json' },
        body:JSON.stringify(rep), signal:AbortSignal.timeout(rep.foto ? 60000 : 15000) });
      return r.ok ? 'ok' : (r.status === 400 || r.status === 413 ? 'recusado' : 'falhou');
    } catch(e){ return 'falhou'; }
  }
  // Envia o que estiver pendente, um de cada vez; devolve o resultado por id
  function despachar(){
    if(aEnviar) return aEnviar.then(despachar);
    aEnviar = (async () => {
      const res = {};
      for(const rep of lerFila()){
        res[rep.id] = await enviarUm(rep);
        if(res[rep.id] !== 'falhou') gravarFila(lerFila().filter(x => x.id !== rep.id));
      }
      return res;
    })().finally(() => { aEnviar = null; });
    return aEnviar;
  }
  window.addEventListener('online', () => { if(lerFila().length) despachar(); });
  if(lerFila().length) setTimeout(despachar, 3000);

  // Reduz a fotografia no aparelho (lado maior 1280 px, JPEG); ao redesenhar perdem-se tambem os dados EXIF
  async function reduzirFoto(file){
    const url = URL.createObjectURL(file);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      const r = c.toDataURL('image/jpeg', .78);
      if(!r.startsWith('data:image/jpeg')) throw new Error('jpeg');
      return r;
    } finally { URL.revokeObjectURL(url); }
  }

  async function reportar(p, tipo, descr, foto){
    // Sem servico configurado: demonstracao. Nada e enviado nem guardado.
    if(!REPORTAR_URL){ aviso('Demonstração: o envio ainda não está ativo.'); return; }
    const rep = { id:crypto.randomUUID(), marca:p.nome, antigo:p.antigo || '', troco:SECAO.titulo, tipo, descr,
      lat:+p.lat.toFixed(6), lon:+p.lon.toFixed(6), data:new Date().toISOString() };
    if(foto) rep.foto = foto;
    const guardado = gravarFila(lerFila().concat(rep));
    const r = guardado ? (await despachar())[rep.id] : await enviarUm(rep);
    aviso(r === 'ok' ? 'Problema reportado. Obrigado.' :
      r === 'recusado' || !guardado ? 'Não foi possível reportar. Tente novamente.' :
      'Sem ligação. O problema fica guardado e é reportado automaticamente.');
  }

  function criarDialogo(){
    const st = document.createElement('style');
    st.textContent =
      '.prob{border:none;border-radius:14px;padding:0;width:min(400px,calc(100vw - 28px));max-height:calc(100dvh - 28px);background:var(--surface);color:var(--ink);box-shadow:var(--shadow);font-family:inherit}' +
      '.prob::backdrop{background:rgba(14,15,17,.6)}' +
      '.prob form{padding:18px 18px 16px;display:flex;flex-direction:column;gap:10px;margin:0}' +
      '.prob h3{font-size:16px}.prob .pm{font-size:12.5px;color:var(--ink-soft);margin:-6px 0 4px}' +
      '.prob fieldset{border:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}' +
      '.prob .op{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 13px;border:1px solid var(--line-strong);border-radius:9px;cursor:pointer;font-size:14px;font-weight:500}' +
      '.prob .op:has(input:checked){border-color:var(--gold);background:var(--gold-tint)}' +
      '.prob input[type=radio]{accent-color:var(--gold);width:17px;height:17px;margin:0;flex:0 0 auto}' +
      '.prob .descr{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600}.prob .descr[hidden]{display:none}' +
      '.prob textarea{font:400 16px/1.4 inherit;font-family:inherit;color:var(--ink);background:var(--paper);border:1px solid var(--line-strong);border-radius:9px;padding:9px 11px;min-height:84px;resize:vertical;width:100%}' +
      '.prob textarea:focus-visible,.prob button:focus-visible{outline:2px solid var(--gold);outline-offset:1px}' +
      '.prob .conta{font-weight:400;color:var(--ink-soft);font-size:11.5px;text-align:right}' +
      '.prob .foto{position:relative;display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;border:1px dashed var(--line-strong);border-radius:9px;cursor:pointer;font-size:13.5px;font-weight:600;color:var(--ink-soft)}.prob .foto svg{width:19px;height:19px}' +
      '.prob .foto input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.prob .foto:focus-within{outline:2px solid var(--gold);outline-offset:1px}.prob .foto[hidden],.prob .fotov[hidden]{display:none}' +
      '.prob .fotov{display:flex;align-items:center;gap:12px;font-size:12.5px;color:var(--ink-soft)}.prob .fotov img{width:84px;height:64px;object-fit:cover;border-radius:8px;border:1px solid var(--line-strong)}.prob .fotov button{margin-left:auto;min-height:38px}' +
      '.prob .erro{margin:0;font-size:12.5px;color:#C1471D}.prob .erro:empty{display:none}' +
      '.prob .bts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:4px}' +
      '.prob button{font:600 13.5px inherit;font-family:inherit;min-height:42px;padding:0 15px;border-radius:9px;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);cursor:pointer}' +
      '.prob button.ok{background:#D9A115;border-color:#D9A115;color:#2b1e00}.prob button:disabled{opacity:.45;cursor:default}' +
      '#probAviso{position:fixed;left:50%;bottom:28px;transform:translate(-50%,16px);z-index:6000;max-width:calc(100vw - 32px);background:#22252A;color:#fff;font-size:13.5px;font-weight:500;line-height:1.35;padding:11px 16px;border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}' +
      '#probAviso.ver{opacity:1;transform:translate(-50%,0)}@media (prefers-reduced-motion:reduce){#probAviso{transition:none}}';
    document.head.appendChild(st);
    dlg = document.createElement('dialog');
    dlg.className = 'prob';
    dlg.setAttribute('aria-labelledby', 'probTit');
    dlg.innerHTML = '<form><h3 id="probTit">Comunicar problema</h3><div class="pm"></div>' +
      '<fieldset aria-label="Tipo de problema">' + PROBLEMAS.map(t => '<label class="op"><input type="radio" name="prob" value="' + t + '">' + t + '</label>').join('') + '</fieldset>' +
      '<label class="descr" hidden>Breve descrição<textarea maxlength="300" placeholder="O que se passa com a marca?"></textarea><span class="conta"></span></label>' +
      '<label class="foto"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>Juntar fotografia (opcional)</span><input type="file" accept="image/*"></label>' +
      '<div class="fotov" hidden><img alt="Fotografia a enviar"><span>Fotografia junta</span><button type="button">Retirar</button></div><p class="erro" role="alert"></p>' +
      '<div class="bts"><button type="button" class="fechar">Cancelar</button><button type="submit" class="ok">Reportar</button></div></form>';
    document.body.appendChild(dlg);
    const q = s => dlg.querySelector(s), txt = q('textarea'), fi = q('input[type=file]');
    let foto = '', pedido = 0;   // pedido: ignora uma foto que acabe de ser tratada depois de fechar ou trocar
    const tipo = () => (q('input[name=prob]:checked') || {}).value || '';
    const outro = () => tipo() === 'Outro';
    const descr = () => outro() ? txt.value.trim().replace(/\s*\n\s*/g, ' ') : '';
    const estado = () => {
      q('.descr').hidden = !outro();
      q('.conta').textContent = txt.value.length + ' / 300';
      q('.ok').disabled = !tipo() || (outro() && !descr()) || q('.foto').classList.contains('ocupado');
    };
    const porFoto = f => { foto = f; fi.value = ''; q('.foto').hidden = !!f; q('.fotov').hidden = !f; if(f) q('.fotov img').src = f; else q('.fotov img').removeAttribute('src'); };
    const ocupado = v => { q('.foto').classList.toggle('ocupado', v); q('.foto span').textContent = v ? 'A preparar a fotografia…' : 'Juntar fotografia (opcional)'; estado(); };
    fi.addEventListener('change', async () => {
      const f = fi.files[0], n = ++pedido;
      if(!f) return;
      q('.erro').textContent = ''; ocupado(true);
      let r = '';
      try { r = await reduzirFoto(f); } catch(e){}
      if(n !== pedido) return;
      ocupado(false); porFoto(r);
      if(!r) q('.erro').textContent = 'Não foi possível ler esta fotografia. Experimente outra.';
    });
    q('.fotov button').addEventListener('click', () => { porFoto(''); fi.focus(); });
    dlg.repor = () => { q('form').reset(); pedido++; q('.erro').textContent = ''; porFoto(''); ocupado(false); q('.pm').textContent = marcaDlg.nome + (marcaDlg.desig ? ' · ' + marcaDlg.desig : ''); estado(); };
    q('fieldset').addEventListener('change', () => { estado(); if(outro()) txt.focus(); });
    txt.addEventListener('input', estado);
    q('.fechar').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if(e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => e.stopPropagation());   // as teclas nao mexem no mapa por tras
    q('form').addEventListener('submit', e => {
      e.preventDefault();
      if(q('.ok').disabled) return;
      dlg.close();
      reportar(marcaDlg, tipo(), descr(), foto);
    });
  }

  window.comunicarProblema = function(nome){
    const p = POINTS.find(q => q.n === nome);
    if(!p) return;
    if(!dlg) criarDialogo();
    marcaDlg = p;
    dlg.repor();
    dlg.showModal();
  };

  // Fichas de todos os pontos visiveis na lista (respeita os filtros), pela ordem do perfil (Funchal -> fim)
  window.fichasVisiveis = function(){
    const lista = PROFILE.filter(p => typeof matchesFilter === 'function' ? matchesFilter(p) : true).map(p => p.n);
    if(lista.length > 12 && !confirm('Vão ser geradas ' + lista.length + ' fichas (uma por página). Continuar?')) return;
    window.fichaMarca(lista);
  };
})();
