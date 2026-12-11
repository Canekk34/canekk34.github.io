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
  const minis = !zonaMinis ? [] : items.map((item, i) => {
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
    // primer elemento cuyo centro ya pasó el borde izquierdo visible
    indice = items.findIndex((it) => it.offsetLeft - pista.offsetLeft + it.clientWidth / 2 > pista.scrollLeft);
    if (indice < 0) indice = items.length - 1;
    actual.textContent = String(indice + 1).padStart(2, '0');
    const alInicio = pista.scrollLeft < 2;
    const alFinal = pista.scrollLeft + pista.clientWidth >= pista.scrollWidth - 2;
    anterior.disabled = indice === 0 || alInicio;
    siguiente.disabled = indice === items.length - 1 || alFinal;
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

// Visor con pestañas (Paneles / Video): detiene el video al salir de su pestaña
document.querySelectorAll('[data-visor]').forEach((visor) => {
  const tabs = [...visor.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return;
  const mostrar = (tab) => {
    tabs.forEach((t) => {
      const activa = t === tab;
      t.setAttribute('aria-selected', activa);
      t.tabIndex = activa ? 0 : -1;
      const vista = visor.querySelector('#' + t.getAttribute('aria-controls'));
      if (!vista) return;
      if (!activa && !vista.hidden) {
        vista.querySelectorAll('iframe').forEach((f) => { const src = f.src; f.src = ''; f.src = src; });
      }
      vista.hidden = !activa;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => mostrar(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); mostrar(n); }
    });
  });
});

// Comparador: resalta la versión que estás viendo y deja tocar las etiquetas para ver una completa
document.querySelectorAll('.comparar').forEach((comparador) => {
  const marco = comparador.querySelector('.comparar__marco');
  const control = comparador.querySelector('input[type="range"]');
  const antes = comparador.querySelector('.comparar__chip--antes');
  const despues = comparador.querySelector('.comparar__chip--despues');
  if (!marco || !control || !antes || !despues) return;
  const marcar = () => {
    const v = Number(control.value);
    marco.dataset.lado = v > 55 ? 'antes' : v < 45 ? 'despues' : 'mitad';
  };
  const ir = (v) => { control.value = v; control.dispatchEvent(new Event('input')); };
  [[antes, 100], [despues, 0]].forEach(([chip, v]) => {
    chip.setAttribute('role', 'button');
    chip.tabIndex = 0;
    chip.addEventListener('click', () => ir(v));
    chip.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(v); } });
  });
  control.addEventListener('input', marcar);
  marcar();
});
