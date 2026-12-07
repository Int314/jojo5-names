// DOM に触らない部分。node のテストからも読み込む
import { TEAMS, STANDS, SCENES, IMAGE_QUERY, MUSIC_QUERY, TAROT_QUERY } from './data.js';

export const ALL = 'すべて';
export const characters = TEAMS.flatMap(t => t.members);
// [巻・話, 要旨] か undefined
export const sceneOf = ch => SCENES[ch.who];
export const standByName = name => STANDS.find(s => s.name === name);

const googleImages = q => 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(q);
const youtube = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

// 行き先は検索結果なので、ボタン名もそう書く。読み上げ名には検索語を入れる
const imageSearch = q => ({ url: googleImages(q), label: 'Googleで画像検索', aria: '「' + q + '」をGoogleで画像検索（新しいタブ）', type: 'im' });
const videoSearch = q => ({ url: youtube(q), label: 'YouTubeで検索', aria: '「' + q + '」をYouTubeで検索（新しいタブ）', type: 'yt' });

// { url, label, aria, type } か null
export function wordLink(word) {
  return IMAGE_QUERY[word] ? imageSearch(IMAGE_QUERY[word]) : null;
}
export function standLink(name) {
  if (MUSIC_QUERY[name]) return videoSearch(MUSIC_QUERY[name]);
  if (TAROT_QUERY[name]) return imageSearch(TAROT_QUERY[name]);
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
