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
