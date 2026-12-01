/* サイエンス里山ラボ宗像  ─  「どこに興味をもったか」をGoogleアナリティクスに記録する（2026-12-01）
 * どのページからも読む。gtag がないとき（運営側の端末・アナリティクス未設定）は何もしない。
 * 記録するもの（どれも個人を特定する情報はふくまない）：
 *   section_view … ページのどの区切り（授業・先生・動画・参加方法…）まで見たか      section / section_name
 *   class_view   … 授業の詳細をひらいた（main.js の openClass から）                 class_title / class_category / class_status / teacher_name
 *   video_play   … 動画を再生した                                                    video_title / video_place
 *   teacher_view … 先生のプロフィールをひらいた                                      teacher_name
 *   news_view    … お知らせをひらいた                                                news_title
 *   game_click   … ゲームを遊びにいった                                              game_title / link_place
 */
(() => {
  const ev = (name, p) => { try { if (window.gtag) gtag('event', name, p || {}); } catch (e) {} };
  window.satoTrack = ev;
  const ready = Date.now();
  const txt = (el, n) => (el ? el.textContent : '').replace(/\s+/g, ' ').trim().slice(0, n || 100);

  // ページのどの区切りまで見たか（画面のまん中あたりを通ったら1回だけ）
  const NAMES = { next: '次の授業', news: 'お知らせ', about: '里山ラボって？', classes: '授業', teachers: '先生', videos: '動画', play: 'あそぶ・まなぶ', join: '参加方法', contact: 'お問い合わせ' };
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    const seen = new Set();
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const s = e.target, key = s.id || txt(s.querySelector('h2'), 40);
      io.unobserve(s);
      if (!key || seen.has(key)) return;
      seen.add(key);
      ev('section_view', { section: key, section_name: NAMES[s.id] || txt(s.querySelector('h2'), 40) || key });
    }), { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('section').forEach(s => { if (s.id || s.querySelector('h2')) io.observe(s); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchSections); else watchSections();

  // お知らせ・先生のプロフィールをひらいた（ページを開いたときに最初からひらいているものは数えない）
  document.addEventListener('toggle', e => {
    const d = e.target;
    if (!(d instanceof HTMLDetailsElement) || !d.open || Date.now() - ready < 1500) return;
    const n = d.closest('.news-item');
    if (n) { ev('news_view', { news_title: txt(n.querySelector('.news-title')).replace(/NEW$/, '') }); return; }
    const t = d.closest('.teacher');
    if (t) ev('teacher_view', { teacher_name: txt(t.querySelector('.t-name')).replace(/先生$/, '') });
  }, true);

  // 動画の再生・ゲームへのリンク
  document.addEventListener('click', e => {
    const y = e.target.closest('.yt[data-yt]');
    if (y && !y.querySelector('iframe')) {
      ev('video_play', { video_title: (y.getAttribute('aria-label') || '').replace(/ を再生$/, ''), video_place: y.closest('dialog') ? '授業の詳細' : y.closest('#videos') ? '動画' : location.pathname });
    }
    const v = e.target.closest('.vthumb');
    if (v) ev('video_play', { video_title: txt(v.querySelector('span')), video_place: '動画の一覧' });
    const a = e.target.closest('a');
    if (a && /tani0920\.github\.io\/mushitori-(rpg|ikusei)/.test(a.href || '')) {
      ev('game_click', { game_title: /ikusei/.test(a.href) ? 'むなかた虫そだて日記' : 'むなかた虫とり日記', link_place: location.pathname });
    }
  }, true);
})();
