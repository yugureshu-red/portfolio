(() => {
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
    const thumb = shot.querySelector('img');
    canvas.classList.toggle('long', thumb.height > thumb.width * 1.5);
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
  document.querySelector('[data-report]').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.querySelector('#report .shot').click();
  });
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
