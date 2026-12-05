import {guidedLessons} from './guided-lessons.js';
import {slides as automateSlides, chapters as automateChapters} from './automate-it/lesson-data.js';

const byId = id => document.getElementById(id);
const search = byId('search');
const player = byId('player');
const stage = byId('stage');
const view = stage.parentElement;
const full = byId('enter-fullscreen');
const exitFull = byId('exit-fullscreen');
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

let sectionIndex = 0;
let position = 1;
let sections = [];
let slideCounts = {};

const presentationFile = file => file.kind === 'pdf' || file.preview || file.label === 'PowerPoint';
const documentUrl = file => file.preview || file.url;
const readableType = file => /\.docx$/i.test(file.url) ? 'word' : /\.txt$/i.test(file.url) ? 'text' : '';
const isPrint = file => /(?:^|[._ -])print(?:[._ -]|$)/i.test(file.name);

function sourceSection(file, name = file.name) {
  const type = presentationFile(file) ? 'document' : readableType(file) || file.kind;
  return {type, name, file, count: type === 'document' ? slideCounts[documentUrl(file)] || 1 : 1};
}

function buildSections(lesson) {
  if (lesson.legacy) {
    return automateChapters.map((chapter, index) => {
      const end = automateChapters[index + 1]?.start ?? automateSlides.length;
      return {type: 'automate', name: chapter.title, slides: automateSlides.slice(chapter.start, end), offset: chapter.start, count: end - chapter.start};
    });
  }
  const result = [{type: 'cover', name: 'Khởi động', count: 1}];
  const guided = guidedLessons[lessonKey(lesson)];
  if (guided) {
    const names = ['Mục tiêu', 'Ví dụ thực tế', 'Thực hành', 'Lập trình', 'Kiểm tra kết quả'];
    guided.forEach((slide, index) => result.push({type: 'guided', name: names[index] || slide.title, slide, count: 1}));
  }
  const documents = lesson.resources.filter(presentationFile);
  const complete = documents.filter(file => !isPrint(file));
  const preferred = complete.length ? complete : documents;
  preferred.forEach(file => {
    const label = preferred.length === 1
      ? guided ? 'Bản trình chiếu gốc' : 'Nội dung bài học'
      : file.name.replace(/(?:\.pptx)?\.(?:pdf|pptx)$/i, '');
    result.push(sourceSection(file, label));
  });
  for (const file of lesson.resources.filter(file => !presentationFile(file) && readableType(file))) {
    result.push(sourceSection(file));
  }
  for (const file of lesson.resources.filter(file => file.kind === 'video')) {
    result.push(sourceSection(file, 'Video · ' + file.name));
  }
  const product = productImage();
  if (product) {
    result.push(sourceSection({url: product, name: 'Sản phẩm hoàn thành', kind: 'image'}));
  }
  for (const file of lesson.resources.filter(file =>
    file.kind === 'image' && (!preferred.length || file.browserPreview || /lập trình|lap trinh|program|code/i.test(file.name))
  )) result.push(sourceSection(file));
  result.push({type: 'resources', name: 'Tài liệu gốc', count: 1});
  return result;
}

function offsetFor(index) {
  return sections.slice(0, index).reduce((sum, section) => sum + section.count, 0);
}

function slideTitle(section, within) {
  if (section.type === 'automate') return section.slides[within - 1].title;
  if (section.type === 'guided') return section.slide.title;
  if (section.type === 'cover') return displayLessonTitle(activeLesson);
  if (section.count > 1) return section.name + ' · Trang ' + within;
  return section.name;
}

function renderTimeline() {
  const toc = byId('lesson-chapters');
  const options = document.createDocumentFragment();
  toc.replaceChildren();
  let number = 1;
  const total = offsetFor(sections.length);
  sections.forEach((section, index) => {
    const first = number;
    const button = element('button', '', 'lesson-nav');
    button.type = 'button';
    button.dataset.section = index;
    button.append(element('span', String(index + 1).padStart(2, '0'), 'chapter-index'), element('span', section.name));
    button.onclick = () => goToSlide(first, true);
    toc.append(button);
    for (let within = 1; within <= section.count; within++, number++) {
      options.append(new Option(number + ' / ' + total + ' · ' + slideTitle(section, within), number));
    }
  });
  pageInput.replaceChildren(options);
  syncTimeline();
}

function syncTimeline() {
  const total = offsetFor(sections.length);
  for (const button of byId('lesson-chapters').children) {
    if (Number(button.dataset.section) === sectionIndex) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
  pageInput.value = position;
  const progress = byId('lesson-progress');
  progress.max = Math.max(1, total);
  progress.value = position;
  prev.disabled = position <= 1;
  next.disabled = position >= total;
}

function openLesson(lesson) {
  activeLesson = lesson;
  try { localStorage.setItem('stem-last-lesson', JSON.stringify({course: activeCourse.id, lesson: lesson.id})); } catch {}
  byId('lesson-level').textContent = trackName(activeCourse.track) + ' · ' + activeCourse.title;
  byId('lesson-name').textContent = lesson.title;
  sections = buildSections(lesson);
  sectionIndex = -1;
  position = 1;
  renderTimeline();
  goToSlide(1);
}

function setDocumentCount(count) {
  const section = sections[sectionIndex];
  if (!count || section.count === count) return;
  section.count = count;
  slideCounts[documentUrl(section.file)] = count;
  page = Math.min(page, count);
  position = offsetFor(sectionIndex) + page;
  renderTimeline();
}

function goToSlide(value, focus = false) {
  const target = Math.min(offsetFor(sections.length), Math.max(1, Math.trunc(Number(value) || 1)));
  let index = 0;
  let within = target;
  while (index < sections.length - 1 && within > sections[index].count) within -= sections[index++].count;
  const section = sections[index];
  const changed = sectionIndex !== index;
  if (changed) resetPlayer();
  sectionIndex = index;
  position = target;
  page = within;
  syncTimeline();
  if (section.type === 'document') {
    if (currentPdf) drawPdf().catch(console.error);
    else if (currentPpt) drawPpt();
    else if (changed) loadDocument(section.file);
  } else {
    stage.replaceChildren();
    stage.scrollTop = 0;
    switch (section.type) {
      case 'cover': showCover(); break;
      case 'guided': renderGuidedSlide(section.slide, section.name); break;
      case 'automate': renderAutomate(section); break;
      case 'image':
      case 'video': renderMedia(section); break;
      case 'word':
      case 'text': renderReadable(section); break;
      case 'resources': renderResources(); break;
    }
  }
  if (focus) stage.focus({preventScroll:true});
}

function renderAutomate(section) {
  if (section.offset === 0 && page === 1) {
    showCover();
    return;
  }
  // This HTML is the same authored and bundled lesson content used on the standalone page.
  stage.innerHTML = section.slides[page - 1].body;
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
  const cover = element('article', '', 'lesson-cover');
  const copy = element('div', '', 'lesson-cover-copy');
  const logo = element('img', '', 'lesson-logo');
  logo.src = 'automate-it/assets/stem-square.png';
  logo.alt = 'STEM Square';
  const title = element('h1', displayLessonTitle(activeLesson));
  title.id = 'player-title';
  const number = activeLesson.title.match(/^Bài \d+(?= · |$)/)?.[0];
  const kicker = [activeCourse.track, activeCourse.title, number].filter(Boolean).join(' · ');
  const description = activeLesson.legacy ? 'Lắp và lập trình cánh tay robot để nhận biết màu và phân loại kiện hàng.' : guidedLessons[lessonKey(activeLesson)]?.[0]?.lead;
  const button = element('button', 'Bắt đầu bài học', 'primary');
  button.onclick = () => goToSlide(2, true);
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
}
function resetPlayer() {
  loadVersion++;
  readableRequest?.abort();
  readableRequest = null;
  renderVersion++;
  if (pdfTask) pdfTask.destroy().catch(() => {});
  pdfTask = null;
  if (currentPpt) currentPpt.destroy?.();
  currentPdf = null;
  currentPpt = null;
  stage.replaceChildren();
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
  setDocumentCount(doc.numPages);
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

function renderGuidedSlide(slide, chapter) {
  const article = element('article', '', 'guided-slide');
  const head = element('header', '', 'guided-head');
  const logo = element('img');
  logo.src = 'automate-it/assets/stem-square.png';
  logo.alt = 'STEM Square';
  head.append(logo, element('p', chapter, 'eyebrow'));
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
    image.alt = chapter === 'Lập trình' ? 'Ảnh khối lệnh trong học liệu STEM Square' : 'Mô hình ' + activeLesson.title;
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
  if (slide.video) {
    const video = element('video', '', 'guided-video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = slide.video;
    video.setAttribute('aria-label', slide.credit || slide.title);
    article.append(video, action(slide.credit || 'Mở video gốc', slide.video));
  }
  if (slide.links) {
    const links = element('div', '', 'guided-links');
    for (const [label, href] of slide.links) links.append(action(label, href, href.endsWith('.llsp3') ? 'Broken-CNC.llsp3' : undefined));
    article.append(links);
  }
  stage.replaceChildren(article);
  stage.scrollTop = 0;
}

async function loadDocument(file) {
  const version = loadVersion;
  stage.append(element('p', 'Đang mở bản trình chiếu…'));
  try {
    if (file.kind === 'pdf' || file.preview) await loadPdf(documentUrl(file), version);
    else await loadPpt(file.url, version);
  } catch (error) {
    if (version === loadVersion) {
      const article = element('article', '', 'resource-slide');
      article.append(element('h1', 'Không mở được bản trình chiếu'), action('Tải tệp gốc', file.url, file.name));
      stage.replaceChildren(article);
      console.error(error);
    }
  }
}

function renderMedia(section) {
  const {file, type} = section;
  const article = element('article', '', 'resource-slide media-slide');
  article.append(element('h1', section.name));
  if (type === 'image') {
    const image = element('img');
    image.src = file.browserPreview || file.url;
    image.alt = file.name;
    article.append(image);
  } else {
    const video = element('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = file.browserPreview || file.url;
    video.addEventListener('error', () => video.replaceWith(element('p', 'Trình duyệt không phát được video này. Bạn có thể tải video gốc bên dưới.')));
    article.append(video);
  }
  article.append(action(type === 'video' ? 'Tải video gốc' : 'Tải ảnh gốc', file.url, file.name));
  stage.append(article);
}

let readableRequest = null;

function addDocumentVideo(container) {
  for (const link of container.querySelectorAll('a[href]')) {
    let url;
    try { url = new URL(link.href); } catch { continue; }
    const id = ['www.youtube.com', 'youtube.com'].includes(url.hostname) && url.pathname === '/watch'
      ? url.searchParams.get('v')
      : url.hostname === 'youtu.be' ? url.pathname.slice(1) : '';
    if (url.protocol !== 'https:' || !id || !/^[\w-]{11}$/.test(id)) continue;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const show = element('button', 'Xem video trong bài');
    show.type = 'button';
    show.onclick = () => {
      const frame = element('iframe', '', 'guided-video');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
      frame.title = 'Video trong tài liệu';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      show.replaceWith(frame);
    };
    const preview = element('div', '', 'word-video');
    preview.append(show);
    const paragraph = link.closest('p');
    if (paragraph) paragraph.after(preview);
    else container.append(preview);
  }
}

async function renderReadable({file, type}) {
  readableRequest?.abort();
  const request = readableRequest = new AbortController();
  const article = element('article', '', 'resource-slide readable-slide');
  const body = element('div', '', 'readable-body');
  body.append(element('p', 'Đang mở tài liệu…'));
  article.append(element('p', file.label, 'eyebrow'), element('h1', file.name.replace(/\.(docx|txt)$/i, '')), body, action('Tải tệp gốc', file.url, file.name));
  stage.append(article);
  try {
    if (type === 'word') {
      const {readWord} = await import('./word-player.mjs');
      const document = await readWord(file.url, request.signal);
      if (!request.signal.aborted) {
        body.replaceChildren(document.childNodes.length ? document : element('p', 'Tài liệu này không có nội dung để hiển thị.'));
        addDocumentVideo(body);
      }
    } else {
      const response = await fetch(file.url, {signal: request.signal});
      if (!response.ok) throw new Error('Không tải được văn bản');
      const contents = await response.text();
      if (!request.signal.aborted) body.replaceChildren(element('pre', contents || 'Tài liệu trống.'));
    }
  } catch (error) {
    if (!request.signal.aborted) {
      body.replaceChildren(element('p', 'Tệp này không mở được trong trình duyệt. Bạn có thể tải tệp gốc bên dưới.'));
      console.error(error);
    }
  }
}

function renderResources() {
  const article = element('article', '', 'resource-slide');
  const number = activeLesson.title.match(/^Bài \d+(?= · |$)/)?.[0];
  article.append(element('p', 'Tài liệu gốc', 'eyebrow'), element('h1', number ? 'Tài liệu của ' + number : 'Tài liệu của bài học'));
  const files = element('div', '', 'resource-grid');
  for (const file of activeLesson.resources) {
    const printable = isPrint(file);
    const card = element('div', '', 'resource-file');
    card.append(element('span', [file.label, printable ? 'Bản in' : '', slideCounts[documentUrl(file)] ? slideCounts[documentUrl(file)] + ' trang' : ''].filter(Boolean).join(' · '), 'resource-type'), element('strong', file.name));
    const index = sections.findIndex(section => section.file?.url === file.url);
    if (index >= 0) {
      const preview = element('button', 'Xem trong bài', 'resource-inline');
      preview.type = 'button';
      preview.onclick = () => goToSlide(offsetFor(index) + 1, true);
      card.append(preview);
    }
    card.append(action('Tải tệp gốc', file.url, file.name));
    files.append(card);
  }
  article.append(files);
  stage.append(article);
}
function syncFullscreen() {
  const active = document.fullscreenElement === view || view.classList.contains('expanded');
  exitFull.hidden = !active;
}

full.onclick = async () => {
  try { await view.requestFullscreen(); } catch { view.classList.add('expanded'); }
  syncFullscreen();
  stage.focus({preventScroll:true});
};
exitFull.onclick = async () => {
  if (document.fullscreenElement === view) await document.exitFullscreen();
  view.classList.remove('expanded');
  syncFullscreen();
  full.focus({preventScroll:true});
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
    goToSlide(position + (event.key === 'ArrowLeft' ? -1 : 1), true);
  }
});
prev.onclick = () => goToSlide(position - 1, true);
next.onclick = () => goToSlide(position + 1, true);
pageInput.onchange = () => goToSlide(pageInput.value, true);
search.oninput = renderLessons;
try {
  const response = await fetch('catalog.json');
  if (!response.ok) throw new Error('Không tải được danh mục');
  courses = await response.json();
  products = await fetch('products.json').then(file => file.ok ? file.json() : {}).catch(() => ({}));
  slideCounts = await fetch('slide-counts.json').then(file => file.ok ? file.json() : {}).catch(() => ({}));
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
  setDocumentCount(preview.slideCount);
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
