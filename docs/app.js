'use strict';
const byId = id => document.getElementById(id);
const modal = byId('pop');
const search = byId('q');
const full = byId('full');
const series = byId('series');
const shortcuts = document.querySelectorAll('[data-series]');
const draw = byId('draw');
const canCopy = location.protocol !== 'file:' && Boolean(window.ClipboardItem && navigator.clipboard?.write);
const scenes = ['不限', '工作', '学习', '日常', '吐槽', '打气', '关心'];
const people = ['全部', ...new Set(stickers.map(o => o.name))];
const avatars = [0, 3, 22, 50, 68, 85, 92, 99, 107, 305];
const selected = {cast: 0, scene: 0};
let visible = [];
let current = 0;

for (const o of stickers) {
  o.code = String(o.id).padStart(3, '0');
  o.png = `png/${o.code}.png`;
  o.thumb = `thumb/${o.code}.webp`;
  o.cast = o.people || [o.name];
  o.display = o.cast.join(' + ');
  o.file = `${o.code}-${o.cast.join('+')}-${o.label}.png`;
  const related = Object.keys(synonyms).filter(k => synonyms[k].includes(o.id));
  o.raw = `raw/${o.code}.webp`;
  const pair = o.cast.includes('Claude') && o.cast.includes('DeepSeek');
  o.pair = pair;
  o.text = [pair ? '宠 偏爱 橘鲸 橙鲸 橘子鲸鱼' : '', o.cast.length > 1 ? '多人 互动' : '单人',
    ['', '', '双人', '三人'][o.cast.length],o.file.slice(0, -4), ...o.cast.map(name => alias[name]), o.style, o.id > 256 ? '新增' : '原有', ...o.tags, ...related].join(' ').toLowerCase();
}

function filters(group, choices) {
  choices.forEach((name, index) => {
    const button = document.createElement('button');
    if (group === 'cast' && index) {
      const avatar = stickers.find(o => o.id === avatars[index]);
      button.innerHTML = `<span class="face"><img src="${avatar.thumb}" alt=""></span>`;
    }
    if (group === 'cast' && !index) {
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>';
    }
    button.append(name);
    button.onclick = () => {
      selected[group] = index;
      show();
    };
    byId(group).append(button);
  });
}

function inSeries(o, key) {
  switch (key) {
    case '': return true;
    case 'new': return o.id > 256;
    case 'old': return o.id <= 108;
    case 'prev': return o.id <= 256;
    case 'whale': return o.style === '偏心小鲸鱼';
    case 'duet': return o.pair;
    case 'solo': return o.cast.length === 1;
    case '双人': return o.cast.length === 2;
    case 'multi': return o.cast.length > 1;
    case 'trio': return o.cast.length === 3;
    default: return o.style === key;
  }
}
let shown = 0;
function show() {
  for (const [group, index] of Object.entries(selected)) {
    Array.from(byId(group).children).forEach((button, i) => {
      button.setAttribute('aria-pressed', String(index === i));
    });
  }
  const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const set = series.value;
  byId('whalePack').hidden = set !== 'whale';
  shortcuts.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.series === set)));
  visible = stickers.filter(o =>
    inSeries(o, set) &&
    (!selected.cast || o.cast.includes(people[selected.cast])) &&
    (!selected.scene || o.tags.includes(scenes[selected.scene])) &&
    terms.every(q => /^\d+$/.test(q) ? o.id === Number(q) || o.label.includes(q) : o.text.includes(q))
  );
  if (!selected.cast && !selected.scene && !terms.length) {
    visible.sort((a,b) => (rank.get(a.id) ?? 1000) - (rank.get(b.id) ?? 1000));
  }
  draw.disabled = !visible.length;
  byId('empty').hidden = visible.length > 0;
  byId('count').textContent = visible.length + ' 张';
  byId('cards').replaceChildren();
  shown = 0;
  moreCards();
}

function moreCards() {
  const cards = visible.slice(shown, shown + 72).map((o, offset) => {
    const i = shown + offset;
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <a class="view" href="${o.png}" aria-label="查看${o.display}，${o.label}">
        <img width="288" height="288" src="${o.thumb}" loading="${i < 6 ? 'eager' : 'lazy'}" alt="${o.label}">
      </a>
      <a class="quick" href="${o.png}" download="${o.file}" aria-label="下载${o.label}" title="下载 PNG">
        <span>${o.code}</span>${o.cast.length === 3 ? "三人" : o.people ? "双人" : o.name}<svg aria-hidden="true"><use href="#save-icon"/></svg>
      </a>`;
    card.querySelector('.view').onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      openImage(i);
    };
    return card;
  });
  shown += cards.length;
  byId('cards').append(...cards);
  byId('more').hidden = shown >= visible.length;
  byId('more').textContent = '再看 ' + Math.min(72, visible.length - shown) + ' 张';
}
byId('more').onclick = moreCards;
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && shown < visible.length) moreCards();
  }, {rootMargin:'500px'}).observe(byId('more'));
}

function openImage(i) {
  current = (i + visible.length) % visible.length;
  const o = visible[current];
  byId('title').textContent = o.code + '  ' + o.display + ' · ' + o.label;
  full.alt = o.label;
  full.src = o.png;
  full.style.visibility = 'hidden';
  byId('copy').disabled = true;
  byId('original').href = byId('save').href = o.png;
  byId('save').download = o.file;
  byId('status').textContent = '正在加载原图';
  byId('prev').disabled = byId('next').disabled = visible.length <= 1;
  if (!modal.open) modal.showModal();
  full.decode().then(() => {
    if (visible[current] !== o) return;
    full.style.visibility = '';
    byId('copy').disabled = false;
    byId('status').textContent = '512 × 512 · 可长按或右键存图';
  }).catch(() => {
    if (visible[current] !== o) return;
    byId('status').textContent = '原图未加载，请点左侧链接重试';
  });
}

byId('copy').hidden = !canCopy;
byId('copy').onclick = async () => {
  const o = visible[current];
  try {
    const canvas = document.createElement('canvas');
    canvas.width = full.naturalWidth;
    canvas.height = full.naturalHeight;
    canvas.getContext('2d').drawImage(full, 0, 0);
    const png = new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({'image/png': png})]);
    if (visible[current] === o) byId('status').textContent = '图片已复制，可直接粘贴';
  } catch {
    if (visible[current] === o) byId('status').textContent = '请长按或右键复制原图';
  }
};
byId('prev').onclick = () => openImage(current - 1);
byId('next').onclick = () => openImage(current + 1);
byId('close').onclick = () => modal.close();
modal.addEventListener('keydown', e => {
  if (visible.length < 2) return;
  if (e.key === 'ArrowRight') openImage(current + 1);
  if (e.key === 'ArrowLeft') openImage(current - 1);
});
modal.addEventListener('click', e => {
  if (e.target !== modal) return;
  const b = modal.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) modal.close();
});
byId('theme').onclick = () => {
  const dark = document.documentElement.classList.toggle('dark');
  byId('theme').setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#242237' : '#fcfbff';
};
let lastDraw;
draw.onclick = () => {
  const pool = visible.length > 1 ? visible.filter(o => o !== lastDraw) : visible;
  lastDraw = pool[Math.floor(Math.random() * pool.length)];
  openImage(visible.indexOf(lastDraw));
};

function changeSeries(value) {
  series.value = value;
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete("edit");
    if (value) url.searchParams.set('set', value);
    else url.searchParams.delete('set');
    history.replaceState(null, '', url);
  }
  show();
}
series.onchange = () => changeSeries(series.value);
shortcuts.forEach(button => {
  button.onclick = () => changeSeries(series.value === button.dataset.series ? '' : button.dataset.series);
});
const initial = new URLSearchParams(location.search).get('set');
if ([...series.options].some(o => o.value === initial)) series.value = initial;
byId('reset').onclick = () => {
  selected.cast = selected.scene = 0;
  search.value = '';
  changeSeries('');
};
search.oninput = show;
filters('cast', people);
filters('scene', scenes);
show();
