/*!
 * studio-review-data.js
 * প্রচার প্রচারণা রেকর্ডিং স্টুডিও — TikTok-style Video Demo Interactions & Customer Review Renderer
 *
 * এই ফাইলটি সম্পূর্ণ আলাদা (standalone)। কোনো বিদ্যমান ফাইল পরিবর্তন না করেই GitHub বা cPanel-এ
 * "studio-review-data.json" এর পাশে আপলোড করে ব্যবহার করা যাবে।
 *
 * ⚠️ নোট: সকল কাউন্টার ও রিভিউ স্পষ্টভাবে "নমুনা (Demo)" হিসেবে চিহ্নিত।
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'procharona_demo_interactions_v1';
  const DEFAULT_JSON_URL = './studio-review-data.json';

  const state = {
    data: null,
    interactions: loadInteractions(),
    activeCommentVideoId: null,
    reviewFilterService: 'all',
    reviewVisibleCount: 12
  };

  function loadInteractions() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          liked: parsed.liked || {},
          extraComments: parsed.extraComments || {},
          extraShares: parsed.extraShares || {}
        };
      }
    } catch (_) {
      // Ignore storage errors in restricted environments
    }
    return { liked: {}, extraComments: {}, extraShares: {} };
  }

  function saveInteractions() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.interactions));
    } catch (_) {
      // Ignore quota or privacy mode errors
    }
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatNumber(n) {
    return Number(n || 0).toLocaleString('en-US');
  }

  function formatStars(rating) {
    const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return '★'.repeat(r) + '☆'.repeat(5 - r);
  }

  function injectDefaultStyles() {
    if (document.getElementById('studio-demo-data-styles')) return;
    const style = document.createElement('style');
    style.id = 'studio-demo-data-styles';
    style.textContent = `
      .sd-rail {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
        font-family: 'Hind Siliguri', system-ui, sans-serif;
      }
      .sd-demo-tag {
        background: rgba(245, 185, 66, 0.2);
        border: 1px solid rgba(245, 185, 66, 0.65);
        color: #ffe08a;
        font-size: 10px;
        font-weight: 700;
        padding: 2px 8px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .sd-action-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
        background: none;
        border: 0;
        color: #f8f5ec;
        cursor: pointer;
        padding: 0;
      }
      .sd-action-circle {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background: rgba(5, 13, 29, 0.8);
        border: 1px solid rgba(245, 185, 66, 0.4);
        display: grid;
        place-items: center;
        font-size: 20px;
        transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
      }
      .sd-action-btn:hover .sd-action-circle {
        transform: scale(1.06);
        border-color: #f5b942;
      }
      .sd-action-btn.is-liked .sd-action-circle {
        background: rgba(226, 19, 110, 0.24);
        border-color: #ff4d94;
        color: #ff4d94;
      }
      .sd-action-count {
        font-size: 12px;
        font-weight: 700;
        color: #ffe08a;
      }
      .sd-action-label {
        font-size: 10px;
        color: #b8c2d9;
      }
      .sd-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 9999;
        background: rgba(3, 8, 18, 0.82);
        backdrop-filter: blur(6px);
        display: none;
        align-items: flex-end;
        justify-content: center;
        padding: 16px;
        font-family: 'Hind Siliguri', system-ui, sans-serif;
      }
      .sd-modal-backdrop.open { display: flex; }
      .sd-modal-sheet {
        width: 100%;
        max-width: 460px;
        max-height: 82vh;
        background: #0b1831;
        border: 1px solid rgba(245, 185, 66, 0.55);
        border-radius: 20px;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        color: #f8f5ec;
      }
      .sd-modal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 14px 16px;
        border-bottom: 1px solid rgba(245, 185, 66, 0.22);
      }
      .sd-modal-close {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        border: 1px solid rgba(245, 185, 66, 0.4);
        background: #071226;
        color: #ffe08a;
        font-size: 20px;
        cursor: pointer;
      }
      .sd-comment-list {
        flex: 1;
        overflow-y: auto;
        padding: 14px 16px;
        display: grid;
        gap: 10px;
      }
      .sd-comment-item {
        background: #071226;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 10px 12px;
      }
      .sd-comment-form {
        display: flex;
        gap: 8px;
        padding: 12px 16px;
        border-top: 1px solid rgba(245, 185, 66, 0.22);
      }
      .sd-comment-input {
        flex: 1;
        min-height: 44px;
        padding: 8px 12px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        background: #050d1d;
        color: #f8f5ec;
      }
      .sd-btn-gold {
        min-height: 44px;
        padding: 0 16px;
        border-radius: 10px;
        border: 0;
        background: linear-gradient(135deg, #ffe08a, #f5b942);
        color: #071124;
        font-weight: 700;
        cursor: pointer;
      }
      .sd-reviews-wrap {
        font-family: 'Hind Siliguri', system-ui, sans-serif;
        color: #f8f5ec;
        max-width: 1120px;
        margin: 0 auto;
        padding: 16px;
      }
      .sd-notice-banner {
        background: rgba(245, 185, 66, 0.12);
        border: 1px solid rgba(245, 185, 66, 0.5);
        color: #ffe08a;
        padding: 10px 14px;
        border-radius: 12px;
        font-size: 13px;
        margin-bottom: 16px;
        text-align: center;
      }
      .sd-filter-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 16px;
      }
      .sd-filter-btn {
        min-height: 40px;
        padding: 6px 14px;
        border-radius: 999px;
        border: 1px solid rgba(245, 185, 66, 0.28);
        background: #0e1e3d;
        color: #f8f5ec;
        cursor: pointer;
        font-weight: 600;
      }
      .sd-filter-btn.active {
        background: linear-gradient(135deg, #ffe08a, #f5b942);
        color: #071124;
        border-color: transparent;
      }
      .sd-review-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
        gap: 14px;
      }
      .sd-review-card {
        background: linear-gradient(180deg, #102142 0%, #0a1730 100%);
        border: 1px solid rgba(245, 185, 66, 0.22);
        border-radius: 16px;
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .sd-stars { color: #f5b942; font-size: 16px; letter-spacing: 1px; }
      .sd-meta { font-size: 12px; color: #8896b5; }
    `;
    document.head.appendChild(style);
  }

  function ensureCommentModal() {
    let backdrop = document.getElementById('sd-comment-modal');
    if (backdrop) return backdrop;
    backdrop = document.createElement('div');
    backdrop.id = 'sd-comment-modal';
    backdrop.className = 'sd-modal-backdrop';
    backdrop.innerHTML = `
      <div class="sd-modal-sheet" role="dialog" aria-modal="true" aria-label="নমুনা মন্তব্য">
        <div class="sd-modal-head">
          <div>
            <strong id="sd-modal-title">মন্তব্য সমূহ</strong>
            <div style="font-size:11px;color:#ffe08a;">নমুনা কাউন্টার ও ডেমো মন্তব্য</div>
          </div>
          <button type="button" class="sd-modal-close" id="sd-modal-close" aria-label="বন্ধ করুন">×</button>
        </div>
        <div class="sd-comment-list" id="sd-comment-list"></div>
        <form class="sd-comment-form" id="sd-comment-form">
          <input class="sd-comment-input" id="sd-comment-input" type="text" placeholder="একটি ডেমো মন্তব্য লিখুন..." required />
          <button class="sd-btn-gold" type="submit">পাঠান</button>
        </form>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.classList.remove('open');
    });
    document.getElementById('sd-modal-close').addEventListener('click', () => {
      backdrop.classList.remove('open');
    });
    document.getElementById('sd-comment-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('sd-comment-input');
      const text = input.value.trim();
      if (!text || !state.activeCommentVideoId) return;
      addComment(state.activeCommentVideoId, text);
      input.value = '';
      renderCommentsInsideModal(state.activeCommentVideoId);
      refreshAllVideoRails(state.activeCommentVideoId);
    });
    return backdrop;
  }

  function findVideo(videoId) {
    if (!state.data || !Array.isArray(state.data.videos)) return null;
    return state.data.videos.find((v) => v.id === videoId) || null;
  }

  function getVideoStats(video) {
    const isLiked = Boolean(state.interactions.liked[video.id]);
    const extraComments = (state.interactions.extraComments[video.id] || []).length;
    const extraShares = Number(state.interactions.extraShares[video.id] || 0);
    return {
      isLiked,
      likes: video.stats.likes + (isLiked ? 1 : 0),
      comments: video.stats.comments + extraComments,
      shares: video.stats.shares + extraShares
    };
  }

  function toggleLike(videoId) {
    const next = !state.interactions.liked[videoId];
    state.interactions.liked[videoId] = next;
    saveInteractions();
    refreshAllVideoRails(videoId);
    return next;
  }

  function addComment(videoId, text, authorName) {
    if (!state.interactions.extraComments[videoId]) {
      state.interactions.extraComments[videoId] = [];
    }
    state.interactions.extraComments[videoId].push({
      id: 'uc-' + Date.now(),
      author: authorName || 'আপনি (ডেমো ইন্টারঅ্যাকশন)',
      text,
      isDemo: true
    });
    saveInteractions();
  }

  function shareVideo(videoId) {
    const video = findVideo(videoId);
    state.interactions.extraShares[videoId] = Number(state.interactions.extraShares[videoId] || 0) + 1;
    saveInteractions();
    refreshAllVideoRails(videoId);

    const shareTitle = video ? video.title : 'প্রচার প্রচারণা রেকর্ডিং স্টুডিও';
    const shareUrl = global.location ? global.location.href : '';

    if (navigator.share) {
      navigator.share({ title: shareTitle, text: `${shareTitle} (নমুনা ডেমো)`, url: shareUrl }).catch(() => {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(`${shareTitle} — ${shareUrl}`).catch(() => {});
    }
  }

  function renderCommentsInsideModal(videoId) {
    const video = findVideo(videoId);
    const listEl = document.getElementById('sd-comment-list');
    const titleEl = document.getElementById('sd-modal-title');
    if (!video || !listEl) return;

    const stats = getVideoStats(video);
    titleEl.textContent = `মন্তব্য (${formatNumber(stats.comments)} নমুনা)`;

    const combined = [
      ...(video.sampleComments || []),
      ...(state.interactions.extraComments[videoId] || [])
    ];

    listEl.innerHTML = combined
      .map(
        (c) => `
        <div class="sd-comment-item">
          <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <strong style="font-size:13px;color:#ffe08a;">${escapeHtml(c.author)}</strong>
            <span class="sd-demo-tag">নমুনা</span>
          </div>
          <div style="font-size:14px;color:#f8f5ec;">${escapeHtml(c.text)}</div>
        </div>`
      )
      .join('');
  }

  function openComments(videoId) {
    ensureCommentModal();
    state.activeCommentVideoId = videoId;
    renderCommentsInsideModal(videoId);
    document.getElementById('sd-comment-modal').classList.add('open');
  }

  function createActionRailMarkup(video) {
    const stats = getVideoStats(video);
    return `
      <span class="sd-demo-tag" title="নমুনা কাউন্টার">নমুনা ডেটা</span>
      <button type="button" class="sd-action-btn ${stats.isLiked ? 'is-liked' : ''}" data-sd-action="like" data-video-id="${escapeHtml(video.id)}" aria-label="লাইক">
        <span class="sd-action-circle">${stats.isLiked ? '♥' : '♡'}</span>
        <span class="sd-action-count">${formatNumber(stats.likes)}</span>
        <span class="sd-action-label">লাইক</span>
      </button>
      <button type="button" class="sd-action-btn" data-sd-action="comment" data-video-id="${escapeHtml(video.id)}" aria-label="মন্তব্য">
        <span class="sd-action-circle">💬</span>
        <span class="sd-action-count">${formatNumber(stats.comments)}</span>
        <span class="sd-action-label">কমেন্ট</span>
      </button>
      <button type="button" class="sd-action-btn" data-sd-action="share" data-video-id="${escapeHtml(video.id)}" aria-label="শেয়ার">
        <span class="sd-action-circle">↗</span>
        <span class="sd-action-count">${formatNumber(stats.shares)}</span>
        <span class="sd-action-label">শেয়ার</span>
      </button>
    `;
  }

  function bindRailEvents(container) {
    container.querySelectorAll('[data-sd-action]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const action = btn.getAttribute('data-sd-action');
        const videoId = btn.getAttribute('data-video-id');
        if (action === 'like') toggleLike(videoId);
        if (action === 'comment') openComments(videoId);
        if (action === 'share') shareVideo(videoId);
      });
    });
  }

  function refreshAllVideoRails(videoId) {
    const video = findVideo(videoId);
    if (!video) return;
    document.querySelectorAll(`.sd-rail[data-rail-video-id="${videoId}"]`).forEach((el) => {
      el.innerHTML = createActionRailMarkup(video);
      bindRailEvents(el);
    });
  }

  function renderVideoActionRail(target, videoId) {
    injectDefaultStyles();
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    const video = findVideo(videoId);
    if (!el || !video) return false;
    el.classList.add('sd-rail');
    el.setAttribute('data-rail-video-id', video.id);
    el.innerHTML = createActionRailMarkup(video);
    bindRailEvents(el);
    return true;
  }

  function renderDemoReviews(target, options) {
    injectDefaultStyles();
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el || !state.data || !Array.isArray(state.data.reviews)) return;

    const opts = Object.assign({ pageSize: 12 }, options || {});
    const allReviews = state.data.reviews;
    const services = Array.from(new Map(allReviews.map((r) => [r.serviceId, r.serviceName])).entries());

    const filtered = state.reviewFilterService === 'all'
      ? allReviews
      : allReviews.filter((r) => r.serviceId === state.reviewFilterService);

    const visible = filtered.slice(0, state.reviewVisibleCount);
    const avg = filtered.length
      ? (filtered.reduce((sum, r) => sum + Number(r.rating || 0), 0) / filtered.length).toFixed(1)
      : '0.0';

    el.innerHTML = `
      <div class="sd-reviews-wrap">
        <div class="sd-notice-banner">
          ⚠️ ${escapeHtml(state.data.meta.disclaimer)} • মোট ${filtered.length}টি নমুনা রিভিউ (গড় রেটিং: ★ ${avg})
        </div>
        <div class="sd-filter-row">
          <button type="button" class="sd-filter-btn ${state.reviewFilterService === 'all' ? 'active' : ''}" data-sd-svc="all">
            সব সার্ভিস (${allReviews.length})
          </button>
          ${services
            .map(
              ([id, name]) => `
            <button type="button" class="sd-filter-btn ${state.reviewFilterService === id ? 'active' : ''}" data-sd-svc="${escapeHtml(id)}">
              ${escapeHtml(name)}
            </button>`
            )
            .join('')}
        </div>
        <div class="sd-review-grid">
          ${visible
            .map(
              (r) => `
            <article class="sd-review-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="sd-stars" aria-label="${r.rating} স্টার">${formatStars(r.rating)}</span>
                <span class="sd-demo-tag">${escapeHtml(r.demoBadge || 'নমুনা রিভিউ')}</span>
              </div>
              <p style="margin:4px 0;font-size:14px;line-height:1.6;color:#f8f5ec;">${escapeHtml(r.comment)}</p>
              <div style="margin-top:auto;">
                <strong style="display:block;font-size:14px;color:#ffe08a;">${escapeHtml(r.name)}</strong>
                <div class="sd-meta">${escapeHtml(r.location)} • ${escapeHtml(r.date)}</div>
                <div class="sd-meta" style="color:#f5b942;margin-top:2px;">সার্ভিস: ${escapeHtml(r.serviceName)}</div>
              </div>
            </article>`
            )
            .join('')}
        </div>
        ${
          visible.length < filtered.length
            ? `<div style="text-align:center;margin-top:18px;">
                 <button type="button" class="sd-btn-gold" id="sd-load-more-reviews">
                   আরও নমুনা রিভিউ দেখুন (${filtered.length - visible.length}টি বাকি)
                 </button>
               </div>`
            : ''
        }
      </div>
    `;

    el.querySelectorAll('[data-sd-svc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reviewFilterService = btn.getAttribute('data-sd-svc');
        state.reviewVisibleCount = opts.pageSize;
        renderDemoReviews(el, opts);
      });
    });

    const loadMoreBtn = el.querySelector('#sd-load-more-reviews');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        state.reviewVisibleCount += opts.pageSize;
        renderDemoReviews(el, opts);
      });
    }
  }

  async function load(url) {
    const res = await fetch(url || DEFAULT_JSON_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('studio-review-data.json লোড করা যায়নি: ' + res.status);
    state.data = await res.json();
    return state.data;
  }

  function downloadJson(filename) {
    if (!state.data) return;
    const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: 'application/json;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename || 'studio-review-data.json';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      URL.revokeObjectURL(link.href);
      link.remove();
    }, 500);
  }

  global.StudioDemoData = {
    load,
    getData: () => state.data,
    getVideos: () => (state.data ? state.data.videos : []),
    getReviews: () => (state.data ? state.data.reviews : []),
    getVideoStats,
    toggleLike,
    openComments,
    addComment,
    shareVideo,
    renderVideoActionRail,
    renderDemoReviews,
    downloadJson
  };
})(window);
