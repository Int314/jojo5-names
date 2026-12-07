// DOM に触らない部分。node のテストからも読み込む
import { TEAMS, STANDS, IMAGE_QUERY, MUSIC_QUERY, TAROT_QUERY } from './data.js';

export const ALL = 'すべて';
export const characters = TEAMS.flatMap(t => t.members);
export const standByName = name => STANDS.find(s => s.name === name);

const googleImages = q => 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(q);
const youtube = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

// { url, label, type } か null
export function wordLink(word) {
  return IMAGE_QUERY[word] ? { url: googleImages(IMAGE_QUERY[word]), label: '画像を見る', type: 'im' } : null;
}
export function standLink(name) {
  if (MUSIC_QUERY[name]) return { url: youtube(MUSIC_QUERY[name]), label: 'YouTubeで聴く', type: 'yt' };
  if (TAROT_QUERY[name]) return { url: googleImages(TAROT_QUERY[name]), label: 'カードの画像', type: 'im' };
  return null;
}

// 全角英数も半角と同じに扱う（Ｇｉｏｒｎｏ → giorno）
const norm = s => s.normalize('NFKC').trim().toLowerCase();

// 英語の元ネタ名（YouTube の検索語）でも探せるようにする
const standText = st => norm([...Object.values(st), MUSIC_QUERY[st.name] ?? ''].join(' '));

// キャラはスタンドの情報でも引っかかるようにする（バンド名で探せる）
function characterText(ch) {
  const st = ch.stand ? standByName(ch.stand) : null;
  return norm([ch.who, ch.word, ch.yomi, ch.meaning, ch.desc, ch.kind].join(' ')) + ' ' + (st ? standText(st) : '');
}

export function matchCharacter(ch, { query, kind }) {
  const q = norm(query);
  return (kind === ALL || ch.kind === kind) && (!q || characterText(ch).includes(q));
}
export function matchStand(st, { query, kind }) {
  const q = norm(query);
  return (kind === ALL || st.kind === kind) && (!q || standText(st).includes(q));
}

export const countBy = (list, key, value) => list.filter(x => x[key] === value).length;
