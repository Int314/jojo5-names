import { TEAMS, STANDS, DICTIONARY, NAME_KINDS, STAND_KINDS, COUNTRIES } from './data.js';
import { ALL, characters, sceneOf, standByName, wordLink, standLink, matchCharacter, matchStand, countBy } from './model.js';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const linkHtml = l => l ? '<div class="lks"><a class="lk ' + l.type + '" href="' + esc(l.url) + '" target="_blank" rel="noopener" aria-label="' + esc(l.aria) + '">' + esc(l.label) + '</a></div>' : '';
const nameKinds = Object.keys(NAME_KINDS);
const RECORD = '<svg class="rec" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#17141a"/><circle cx="20" cy="20" r="13" fill="none" stroke="#3a3440"/><circle cx="20" cy="20" r="7" fill="#c2185b"/><circle cx="20" cy="20" r="2" fill="#f2c230"/></svg>';

const state = { query: '', nameKind: ALL, standKind: ALL };

// カード幅はスマホで画面幅−余白、それ以外は最大でおよそ 400px（.grid の列幅）
const IMG_SIZES = '(max-width: 700px) calc(100vw - 32px), 400px';
const imgHtml = (ch, eager) => '<img class="pic" src="images/' + esc(ch.image) + '-480.webp" srcset="images/' + esc(ch.image) + '-480.webp 480w, images/' + esc(ch.image) + '-960.webp 960w" sizes="' + IMG_SIZES + '" alt="' + esc(ch.alt) + 'の水彩画" width="960" height="960" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';

const sceneHtml = sc => sc ? '<p class="scene"><b>名場面</b><span>' + esc(sc[0]) + '</span>' + esc(sc[1]) + '</p>' : '';

function cardHtml(ch, eager) {
  const st = ch.stand ? standByName(ch.stand) : null;
  const standPart = st
    ? '<div class="sn"><small>スタンド</small>' + esc(st.name) + '</div><div class="src"><b>元ネタ</b>　' + esc(st.source) + '</div><div class="ab">' + esc(st.ability) + '</div>' + linkHtml(standLink(st.name))
    : '<div class="sn"><small>スタンド</small>作中で描かれていない</div>';
  return '<article class="card">' + imgHtml(ch, eager)
    + '<div class="top"><div class="who">' + esc(ch.who) + '</div><span class="tag ' + NAME_KINDS[ch.kind].cls + '">' + esc(ch.kind) + '</span></div>'
    + '<div class="nm"><div>'
    + '<div class="word">' + esc(ch.word) + '<span class="yomi">' + esc(ch.yomi) + '</span></div>'
    + '<div class="mean">' + esc(ch.meaning) + '</div><div class="desc">' + esc(ch.desc) + '</div>' + sceneHtml(sceneOf(ch)) + linkHtml(wordLink(ch.word))
    + '</div></div>'
    + '<div class="sd">' + RECORD + '<div>' + standPart + '</div></div></article>';
}

function renderStatic() {
  $('stats').innerHTML = [[characters.length, 'キャラ'], [countBy(characters, 'kind', '食べ物'), '食べ物が由来'], [STANDS.length, 'スタンド']]
    .map(([n, l]) => '<div><b>' + n + '</b><span>' + esc(l) + '</span></div>').join('');
  $('standCount').textContent = STANDS.length;

  $('list').innerHTML = TEAMS.map(t => '<section class="sec band" id="' + t.id + '" style="--c:' + t.color + '"><div class="wrap"><h2>' + esc(t.name) + '</h2><p class="lead">' + esc(t.lead) + '</p><div class="grid">' + t.members.map((ch, i) => cardHtml(ch, t === TEAMS[0] && i < 3)).join('') + '</div></div></section>').join('');
  // スマホはチーム名を並べると目次が横に長くなるので「キャラ」1つにまとめる
  $('nav').innerHTML = '<a class="m" href="#list">キャラ</a>' + TEAMS.map(t => '<a class="t" href="#' + t.id + '">' + esc(t.name) + '</a>').join('') + '<a href="#trend">傾向</a><a href="#stands">スタンド一覧</a><a href="#dict">ミニ辞典</a>';

  const maxTeam = Math.max(...TEAMS.map(t => t.members.length));
  $('teams').style.setProperty('--max', maxTeam);
  $('teams').innerHTML = TEAMS.map(t => {
    const label = t.name + '：' + nameKinds.map(k => k + ' ' + countBy(t.members, 'kind', k) + '人').join('、');
    return '<div class="tm"><span>' + esc(t.name) + '<small>' + t.members.length + '人</small></span><div class="st" role="img" aria-label="' + esc(label) + '">' + t.members.map(m => '<i style="background:' + NAME_KINDS[m.kind].color + '"></i>').join('') + '</div></div>';
  }).join('');
  $('legend').innerHTML = nameKinds.map(k => '<span style="--k:' + NAME_KINDS[k].color + '">' + esc(k) + ' ' + countBy(characters, 'kind', k) + '人</span>').join('');

  const bars = (id, keys, field) => {
    const max = Math.max(...keys.map(k => countBy(STANDS, field, k)));
    $(id).innerHTML = keys.map(k => {
      const n = countBy(STANDS, field, k);
      return '<div class="br"><span>' + esc(k) + '</span><div class="t"><div class="f" style="width:' + (n / max * 100).toFixed(1) + '%"></div></div><span class="n">' + n + '体</span></div>';
    }).join('');
  };
  bars('countries', COUNTRIES, 'country');
  bars('skinds', STAND_KINDS, 'kind');

  $('dl').innerHTML = DICTIONARY.map(d => '<div><b>' + esc(d.word) + '</b><i>' + esc(d.yomi) + '</i><p>' + esc(d.meaning) + '</p></div>').join('');
}

// ボタンは一度だけ作り、押されたら aria-pressed だけ切り替える（作り直すとキーボードの選択位置が外れる）
function chipGroup(id, values, count, prefix, onPick) {
  const el = $(id);
  el.innerHTML = values.map(v => '<button type="button" class="chip" data-v="' + esc(v) + '" aria-pressed="' + (v === ALL) + '">' + esc(prefix + v) + '（' + count(v) + '）</button>').join('');
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    onPick(b.dataset.v);
  });
}

const STAND_LABELS = ['スタンド', '使い手', '元ネタ', '国', '能力'];

function renderStands() {
  const rows = STANDS.filter(st => matchStand(st, { query: state.query, kind: state.standKind }));
  $('stbody').innerHTML = rows.length
    ? rows.map(st => {
      const cells = [esc(st.name), esc(st.user), esc(st.source) + ' <span class="kind">' + esc(st.kind) + '</span>' + linkHtml(standLink(st.name)), esc(st.country), esc(st.ability)];
      return '<tr>' + cells.map((c, i) => '<td data-l="' + STAND_LABELS[i] + '">' + c + '</td>').join('') + '</tr>';
    }).join('')
    : '<tr><td colspan="5" class="empty">当てはまるスタンドはありません</td></tr>';
  return rows.length;
}

function apply() {
  const filter = { query: state.query, kind: state.nameKind };
  let shown = 0;
  document.querySelectorAll('.sec').forEach((sec, i) => {
    const cards = sec.querySelectorAll('.card');
    let visible = 0;
    TEAMS[i].members.forEach((ch, j) => {
      const ok = matchCharacter(ch, filter);
      cards[j].classList.toggle('hide', !ok);
      if (ok) visible++;
    });
    sec.classList.toggle('hide', visible === 0);
    $('nav').querySelector('a[href="#' + TEAMS[i].id + '"]').classList.toggle('hide', visible === 0);
    shown += visible;
  });
  const standsShown = renderStands();
  const filtered = state.query || state.nameKind !== ALL || state.standKind !== ALL;
  $('hit').textContent = filtered ? 'キャラ ' + shown + '人、スタンド ' + standsShown + '体が当てはまります' : '';
}

renderStatic();
chipGroup('cats', [ALL, ...nameKinds], k => k === ALL ? characters.length : countBy(characters, 'kind', k), '名前：', v => { state.nameKind = v; apply(); });
chipGroup('filters', [ALL, ...STAND_KINDS], k => k === ALL ? STANDS.length : countBy(STANDS, 'kind', k), '', v => { state.standKind = v; apply(); });
$('q').addEventListener('input', e => { state.query = e.target.value; apply(); });
apply();
