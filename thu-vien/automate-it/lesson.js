const slides = [];
const chapters = [];
const asset = (file) => 'assets/' + file;
const link = (file, label, download = false) => `<a class="action" href="${asset(file)}" ${download ? 'download' : 'target="_blank" rel="noopener"'}>${label}</a>`;
const figure = (file, alt, caption = '') => `<figure class="figure"><a href="${asset(file)}" target="_blank" rel="noopener"><img src="${asset(file)}" alt="${alt}"></a>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;

function chapter(title) {
  chapters.push({title, start: slides.length});
}
function add(title, body) {
  slides.push({title, body});
}
function content(title, body) {
  add(title, `<article class="content"><p class="eyebrow">${chapters.at(-1).title}</p><h1>${title}</h1>${body}</article>`);
}
function build(book, count, title) {
  chapter(title);
  for (let page = 1; page <= count; page++) {
    const image = `book${book}-${String(page).padStart(String(count).length, '0')}.jpg`;
    add(`Tập ${book}, trang ${page}`, `<article class="build">
      <div class="build-head"><h1>${title} · Trang ${page}/${count}</h1>
      <a href="${asset('book' + book + '.pdf')}#page=${page}" target="_blank" rel="noopener">Mở PDF gốc</a></div>
      <a href="${asset(image)}" target="_blank" rel="noopener" aria-label="Phóng to hướng dẫn tập ${book}, trang ${page}">
      <img src="${asset(image)}" alt="Hướng dẫn lắp ráp tập ${book}, trang ${page}"></a></article>`);
  }
}

chapter('Khởi động');
add('Automate it!', `<article class="cover"><div class="cover-copy">
  <img class="cover-logo" src="${asset('stem-square.png')}" alt="STEM Square — Center for Excellence in STEM Education" width="768" height="129">
  <p class="eyebrow">SPIKE Level 3 · Bài 5</p>
  <h1>Automate it!</h1>
  <p>Lắp và lập trình cánh tay robot để nhận biết màu và phân loại kiện hàng.</p>
  <a class="action primary" href="#slide-2">Bắt đầu bài học</a></div>
  <img src="${asset('robot.webp')}" alt="Mô hình LEGO SPIKE với cánh tay robot và hai kiện hàng màu"></article>`);
content('Robot biết chọn kiện hàng bằng cách nào?', `
  <p class="lede">Hãy dự đoán robot sẽ làm gì khi cảm biến lần lượt nhìn thấy kiện màu hồng và kiện màu vàng.</p>
  <div class="columns"><section class="card"><h2>Mục tiêu</h2><p>Lắp mô hình, điều khiển động cơ theo góc và sử dụng điều kiện màu để chọn hành động.</p></section>
  <section class="card"><h2>Chuẩn bị</h2><p>Bộ LEGO SPIKE Prime, Hub, hai động cơ, cảm biến màu và máy tính có ứng dụng SPIKE. Dùng hình linh kiện trong từng tập để chuẩn bị chi tiết.</p></section></div>
  <p style="margin-top:1rem">Lắp đế trước, gắn cụm tay gắp và cảm biến, rồi lắp hai kiện hàng. Sau đó mở dự án SPIKE để thử cả hai nhánh của chương trình.</p>`);

build(1,22,'Lắp đế và Hub');
build(2,61,'Lắp tay gắp và cảm biến');
build(3,5,'Lắp hai kiện hàng');

chapter('Lập trình SPIKE');
content('Mở dự án và kiểm tra cổng', `
  <p class="lede">Theo sơ đồ ở trang 61 của tập 2, nối động cơ vào A và F, cảm biến màu vào D.</p>
  <ol><li>Tải tệp dự án và mở bằng ứng dụng LEGO Education SPIKE.</li><li>Kết nối Hub và kiểm tra cổng trên mô hình.</li>
  <li>Trong khối kiểm tra màu, chọn đúng cổng cảm biến đang dùng. Nếu lắp theo sơ đồ PDF, đổi cổng A trong tệp mẫu thành D.</li></ol>
  ${link('automate-it.llsp3','Tải dự án SPIKE (.llsp3)',true)}`);
content('Đọc luồng chương trình chính', `
  <ol><li>Đặt tốc độ động cơ A và F thành 25%. Đưa A về 0° và F về 240°.</li>
  <li>Đưa A đến 90° và F đến 25°. Phát thông điệp <code>check color</code> và đợi khối nhận xử lý xong.</li>
  <li>Lặp lại quá trình lấy kiện ở phía còn lại với A ở 270°. Khi xử lý xong, đưa F về 240° và A về 0°.</li></ol>
  ${figure('program.png','Ảnh tham khảo chương trình chính và khối nhận thông điệp kiểm tra màu','Chọn ảnh để mở bản đầy đủ.')}`);
content('Xử lý màu bằng nếu / nếu không', `
  <p>Khi nhận <code>check color</code>, robot đưa động cơ F đến vị trí đọc và chờ 4 giây. Cảm biến kiểm tra kiện có màu hồng hay không.</p>
  <div class="columns"><section class="card"><h2>Khớp màu hồng</h2><p>Chương trình đưa A về 0°, đưa F đến 25°, phát âm thanh <em>Triumph</em> rồi đưa F đến 240°.</p></section>
  <section class="card"><h2>Màu khác</h2><p>Chương trình phát <em>Oops</em> và chạy vòng lặp phản hồi 3 lần. Kiểm tra cổng, chiều quay và vị trí của động cơ trong phiên bản em dùng.</p></section></div>
  ${figure('program_automate_it.JPG','Ảnh tham khảo thứ hai của các khối lệnh SPIKE','Ảnh này dùng cảm biến A và F ở 235° khi bắt đầu kiểm tra.')}`);
content('Đối chiếu các phiên bản chương trình', `
  <div class="columns"><section class="card"><h2>Tệp dự án SPIKE</h2><p>Trong tệp đính kèm, khối kiểm tra chọn cảm biến A và đưa F đến 225°. Nhánh <em>Oops</em> đặt F ở 240° rồi lặp thao tác trên động cơ A.</p></section>
  <section class="card"><h2>Ảnh tham khảo</h2><p>Hai ảnh dùng góc đọc 235°. Ảnh “Main Program” chọn cảm biến D và dùng động cơ F trong vòng lặp. Ảnh còn lại chọn cảm biến A và dùng động cơ A.</p></section></div>
  <p class="note" style="margin-top:1rem">Với mô hình lắp theo PDF, bắt đầu bằng cách chọn cảm biến D. Sau đó căn góc đọc để mặt màu của kiện nằm trước cảm biến và thử hai kiện riêng biệt.</p>`);

chapter('Video và chạy thử');
content('Xem robot hoạt động', `
  <p class="lede">Quan sát lúc robot gắp kiện, di chuyển đến vị trí đọc màu và phản hồi sau khi kiểm tra.</p>
  <video class="video" controls playsinline preload="metadata" src="${asset('demo.mp4')}" aria-label="Video trình diễn Automate it!"></video>
  <p>${link('demo.mp4','Mở video trực tiếp')}</p>`);
content('Chạy thử với hai kiện hàng', `
  <ol><li>Đặt kiện màu hồng và kiện màu vàng vào hai vị trí lấy hàng của mô hình.</li>
  <li>Chạy dự án và ghi lại âm thanh, chuyển động ứng với mỗi màu. Đổi vị trí hai kiện và chạy lại để kiểm tra cả hai phía.</li>
  <li>Nếu phản hồi sai, kiểm tra cổng D, vị trí và hướng của kiện trước cảm biến. Thử điều chỉnh một yếu tố mỗi lần rồi chạy lại.</li></ol>
  <details class="solution"><summary>Phản hồi dự kiến</summary><p>Điều kiện màu hồng đúng sẽ phát <em>Triumph</em>. Điều kiện sai sẽ phát <em>Oops</em> rồi chạy chuỗi phản hồi.</p></details>
  <p class="note">Thử thách: Đổi màu được chọn sang vàng. Dự đoán điều gì thay đổi rồi kiểm tra lại bằng hai kiện.</p>`);

chapter('Tài liệu gốc');
content('Tài liệu của Bài 5', `
  <div class="resources">
  ${link('book1.pdf','PDF tập 1 · 22 trang')}${link('book2.pdf','PDF tập 2 · 61 trang')}${link('book3.pdf','PDF tập 3 · 5 trang')}
  ${link('automate-it.llsp3','Tải dự án SPIKE',true)}${link('demo.mp4','Video trình diễn')}
  ${link('program.png','Ảnh Main Program')}${link('program_automate_it.JPG','Ảnh mã tham khảo')}${link('robot.webp','Ảnh mô hình')}
  </div>`);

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
