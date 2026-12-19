/* AnimeX Royal — player global da música oficial
   Música: KRAZION.DJ
   Uso em qualquer página do site: <script src="assets/musica-player.js" defer></script>
   Não força autoplay (navegador bloqueia): toca no botão ou retoma
   após a primeira interação se a pessoa já tinha deixado tocando. */
(function () {
  if (window.__animexMusicaPlayer) return;
  window.__animexMusicaPlayer = true;

  var LS_VOL = 'animex-musica-volume';
  var LS_PLAY = 'animex-musica-tocando';
  var audio = null, blobUrl = null, carregando = false;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var volSalvo = parseFloat(lsGet(LS_VOL));
  var volume = isNaN(volSalvo) ? 0.7 : Math.min(1, Math.max(0, volSalvo));

  var css = document.createElement('style');
  css.textContent =
    '#animex-player{position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;' +
    'max-width:520px;margin:0 auto;display:flex;align-items:center;gap:10px;' +
    'background:rgba(27,15,46,.92);border:1px solid rgba(255,179,209,.55);' +
    'border-radius:16px;padding:10px 14px;color:#fff7fb;' +
    'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;' +
    'box-shadow:0 8px 28px rgba(0,0,0,.45);backdrop-filter:blur(6px)}' +
    '#animex-player button{flex:0 0 auto;width:44px;height:44px;border:0;border-radius:50%;' +
    'background:linear-gradient(135deg,#ff5fa2,#b45cff);color:#fff;font-size:18px;cursor:pointer}' +
    '#animex-player .info{flex:1 1 auto;min-width:0;line-height:1.25}' +
    '#animex-player .titulo{font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#animex-player .credito{font-size:12px;color:#ffb3d1}' +
    '#animex-player .vol{display:flex;align-items:center;gap:6px;flex:0 0 auto;font-size:14px}' +
    '#animex-player input[type=range]{width:84px;accent-color:#ff5fa2}';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.id = 'animex-player';
  box.innerHTML =
    '<button type="button" id="animex-play" aria-label="Tocar ou pausar a música">▶</button>' +
    '<div class="info"><div class="titulo">🌸 AnimeX Royal — música oficial</div>' +
    '<div class="credito">Música: KRAZION.DJ</div></div>' +
    '<label class="vol" aria-label="Volume">🔊' +
    '<input type="range" id="animex-volume" min="0" max="100" step="1"></label>';
  document.body.appendChild(box);

  var btn = box.querySelector('#animex-play');
  var slider = box.querySelector('#animex-volume');
  slider.value = Math.round(volume * 100);

  function caminhoAudio() {
    var s = document.currentScript;
    if (s && s.src) return s.src.replace(/musica-player\.js.*$/, 'animex-royal-musica.b64.txt');
    return 'assets/animex-royal-musica.b64.txt';
  }
  var urlB64 = caminhoAudio();

  function atualizarBotao() {
    btn.textContent = (audio && !audio.paused) ? '⏸' : '▶';
  }

  function carregarAudio() {
    if (audio) return Promise.resolve(audio);
    if (carregando) return carregando;
    btn.textContent = '…';
    carregando = fetch(urlB64)
      .then(function (r) { if (!r.ok) throw new Error('audio ' + r.status); return r.text(); })
      .then(function (b64) {
        var bin = atob(b64.replace(/\s+/g, ''));
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        audio = new Audio(blobUrl);
        audio.loop = true;
        audio.volume = volume;
        audio.addEventListener('play', function () { lsSet(LS_PLAY, '1'); atualizarBotao(); });
        audio.addEventListener('pause', function () { lsSet(LS_PLAY, '0'); atualizarBotao(); });
        return audio;
      })
      .catch(function () { btn.textContent = '▶'; carregando = false; throw new Error('falha audio'); });
    return carregando;
  }

  function tocar() {
    carregarAudio().then(function (a) { a.volume = volume; return a.play(); })
      .then(atualizarBotao).catch(atualizarBotao);
  }
  function pausar() { if (audio) audio.pause(); atualizarBotao(); }

  btn.addEventListener('click', function () {
    if (audio && !audio.paused) pausar(); else tocar();
  });

  slider.addEventListener('input', function () {
    volume = slider.value / 100;
    lsSet(LS_VOL, String(volume));
    if (audio) audio.volume = volume;
  });

  /* Retoma sozinho após a primeira interação, só se já estava tocando antes. */
  if (lsGet(LS_PLAY) === '1') {
    var retomar = function () {
      document.removeEventListener('pointerdown', retomar);
      document.removeEventListener('keydown', retomar);
      tocar();
    };
    document.addEventListener('pointerdown', retomar);
    document.addEventListener('keydown', retomar);
  }
})();
