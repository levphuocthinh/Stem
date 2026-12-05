import {slides, chapters} from './lesson-data.js';
const nav = document.querySelector('#chapters');
const stage = document.querySelector('#slide');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const jump = document.querySelector('#jump');
const progress = document.querySelector('#progress');
const fullscreen = document.querySelector('#fullscreen');
const exitFullscreen = document.querySelector('#exit-fullscreen');
const presentation = document.querySelector('#presentation');
let index = 0;

chapters.forEach(({title, start}, i) => {
  const item = document.createElement('a');
  item.className = 'chapter';
  item.href = '#slide-' + (start + 1);
  item.innerHTML = `<span aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span>${title}</span>`;
  nav.append(item);
});
slides.forEach(({title}, i) => jump.add(new Option(`${i + 1} / ${slides.length} · ${title}`, i)));
progress.max = slides.length;

function render() {
  const match = /^#slide-(\d+)$/.exec(location.hash);
  index = Math.max(0, Math.min(slides.length - 1, Number(match?.[1] || 1) - 1));
  stage.innerHTML = slides[index].body;
  stage.setAttribute('aria-label', `Slide ${index + 1} trên ${slides.length}. ${slides[index].title}`);
  previous.disabled = index === 0;
  next.disabled = index === slides.length - 1;
  jump.value = index;
  progress.value = index + 1;
  const active = chapters.findLastIndex(({start}) => start <= index);
  [...nav.children].forEach((item, i) => {
    if (i === active) item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  });
}

function go(target) {
  if (target >= 0 && target < slides.length) location.hash = 'slide-' + (target + 1);
}
previous.addEventListener('click', () => go(index - 1));
next.addEventListener('click', () => go(index + 1));
jump.addEventListener('change', () => go(Number(jump.value)));
window.addEventListener('hashchange', () => {
  render();
  stage.focus({preventScroll: true});
  stage.scrollIntoView({block: 'nearest'});
});
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && presentation.classList.contains('expanded')) {
    closePresentation();
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('select, video, input, textarea, [contenteditable]')) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  go(index + (event.key === 'ArrowLeft' ? -1 : 1));
});
function syncPresentation() {
  const active = document.fullscreenElement === presentation ||
    presentation.classList.contains('expanded');
  fullscreen.setAttribute('aria-pressed', String(active));
  exitFullscreen.hidden = !active;
  document.body.classList.toggle('presenting', active);
}

async function closePresentation() {
  if (document.fullscreenElement === presentation) await document.exitFullscreen();
  presentation.classList.remove('expanded');
  syncPresentation();
  fullscreen.focus({preventScroll: true});
}

fullscreen.addEventListener('click', async () => {
  try {
    if (document.fullscreenEnabled && presentation.requestFullscreen) {
      await presentation.requestFullscreen();
    } else {
      presentation.classList.add('expanded');
    }
  } catch {
    presentation.classList.add('expanded');
  }
  syncPresentation();
  exitFullscreen.focus({preventScroll: true});
});
exitFullscreen.addEventListener('click', closePresentation);
document.addEventListener('fullscreenchange', syncPresentation);
syncPresentation();
render();
if (new URLSearchParams(location.search).get('embed') === '1') document.body.classList.add('embedded-lesson');
