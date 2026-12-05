import {guidedLessons} from './guided-lessons.js';

const byId = id => document.getElementById(id);
const search = byId('search');
const player = byId('player');
const stage = byId('stage');
const view = stage.parentElement;
const selector = byId('resource');
const full = byId('fullscreen');
const pageInput = byId('page');
const prev = byId('prev');
const next = byId('next');
let courses, activeCourse, activeLesson, currentPdf, pdfTask, currentPpt, page = 1;
let products = {};
const scratchExamples = new Set(['bai-7', 'bai-9', 'bai-10', 'bai-11', 'bai-13']);
let loadVersion = 0, renderVersion = 0;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function action(text, href, filename) {
  const link = element('a', text, 'action');
  link.href = href;
  if (filename) link.download = filename;
  else { link.target = '_blank'; link.rel = 'noopener'; }
  return link;
}

const normalize = text => text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');

const lessonKey = lesson => activeCourse.id + '/' + lesson.id;
const lessonHref = lesson => '#' + activeCourse.id + '/' + encodeURIComponent(lesson.id) + classQuery();
const trackName = track => track === 'SPIKE' ? 'LEGO SPIKE' : track;

function renderLibrary() {
  let track = '';
  const navigation = byId('courses');
  navigation.replaceChildren();
  byId('course-nav-title').textContent = selectedClass ? 'Lớp của bạn' : 'Giáo trình';
  for (const course of selectedClass ? [activeCourse] : courses) {
    if (course.track !== track) {
      track = course.track;
      navigation.append(element('h3', trackName(track)));
    }
    const link = localLink(course.title, '#' + course.id + (selectedClass ? classQuery() : ''), '');
    link.append(element('span', String(course.lessons.length)));
    if (course === activeCourse) link.setAttribute('aria-current', 'page');
    navigation.append(link);
  }
  if (selectedClass) {
    const steps = stepNav(3);
    navigation.append(localLink('Đổi lớp', '#hoc', 'sidebar-extra'), localLink('Quay lại điểm danh', '#hoc/' + selectedClass.id, 'sidebar-extra'));
    byId('class-steps').replaceChildren(steps);
  } else byId('class-steps').replaceChildren();
  byId('track').textContent = selectedClass ? 'Lớp ' + selectedClass.id.toUpperCase() + ' · LEGO SPIKE' : trackName(activeCourse.track);
  byId('course-title').textContent = activeCourse.title;
  renderLessons();
}

function renderLessons() {
  const query = normalize(search.value.trim());
  const lessons = activeCourse.lessons.filter(lesson => normalize([lesson.title, ...lesson.resources.map(file => file.name)].join(' ')).includes(query));
  byId('count').textContent = lessons.length + (query ? ' mục phù hợp' : ' bài học và tài liệu');
  const listing = byId('lessons');
  listing.replaceChildren();
  for (const lesson of lessons) {
    const row = element('article', '', 'lesson-row');
    const available = lesson.legacy || lesson.resources.length > 0;
    const href = lessonHref(lesson);
    const number = lesson.title.match(/^Bài \d+(?= · |$)/)?.[0];
    const art = element('div', '', 'card-art');
    const imagePath = products[lessonKey(lesson)] || lessonExample(lesson.id);
    if (imagePath) {
      const thumb = element('img', '', 'lesson-thumb');
      thumb.src = imagePath;
      thumb.alt = '';
      thumb.loading = 'lazy';
      art.append(thumb);
    } else art.append(makeSubjectArt());
    if (number) art.append(element('span', number, 'lesson-number'));
    const content = element('div', '', 'lesson-copy');
    const title = element('h3');
    const topic = displayLessonTitle(lesson);
    title.append(available ? localLink(topic, href, '') : element('span', topic));
    const types = [...new Set(lesson.resources.map(file => file.label))].slice(0, 3);
    const slides = guidedLessons[lessonKey(lesson)];
    const metadata = slides ? slides.length + ' slide · Có video' : lesson.legacy ? '97 slide · Hướng dẫn lắp ráp' : available ? types.join(' · ') : 'Chưa có học liệu';
    content.append(title, element('p', metadata, 'muted'));
    row.append(art, content);
    if (available) row.append(localLink('Mở bài', href, 'card-action'));
    listing.append(row);
  }
  if (!lessons.length) listing.append(element('p', 'Không tìm thấy bài phù hợp trong Level này.', 'empty'));
}
const classGroups = [
  {id: 'g2', name: '2026-CUNGVH-STEM-G2-T7-08H00-11H00', course: 'spike-2', level: 'Level 2', attendance: 'https://docs.google.com/spreadsheets/d/1-Adew_WKzRizNqQaaIwRXvSGvNwymcpw8Af2sKFCxOU/edit?usp=sharing'},
  {id: 'g3', name: '2026-CUNGVH-STEM-G3-T7-08H00-11H00', course: 'spike-3', level: 'Level 3', attendance: 'https://docs.google.com/spreadsheets/d/1E9mohE3F8YK9IvaCCer04gBMN-OVGZkcfVFmU0vGSAA/edit?usp=drive_link'},
];

function localLink(text, href, className = 'action') {
  const link = element('a', text, className);
  link.href = href;
  return link;
}

function stepNav(current) {
  const list = element('ol', '', 'step-nav');
  list.setAttribute('aria-label', 'Các bước vào học');
  for (const [index, label] of ['Chọn lớp', 'Điểm danh', 'Chọn bài'].entries()) {
    const item = element('li');
    const n = index + 1;
    item.append(element('span', String(n)), element('strong', label));
    if (n === current) item.setAttribute('aria-current', 'step');
    if (n < current) item.classList.add('done');
    list.append(item);
  }
  return list;
}

function renderClassroom(classId) {
  const panel = byId('classroom');
  panel.replaceChildren();
  const group = classGroups.find(item => item.id === classId);
  panel.append(localLink(group ? 'Chọn lại lớp' : 'Trang chủ', group ? '#hoc' : '#', 'back-link'), stepNav(group ? 2 : 1));
  panel.append(element('h1', group ? 'Điểm danh lớp ' + group.id.toUpperCase() : 'Chọn lớp của bạn'));
  if (!group) {
    const list = element('div', '', 'class-grid');
    for (const item of classGroups) {
      const card = localLink('', '#hoc/' + item.id, 'class-card');
      card.append(element('p', 'LEGO SPIKE · ' + item.level, 'eyebrow'), element('h2', 'Lớp ' + item.id.toUpperCase()), element('p', 'Thứ Bảy · 08:00–11:00', 'muted'), element('span', item.name, 'class-code'));
      list.append(card);
    }
    panel.append(list, localLink('Bỏ qua và mở thư viện', '#tai-lieu', 'back-link'));
    return;
  }
  const card = element('section', '', 'attendance-card');
  card.append(element('p', 'LEGO SPIKE · ' + group.level, 'eyebrow'), element('h2', group.name), element('p', 'Mở Google Sheets để điểm danh. Khi xong, quay lại trang này để chọn bài.'));
  const buttons = element('div', '', 'attendance-actions');
  buttons.append(action('Mở bảng điểm danh', group.attendance), localLink('Tiếp tục chọn bài', '#' + group.course + '?lop=' + group.id, 'action primary'));
  card.append(buttons);
  panel.append(card);
}

function renderOverview(filter) {
  const holder = byId('overview-courses');
  const navigation = byId('overview-filters');
  holder.replaceChildren();
  navigation.replaceChildren();
  for (const [id, name] of [['', 'Tất cả'], ['spike', 'LEGO SPIKE'], ['scratch', 'Scratch']]) {
    const link = localLink(name, '#tai-lieu' + (id ? '/' + id : ''), 'filter-chip');
    if (id === (filter || '')) link.setAttribute('aria-current', 'page');
    navigation.append(link);
  }
  for (const track of ['SPIKE', 'Scratch']) {
    if (filter && track.toLowerCase() !== filter) continue;
    const section = element('section', '', 'course-section');
    const grid = element('div', '', 'course-grid');
    for (const course of courses.filter(entry => entry.track === track)) {
      const card = localLink('', '#' + course.id, 'class-card course-card');
      card.append(element('h3', course.title), element('p', course.lessons.length + ' mục', 'muted'));
      grid.append(card);
    }
    section.append(element('h2', trackName(track)), grid);
    holder.append(section);
  }
}
function renderResume() {
  const link = byId('resume');
  let stored;
  try { stored = JSON.parse(localStorage.getItem('stem-last-lesson')); } catch { return; }
  const course = courses.find(item => item.id === stored?.course);
  const lesson = course?.lessons.find(item => item.id === stored?.lesson);
  if (!lesson) return;
  link.href = '#' + course.id + '/' + encodeURIComponent(lesson.id);
  link.className = 'resume-link';
  link.textContent = 'Học tiếp: ' + lesson.title;
  link.hidden = false;
}

let selectedClass, currentScreen;
function route() {
  const [path, query] = location.hash.slice(1).split('?');
  const [id, encoded] = path.split('/');
  const course = courses.find(entry => entry.id === id);
  let key;
  try { key = decodeURIComponent(encoded || ''); } catch { key = ''; }
  const lesson = course?.lessons.find(entry => entry.id === key && (entry.legacy || entry.resources.length));
  const screen = lesson ? 'player' : course ? 'library' : id === 'hoc' ? 'classroom' : id === 'tai-lieu' ? 'overview' : 'home';
  for (const name of ['home', 'classroom', 'overview', 'library', 'player']) byId(name).hidden = name !== screen;
  if (currentScreen !== screen || (course && course !== activeCourse) || (lesson && lesson !== activeLesson)) window.scrollTo(0, 0);
  currentScreen = screen;
  for (const [link, active] of [['nav-library', screen === 'overview' || (!!course && !query)], ['nav-class', screen === 'classroom' || (!!course && !!query)]]) {
    if (active) byId(link).setAttribute('aria-current', 'page');
    else byId(link).removeAttribute('aria-current');
  }
  if (!lesson && activeLesson) {
    activeLesson = null;
    resetPlayer();
    view.classList.remove('expanded');
    syncFullscreen();
  }
  if (!course) {
    if (screen === 'classroom') renderClassroom(encoded);
    if (screen === 'overview') renderOverview(['spike', 'scratch'].includes(encoded) ? encoded : '');
    if (screen === 'home') renderResume();
    return;
  }
  const classId = new URLSearchParams(query).get('lop');
  selectedClass = classGroups.find(group => group.id === classId && group.course === course.id);
  if (course !== activeCourse) search.value = '';
  activeCourse = course;
  if (lesson) {
    byId('close').href = '#' + course.id + classQuery();
    if (activeLesson !== lesson) openLesson(lesson);
    return;
  }
  renderLibrary();
}

function classQuery() {
  return selectedClass ? '?lop=' + selectedClass.id : '';
}

function lessonExample(id) {
  return activeCourse.id === 'scratch-3' && scratchExamples.has(id) ? 'products/scratch-3-' + id + '.png' : '';
}

function productImage() {
  return products[activeCourse.id + '/' + activeLesson.id];
}

const automateChapters = [
  ['Lắp đế và Hub', 3], ['Lắp tay gắp và cảm biến', 25], ['Lắp hai kiện hàng', 86],
  ['Lập trình SPIKE', 91], ['Video và chạy thử', 95], ['Tài liệu gốc', 97],
];
let startResource = '';
let lessonSlides = null;
let legacySlide = 2;
let legacyChapter = '';

function renderLegacyChapters(lesson) {
  const list = byId('legacy-chapters');
  list.hidden = !lesson.legacy;
  list.replaceChildren();
  if (!lesson.legacy) return;
  for (const [name, slide] of automateChapters) {
    const button = element('button', name, 'lesson-nav');
    button.type = 'button';
    button.id = 'chapter-' + slide;
    button.onclick = () => {
      selector.value = 'legacy';
      legacySlide = slide;
      legacyChapter = button.id;
      showResource();
    };
    list.append(button);
  }
}
function openLesson(lesson) {
  activeLesson = lesson;
  renderLegacyChapters(lesson);
  try { localStorage.setItem('stem-last-lesson', JSON.stringify({course: activeCourse.id, lesson: lesson.id})); } catch {}
  selector.replaceChildren();
  const placeholder = new Option('Chọn tài liệu', '');
  placeholder.disabled = true;
  selector.add(placeholder);
  const slides = guidedLessons[activeCourse.id + '/' + lesson.id];
  if (slides) selector.add(new Option('Bài giảng trên web · ' + slides.length + ' slide', 'guided'));
  if (lesson.legacy) selector.add(new Option('Trình chiếu Automate it! · 97 slide', 'legacy'));
  if (productImage()) selector.add(new Option('Sản phẩm hoàn thành', 'product'));
  lesson.resources.forEach((file, index) => selector.add(new Option(file.name, index)));
  const preferred = lesson.resources.findIndex(file => file.kind === 'pdf' || file.label === 'PowerPoint');
  renderGuidedChapters(slides);
  startResource = slides ? 'guided' : lesson.legacy ? 'legacy' : String(preferred < 0 ? 0 : preferred);
  byId('lesson-product').hidden = !productImage();
  showCover();
}

function renderGuidedChapters(slides) {
  const group = byId('guided-chapters');
  group.hidden = !slides;
  group.replaceChildren();
  byId('lesson-slides').hidden = !!slides || activeLesson.legacy;
  if (!slides) return;
  const labels = ['Mục tiêu', 'Ví dụ thực tế', 'Thực hành', 'Lập trình', 'Kiểm tra kết quả'];
  slides.forEach((slide, index) => {
    const button = element('button', labels[index] || slide.title, 'lesson-nav');
    button.type = 'button';
    button.id = 'guided-' + (index + 1);
    button.onclick = () => {
      if (!lessonSlides) {
        selector.value = 'guided';
        showResource();
      }
      changePage(index + 1);
      stage.focus({preventScroll:true});
    };
    group.append(button);
  });
}

function selectChapter(active) {
  for (const button of player.querySelectorAll('.lesson-nav')) {
    if (button.id === active) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
}

function startLesson() {
  legacySlide = 2;
  legacyChapter = '';
  selector.value = startResource;
  showResource();
  stage.focus({preventScroll:true});
}

function displayLessonTitle(lesson) {
  const vietnameseTitles = {
    'bai-7': 'Tìm kiếm ký tự', 'bai-9': 'Số hoàn hảo', 'bai-10': 'Tra cứu điểm',
    'bai-11': 'Thông tin về tỉnh, thành phố', 'bai-12': 'Hình sao và vận dụng đề thi', 'bai-13': 'Đổi tiền',
  };
  const topic = activeCourse.id === 'scratch-3' ? vietnameseTitles[lesson.id] : '';
  return topic || lesson.title.replace(/^Bài \d+ · /, '');
}

function makeSubjectArt() {
  const art = element('div', '', activeCourse.track === 'Scratch' ? 'subject-art code-art' : 'subject-art brick-art');
  art.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i++) art.append(element('span'));
  return art;
}

function showCover() {
  resetPlayer();
  selectChapter('intro');
  selector.value = '';
  byId('resource-links').replaceChildren();
  byId('materials').open = false;
  const cover = element('article', '', 'lesson-cover');
  const copy = element('div', '', 'lesson-cover-copy');
  const logo = element('img', '', 'lesson-logo');
  logo.src = 'automate-it/assets/stem-square.png';
  logo.alt = 'STEM Square';
  const title = element('h1', displayLessonTitle(activeLesson));
  title.id = 'player-title';
  const number = activeLesson.title.match(/^Bài \d+(?= · |$)/)?.[0];
  const kicker = [activeCourse.track, activeCourse.title, number].filter(Boolean).join(' · ');
  const description = activeLesson.legacy ? 'Lắp và lập trình cánh tay robot để nhận biết màu và phân loại kiện hàng.' : '';
  const button = element('button', 'Bắt đầu bài học', 'primary');
  button.onclick = startLesson;
  copy.append(logo, element('p', kicker, 'eyebrow'), title);
  if (description) copy.append(element('p', description, 'cover-description'));
  copy.append(button);
  cover.append(copy);
  const illustration = element('div', '', 'lesson-art');
  const product = productImage();
  const example = lessonExample(activeLesson.id);
  if (product || example) {
    if (example) illustration.classList.add('preview-art');
    const img = element('img');
    img.src = product || example;
    img.alt = 'Hình minh họa: ' + activeLesson.title;
    illustration.append(img);
  } else {
    illustration.append(makeSubjectArt());
  }
  cover.append(illustration);
  stage.append(cover);
  prev.hidden = true;
  next.hidden = false;
  next.disabled = false;
}
function resetPlayer() {
  loadVersion++;
  renderVersion++;
  if (pdfTask) pdfTask.destroy().catch(() => {});
  pdfTask = null;
  if (currentPpt) currentPpt.destroy?.();
  currentPdf = null;
  currentPpt = null;
  lessonSlides = null;
  page = 1;
  stage.replaceChildren();
  setPages(0);
}

function setPages(count) {
  byId('page-label').hidden = prev.hidden = next.hidden = !count;
  pageInput.max = count;
  pageInput.value = page;
  byId('total').textContent = '/ ' + count;
  const progress = byId('lesson-progress');
  progress.hidden = !count;
  progress.max = Math.max(1, count);
  progress.value = count ? page : 0;
  prev.disabled = page <= 1;
  next.disabled = page >= count;
}

let pdfLibrary;
async function loadPdf(url, version) {
  pdfLibrary ||= import('./node_modules/pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfLibrary;
  pdf.GlobalWorkerOptions.workerSrc = new URL('./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs', import.meta.url).href;
  if (version !== loadVersion) return;
  const task = pdfTask = pdf.getDocument({
    url,
    cMapUrl: './node_modules/pdfjs-dist/cmaps/', cMapPacked: true,
    standardFontDataUrl: './node_modules/pdfjs-dist/standard_fonts/',
    wasmUrl: './node_modules/pdfjs-dist/wasm/',
  });
  const pdfDocument = await task.promise;
  if (version !== loadVersion) return;
  currentPdf = pdfDocument;
  await drawPdf();
}

async function drawPdf() {
  const version = ++renderVersion;
  const doc = currentPdf;
  setPages(doc.numPages);
  const slide = await doc.getPage(page);
  if (version !== renderVersion) return;
  const original = slide.getViewport({scale: 1});
  const scale = Math.min((stage.clientWidth - 4) / original.width, (stage.clientHeight - 4) / original.height);
  const density = Math.min(window.devicePixelRatio || 1, 2);
  const viewport = slide.getViewport({scale: Math.max(.1, scale) * density});
  const canvas = element('canvas');
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Trang ' + page);
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  canvas.style.width = (viewport.width / density) + 'px';
  canvas.style.height = (viewport.height / density) + 'px';
  await slide.render({canvas, viewport}).promise;
  if (version === renderVersion) stage.replaceChildren(canvas);
}

function renderGuidedSlide() {
  selectChapter('guided-' + page);
  const slide = lessonSlides[page - 1];
  const article = element('article', '', 'guided-slide');
  const head = element('header', '', 'guided-head');
  const logo = element('img');
  logo.src = 'automate-it/assets/stem-square.png';
  logo.alt = 'STEM Square';
  head.append(logo, element('p', activeLesson.title, 'eyebrow'));
  article.append(head, element('h2', slide.title));
  if (slide.lead) article.append(element('p', slide.lead, 'guided-lead'));
  if (slide.steps) {
    const list = element('ol', '', 'guided-steps');
    slide.steps.forEach(step => list.append(element('li', step)));
    article.append(list);
  }
  if (slide.code) article.append(element('pre', slide.code, 'guided-code'));
  if (slide.image) {
    const image = element('img', '', 'guided-image');
    image.src = slide.image;
    image.alt = page === 1 ? 'Mô hình ' + activeLesson.title : 'Ảnh khối lệnh trong học liệu STEM Square';
    article.append(action('', slide.image));
    article.lastElementChild.append(image);
    article.lastElementChild.className = 'guided-image-link';
  }
  if (slide.youtube) {
    const video = element('iframe', '', 'guided-video');
    video.src = 'https://www.youtube-nocookie.com/embed/' + slide.youtube;
    video.title = slide.credit;
    video.allowFullscreen = true;
    video.referrerPolicy = 'strict-origin-when-cross-origin';
    article.append(video, action(slide.credit + ' · Mở trên YouTube', 'https://www.youtube.com/watch?v=' + slide.youtube));
  }
  if (slide.links) {
    const links = element('div', '', 'guided-links');
    for (const [label, href] of slide.links) links.append(action(label, href, href.endsWith('.llsp3') ? 'Broken-CNC.llsp3' : undefined));
    article.append(links);
  }
  stage.replaceChildren(article);
  stage.scrollTop = 0;
  setPages(lessonSlides.length);
}

async function showResource() {
  resetPlayer();
  selectChapter(selector.value === 'product' ? 'lesson-product' : selector.value === 'legacy' && legacyChapter ? legacyChapter : 'lesson-slides');
  if (selector.value !== 'guided' && selector.value !== 'legacy') byId('materials').open = true;
  const version = loadVersion;
  const links = byId('resource-links');
  links.replaceChildren();
  if (selector.value === 'guided') {
    lessonSlides = guidedLessons[activeCourse.id + '/' + activeLesson.id];
    renderGuidedSlide();
    return;
  }
  if (selector.value === 'legacy') {
    const frame = element('iframe');
    frame.src = 'automate-it/?embed=1#slide-' + legacySlide;
    frame.title = 'Automate it!';
    frame.allowFullscreen = true;
    stage.append(frame);
    links.append(action('Mở bài trong tab riêng', 'automate-it/'));
    return;
  }
  if (selector.value === 'product') {
    const image = element('img');
    image.src = products[activeCourse.id + '/' + activeLesson.id];
    image.alt = 'Sản phẩm hoàn thành: ' + activeLesson.title;
    stage.append(image);
    links.append(action('Mở ảnh trong tab riêng', image.src));
    return;
  }
  const file = activeLesson.resources[Number(selector.value)];
  links.append(action('Tải tệp gốc', file.url, file.name));
  if (file.kind === 'pdf' || file.preview || file.kind === 'video' || file.kind === 'image') {
    links.append(action('Mở trực tiếp', file.preview || file.url));
  }
  if (file.kind === 'pdf' || file.preview || file.label === 'PowerPoint') {
    stage.append(element('p', 'Đang mở bản trình chiếu…'));
    try {
      if (file.kind === 'pdf' || file.preview) await loadPdf(file.preview || file.url, version);
      else await loadPpt(file.url, version);
    } catch (error) {
      if (version === loadVersion) {
        stage.replaceChildren(element('p', 'Không hiển thị được học liệu này. Bạn có thể tải tệp gốc để mở.'));
        console.error(error);
      }
    }
  } else if (file.kind === 'image') {
    const image = element('img');
    image.src = file.url;
    image.alt = file.name;
    stage.append(image);
  } else if (file.kind === 'video') {
    const video = element('video');
    video.controls = true;
    video.playsInline = true;
    video.src = file.url;
    video.onError = () => stage.replaceChildren(element('p', 'Trình duyệt không phát được video này. Hãy tải tệp gốc để mở.'));
    stage.append(video);
  } else {
    stage.append(element('p', 'Tải tệp gốc để mở học liệu này bằng ứng dụng phù hợp.'));
  }
}

function changePage(value) {
  const total = lessonSlides?.length || currentPdf?.numPages || currentPpt?.slideCount;
  if (!total) { if (value > 1 && stage.querySelector('.lesson-cover')) startLesson(); return; }
  page = Math.min(total, Math.max(1, Math.trunc(Number(value) || 1)));
  if (lessonSlides) renderGuidedSlide();
  else if (currentPdf) drawPdf().catch(console.error);
  else drawPpt();
}

function syncFullscreen() {
  const active = document.fullscreenElement === view || view.classList.contains('expanded');
  full.textContent = active ? 'Thoát toàn màn hình' : 'Toàn màn hình';
}

full.onclick = async () => {
  if (document.fullscreenElement === view) await document.exitFullscreen();
  else if (view.classList.contains('expanded')) view.classList.remove('expanded');
  else {
    try { await view.requestFullscreen(); } catch { view.classList.add('expanded'); }
  }
  syncFullscreen();
};
document.addEventListener('fullscreenchange', syncFullscreen);
new ResizeObserver(() => {
  if (currentPdf) drawPdf().catch(console.error);
  else if (currentPpt) drawPpt();
}).observe(stage);
player.addEventListener('keydown', event => {
  if (event.key === 'Escape' && view.classList.contains('expanded')) {
    event.preventDefault();
    view.classList.remove('expanded');
    syncFullscreen();
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input,select,video,iframe')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    changePage(page + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
byId('intro').onclick = showCover;
byId('lesson-slides').onclick = startLesson;
byId('lesson-product').onclick = () => {
  selector.value = 'product';
  showResource();
};
selector.onchange = () => {
  legacySlide = 2;
  legacyChapter = '';
  showResource();
};
prev.onclick = () => changePage(page - 1);
next.onclick = () => changePage(page + 1);
pageInput.onchange = () => changePage(pageInput.value);
search.oninput = renderLessons;
try {
  const response = await fetch('catalog.json');
  if (!response.ok) throw new Error('Không tải được danh mục');
  courses = await response.json();
  products = await fetch('products.json').then(file => file.ok ? file.json() : {}).catch(() => ({}));
  window.addEventListener('hashchange', route);
  route();
} catch (error) {
  byId('course-title').textContent = 'Không mở được thư viện';
  byId('lessons').append(element('p', 'Khởi động website bằng tệp Khoi-dong-thu-vien.cmd.'));
  console.error(error);
}

async function loadPpt(url, version) {
  const [{init}, response] = await Promise.all([
    import('./pptx-player.mjs'),
    fetch(url),
  ]);
  if (!response.ok) throw new Error('Không tải được PowerPoint');
  const bytes = await response.arrayBuffer();
  if (version !== loadVersion) return;
  const mount = element('div', '', 'ppt-mount');
  const preview = init(mount, {width: 1280, mode: 'slide'});
  try {
    await preview.load(bytes);
    if (version !== loadVersion) return;
    if (!preview.slideCount) throw new Error('Tệp không có slide');
    stage.replaceChildren(mount);
    currentPpt = preview;
    drawPpt();
  } finally {
    if (currentPpt !== preview) preview.destroy();
  }
}

function drawPpt() {
  const preview = currentPpt;
  if (!preview) return;
  setPages(preview.slideCount);
  try {
    if (preview.currentIndex !== page - 1) preview.renderSingleSlide(page - 1);
    const wrapper = preview.wrapper;
    const slide = wrapper.querySelector('.pptx-preview-slide-wrapper');
    if (!slide) return;
    const {offsetWidth: width, offsetHeight: height} = slide;
    if (!width || !height) return;
    wrapper.style.width = width + 'px';
    wrapper.style.height = height + 'px';
    const zoom = Math.min((stage.clientWidth - 4) / width, (stage.clientHeight - 4) / height);
    wrapper.style.transform = 'scale(' + Math.max(.05, zoom) + ')';
  } catch (error) {
    preview.wrapper.replaceChildren(element('p', 'Không hiển thị được trang này. Bạn có thể chuyển trang hoặc tải tệp gốc.'));
    console.error(error);
  }
}
