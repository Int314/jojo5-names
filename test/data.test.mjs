import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { TEAMS, STANDS, SCENES, NAME_KINDS, STAND_KINDS, COUNTRIES, IMAGE_QUERY, MUSIC_QUERY, TAROT_QUERY } from '../js/data.js';
import { ALL, characters, standByName, wordLink, standLink, matchCharacter, matchStand } from '../js/model.js';

test('キャラのスタンドはすべて一覧に載っている', () => {
  for (const ch of characters) if (ch.stand) assert.ok(standByName(ch.stand), ch.who + ' → ' + ch.stand);
});

test('キャラの種類は定義済みのものだけ', () => {
  for (const ch of characters) assert.ok(ch.kind in NAME_KINDS, ch.who);
});

test('どのキャラにも絵と代替テキストがある', () => {
  for (const ch of characters) {
    for (const w of [480, 960]) assert.ok(existsSync(new URL('../images/' + ch.image + '-' + w + '.webp', import.meta.url)), ch.who + ' の ' + ch.image + '-' + w);
    assert.ok(ch.alt, ch.who);
  }
});

test('絵はすべてどれかのキャラに使われている', () => {
  const used = new Set(characters.flatMap(c => [c.image + '-480.webp', c.image + '-960.webp']));
  for (const file of readdirSync(new URL('../images/', import.meta.url))) assert.ok(used.has(file), file);
});

test('スタンドの種類と国は傾向グラフの項目に入っている', () => {
  for (const st of STANDS) {
    assert.ok(STAND_KINDS.includes(st.kind), st.name);
    assert.ok(COUNTRIES.includes(st.country), st.name);
  }
});

test('名前とチーム ID は重複しない', () => {
  const uniq = xs => new Set(xs).size === xs.length;
  assert.ok(uniq(STANDS.map(s => s.name)));
  assert.ok(uniq(characters.map(c => c.who)));
  assert.ok(uniq(TEAMS.map(t => t.id)));
});

test('すべてのスタンドに試聴か画像のリンクがある', () => {
  for (const st of STANDS) assert.ok(standLink(st.name), st.name);
});

test('検索語の表に存在しないキーがない', () => {
  const words = new Set(characters.map(c => c.word));
  const names = new Set(STANDS.map(s => s.name));
  for (const k of Object.keys(IMAGE_QUERY)) assert.ok(words.has(k), k);
  for (const k of [...Object.keys(MUSIC_QUERY), ...Object.keys(TAROT_QUERY)]) assert.ok(names.has(k), k);
});

test('リンクは検索語を URL エンコードする', () => {
  assert.equal(wordLink('Pesci').url, 'https://www.google.com/search?tbm=isch&q=pesce%20all\'acqua%20pazza');
  assert.equal(standLink('メタリカ').type, 'yt');
  assert.equal(standLink('スタープラチナ').type, 'im');
  assert.equal(wordLink('Bucciarati'), null);
  // 行き先が検索結果だと分かるボタン名と、検索語入りの読み上げ名
  assert.equal(standLink('メタリカ').label, 'YouTubeで検索');
  assert.match(standLink('メタリカ').aria, /Metallica/);
  assert.equal(wordLink('Pesci').label, 'Googleで画像検索');
});

test('キャラはスタンドの元ネタのバンド名でも検索できる', () => {
  const hits = characters.filter(ch => matchCharacter(ch, { query: 'メタリカ', kind: ALL }));
  assert.deepEqual(hits.map(c => c.who), ['リゾット・ネエロ']);
});

test('キャラの絞り込みは種類と検索語の両方を満たすものだけ', () => {
  const food = characters.filter(ch => matchCharacter(ch, { query: '', kind: '食べ物' }));
  assert.ok(food.every(c => c.kind === '食べ物'));
  assert.equal(characters.filter(ch => matchCharacter(ch, { query: 'ghiaccio', kind: '食べ物' })).length, 0);
  assert.equal(characters.filter(ch => matchCharacter(ch, { query: '  GHIACCIO ', kind: '単語' })).length, 1);
});

test('スタンドの絞り込みは種類と検索語の両方を満たすものだけ', () => {
  assert.equal(STANDS.filter(st => matchStand(st, { query: '', kind: 'タロット' })).length, 2);
  assert.deepEqual(STANDS.filter(st => matchStand(st, { query: 'ドイツ', kind: 'バンド' })).map(s => s.name), ['クラフト・ワーク', 'ミスター・プレジデント']);
});

test('OGP 画像の URL はリポジトリにあるファイルを指す', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const url = html.match(/property="og:image" content="([^"]+)"/)[1];
  const base = 'https://int314.github.io/jojo5-names/';
  assert.ok(url.startsWith(base), url);
  assert.ok(existsSync(new URL('../' + url.slice(base.length), import.meta.url)), url);
});

test('index.html が読み込む手元のファイルはすべてある', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const paths = [...html.matchAll(/(?:href|src)="([^"#:]+)"/g)].map(m => m[1]);
  assert.ok(paths.includes('favicon.svg') && paths.includes('apple-touch-icon.png'));
  for (const p of paths) assert.ok(existsSync(new URL('../' + p, import.meta.url)), p);
});

test('英語の元ネタ名と全角英字でも検索できる', () => {
  const stands = q => STANDS.filter(st => matchStand(st, { query: q, kind: ALL })).map(s => s.name);
  const chars = q => characters.filter(ch => matchCharacter(ch, { query: q, kind: ALL })).map(c => c.who);
  assert.deepEqual(stands('Spice Girls'), ['スパイス・ガール']);
  assert.deepEqual(chars('spice girls'), ['トリッシュ・ウナ']);
  assert.deepEqual(chars('Ｇｉｏｒｎｏ'), ['ジョルノ・ジョバァーナ']);
});

test('チーム紹介の「N人中M人が食べ物」はデータと合う', () => {
  for (const t of TEAMS) {
    const m = t.lead.match(/(\d+)人中(\d+)人が食べ物/);
    if (!m) continue;
    assert.equal(Number(m[1]), t.members.length, t.name);
    assert.equal(Number(m[2]), t.members.filter(c => c.kind === '食べ物').length, t.name);
  }
});

test('名場面はいるキャラにだけ付き、巻・話と要旨がある', () => {
  const names = new Set(characters.map(c => c.who));
  for (const [who, [where, gist]] of Object.entries(SCENES)) {
    assert.ok(names.has(who), who);
    assert.match(where, /^\d+巻・\d+話$/, who);
    assert.ok(gist, who);
  }
});
