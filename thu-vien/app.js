import {guidedLessons} from './guided-lessons.js';
import {slides as automateSlides, chapters as automateChapters} from './automate-it/lesson-data.js';

const byId = id => document.getElementById(id);
const search = byId('search');
const overviewSearch = byId('overview-search');
const player = byId('player');
const stage = byId('stage');
const view = stage.parentElement;
const full = byId('enter-fullscreen');
const exitFull = byId('exit-fullscreen');
const pageInput = byId('page');
const prev = byId('prev');
const next = byId('next');

let courses = [];
let activeCourse = null;
let activeLesson = null;
let currentPdf = null;
let pdfTask = null;
let currentPpt = null;
let page = 1;
let products = {};
let slideCounts = {};
let selectedClass = null;
let currentScreen = '';
let overviewFilter = '';
let lessonFilter = 'all';
let loadVersion = 0;
let renderVersion = 0;
let sectionIndex = 0;
let position = 1;
let sections = [];
let readableRequest = null;
let pdfLibrary = null;

const scratchExamples = new Set(['bai-7', 'bai-9', 'bai-10', 'bai-11', 'bai-13']);

const classGroups = [
  {
    id: 'g2',
    name: '2026-CUNGVH-STEM-G2-T7-08H00-11H00',
    course: 'spike-2',
    level: 'Level 2',
    schedule: 'Thứ Bảy · 08:00–11:00',
    attendance: 'https://docs.google.com/spreadsheets/d/1-Adew_WKzRizNqQaaIwRXvSGvNwymcpw8Af2sKFCxOU/edit?usp=sharing',
  },
  {
    id: 'g3',
    name: '2026-CUNGVH-STEM-G3-T7-08H00-11H00',
    course: 'spike-3',
    level: 'Level 3',
    schedule: 'Thứ Bảy · 08:00–11:00',
    attendance: 'https://docs.google.com/spreadsheets/d/1E9mohE3F8YK9IvaCCer04gBMN-OVGZkcfVFmU0vGSAA/edit?usp=drive_link',
  },
];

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
  else {
    link.target = '_blank';
    link.rel = 'noopener';
  }
  return link;
}

function localLink(text, href, className = 'action') {
  const link = element('a', text, className);
  link.href = href;
  return link;
}

const normalize = text => text.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
const trackName = track => track === 'SPIKE' ? 'LEGO SPIKE' : track;
const courseLessonKey = (course, lesson) => course.id + '/' + lesson.id;
const lessonKey = lesson => courseLessonKey(activeCourse, lesson);
const classQuery = () => selectedClass ? '?lop=' + selectedClass.id : '';
const lessonHref = (lesson, course = activeCourse, suffix = classQuery()) =>
  '#' + course.id + '/' + encodeURIComponent(lesson.id) + suffix;

function getSavedClass() {
  try {
    const id = localStorage.getItem('stem-selected-class');
    return classGroups.find(item => item.id === id) || null;
  } catch {
    return null;
  }
}

function setSavedClass(id) {
  try {
    if (id) localStorage.setItem('stem-selected-class', id);
    else localStorage.removeItem('stem-selected-class');
  } catch {}
  syncClassNavLabel();
}

function syncClassNavLabel() {
  const active = selectedClass || getSavedClass();
  const navClass = byId('nav-class');
  if (navClass) navClass.textContent = active ? 'Vào học · ' + active.id.toUpperCase() : 'Vào học';
}

function getLastLesson() {
  try {
    return JSON.parse(localStorage.getItem('stem-last-lesson'));
  } catch {
    return null;
  }
}

function saveLastLesson(courseId, lessonId, slideNumber = 1) {
  try {
    localStorage.setItem('stem-last-lesson', JSON.stringify({
      course: courseId,
      lesson: lessonId,
      slide: slideNumber,
      classId: selectedClass?.id || '',
    }));
  } catch {}
}

function displayLessonTitle(lesson, course = activeCourse) {
  const guidedTitle = course ? guidedLessons[courseLessonKey(course, lesson)]?.[0]?.title : '';
  if (guidedTitle) return guidedTitle;
  const vietnameseTitles = {
    'bai-7': 'Tìm kiếm ký tự',
    'bai-9': 'Số hoàn hảo',
    'bai-10': 'Tra cứu điểm',
    'bai-11': 'Thông tin về tỉnh, thành phố',
    'bai-12': 'Hình sao và vận dụng đề thi',
    'bai-13': 'Đổi tiền',
  };
  const topic = course?.id === 'scratch-3' ? vietnameseTitles[lesson.id] : '';
  return topic || lesson.title.replace(/^Bài \d+ · /, '').replaceAll('_', '?');
}

function lessonExample(id, course = activeCourse) {
  return course?.id === 'scratch-3' && scratchExamples.has(id) ? 'products/scratch-3-' + id + '.png' : '';
}

function lessonThumb(course, lesson) {
  return products[courseLessonKey(course, lesson)] || lessonExample(lesson.id, course);
}

function productImage() {
  return products[courseLessonKey(activeCourse, activeLesson)];
}

function makeSubjectArt(track = activeCourse?.track) {
  const art = element('div', '', track === 'Scratch' ? 'subject-art code-art' : 'subject-art brick-art');
  art.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 3; i++) art.append(element('span'));
  return art;
}

function isGuided(course, lesson) {
  return Boolean(lesson.legacy || guidedLessons[courseLessonKey(course, lesson)]);
}

function buildLessonCard(course, lesson, showCourseTag = false, querySuffix = classQuery()) {
  const row = element('article', '', 'lesson-row');
  const key = courseLessonKey(course, lesson);
  const available = lesson.legacy || lesson.resources.length > 0;
  const href = lessonHref(lesson, course, querySuffix);
  const number = lesson.title.match(/^Bài \d+(?= · |$)/)?.[0];
  const last = getLastLesson();
  const isRecent = last?.course === course.id && last?.lesson === lesson.id;

  const art = element('div', '', 'card-art');
  const imagePath = lessonThumb(course, lesson);
  if (imagePath) {
    const thumb = element('img', '', 'lesson-thumb');
    thumb.src = imagePath;
    thumb.alt = '';
    thumb.loading = 'lazy';
    art.append(thumb);
  } else {
    art.append(makeSubjectArt(course.track));
  }
  if (number) art.append(element('span', number, 'lesson-number'));
  if (isRecent) art.append(element('span', 'Vừa mở', 'lesson-recent-pill'));

  const content = element('div', '', 'lesson-copy');
  if (showCourseTag) {
    content.append(element('p', trackName(course.track) + ' · ' + course.title, 'lesson-course-tag'));
  }

  const title = element('h3');
  const topic = displayLessonTitle(lesson, course);
  title.append(available ? localLink(topic, href, '') : element('span', topic));
  content.append(title);

  const badges = element('div', '', 'lesson-badges');
  const guided = guidedLessons[key];
  if (guided) {
    badges.append(element('span', 'Hướng dẫn ' + guided.length + ' bước', 'badge badge-guided'));
  } else if (lesson.legacy) {
    badges.append(element('span', '97 slide lắp ráp', 'badge badge-guided'));
  }

  const types = [...new Set(lesson.resources.map(file => file.label))].slice(0, guided || lesson.legacy ? 2 : 3);
  if (available) {
    for (const type of types) badges.append(element('span', type, 'badge'));
  } else {
    badges.append(element('span', 'Chưa có học liệu', 'badge'));
  }
  content.append(badges);

  row.append(art, content);
  if (available) row.append(localLink('Mở bài học →', href, 'card-action'));
  return row;
}

function updateHomeStats() {
  const spikeCourses = courses.filter(item => item.track === 'SPIKE');
  const scratchCourses = courses.filter(item => item.track === 'Scratch');
  const spikeLessons = spikeCourses.reduce((sum, item) => sum + item.lessons.length, 0);
  const scratchLessons = scratchCourses.reduce((sum, item) => sum + item.lessons.length, 0);
  const spikeStat = byId('spike-stat');
  const scratchStat = byId('scratch-stat');
  if (spikeStat && spikeCourses.length) {
    spikeStat.textContent = spikeCourses.length + ' Level · ' + spikeLessons + ' bài học & tài liệu';
  }
  if (scratchStat && scratchCourses.length) {
    scratchStat.textContent = scratchCourses.length + ' Chuyên đề · ' + scratchLessons + ' bài giảng & bộ đề';
  }
}

function renderResume() {
  const link = byId('resume');
  const stored = getLastLesson();
  const course = courses.find(item => item.id === stored?.course);
  const lesson = course?.lessons.find(item => item.id === stored?.lesson);
  if (!lesson) {
    link.hidden = true;
    return;
  }
  const params = new URLSearchParams();
  if (stored.classId && classGroups.some(g => g.id === stored.classId && g.course === course.id)) {
    params.set('lop', stored.classId);
  }
  if (stored.slide > 1) {
    params.set('slide', String(stored.slide));
  }
  const query = params.toString();
  link.href = '#' + course.id + '/' + encodeURIComponent(lesson.id) + (query ? '?' + query : '');
  link.replaceChildren();
  const info = element('span');
  info.append(
    'Học tiếp: ',
    element('strong', trackName(course.track) + ' ' + course.title + ' · ' + lesson.title),
    stored.slide > 1 ? ' (Slide ' + stored.slide + ')' : ''
  );
  link.append(info, element('strong', 'Tiếp tục →'));
  link.hidden = false;
}

function stepNav(current) {
  const list = element('ol', '', 'step-nav');
  list.setAttribute('aria-label', 'Các bước vào học');
  for (const [index, label] of ['Chọn lớp', 'Điểm danh', 'Chọn bài & Thực hành'].entries()) {
    const item = element('li');
    const n = index + 1;
    item.append(element('span', n < current ? '✓' : String(n)), element('strong', label));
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

  if (group) {
    setSavedClass(group.id);
    panel.append(localLink('← Chọn lớp khác', '#hoc', 'back-link'), stepNav(2));
    panel.append(
      element('h1', 'Điểm danh lớp ' + group.id.toUpperCase()),
      element('p', 'Hoàn tất điểm danh đầu giờ trước khi mở danh sách bài học của lớp.', 'classroom-lead')
    );

    const card = element('section', '', 'attendance-card');
    card.append(
      element('p', 'LEGO SPIKE · ' + group.level + ' · ' + group.schedule, 'eyebrow'),
      element('h2', group.name)
    );
    const steps = element('ol', '', 'attendance-steps');
    steps.append(
      element('li', 'Bấm Mở bảng điểm danh để đánh dấu chuyên cần trên Google Sheets (mở ở tab mới).'),
      element('li', 'Quay lại tab này và bấm Tiếp tục chọn bài để vào đúng giáo trình ' + group.level + ' của lớp.')
    );
    card.append(steps);
    const buttons = element('div', '', 'attendance-actions');
    buttons.append(
      action('Mở bảng điểm danh ↗', group.attendance),
      localLink('Tiếp tục chọn bài →', '#' + group.course + '?lop=' + group.id, 'action primary')
    );
    card.append(buttons);
    panel.append(card);
    return;
  }

  panel.append(localLink('← Về trang chủ', '#', 'back-link'), stepNav(1));
  panel.append(
    element('h1', 'Vào học & Điểm danh'),
    element('p', 'Chọn lớp sinh hoạt để mở bảng điểm danh, hoặc vào thẳng giáo trình nếu bạn học tự do.', 'classroom-lead')
  );

  const saved = getSavedClass();
  if (saved) {
    const banner = element('div', '', 'saved-class-banner');
    const copy = element('div');
    copy.append(
      element('strong', 'Lớp đã lưu trên trình duyệt: Lớp ' + saved.id.toUpperCase() + ' (LEGO SPIKE · ' + saved.level + ')'),
      element('span', saved.name + ' · ' + saved.schedule)
    );
    const actions = element('div', '', 'saved-class-actions');
    const clearBtn = element('button', 'Bỏ lưu lớp', '');
    clearBtn.type = 'button';
    clearBtn.onclick = () => {
      setSavedClass('');
      renderClassroom('');
    };
    actions.append(
      localLink('Điểm danh ngay', '#hoc/' + saved.id, 'action'),
      localLink('Vào thẳng bài học →', '#' + saved.course + '?lop=' + saved.id, 'action primary'),
      clearBtn
    );
    banner.append(copy, actions);
    panel.append(banner);
  }

  const classBlock = element('section', '', 'classroom-block');
  classBlock.append(
    element('h2', 'Lớp sinh hoạt định kỳ (có bảng điểm danh)'),
    element('p', 'Dành cho giáo viên và học sinh các lớp cố định cần điểm danh trên Google Sheets.')
  );
  const list = element('div', '', 'class-grid');
  for (const item of classGroups) {
    const card = localLink('', '#hoc/' + item.id, 'class-card');
    card.append(
      element('p', 'LEGO SPIKE · ' + item.level, 'eyebrow'),
      element('h3', 'Lớp ' + item.id.toUpperCase()),
      element('p', item.schedule, 'class-schedule'),
      element('span', item.name, 'class-code'),
      element('span', 'Chọn lớp & Điểm danh →', 'class-cta')
    );
    list.append(card);
  }
  classBlock.append(list);
  panel.append(classBlock);

  const freeBlock = element('section', '', 'classroom-block');
  freeBlock.append(
    element('h2', 'Vào học trực tiếp theo giáo trình'),
    element('p', 'Mở ngay bài giảng LEGO SPIKE hoặc Scratch cho các lớp khác hoặc tự ôn luyện tại nhà.')
  );
  const groupsWrap = element('div', '', 'quick-course-groups');
  for (const track of ['SPIKE', 'Scratch']) {
    const trackCourses = courses.filter(c => c.track === track);
    if (!trackCourses.length) continue;
    const box = element('div', '', 'quick-course-group');
    box.append(element('h3', trackName(track)));
    const chips = element('div', '', 'quick-chips');
    for (const course of trackCourses) {
      const chip = localLink(course.title, '#' + course.id, 'quick-chip');
      chip.append(element('span', course.lessons.length + ' mục'));
      chips.append(chip);
    }
    box.append(chips);
    groupsWrap.append(box);
  }
  freeBlock.append(groupsWrap);
  panel.append(freeBlock);
}

function lessonSearchCorpus(course, lesson) {
  const guided = guidedLessons[courseLessonKey(course, lesson)] || [];
  return normalize([
    course.title,
    trackName(course.track),
    lesson.title,
    displayLessonTitle(lesson, course),
    ...guided.map(slide => slide.title + ' ' + (slide.lead || '')),
    ...lesson.resources.map(file => file.name),
  ].join(' '));
}

function renderOverview(filter = overviewFilter) {
  overviewFilter = filter;
  const holder = byId('overview-courses');
  const navigation = byId('overview-filters');
  holder.replaceChildren();
  navigation.replaceChildren();

  const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);
  const totalFiles = courses.reduce((sum, c) => sum + c.lessons.reduce((s, l) => s + l.resources.length, 0), 0);
  byId('overview-summary').textContent =
    courses.length + ' giáo trình · ' + totalLessons + ' bài học & chủ đề · ' + totalFiles + ' tệp học liệu';

  const filterDefs = [
    ['', 'Tất cả (' + courses.length + ')'],
    ['spike', 'LEGO SPIKE (' + courses.filter(c => c.track === 'SPIKE').length + ')'],
    ['scratch', 'Scratch (' + courses.filter(c => c.track === 'Scratch').length + ')'],
  ];
  for (const [id, name] of filterDefs) {
    const link = localLink(name, '#tai-lieu' + (id ? '/' + id : ''), 'filter-chip');
    if (id === (filter || '')) link.setAttribute('aria-current', 'page');
    navigation.append(link);
  }

  const query = normalize(overviewSearch.value.trim());
  if (query) {
    const matches = [];
    for (const course of courses) {
      if (filter && course.track.toLowerCase() !== filter) continue;
      for (const lesson of course.lessons) {
        if (lessonSearchCorpus(course, lesson).includes(query)) {
          matches.push({course, lesson});
        }
      }
    }
    const section = element('section', '', 'course-section');
    section.append(element('h2', 'Kết quả tìm kiếm (' + matches.length + ' bài phù hợp)'));
    const grid = element('div', '', 'search-results-grid');
    if (matches.length) {
      for (const {course, lesson} of matches) {
        grid.append(buildLessonCard(course, lesson, true, ''));
      }
    } else {
      grid.append(element('p', 'Không tìm thấy bài học nào khớp với từ khóa "' + overviewSearch.value.trim() + '".', 'empty'));
    }
    section.append(grid);
    holder.append(section);
    return;
  }

  for (const track of ['SPIKE', 'Scratch']) {
    if (filter && track.toLowerCase() !== filter) continue;
    const trackCourses = courses.filter(entry => entry.track === track);
    if (!trackCourses.length) continue;
    const section = element('section', '', 'course-section');
    const grid = element('div', '', 'course-grid');
    for (const course of trackCourses) {
      const card = localLink('', '#' + course.id, 'class-card course-card');
      const guidedCount = course.lessons.filter(l => isGuided(course, l)).length;
      const fileCount = course.lessons.reduce((sum, l) => sum + l.resources.length, 0);
      card.append(
        element('p', trackName(course.track), 'eyebrow'),
        element('h3', course.title)
      );
      const badges = element('div', '', 'course-badges');
      badges.append(element('span', course.lessons.length + ' bài học', 'badge'));
      if (guidedCount) {
        badges.append(element('span', guidedCount + ' bài có slide hướng dẫn', 'badge badge-guided'));
      }
      badges.append(element('span', fileCount + ' tệp', 'badge'));
      card.append(badges, element('span', 'Mở danh sách bài →', 'class-cta'));
      grid.append(card);
    }
    section.append(element('h2', trackName(track)), grid);
    holder.append(section);
  }
}

function renderLibrary() {
  let track = '';
  const navigation = byId('courses');
  const backLink = byId('library-back');
  navigation.replaceChildren();
  byId('course-nav-title').textContent = selectedClass ? 'Lớp đang học' : 'Giáo trình';
  backLink.href = selectedClass ? '#hoc/' + selectedClass.id : '#tai-lieu';
  backLink.textContent = selectedClass ? '← Về điểm danh lớp ' + selectedClass.id.toUpperCase() : '← Tất cả giáo trình';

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
    const attendanceLink = action('Mở bảng điểm danh ↗', selectedClass.attendance);
    attendanceLink.className = 'sidebar-extra';
    navigation.append(
      attendanceLink,
      localLink('Đổi lớp khác', '#hoc', 'sidebar-extra'),
      localLink('Xem toàn bộ thư viện', '#tai-lieu', 'sidebar-extra')
    );
    byId('class-steps').replaceChildren(stepNav(3));
  } else {
    byId('class-steps').replaceChildren();
  }

  byId('track').textContent = selectedClass
    ? 'Lớp ' + selectedClass.id.toUpperCase() + ' · ' + trackName(activeCourse.track)
    : trackName(activeCourse.track);
  byId('course-title').textContent = activeCourse.title;
  renderLessonFilters();
  renderLessons();
}

function renderLessonFilters() {
  const bar = byId('lesson-filters');
  bar.replaceChildren();
  const guidedCount = activeCourse.lessons.filter(lesson => isGuided(activeCourse, lesson)).length;
  if (!guidedCount) {
    lessonFilter = 'all';
    bar.hidden = true;
    return;
  }
  bar.hidden = false;
  for (const [id, label] of [
    ['all', 'Tất cả (' + activeCourse.lessons.length + ')'],
    ['guided', 'Có slide hướng dẫn (' + guidedCount + ')'],
  ]) {
    const btn = element('button', label, 'filter-chip');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(lessonFilter === id));
    btn.onclick = () => {
      lessonFilter = id;
      renderLessonFilters();
      renderLessons();
    };
    bar.append(btn);
  }
}

function renderLessons() {
  const query = normalize(search.value.trim());
  const lessons = activeCourse.lessons.filter(lesson => {
    if (lessonFilter === 'guided' && !isGuided(activeCourse, lesson)) return false;
    if (!query) return true;
    return lessonSearchCorpus(activeCourse, lesson).includes(query);
  });

  byId('count').textContent = lessons.length + (query || lessonFilter !== 'all' ? ' mục phù hợp' : ' bài học và tài liệu');
  const listing = byId('lessons');
  listing.replaceChildren();
  for (const lesson of lessons) {
    listing.append(buildLessonCard(activeCourse, lesson, false, classQuery()));
  }
  if (!lessons.length) {
    listing.append(element('p', 'Không tìm thấy bài phù hợp trong chế độ lọc hiện tại.', 'empty'));
  }
}

function route() {
  const [path, query] = location.hash.slice(1).split('?');
  const [id, encoded] = path.split('/');
  const params = new URLSearchParams(query);
  const course = courses.find(entry => entry.id === id);
  let key;
  try {
    key = decodeURIComponent(encoded || '');
  } catch {
    key = '';
  }
  const lesson = course?.lessons.find(entry => entry.id === key && (entry.legacy || entry.resources.length));
  const screen = lesson ? 'player' : course ? 'library' : id === 'hoc' ? 'classroom' : id === 'tai-lieu' ? 'overview' : 'home';

  for (const name of ['home', 'classroom', 'overview', 'library', 'player']) {
    byId(name).hidden = name !== screen;
  }
  if (currentScreen !== screen || (course && course !== activeCourse) || (lesson && lesson !== activeLesson)) {
    window.scrollTo(0, 0);
  }
  currentScreen = screen;

  const navStates = [
    ['nav-home', screen === 'home'],
    ['nav-library', screen === 'overview' || (Boolean(course) && !params.get('lop'))],
    ['nav-class', screen === 'classroom' || (Boolean(course) && Boolean(params.get('lop')))],
  ];
  for (const [linkId, active] of navStates) {
    const node = byId(linkId);
    if (!node) continue;
    if (active) node.setAttribute('aria-current', 'page');
    else node.removeAttribute('aria-current');
  }

  if (!lesson && activeLesson) {
    activeLesson = null;
    resetPlayer();
    view.classList.remove('expanded');
    syncFullscreen();
  }

  if (!course) {
    selectedClass = null;
    syncClassNavLabel();
    if (screen === 'classroom') renderClassroom(encoded);
    if (screen === 'overview') renderOverview(['spike', 'scratch'].includes(encoded) ? encoded : '');
    if (screen === 'home') renderResume();
    return;
  }

  const classId = params.get('lop');
  const previousClass = selectedClass;
  selectedClass = classGroups.find(group => group.id === classId && group.course === course.id) || null;
  if (selectedClass) setSavedClass(selectedClass.id);
  else syncClassNavLabel();

  if (course !== activeCourse) {
    search.value = '';
    lessonFilter = 'all';
  }
  activeCourse = course;

  if (lesson) {
    byId('close').href = '#' + course.id + classQuery();
    byId('close').textContent = selectedClass ? '← Bài lớp ' + selectedClass.id.toUpperCase() : '← Danh sách bài';
    const requestedSlide = Number(params.get('slide')) || 1;
    if (activeLesson !== lesson || selectedClass !== previousClass) openLesson(lesson, requestedSlide);
    else if (params.has('slide')) goToSlide(requestedSlide);
    return;
  }
  renderLibrary();
}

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
      return {
        type: 'automate',
        name: chapter.title,
        slides: automateSlides.slice(chapter.start, end),
        offset: chapter.start,
        count: end - chapter.start,
      };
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
  )) {
    result.push(sourceSection(file));
  }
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

function getAdjacentLessons() {
  if (!activeCourse || !activeLesson) return {prevLesson: null, nextLesson: null};
  const playable = activeCourse.lessons.filter(item => item.legacy || item.resources.length > 0);
  const idx = playable.indexOf(activeLesson);
  return {
    prevLesson: idx > 0 ? playable[idx - 1] : null,
    nextLesson: idx >= 0 && idx < playable.length - 1 ? playable[idx + 1] : null,
  };
}

function syncAdjacentLessonLinks() {
  const {prevLesson, nextLesson} = getAdjacentLessons();
  const prevBtn = byId('prev-lesson');
  const nextBtn = byId('next-lesson');
  const finishNext = byId('finish-next-lesson');

  if (prevLesson) {
    prevBtn.href = lessonHref(prevLesson);
    prevBtn.title = prevLesson.title;
    prevBtn.hidden = false;
  } else {
    prevBtn.hidden = true;
  }

  if (nextLesson) {
    const nextHref = lessonHref(nextLesson);
    nextBtn.href = nextHref;
    nextBtn.title = nextLesson.title;
    nextBtn.hidden = false;
    finishNext.href = nextHref;
    const shortLabel = nextLesson.title.match(/^Bài \d+/)?.[0] || displayLessonTitle(nextLesson);
    finishNext.textContent = 'Qua ' + shortLabel + ' →';
    finishNext.title = nextLesson.title;
  } else {
    nextBtn.hidden = true;
    finishNext.hidden = true;
  }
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
    button.append(
      element('span', String(index + 1).padStart(2, '0'), 'chapter-index'),
      element('span', section.name),
      section.count > 1 ? element('span', String(section.count), 'chapter-count') : ''
    );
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
  const counter = byId('slide-counter');
  if (counter) counter.textContent = 'Slide ' + position + ' / ' + total;
  const progress = byId('lesson-progress');
  progress.max = Math.max(1, total);
  progress.value = position;
  prev.disabled = position <= 1;
  next.disabled = position >= total;

  const {nextLesson} = getAdjacentLessons();
  const finishNext = byId('finish-next-lesson');
  if (finishNext) finishNext.hidden = !(position >= total && nextLesson);
}

function openLesson(lesson, initialSlide = 1) {
  activeLesson = lesson;
  byId('lesson-level').textContent =
    (selectedClass ? 'Lớp ' + selectedClass.id.toUpperCase() + ' · ' : '') +
    trackName(activeCourse.track) + ' · ' + activeCourse.title;
  const lessonNum = lesson.title.match(/^Bài \d+(?= · |$)/)?.[0];
  const cleanTopic = displayLessonTitle(lesson);
  byId('lesson-name').textContent = lessonNum && cleanTopic !== lessonNum ? lessonNum + ' · ' + cleanTopic : cleanTopic;
  sections = buildSections(lesson);
  sectionIndex = -1;
  position = 1;
  syncAdjacentLessonLinks();
  renderTimeline();
  goToSlide(initialSlide);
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
  if (activeCourse && activeLesson) {
    saveLastLesson(activeCourse.id, activeLesson.id, position);
  }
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
  if (focus) stage.focus({preventScroll: true});
}

function renderAutomate(section) {
  if (section.offset === 0 && page === 1) {
    showCover();
    return;
  }
  // This HTML is the same authored and bundled lesson content used on the standalone page.
  stage.innerHTML = section.slides[page - 1].body;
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
  const kicker = [trackName(activeCourse.track), activeCourse.title, number].filter(Boolean).join(' · ');
  const description = activeLesson.legacy
    ? 'Lắp và lập trình cánh tay robot để nhận biết màu và phân loại kiện hàng.'
    : guidedLessons[lessonKey(activeLesson)]?.[0]?.lead;
  const button = element('button', 'Bắt đầu bài học →', 'primary');
  button.type = 'button';
  button.onclick = () => goToSlide(2, true);
  copy.append(logo, element('p', kicker, 'eyebrow'), title);
  if (description) copy.append(element('p', description, 'cover-description'));
  copy.append(button);
  cover.append(copy);

  const illustration = element('div', '', 'lesson-art');
  const product = productImage();
  const example = lessonExample(activeLesson.id);
  if (product || example) {
    if (example && !product) illustration.classList.add('preview-art');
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

async function loadPdf(url, version) {
  pdfLibrary ||= import('./node_modules/pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfLibrary;
  pdf.GlobalWorkerOptions.workerSrc = new URL('./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs', import.meta.url).href;
  if (version !== loadVersion) return;
  const task = pdfTask = pdf.getDocument({
    url,
    cMapUrl: './node_modules/pdfjs-dist/cmaps/',
    cMapPacked: true,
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
  const viewport = slide.getViewport({scale: Math.max(0.1, scale) * density});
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
    const imgLink = action('', slide.image);
    imgLink.className = 'action guided-image-link';
    imgLink.append(image);
    article.append(imgLink);
  }
  if (slide.youtube) {
    const video = element('iframe', '', 'guided-video');
    video.src = 'https://www.youtube-nocookie.com/embed/' + slide.youtube;
    video.title = slide.credit || slide.title;
    video.allowFullscreen = true;
    video.referrerPolicy = 'strict-origin-when-cross-origin';
    article.append(video, action((slide.credit || 'Video tham khảo') + ' · Mở trên YouTube ↗', 'https://www.youtube.com/watch?v=' + slide.youtube));
  }
  if (slide.video) {
    const video = element('video', '', 'guided-video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.src = slide.video;
    video.setAttribute('aria-label', slide.credit || slide.title);
    video.addEventListener('error', () =>
      video.replaceWith(element('p', 'Trình duyệt không phát được video này. Bạn có thể mở tệp gốc bên dưới.'))
    );
    article.append(video, action(slide.credit || 'Mở video gốc', slide.video));
  }
  if (slide.links) {
    const links = element('div', '', 'guided-links');
    for (const [label, href] of slide.links) {
      const cleanHref = href.split('#')[0];
      const matched = activeLesson?.resources.find(item => item.url === cleanHref);
      const downloadName = /\.(llsp3|sb3)$/i.test(cleanHref)
        ? (matched?.name || cleanHref.split('/').pop())
        : undefined;
      links.append(action(label, href, downloadName));
    }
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
  article.append(element('p', type === 'video' ? 'Video minh họa' : 'Hình ảnh học liệu', 'eyebrow'), element('h1', section.name));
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
    video.addEventListener('error', () =>
      video.replaceWith(element('p', 'Trình duyệt không phát được video này. Bạn có thể tải video gốc bên dưới.'))
    );
    article.append(video);
  }
  article.append(action(type === 'video' ? 'Tải video gốc' : 'Tải ảnh gốc', file.url, file.name));
  stage.append(article);
}

function addDocumentVideo(container) {
  for (const link of container.querySelectorAll('a[href]')) {
    let url;
    try {
      url = new URL(link.href);
    } catch {
      continue;
    }
    const id = ['www.youtube.com', 'youtube.com'].includes(url.hostname) && url.pathname === '/watch'
      ? url.searchParams.get('v')
      : url.hostname === 'youtu.be' ? url.pathname.slice(1) : '';
    if (url.protocol !== 'https:' || !id || !/^[\w-]{11}$/.test(id)) continue;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const show = element('button', '▶ Xem video ngay trong bài');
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
  article.append(
    element('p', file.label, 'eyebrow'),
    element('h1', file.name.replace(/\.(docx|txt)$/i, '')),
    body,
    action('Tải tệp gốc', file.url, file.name)
  );
  stage.append(article);
  try {
    if (type === 'word') {
      const {readWord} = await import('./word-player.mjs');
      const docFragment = await readWord(file.url, request.signal);
      if (!request.signal.aborted) {
        body.replaceChildren(docFragment.childNodes.length ? docFragment : element('p', 'Tài liệu này không có nội dung để hiển thị.'));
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
  article.append(
    element('p', 'Tài liệu gốc', 'eyebrow'),
    element('h1', number ? 'Tài liệu đính kèm của ' + number : 'Tài liệu của bài học')
  );
  const files = element('div', '', 'resource-grid');
  for (const file of activeLesson.resources) {
    const printable = isPrint(file);
    const card = element('div', '', 'resource-file');
    const meta = [
      file.label,
      printable ? 'Bản in' : '',
      slideCounts[documentUrl(file)] ? slideCounts[documentUrl(file)] + ' trang' : '',
    ].filter(Boolean).join(' · ');
    card.append(element('span', meta, 'resource-type'), element('strong', file.name));

    const btnRow = element('div', '', 'resource-file-actions');
    const index = sections.findIndex(section => section.file?.url === file.url);
    if (index >= 0) {
      const preview = element('button', 'Xem trong bài', 'resource-inline');
      preview.type = 'button';
      preview.onclick = () => goToSlide(offsetFor(index) + 1, true);
      btnRow.append(preview);
    }
    btnRow.append(action('Tải tệp gốc', file.url, file.name));
    card.append(btnRow);
    files.append(card);
  }
  article.append(files);
  stage.append(article);
}

function syncFullscreen() {
  const active = document.fullscreenElement === view || view.classList.contains('expanded');
  exitFull.hidden = !active;
}

async function toggleFullscreen() {
  const active = document.fullscreenElement === view || view.classList.contains('expanded');
  if (active) {
    if (document.fullscreenElement === view) await document.exitFullscreen();
    view.classList.remove('expanded');
    syncFullscreen();
    full.focus({preventScroll: true});
    return;
  }
  try {
    await view.requestFullscreen();
  } catch {
    view.classList.add('expanded');
  }
  syncFullscreen();
  stage.focus({preventScroll: true});
}

full.onclick = toggleFullscreen;
exitFull.onclick = toggleFullscreen;
document.addEventListener('fullscreenchange', syncFullscreen);

new ResizeObserver(() => {
  if (currentPdf) drawPdf().catch(console.error);
  else if (currentPpt) drawPpt();
}).observe(stage);

window.addEventListener('keydown', event => {
  if (currentScreen !== 'player') return;
  if (event.key === 'Escape' && view.classList.contains('expanded')) {
    event.preventDefault();
    view.classList.remove('expanded');
    syncFullscreen();
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input,select,textarea,video,iframe,[contenteditable]')) {
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    goToSlide(position + (event.key === 'ArrowLeft' ? -1 : 1), true);
  } else if (event.key === 'f' || event.key === 'F') {
    event.preventDefault();
    toggleFullscreen();
  }
});

prev.onclick = () => goToSlide(position - 1, true);
next.onclick = () => goToSlide(position + 1, true);
pageInput.onchange = () => goToSlide(pageInput.value, true);
search.oninput = renderLessons;
overviewSearch.oninput = () => renderOverview(overviewFilter);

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
    wrapper.style.transform = 'scale(' + Math.max(0.05, zoom) + ')';
  } catch (error) {
    preview.wrapper.replaceChildren(element('p', 'Không hiển thị được trang này. Bạn có thể chuyển trang hoặc tải tệp gốc.', 'ppt-error'));
    console.error(error);
  }
}

try {
  const response = await fetch('catalog.json');
  if (!response.ok) throw new Error('Không tải được danh mục');
  courses = await response.json();
  products = await fetch('products.json').then(file => file.ok ? file.json() : {}).catch(() => ({}));
  slideCounts = await fetch('slide-counts.json').then(file => file.ok ? file.json() : {}).catch(() => ({}));
  updateHomeStats();
  syncClassNavLabel();
  window.addEventListener('hashchange', route);
  route();
} catch (error) {
  byId('course-title').textContent = 'Không mở được thư viện';
  byId('lessons').append(element('p', 'Khởi động website bằng tệp Khoi-dong-thu-vien.cmd.'));
  console.error(error);
}
