// Portafolio de Canek — interacciones
// Por ahora: el comparador blockout → final y el año del pie.

document.querySelectorAll('.comparar').forEach((comparador) => {
  const marco = comparador.querySelector('.comparar__marco');
  const control = comparador.querySelector('input[type="range"]');
  if (!marco || !control) return;

  const mover = () => marco.style.setProperty('--pos', control.value + '%');
  control.addEventListener('input', mover);
  mover();
});

document.querySelectorAll('[data-anio]').forEach((el) => {
  el.textContent = new Date().getFullYear();
});

// Carrusel de paneles: flechas, teclado, deslizar, miniaturas y pantalla completa
document.querySelectorAll('[data-carrusel]').forEach((carrusel) => {
  const pista = carrusel.querySelector('.carrusel__pista');
  const items = [...pista.querySelectorAll('.carrusel__item')];
  const actual = carrusel.querySelector('[data-actual]');
  const anterior = carrusel.querySelector('[data-anterior]');
  const siguiente = carrusel.querySelector('[data-siguiente]');
  const completa = carrusel.querySelector('[data-completa]');
  const zonaMinis = carrusel.querySelector('[data-miniaturas]');
  let indice = 0;

  const ir = (i) => {
    indice = Math.max(0, Math.min(items.length - 1, i));
    pista.scrollTo({ left: items[indice].offsetLeft - pista.offsetLeft, behavior: 'smooth' });
  };

  // Miniaturas: usan la imagen del panel si ya existe, si no, el número
  const minis = items.map((item, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carrusel__mini';
    b.setAttribute('aria-label', 'Ir al panel ' + (i + 1));
    const img = item.querySelector('img');
    if (img) { const m = img.cloneNode(); m.alt = ''; b.appendChild(m); }
    else { b.textContent = String(i + 1).padStart(2, '0'); }
    b.addEventListener('click', () => ir(i));
    zonaMinis.appendChild(b);
    return b;
  });

  const actualizar = () => {
    const centro = pista.scrollLeft + pista.clientWidth / 2;
    indice = items.findIndex((it) => it.offsetLeft - pista.offsetLeft + it.clientWidth > centro);
    if (indice < 0) indice = items.length - 1;
    actual.textContent = String(indice + 1).padStart(2, '0');
    anterior.disabled = indice === 0;
    siguiente.disabled = indice === items.length - 1;
    minis.forEach((m, i) => m.setAttribute('aria-current', i === indice ? 'true' : 'false'));
  };

  anterior.addEventListener('click', () => ir(indice - 1));
  siguiente.addEventListener('click', () => ir(indice + 1));
  pista.addEventListener('scroll', () => requestAnimationFrame(actualizar), { passive: true });
  pista.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(indice + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(indice - 1); }
  });

  if (completa && pista.requestFullscreen) {
    completa.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else pista.requestFullscreen().then(() => { pista.focus(); ir(indice); });
    });
    document.addEventListener('fullscreenchange', () => ir(indice));
  } else if (completa) {
    completa.hidden = true;
  }

  actualizar();
});
