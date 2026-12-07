// 単語の意味をイメージした簡単な図（キャラクターの絵ではない）
const ICONS = {
  sun: '<g stroke="#f5b21b" stroke-width="6" stroke-linecap="round"><path d="M60 4v12M60 74v12M19 45h12M89 45h12M31 16l8 8M81 66l8 8M89 16l-8 8M39 66l-8 8"/></g><circle cx="60" cy="45" r="21" fill="#f5b21b"/>',
  mix: '<circle cx="44" cy="40" r="22" fill="#e0412f" opacity=".85"/><circle cx="76" cy="40" r="22" fill="#3b6fd8" opacity=".85"/><circle cx="60" cy="62" r="22" fill="#f5b21b" opacity=".85"/>',
  devil: '<path d="M30 60q0-34 30-34t30 34q0 18-30 18T30 60z" fill="#b3202a"/><path d="M38 34L28 8l22 20M82 34l10-26-22 20" fill="#b3202a"/><circle cx="48" cy="54" r="5" fill="#f5b21b"/><circle cx="72" cy="54" r="5" fill="#f5b21b"/><path d="M48 68q12 8 24 0" stroke="#17141a" stroke-width="4" fill="none" stroke-linecap="round"/>',
  double: '<rect x="14" y="26" width="40" height="40" rx="8" fill="#c2185b"/><rect x="66" y="26" width="40" height="40" rx="8" fill="#c2185b" opacity=".55"/><text x="60" y="54" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="22" fill="#17141a">×2</text>',
  warn: '<path d="M60 8l48 76H12z" fill="#f5b21b" stroke="#17141a" stroke-width="5" stroke-linejoin="round"/><rect x="55" y="32" width="10" height="28" rx="4" fill="#17141a"/><circle cx="60" cy="71" r="5" fill="#17141a"/>',
  mirror: '<ellipse cx="60" cy="42" rx="27" ry="35" fill="#a5832f"/><ellipse cx="60" cy="42" rx="20" ry="28" fill="#bfe3ef"/><path d="M48 26l10-8M46 36l18-14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><rect x="56" y="76" width="8" height="10" rx="3" fill="#a5832f"/>',
  ice: '<path d="M30 34l26-12 30 10-26 13z" fill="#e4f5fb"/><path d="M30 34v30l30 13V45z" fill="#a9d9ea"/><path d="M60 45v32l26-12V32z" fill="#c8e8f3"/><path d="M38 40v14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  shark: '<path d="M10 62q12-8 25 0t25 0 25 0 25 0v20H10z" fill="#7fb6d6"/><path d="M44 60q8-36 34-44-10 20-4 44z" fill="#6b7f8e"/>',
  palette: '<path d="M60 14c28 0 46 14 46 30 0 10-10 12-18 10s-12 6-8 12c4 8-6 16-22 16-26 0-44-16-44-34s20-34 46-34z" fill="#e6c79a"/><circle cx="34" cy="42" r="6" fill="#e0412f"/><circle cx="46" cy="28" r="6" fill="#f5b21b"/><circle cx="64" cy="24" r="6" fill="#4c9a4f"/><circle cx="82" cy="30" r="6" fill="#3b6fd8"/><circle cx="46" cy="58" r="7" fill="#fff"/>',
  dry: '<path d="M14 70h92" stroke="#c99a5b" stroke-width="5" stroke-linecap="round"/><path d="M24 70l10-14 8 10 10-16 8 12 10-8 10 16" stroke="#c99a5b" stroke-width="3" fill="none"/><circle cx="84" cy="28" r="14" fill="#f5b21b"/>',
  unknown: '<circle cx="60" cy="45" r="32" fill="none" stroke="#b3abbb" stroke-width="5" stroke-dasharray="6 7"/><path d="M50 36q0-12 10-12t10 10q0 6-8 10v6" stroke="#8b8394" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="62" cy="62" r="3.5" fill="#8b8394"/>',
};

export const hasIcon = key => key in ICONS;
export const icon = key => '<svg viewBox="0 0 120 90" aria-hidden="true">' + ICONS[key] + '</svg>';
export const RECORD = '<svg class="rec" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#17141a"/><circle cx="20" cy="20" r="13" fill="none" stroke="#3a3440"/><circle cx="20" cy="20" r="7" fill="#c2185b"/><circle cx="20" cy="20" r="2" fill="#f2c230"/></svg>';
