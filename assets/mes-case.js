(() => {
  // При отключённом JS все этапы видны друг под другом.
  const sequence = document.querySelector('[data-sequence]');
  const choices = sequence.querySelector('.choices');
  const buttons = [...choices.querySelectorAll('button')];
  function select(index) {
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
      document.getElementById(button.getAttribute('aria-controls')).hidden = i !== index;
    });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(i)));
  select(0);
  choices.hidden = false;

  const viewer = document.getElementById('viewer');
  if (!viewer.showModal) return;
  const shots = [...document.querySelectorAll('.shot')];
  const canvas = viewer.querySelector('.canvas');
  const image = canvas.querySelector('img');
  const zoom = viewer.querySelector('[data-zoom]');
  const counter = viewer.querySelector('[aria-live]');
  let current = 0;

  function setZoom(actual) {
    canvas.classList.toggle('actual', actual);
    zoom.textContent = actual ? 'Вписать' : '1:1';
    canvas.scrollTo(0, 0);
  }
  function show(index) {
    current = (index + shots.length) % shots.length;
    const shot = shots[current];
    image.style.setProperty('--native', shot.dataset.size + 'px');
    image.src = shot.href;
    image.alt = shot.querySelector('img').alt;
    counter.textContent = (current + 1) + ' / ' + shots.length;
    setZoom(false);
  }
  shots.forEach((shot, i) => shot.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(i);
    viewer.showModal();
  }));
  function toggle() { setZoom(!canvas.classList.contains('actual')); }
  image.addEventListener('click', toggle);
  zoom.addEventListener('click', toggle);
  viewer.querySelector('[data-prev]').addEventListener('click', () => show(current - 1));
  viewer.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => {
    if (event.target === canvas && canvas.classList.contains('actual')) return;
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
})();
