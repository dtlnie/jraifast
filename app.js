/**
 * ============================================================================
 * JRAIFAST - TỪ ĐIỂN, DỊCH THUẬT & CỘNG ĐỒNG THẢO LUẬN VIỆT - JRAI
 * File: app.js
 * Senior Full-Stack Architecture - High Performance, Mobile-First
 * ============================================================================
 */

import {
  CUSTOM_BADGE_CATALOG,
  PRESET_BADGE_TEMPLATES,
  NAME_FONTS,
  NAME_COLORS,
  NAME_GRADIENT_PRESETS,
  DEFAULT_GRADIENT_FROM,
  DEFAULT_GRADIENT_TO,
  getBadgeEmblemSvg,
  getBadgeVisualHtml,
  renderBadgeSymbolHtml,
  renderBadgesWithCapHtml,
  renderUserAvatarHtml,
  getStyledNameClasses,
  getStyledNameAttrs,
  applyStyledNameToElement,
  renderStyledNameHtml,
  compressImageFileToDataUrl,
  compressThreadImageToDataUrl,
  extractVideoPreviewFrames,
  moderatePostContent,
  sanitizeDataImageUrl,
  sanitizeHexColor,
  sanitizeHexColorOrEmpty,
  isSpecialNameColor,
  sanitizeBadgeColor,
  sanitizeNameFont,
  sanitizeNameColor,
  getUserBadges,
  formatGoogleAuthError,
  signInWithGoogle,
  registerWithUsername,
  signInWithUsername,
  linkGoogleToCurrentUser,
  getMyPrivateInfo,
  updateMyPrivateContactInCloud,
  updateOwnProfileInCloud,
  signOutFirebase,
  subscribeAuth,
  checkIsFirebaseAdmin,
  ensureUserProfile,
  fetchUsersFromCloud,
  subscribeUsers,
  subscribeCustomBadges,
  subscribeFollows,
  subscribeCustomWords,
  subscribeThreads,
  subscribeSystemBadges,
  contributeWordToCloud,
  createThreadInCloud,
  toggleLikeInCloud,
  addReplyInCloud,
  updateReplyInCloud,
  updateThreadInCloud,
  deleteReplyInCloud,
  togglePinThreadInCloud,
  deleteThreadInCloud,
  toggleFollowInCloud,
  adminUpdateUserInCloud,
  adminBulkUpdateUsersInCloud,
  adminResetMonthlyPointsInCloud,
  adminDeleteUserInCloud,
  deleteWordInCloud,
  migrateLegacyDataToCloud,
  sanitizeId,
  subscribeFavorites,
  toggleFavoriteInCloud,
  subscribeSavedThreads,
  toggleSavedThreadInCloud,
  uploadThreadMediaFiles,
  recordQuizAttemptInCloud,
  tryAutoMigrateLegacyOnAdminLogin,
  validateUsernameForRegister,
  validateDisplayName,
  validateStrongPassword,
  validateVietnamPhone,
  verifyEmailAddressExists,
  validateWordContribution,
  hasUnlockedProfileEffects,
  canCustomizeMilestoneBadge,
  PROFILE_STYLE_REQUIRED_BADGES,
  SYSTEM_DEFAULT_BADGES,
  SYSTEM_STICKER_PACKS,
  SYSTEM_BUILTIN_STICKERS,
  compressStickerFileToDataUrl,
  getVideoMetadata,
  uploadReplyMediaFile,
  subscribeStickers,
  submitStickerInCloud,
  sanitizeStickerUrl,
  getConversationId,
  uploadChatMediaAttachment,
  subscribeUserConversations,
  subscribeConversationMessages,
  ensureConversationInCloud,
  ensureMutualConversationInCloud,
  acceptMessageRequestInCloud,
  declineMessageRequestInCloud,
  sendChatMessageInCloud,
  markConversationReadInCloud,
  subscribeUserNotifications,
  upsertActivityNotificationInCloud,
  notifyFollowersNewPostInCloud,
  markNotificationReadInCloud,
  markAllNotificationsReadInCloud,
  subscribeGlobalAppAppearance,
  sanitizeGlobalAppFont,
  getGlobalAppFontConfig
} from './src/firebase-client.ts';

(() => {
  'use strict';

  // Lọc sạch các ký tự đặc biệt khỏi chuỗi
  const FORBIDDEN_CHARS_REGEX = /[\[\]_\^\*\\\|]/g;
  function cleanString(str) {
    if (!str || typeof str !== 'string') return '';
    return str.replace(FORBIDDEN_CHARS_REGEX, '').trim();
  }

  // Tiện ích Debounce chống giật lag khi gõ nhanh trên điện thoại
  function debounce(func, wait = 180) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Tiện ích Throttle chống spam click nút (phát âm, like, gửi bài)
  function throttle(func, limit = 350) {
    let inThrottle = false;
    return function (...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  // Format thời gian hiển thị thân thiện (Mục lục bài viết)
  function formatRelativeTime(timestamp) {
    if (!timestamp) return 'Vừa xong';
    const now = Date.now();
    const diff = Math.floor((now - Number(timestamp)) / 1000);
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} ngày trước`;
    const d = new Date(timestamp);
    return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
  }

  // Lấy chu kỳ tháng hiện tại dạng YYYY-MM
  function getCurrentMonthKey() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${d.getFullYear()}-${month}`;
  }

  function getCurrentMonthDisplay() {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${month}/${d.getFullYear()}`;
  }



  // Helper tạo SVG Vương miện Admin tự vẽ (không dùng emoji)
  function getCrownSvg(size = 16) {
    return `
      <svg class="crown-icon-svg" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">
        <path d="M5 23L3.5 10.5L10.5 15L16 6L21.5 15L28.5 10.5L27 23H5Z" fill="#facc15" stroke="#b45309" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="6" y="24.5" width="20" height="2.8" rx="1.4" fill="#d97706"/>
        <circle cx="16" cy="17" r="1.8" fill="#dc2626"/>
      </svg>
    `;
  }

  // Helper tạo SVG Ghim bài viết
  function getPinSvg(size = 13) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <line x1="12" y1="17" x2="12" y2="22"/>
        <path d="M5 17h14v-2l-2-2V5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v8l-2 2v2z"/>
      </svg>
    `;
  }

  // Helper tạo SVG Thùng rác xóa bài
  function getTrashSvg(size = 14) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <polyline points="3 6 5 6 21 6"/>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      </svg>
    `;
  }

  // Helper tạo SVG Bút chỉnh sửa
  function getPencilSvg(size = 13) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    `;
  }

  // Logo chính thức JraiFast: Chữ J đuôi sấm sét liền khối SVG
  const BRAND_LOGO_KEY = 'jraifast_brand_logo';
  const BRAND_LOGO_LABELS = {
    'j-lightning': 'Chữ J Sấm Sét'
  };
  let brandLogoSvgSeq = 0;

  function restartAnimClass(node, className) {
    if (!node) return;
    node.classList.remove(className);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (node.isConnected) node.classList.add(className);
      });
    });
  }

  function buildConnectedJLightningSvg(forFavicon = false) {
    const uid = `jfjb_${++brandLogoSvgSeq}`;
    const bgLayer = forFavicon
      ? '<rect x="1" y="1" width="62" height="62" rx="14" fill="#ffffff" stroke="#e2dfd6" stroke-width="1.5"/>'
      : '';
    // Chữ J sấm sét lấy cảm hứng từ bản phác thảo: thanh ngang đỉnh chữ J + thân dọc gãy tia sét + móc chữ J vuốt nhọn về góc dưới trái
    const unifiedPath = [
      'M 17.5 11',
      'L 49 11',
      'Q 50.4 11 50 12.4',
      'L 48.2 17.5',
      'Q 47.8 18.6 46.4 18.6',
      'L 42.5 18.6',
      'L 37.5 28',
      'L 45.4 30.4',
      'Q 46.5 30.8 45.9 32',
      'C 40.6 43.8 30.4 50.4 14.2 52',
      'Q 13 52.1 13.8 51.1',
      'C 24.8 45.6 31.6 40.2 35.2 32.6',
      'L 28.4 30.6',
      'Q 27.3 30.2 27.9 29.1',
      'L 33.8 18.6',
      'L 16.2 18.6',
      'Q 14.8 18.6 15.2 17.2',
      'L 16.8 12',
      'Q 17 11 17.5 11 Z'
    ].join(' ');
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Logo JraiFast Chữ J Sấm Sét">
        <defs>
          <clipPath id="${uid}_clip">
            <path d="${unifiedPath}" />
          </clipPath>
          <linearGradient id="${uid}_blue" x1="18%" y1="5%" x2="82%" y2="90%">
            <stop offset="0%" stop-color="#3b82f6"/>
            <stop offset="54%" stop-color="#2563eb"/>
            <stop offset="100%" stop-color="#1e3a8a"/>
          </linearGradient>
          <linearGradient id="${uid}_gold" x1="22%" y1="30%" x2="85%" y2="95%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="42%" stop-color="#facc15"/>
            <stop offset="80%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#ea580c"/>
          </linearGradient>
        </defs>
        ${bgLayer}
        <g clip-path="url(#${uid}_clip)">
          <rect x="0" y="0" width="64" height="64" fill="url(#${uid}_blue)"/>
          <path d="M 27.5 29.5 L 47 30.8 L 47 64 L 0 64 L 0 42 Z" fill="url(#${uid}_gold)"/>
          <path d="M 27.8 29.8 L 46.5 31" fill="none" stroke="rgba(255,255,255,0.62)" stroke-width="1.2"/>
          <path d="M 17 12.3 L 49 12.3" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.2"/>
          <path d="M 14.5 51.3 C 24.8 46.2 31.6 40.8 35.5 33" fill="none" stroke="rgba(255,255,255,0.42)" stroke-width="1.15"/>
        </g>
        <path d="${unifiedPath}" fill="none" stroke="rgba(15,23,42,0.16)" stroke-width="0.95" stroke-linejoin="round"/>
      </svg>
    `.trim();
  }

  function getBrandLogoImgHtml() {
    return buildConnectedJLightningSvg(false);
  }

  function applyBrandLogoFavicon() {
    try {
      let link = document.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      const svgMarkup = buildConnectedJLightningSvg(true).replace(/\s+/g, ' ');
      link.type = 'image/svg+xml';
      link.href = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    } catch {}
  }

  function renderBrandLogoSystem(animateHeader = false) {
    const variant = 'j-lightning';
    state.brandLogo = variant;
    if (el.headerBrandLogo) {
      el.headerBrandLogo.innerHTML = getBrandLogoImgHtml();
      if (animateHeader) {
        restartAnimClass(el.headerBrandLogo, 'is-logo-switching');
      }
    }
    if (el.brandLogoActiveLabel) {
      el.brandLogoActiveLabel.textContent = BRAND_LOGO_LABELS[variant];
    }
    document.querySelectorAll('[data-logo-preview]').forEach(box => {
      box.innerHTML = getBrandLogoImgHtml();
    });
    applyBrandLogoFavicon();
  }

  function setBrandLogoVariant() {
    state.brandLogo = 'j-lightning';
    try {
      localStorage.setItem(BRAND_LOGO_KEY, 'j-lightning');
    } catch {}
    renderBrandLogoSystem(true);
  }

  // ==========================================================================
  // CÀI ĐẶT ỨNG DỤNG, CỠ CHỮ & LỊCH SỬ PHIÊN BẢN
  // ==========================================================================
  const APP_SETTINGS_KEY = 'jraifast_app_settings_v1';
  const GLOBAL_FONT_STORAGE_KEY = 'jraifast_global_font_v1';
  const JRAI_AUDIO_NOTICE_SEEN_KEY = 'jraifast_jrai_audio_notice_seen_v1';
  const APP_FONT_PICKER_OPTIONS = [
    { key: 'be_vietnam_pro', label: 'Mặc định', group: 'all' },
    { key: 'editor', label: 'Editor', group: 'style' },
    { key: 'poster', label: 'Poster', group: 'style' },
    { key: 'bubble', label: 'Bubble', group: 'style' },
    { key: 'deco', label: 'Deco', group: 'style' },
    { key: 'squeeze', label: 'SQUEEZE', group: 'style' },
    { key: 'app_ios_threads', label: 'Gọn', group: 'clean' },
    { key: 'app_tiktok', label: 'Mượt', group: 'clean' },
    { key: 'app_discord', label: 'Êm', group: 'clean' },
    { key: 'app_duolingo', label: 'Tròn', group: 'clean' },
    { key: 'app_spotify', label: 'Sắc', group: 'clean' },
    { key: 'app_youtube', label: 'Thẳng', group: 'clean' },
    { key: 'app_notion', label: 'Sách', group: 'style' },
    { key: 'lexend', label: 'Thoáng', group: 'clean' },
    { key: 'space_grotesk', label: 'Hiện đại', group: 'clean' },
    { key: 'patrick_hand', label: 'Viết tay', group: 'style' },
    { key: 'jetbrains_mono', label: 'Đơn cách', group: 'clean' }
  ];
  const DEFAULT_UI_THEME = {
    mode: 'default', // 'default' | 'accent' | 'full' | 'gradient'
    accentHex: '#1E40AF',
    bgHex: '#F6F5F0',
    gradToHex: '#ECEAE1'
  };
  const UI_THEME_MODES = {
    default: 'Mặc định',
    accent: 'Màu nhấn',
    full: 'Toàn giao diện',
    gradient: 'Chuyển màu'
  };
  const UI_THEME_PRESETS = [
    { label: 'Giấy ấm', mode: 'full', bgHex: '#F6F5F0', gradToHex: '#ECEAE1', accentHex: '#1E40AF' },
    { label: 'Rừng xanh', mode: 'full', bgHex: '#F0FDF4', gradToHex: '#DCFCE7', accentHex: '#047857' },
    { label: 'Hoàng hôn', mode: 'gradient', bgHex: '#FFF1F2', gradToHex: '#FEF3C7', accentHex: '#BE123C' },
    { label: 'Oải hương', mode: 'gradient', bgHex: '#F5F3FF', gradToHex: '#E0E7FF', accentHex: '#6D28D9' },
    { label: 'Biển sáng', mode: 'gradient', bgHex: '#EFF6FF', gradToHex: '#E0F2FE', accentHex: '#0369A1' },
    { label: 'Đêm xanh', mode: 'full', bgHex: '#080D18', gradToHex: '#111B30', accentHex: '#60A5FA' },
    { label: 'Ngân hà', mode: 'gradient', bgHex: '#130F26', gradToHex: '#1E1B4B', accentHex: '#A78BFA' },
    { label: 'Hổ phách', mode: 'full', bgHex: '#141210', gradToHex: '#1F1B16', accentHex: '#F59E0B' }
  ];
  const DEFAULT_APP_SETTINGS = {
    fontSize: 14.4,
    appFont: 'auto',
    snowfall: true,
    reducedMotion: false,
    welcomeAudio: true,
    keepAudioOnClose: false,
    autoSpeak: false,
    ttsRate: 0.95,
    notifFollowPost: true,
    notifEngagement: true,
    notifFollowUser: true,
    allowStrangerRequests: true,
    navStyle: 'notch',
    uiTheme: { ...DEFAULT_UI_THEME }
  };

  const TAB_ORDER = ['tab-translate', 'tab-community', 'tab-leaderboard', 'tab-learn', 'tab-account'];
  let tabTransitionRaf = 0;
  let tabLeaveTimer = 0;
  let tabEnterTimer = 0;
  let activeTabAnims = [];

  function isMotionReduced() {
    return (
      document.documentElement.getAttribute('data-reduced-motion') === 'on' ||
      Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  function triggerDirectionalEnter(node, direction) {
    if (!node || isMotionReduced()) return;
    if (node._subWaapiAnim) {
      try { node._subWaapiAnim.cancel(); } catch {}
      node._subWaapiAnim = null;
    }
    if (node._subAnimTimer) {
      clearTimeout(node._subAnimTimer);
      node._subAnimTimer = 0;
    }
    node.classList.remove('sub-enter-forward', 'sub-enter-backward');
    if (typeof node.animate === 'function') {
      const x = direction < 0 ? -22 : 22;
      const anim = node.animate(
        [
          { opacity: 0, transform: `translate3d(${x}px, 0, 0)` },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ],
        {
          duration: 310,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }
      );
      node._subWaapiAnim = anim;
      anim.finished.catch(() => {}).finally(() => {
        if (node._subWaapiAnim === anim) {
          node._subWaapiAnim = null;
        }
      });
      return;
    }
    node.classList.add(direction < 0 ? 'sub-enter-backward' : 'sub-enter-forward');
    node._subAnimTimer = setTimeout(() => {
      node.classList.remove('sub-enter-forward', 'sub-enter-backward');
      node._subAnimTimer = 0;
    }, 340);
  }

  const CHANGELOG_VERSIONS = [
    {
      version: 'v4.7.2',
      date: 'Bảo mật & Chuẩn hóa hệ thống · Hiện tại',
      items: [
        'Tăng cường bảo mật máy chủ theo chuẩn vibe-check: thêm bộ header bảo mật (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), ẩn chữ ký Express và chặn truy cập tệp nhạy cảm.',
        'Bảo vệ API kiểm duyệt nội dung bằng xác thực phiên đăng nhập, giới hạn tần suất gọi (rate limit), kiểm tra định dạng ảnh thực (magic bytes), kiểm tra nguồn gốc (CORS) và ẩn chi tiết lỗi nội bộ.',
        'Tắt xuất source map bản build, cho phép micro cùng nguồn cho tin nhắn thoại, đồng bộ danh sách font trong Firestore Rules và bổ sung bộ kiểm tra an toàn liên kết ảnh/video.'
      ]
    },
    {
      version: 'v4.7.1',
      date: 'Tinh chỉnh tên font chữ',
      items: [
        'Làm gọn nhãn chọn font chữ trong Cài đặt: bỏ toàn bộ tên ứng dụng ngoài, giữ tên kiểu chữ hoặc 1 chữ mẫu hiển thị trực tiếp bằng đúng font đó để người dùng dễ hình dung.'
      ]
    },
    {
      version: 'v4.7.0',
      date: 'Font tùy chỉnh, Lướt tab & Thông báo AI',
      items: [
        'Tối ưu chuyển động & lướt tab: bổ sung cử chỉ vuốt ngang chuyển tab trực tiếp trên màn hình cảm ứng, khóa chiều cao vùng nội dung và dựng khung hình 2 nhịp giúp chuyển tab mượt tuyệt đối.',
        'Cho phép người dùng tự chọn font chữ ứng dụng ngay trong Cài đặt với bộ kiểu chữ đa dạng (Editor, Poster, Bubble, Deco, SQUEEZE cùng nhiều nét chữ gọn, mượt, tròn, có chân).',
        'Thêm pop-up giải thích giọng đọc AI tiếng Jrai (hiển thị lần đầu bấm nghe, cho phép đóng sau 5 giây) để người dùng hiểu rõ và chung tay đóng góp bản thu âm/từ vựng.'
      ]
    },
    {
      version: 'v4.6.0',
      date: 'Logo mới & Mượt toàn hệ thống',
      items: [
        'Làm mới logo chính thức Chữ J Sấm Sét theo mẫu vẽ tay: thanh ngang đỉnh chữ J rõ nét kết hợp thân tia sét sắc sảo và đuôi móc J vuốt nhọn hiện đại.',
        'Điều chỉnh tốc độ chuyển tab và sóng thanh điều hướng chậm rãi, êm ái hơn (350ms chuyển trang, lò xo trượt lướt mượt đồng bộ).',
        'Tối ưu toàn bộ độ mượt hệ thống: tăng tốc cuộn danh sách Cộng đồng & Bảng vàng bằng content-visibility, tối ưu đổ thẻ bài viết, phản hồi chạm tức thì và mượt hóa đóng/mở cửa sổ.'
      ]
    },
    {
      version: 'v4.5.5',
      date: 'Tối ưu mượt 60/120fps & Liên hệ',
      items: [
        'Tối ưu chuyển động chuyển tab đạt độ mượt tối đa (Web Animations API chuẩn GPU, loại bỏ giật khung hình khi nạp danh sách 1.985 từ vựng và chuẩn hóa vật lý lò xo thanh điều hướng theo tần số quét 60Hz/120Hz).',
        'Cập nhật thông tin liên hệ chính thức (Zalo 0337689310 và Hòm thư đóng góp dtlamm630@gmail.com).'
      ]
    },
    {
      version: 'v4.5.4',
      date: 'Chuyển động mượt mà',
      items: [
        'Bổ sung hiệu ứng chuyển tab theo hướng trượt (trái ↔ phải) kết hợp mờ dần đồng bộ với nhịp lò xo của thanh điều hướng dưới khi chuyển qua lại giữa 5 tab chính.',
        'Thêm hiệu ứng chuyển cảnh mượt cho các tab phụ trong Cộng đồng, Bảng vàng, Khám phá, Tài khoản, Hộp thư và Đăng nhập/Đăng ký (hỗ trợ tự tắt theo cài đặt Giảm chuyển động).'
      ]
    },
    {
      version: 'v4.5.3',
      date: 'Tinh chỉnh thanh công cụ',
      items: [
        'Căn chỉnh đối xứng hoàn toàn vòng tròn nổi 46px với đỉnh sóng thanh điều hướng trên mọi tab (kể cả tab đầu & cuối), loại bỏ sai lệch viền 1px.',
        'Tăng chiều cao và độ rộng gợn sóng nổi bật hơn theo phong cách Modern Nav mà vẫn gọn gàng bên trong thanh công cụ.'
      ]
    },
    {
      version: 'v4.5.2',
      date: 'Làm mới thanh công cụ',
      items: [
        'Làm mới thanh điều hướng "Khuyết nổi tròn" theo phong cách Modern Nav: tạo hình gợn sóng rộng thoải mượt mà ôm trọn vòng tròn nổi bên trong thanh công cụ trên cả 5 tab mà vẫn giữ nguyên bảng màu JraiFast.',
        'Thêm hiệu ứng vẽ nét icon (stroke-draw) mượt mà bên trong vòng tròn nổi mỗi khi chuyển tab.'
      ]
    },
    {
      version: 'v4.5.1',
      date: 'Sửa lỗi & Hoàn thiện',
      items: [
        'Sửa lỗi thanh điều hướng Khuyết nổi tròn bị nhô đuôi thừa và vạch cắt ở tab đầu/cuối: vẽ lại thành một đường viền SVG liền mạch bám sát bo góc thanh công cụ trên mọi kích thước màn hình.',
        'Sửa lỗi bàn phím tiếng Jrai bị lệch và che khuất không bấm được: căn giữa chuẩn xác, tự ẩn thanh điều hướng và giữ bàn phím máy không bật đè khi đang dùng bàn phím Jrai (có nút "Phím máy" để bật lại nhanh khi cần).',
        'Hoàn thiện đầy đủ bộ chữ tiếng Jrai với 3 tab gọn gàng (Jrai + ABC, Bảng chữ Jrai đầy đủ kèm tổ hợp phụ âm ghép, 123 & Dấu) và thêm nút mở bàn phím Jrai trong khung Nhắn tin.'
      ]
    },
    {
      version: 'v4.5',
      date: 'Tính năng mới',
      items: [
        'Nâng cấp thanh công cụ bên dưới với 2 phong cách để lựa chọn trong Cài đặt: Khuyết nổi tròn đồng bộ màu giao diện và Lơ lửng trượt kính (giữ khung cũ, thêm hiệu ứng kéo ánh sáng mượt).',
        'Mở rộng Bàn phím tiếng Jrai đầy đủ: bổ sung nguyên âm ghép ngắn (â̆, ê̆, ô̆, ơ̆, ư̆, ô̌), bảng chữ cái A-Z, hàng số 0-9 và bộ dấu thanh đầy đủ.',
        'Điều chỉnh hiệu ứng tuyết rơi chậm rãi, êm dịu và giữ bố cục nổi gọn gàng trên mọi kích thước màn hình.'
      ]
    },
    {
      version: 'v4.4',
      date: 'Tìm kiếm toàn màn hình & Ảnh HD',
      items: [
        'Ra mắt Trang tìm kiếm toàn màn hình mới: bấm ô tìm kiếm để khám phá gợi ý "Bạn có thể thích", nội dung thịnh hành, gợi ý nhanh khi gõ và các thẻ kết quả Top, Bài đăng, Video, Ảnh, Người dùng, Từ vựng.',
        'Cải thiện rõ rệt chất lượng gửi ảnh trong Tin nhắn: giữ nguyên tỉ lệ gốc và độ phân giải cao khi trao đổi hình ảnh.'
      ]
    },
    {
      version: 'v4.3',
      date: 'Bàn phím Jrai & Giao diện #F6F5F0',
      items: [
        'Bổ sung Bàn phím tiếng Jrai chuyên dụng hỗ trợ nhập nhanh ký tự và dấu đặc trưng (ƀ, č, đ, ñ, ă, ĕ, ĭ, ŏ, ŭ, ◌̆, ◌̌) khi tra từ, thảo luận và đóng góp từ.',
        'Ra mắt Tìm kiếm thông minh trong Cộng đồng: tìm kiếm đồng thời bài viết, #tag và thành viên (@tên), kèm bộ lọc và sắp xếp theo độ liên quan, mới nhất hoặc nổi bật nhất.',
        'Khôi phục nền sáng #F6F5F0 dịu mắt kết hợp bông tuyết viền đen nổi bật, làm mới cây thông cùng hộp quà chào mừng và đặt nút Cài đặt nổi bật dễ tìm.'
      ]
    },
    {
      version: 'v4.2',
      date: 'Phông chữ & Tương phản',
      items: [
        'Bổ sung 5 kiểu chữ nghệ thuật mới cho tên hồ sơ: Editor, Poster, Bubble, Deco và SQUEEZE.',
        'Đồng bộ chung một kiểu chữ thống nhất từ Tra từ, Học tập, Cộng đồng đến Tài khoản.',
        'Thiết kế nền mặc định Sáng / Tối tương phản cao giúp hiệu ứng bông tuyết rơi nổi bật hơn.',
        'Khôi phục kênh liên hệ Discord chính thức trong mục Thông tin & Liên hệ.'
      ]
    },
    {
      version: 'v4.1',
      date: 'Tùy biến giao diện',
      items: [
        'Ra mắt bộ tùy chỉnh màu sắc toàn bộ giao diện web trong Cài đặt: đổi màu nhấn, màu nền, nền chuyển sắc 2 màu và bảng chọn màu HSV.',
        'Trang bị thanh điều hướng phía dưới dạng viên nang lơ lửng bo góc mềm mại trên điện thoại.'
      ]
    },
    {
      version: 'v4.0',
      date: 'Trải nghiệm & Bố cục mới',
      items: [
        'Tích hợp bộ chuyển nhanh bảng tin (Tất cả, Đang theo dõi, Đã thích, Đã lưu) ngay tại tab Cộng đồng.',
        'Phân chia khu vực Tài khoản thành các mục gọn gàng: Hồ sơ & Bảo mật, Đóng góp từ, Dự án & Logo và Cài đặt.',
        'Hỗ trợ thanh điều hướng cạnh trái trên màn hình máy tính và máy tính bảng rộng.'
      ]
    },
    {
      version: 'v3.17.1',
      date: 'Cá nhân hóa',
      items: [
        'Ra mắt logo chính thức Chữ J Sấm Sét liền khối đại diện cho tốc độ của JraiFast.',
        'Thêm tùy chọn tắt âm khi đóng thông báo chào mừng hoặc giữ nguyên nhạc nền dù đã tắt pop-up.'
      ]
    },
    {
      version: 'v3.17',
      date: 'Nhắn tin & Thông báo mới',
      items: [
        'Ra mắt hộp thư Tin nhắn chờ cho người lạ với thao tác Chấp nhận hoặc Từ chối.',
        'Hỗ trợ gửi ảnh, video dưới 30 giây và ghi âm giọng nói trực tiếp trong khung chat.',
        'Thêm chuông Thông báo theo thời gian thực khi tài khoản theo dõi đăng bài, có lượt thích, bình luận hoặc người theo dõi mới.',
        'Ra mắt trung tâm Cài đặt trong Tài khoản: tùy chỉnh cỡ chữ toàn ứng dụng, tốc độ phát âm, thông báo và nhật ký tính năng qua các phiên bản.'
      ]
    },
    {
      version: 'v3.16',
      date: 'Bạn bè & Nhắn tin',
      items: [
        'Ra mắt tính năng Kết bạn tự động khi hai người theo dõi lẫn nhau.',
        'Thêm chức năng Nhắn tin trực tiếp 1-1 giữa các thành viên.',
        'Hỗ trợ đăng nhập và đăng ký bằng Tên tài khoản riêng cùng tùy chọn liên kết Google.'
      ]
    },
    {
      version: 'v3.15',
      date: 'Điều hướng & Hiệu ứng',
      items: [
        'Bổ sung nút Quay lại (Back) thông minh ghi nhớ lịch sử thao tác trong ứng dụng.',
        'Thêm hiệu ứng động tương tác khi thả tim, lưu bài viết, lưu từ vựng và theo dõi thành viên.'
      ]
    },
    {
      version: 'v3.14',
      date: 'Chào mừng lễ hội',
      items: [
        'Ra mắt hộp thoại chào mừng phiên bản mới đi kèm nhạc nền Giáng Sinh nhẹ nhàng.'
      ]
    },
    {
      version: 'v3.13',
      date: 'Kho nhãn dán mới',
      items: [
        'Mở rộng kho nhãn dán BugCat Capoo, Thỏ Bun, Tonton, Mèo Cute, Giáng Sinh cùng công cụ tìm kiếm nhanh.'
      ]
    },
    {
      version: 'v3.12',
      date: 'Bình luận đa phương tiện',
      items: [
        'Cho phép đính kèm ảnh, video ngắn dưới 10 giây và nhãn dán ngay trong bình luận.',
        'Thêm hiệu ứng tuyết rơi mùa đông và cho phép thành viên đóng góp nhãn dán mới.'
      ]
    },
    {
      version: 'v3.0',
      date: 'Đồng bộ đám mây',
      items: [
        'Đồng bộ trực tuyến tài khoản, Bảng Vàng và Cộng đồng theo thời gian thực.'
      ]
    },
    {
      version: 'v2.0',
      date: 'Học tập & BXH',
      items: [
        'Ra mắt chế độ học từ vựng 10 từ ngẫu nhiên, mục Từ đã lưu và Bảng Xếp Hạng đóng góp hàng tháng.'
      ]
    },
    {
      version: 'v1.0',
      date: 'Khởi đầu',
      items: [
        'Ra mắt từ điển song ngữ Việt – Jrai JraiFast hỗ trợ tra cứu nhanh và phát âm từng từ.'
      ]
    }
  ];

  function sanitizeFontSize(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return DEFAULT_APP_SETTINGS.fontSize;
    return Math.min(18.5, Math.max(12.5, Math.round(num * 10) / 10));
  }

  function sanitizeTtsRate(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return DEFAULT_APP_SETTINGS.ttsRate;
    return Math.min(1.4, Math.max(0.65, Math.round(num * 100) / 100));
  }

  function sanitizeUiTheme(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const mode = ['default', 'accent', 'full', 'gradient'].includes(src.mode)
      ? src.mode
      : DEFAULT_UI_THEME.mode;
    return {
      mode,
      accentHex: sanitizeHexColor(src.accentHex, DEFAULT_UI_THEME.accentHex),
      bgHex: sanitizeHexColor(src.bgHex, DEFAULT_UI_THEME.bgHex),
      gradToHex: sanitizeHexColor(src.gradToHex, DEFAULT_UI_THEME.gradToHex)
    };
  }

  function hexToRgbObj(hex) {
    const clean = sanitizeHexColor(hex, '#1E40AF').slice(1);
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function rgbToHex(r, g, b) {
    const clamp = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
    return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
  }

  function mixHexColors(hexA, hexB, ratio = 0.5) {
    const a = hexToRgbObj(hexA);
    const b = hexToRgbObj(hexB);
    const t = Math.max(0, Math.min(1, Number(ratio) || 0));
    return rgbToHex(
      a.r + (b.r - a.r) * t,
      a.g + (b.g - a.g) * t,
      a.b + (b.b - a.b) * t
    );
  }

  function rgbaFromHex(hex, alpha = 0.12) {
    const { r, g, b } = hexToRgbObj(hex);
    return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
  }

  function getColorLuminance(hex) {
    const { r, g, b } = hexToRgbObj(hex);
    const channel = c => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  }

  function getContrastingFg(hex) {
    return getColorLuminance(hex) > 0.42 ? '#0F172A' : '#FFFFFF';
  }

  function applyGlobalAppFont(fontKey, persistCache = true) {
    const safeKey = sanitizeGlobalAppFont(fontKey);
    const cfg = getGlobalAppFontConfig(safeKey);
    const root = document.documentElement;
    const unifiedFamily = cfg.fontFamily;
    root.style.setProperty('--font-family', unifiedFamily);
    root.style.setProperty('--font-serif', cfg.headingFamily || unifiedFamily);
    if (persistCache) {
      try {
        localStorage.setItem(GLOBAL_FONT_STORAGE_KEY, safeKey);
      } catch {}
    }
  }

  function applyUiThemeToRoot() {
    const root = document.documentElement;
    const customVars = [
      '--bg-canvas', '--bg-surface', '--bg-subtle', '--bg-hover',
      '--text-primary', '--text-secondary', '--text-muted',
      '--border-hairline', '--border-strong', '--border-focus',
      '--accent', '--accent-hover', '--accent-soft', '--accent-fg',
      '--app-bg-gradient'
    ];
    customVars.forEach(v => root.style.removeProperty(v));

    const ui = sanitizeUiTheme(state.appSettings?.uiTheme);
    const isDarkTheme = state.theme === 'dark';
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    if (ui.mode === 'default') {
      if (metaTheme) metaTheme.setAttribute('content', isDarkTheme ? '#080D18' : '#F6F5F0');
      return;
    }

    const accent = ui.accentHex;
    const accentFg = getContrastingFg(accent);

    if (ui.mode === 'accent') {
      const accentHover = isDarkTheme ? mixHexColors(accent, '#FFFFFF', 0.18) : mixHexColors(accent, '#000000', 0.16);
      const accentSoft = rgbaFromHex(accent, isDarkTheme ? 0.18 : 0.11);
      root.style.setProperty('--accent', accent);
      root.style.setProperty('--accent-hover', accentHover);
      root.style.setProperty('--accent-soft', accentSoft);
      root.style.setProperty('--accent-fg', accentFg);
      root.style.setProperty('--border-focus', accent);
      if (metaTheme) metaTheme.setAttribute('content', isDarkTheme ? '#080D18' : '#F6F5F0');
      return;
    }

    const avgLum = ui.mode === 'gradient'
      ? (getColorLuminance(ui.bgHex) + getColorLuminance(ui.gradToHex)) / 2
      : getColorLuminance(ui.bgHex);
    const isDarkBg = avgLum < 0.36;

    const surface = isDarkBg
      ? mixHexColors(ui.bgHex, '#FFFFFF', 0.085)
      : mixHexColors(ui.bgHex, '#FFFFFF', 0.74);
    const subtle = isDarkBg
      ? mixHexColors(ui.bgHex, '#FFFFFF', 0.14)
      : mixHexColors(ui.bgHex, '#0F172A', 0.055);
    const hover = isDarkBg
      ? mixHexColors(ui.bgHex, '#FFFFFF', 0.2)
      : mixHexColors(ui.bgHex, '#0F172A', 0.1);
    const borderHair = isDarkBg
      ? mixHexColors(ui.bgHex, '#FFFFFF', 0.16)
      : mixHexColors(ui.bgHex, '#0F172A', 0.11);
    const borderStrong = isDarkBg
      ? mixHexColors(ui.bgHex, '#FFFFFF', 0.26)
      : mixHexColors(ui.bgHex, '#0F172A', 0.22);

    const accentHover = isDarkBg ? mixHexColors(accent, '#FFFFFF', 0.18) : mixHexColors(accent, '#000000', 0.16);
    const accentSoft = rgbaFromHex(accent, isDarkBg ? 0.18 : 0.11);

    root.style.setProperty('--bg-canvas', ui.bgHex);
    root.style.setProperty(
      '--app-bg-gradient',
      ui.mode === 'gradient' ? `linear-gradient(155deg, ${ui.bgHex} 0%, ${ui.gradToHex} 100%)` : 'none'
    );
    root.style.setProperty('--bg-surface', surface);
    root.style.setProperty('--bg-subtle', subtle);
    root.style.setProperty('--bg-hover', hover);
    root.style.setProperty('--border-hairline', borderHair);
    root.style.setProperty('--border-strong', borderStrong);
    root.style.setProperty('--border-focus', accent);
    root.style.setProperty('--text-primary', isDarkBg ? '#F8FAFC' : '#111827');
    root.style.setProperty('--text-secondary', isDarkBg ? '#CBD5E1' : '#374151');
    root.style.setProperty('--text-muted', isDarkBg ? '#94A3B8' : '#6B7280');
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-hover', accentHover);
    root.style.setProperty('--accent-soft', accentSoft);
    root.style.setProperty('--accent-fg', accentFg);

    if (metaTheme) metaTheme.setAttribute('content', ui.bgHex);
  }

  function loadAppSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem(APP_SETTINGS_KEY) || '{}');
      if (!raw || typeof raw !== 'object') {
        return { ...DEFAULT_APP_SETTINGS, uiTheme: { ...DEFAULT_UI_THEME } };
      }
      return {
        fontSize: sanitizeFontSize(raw.fontSize ?? DEFAULT_APP_SETTINGS.fontSize),
        appFont: (raw.appFont && raw.appFont !== 'auto') ? sanitizeGlobalAppFont(raw.appFont) : 'auto',
        snowfall: typeof raw.snowfall === 'boolean' ? raw.snowfall : DEFAULT_APP_SETTINGS.snowfall,
        reducedMotion: typeof raw.reducedMotion === 'boolean' ? raw.reducedMotion : DEFAULT_APP_SETTINGS.reducedMotion,
        welcomeAudio: typeof raw.welcomeAudio === 'boolean' ? raw.welcomeAudio : DEFAULT_APP_SETTINGS.welcomeAudio,
        keepAudioOnClose: typeof raw.keepAudioOnClose === 'boolean' ? raw.keepAudioOnClose : DEFAULT_APP_SETTINGS.keepAudioOnClose,
        autoSpeak: typeof raw.autoSpeak === 'boolean' ? raw.autoSpeak : DEFAULT_APP_SETTINGS.autoSpeak,
        ttsRate: sanitizeTtsRate(raw.ttsRate ?? DEFAULT_APP_SETTINGS.ttsRate),
        notifFollowPost: typeof raw.notifFollowPost === 'boolean' ? raw.notifFollowPost : DEFAULT_APP_SETTINGS.notifFollowPost,
        notifEngagement: typeof raw.notifEngagement === 'boolean' ? raw.notifEngagement : DEFAULT_APP_SETTINGS.notifEngagement,
        notifFollowUser: typeof raw.notifFollowUser === 'boolean' ? raw.notifFollowUser : DEFAULT_APP_SETTINGS.notifFollowUser,
        allowStrangerRequests: typeof raw.allowStrangerRequests === 'boolean' ? raw.allowStrangerRequests : DEFAULT_APP_SETTINGS.allowStrangerRequests,
        navStyle: raw.navStyle === 'glass' ? 'glass' : 'notch',
        uiTheme: sanitizeUiTheme(raw.uiTheme)
      };
    } catch {
      return { ...DEFAULT_APP_SETTINGS, uiTheme: { ...DEFAULT_UI_THEME } };
    }
  }

  function saveAppSettings() {
    try {
      localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify(state.appSettings));
    } catch {}
  }

  function resolveEffectiveAppFontKey() {
    const chosen = state.appSettings?.appFont;
    if (chosen && chosen !== 'auto') {
      return sanitizeGlobalAppFont(chosen);
    }
    return sanitizeGlobalAppFont(state.cloudGlobalFont || 'be_vietnam_pro');
  }

  function applyAppSettings() {
    const s = state.appSettings || DEFAULT_APP_SETTINGS;
    const root = document.documentElement;
    root.style.setProperty('--app-font-size', `${sanitizeFontSize(s.fontSize)}px`);
    applyGlobalAppFont(resolveEffectiveAppFontKey(), true);
    root.setAttribute('data-snowfall', s.snowfall ? 'on' : 'off');
    root.setAttribute('data-reduced-motion', s.reducedMotion ? 'on' : 'off');
    applyUiThemeToRoot();

    const navEl = el?.bottomNav || document.getElementById('bottom-nav');
    if (navEl) {
      const styleMode = s.navStyle === 'glass' ? 'glass' : 'notch';
      navEl.setAttribute('data-nav-style', styleMode);
      navEl.classList.remove('is-dragging-glass');
      if (typeof syncBottomNavGeometry === 'function') {
        syncBottomNavGeometry(true);
      }
    }
  }

  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================
  const state = {
    baseDictionary: [],
    customWords: [],
    dictionary: [],
    direction: 'vi-jrai', // 'vi-jrai' hoặc 'jrai-vi'
    currentMatchedWord: null,
    theme: localStorage.getItem('app_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
    brandLogo: 'j-lightning',

    // 2-Phase 10-word recall practice
    quiz: {
      studyWords: [],
      testItems: [],
      userAnswers: {}
    },

    // Authentication & Users (Firebase Cloud)
    currentUser: null,
    authEmail: '',
    hasGoogleProvider: false,
    privateInfo: { email: '', phone: '', authType: 'google' },
    users: [],
    customBadges: [],
    systemOverrides: {},
    followEdges: [],
    favoriteWordIds: [],
    favoriteWords: [],
    favoritesUnsub: null,
    savedThreadIds: [],
    savedThreadsUnsub: null,
    conversations: [],
    conversationsUnsub: null,
    activeChatFriendUid: null,
    activeChatConvId: null,
    activeChatMessages: [],
    activeChatMessagesUnsub: null,
    pendingChatSticker: null,
    pendingChatMedia: null,
    isSendingChatMessage: false,
    activeInboxTab: 'primary',
    notifications: [],
    notificationsUnsub: null,
    activeNotifFilter: 'all',
    lastAutoSpokenKey: '',
    appSettings: null,
    voiceRecorder: {
      active: false,
      mediaRecorder: null,
      stream: null,
      chunks: [],
      startAt: 0,
      timerId: null
    },

    // Community / Mục lục bài viết
    threads: [],
    stickers: [],
    activeTagFilter: 'all',
    activeFeedView: 'all', // 'all' | 'following' | 'liked' | 'saved'
    commSearchQuery: '',
    commSearchViewMode: 'discovery', // 'discovery' | 'autocomplete' | 'results'
    commSearchResultTab: 'top', // 'top' | 'posts' | 'videos' | 'photos' | 'users' | 'words'
    commSearchTrendingTab: 'topics', // 'topics' | 'creators'
    commSearchSort: 'relevance', // 'relevance' | 'newest' | 'top'
    commSuggestShuffleSeed: 0,
    commRecentSearches: [],
    jraiKbOpen: false,
    jraiKbShift: false,
    jraiKbMode: 'abc',
    jraiKbTargetEl: null,
    jraiKbAllowSysKb: false,
    activeDetailThreadId: null,
    detailReplySort: 'top', // 'top' | 'newest'
    pendingThreadMedia: [], // Array<{ id, type, file, previewUrl }>
    pendingThreadSticker: null,
    pendingReplyMedia: null, // { type, file, previewUrl } | null
    pendingReplySticker: null,
    stickerPickerTarget: 'thread', // 'thread' | 'reply' | 'chat'
    stickerPickerTab: 'bun', // 'bun' | 'capoo' | 'tonton' | 'pusheen' | 'noel' | 'community' | 'upload'
    stickerSearchQuery: '',
    pendingUploadStickerUrl: '',
    recentlyAnimatedLikeThreadId: null,
    recentlyAnimatedSaveThreadId: null,
    recentlyAnimatedFollowUid: null,
    recentlyAnimatedFavWordId: null,
    likeAnimTimer: null,
    saveAnimTimer: null,
    followAnimTimer: null,
    favAnimTimer: null,
    activeTab: 'tab-translate',
    actionHistory: [],
    ignorePopCount: 0,
    pendingHistoryPop: 0,
    welcomePopupOpen: false,
    isPublishingThread: false,
    activeLikesModalThreadId: null,
    editingReplyId: null,
    editingThreadId: null,

    // Leaderboard
    activeLbPeriod: 'month', // 'month' hoặc 'all'

    // Sub-view Learn & Account
    activeLearnSub: 'browse', // 'browse' hoặc 'quiz'
    activeAccountSub: 'profile', // 'profile' | 'contribute' | 'about'
    activeGuestSub: 'auth', // 'auth' | 'about'

    // Profile & Admin Edit Modals
    activeViewingUserId: null,
    activeEditingUserId: null,
    tempEditBadges: [],
    tempSuppressedAuto: [],
    selectedEmblemKey: 'star',
    mainUserBadgeImageUrl: '',
    editingMainBadgeChipIdx: null,
    badgeBaselineReadyForUid: null,
    usersLoaded: false,
    threadsLoaded: false,
    favoritesLoadedForUid: null,
    knownBadgeKeys: new Set(),
    mainSelectedUserIds: new Set(),
    custDraft: {
      name: '',
      avatarUrl: '',
      nameFont: 'default',
      nameColor: 'solid',
      nameGradientFrom: '',
      nameGradientTo: '',
      badgeGradientFrom: DEFAULT_GRADIENT_FROM,
      badgeGradientTo: DEFAULT_GRADIENT_TO
    },
    custHsv: {
      activeSlot: 'from',
      h: 170,
      s: 0.79,
      v: 0.83
    },
    uiHsv: {
      activeSlot: 'accent', // 'bg' | 'gradTo' | 'accent'
      h: 224,
      s: 0.83,
      v: 0.69
    },
    cloudGlobalFont: 'be_vietnam_pro',
    activeFontPickerGroup: 'all'
  };

  // ==========================================================================
  // DOM ELEMENTS CACHE
  // ==========================================================================
  const el = {
    html: document.documentElement,
    mainContent: document.querySelector('.main-content'),
    headerBrandLogo: document.getElementById('header-brand-logo'),
    brandLogoActiveLabel: document.getElementById('brand-logo-active-label'),
    statBadge: document.getElementById('dictionary-stat-badge'),
    btnFeedDrawerOpen: document.getElementById('btn-feed-drawer-open'),
    btnTheme: document.getElementById('btn-theme-toggle'),
    btnHeaderNotifications: document.getElementById('btn-header-notifications'),
    headerNotifDot: document.getElementById('header-notif-dot'),
    btnHeaderMessages: document.getElementById('btn-header-messages'),
    headerUnreadDot: document.getElementById('header-unread-dot'),

    // Tab 1: Translation
    sourceLangLabel: document.getElementById('source-lang-label'),
    targetLangLabel: document.getElementById('target-lang-label'),
    btnSwapDirection: document.getElementById('btn-swap-direction'),
    searchInput: document.getElementById('search-input'),
    btnClearSearch: document.getElementById('btn-clear-search'),
    btnSpeakSource: document.getElementById('btn-speak-source'),
    typingIndicator: document.getElementById('typing-indicator'),

    resultPlaceholder: document.getElementById('result-placeholder'),
    detailedResultCard: document.getElementById('detailed-result-card'),
    resultPartOfSpeech: document.getElementById('result-part-of-speech'),
    resultTargetWord: document.getElementById('result-target-word'),
    resultSourceWord: document.getElementById('result-source-word'),
    resultExampleBox: document.getElementById('result-example-box'),
    resultExampleTarget: document.getElementById('result-example-target'),
    resultExampleSource: document.getElementById('result-example-source'),

    btnSpeakTarget: document.getElementById('btn-speak-target'),
    btnCopyTarget: document.getElementById('btn-copy-target'),
    btnFavTarget: document.getElementById('btn-fav-target'),
    btnSpeakExample: document.getElementById('btn-speak-example'),

    suggestionsBox: document.getElementById('suggestions-box'),
    suggestionsList: document.getElementById('suggestions-list'),
    suggestionsCount: document.getElementById('suggestions-count'),
    quickTagsContainer: document.getElementById('quick-tags-container'),

    // Tab 2: Cộng đồng (Mục lục thảo luận)
    btnOpenCommunitySearch: document.getElementById('btn-open-community-search'),
    commSearchTriggerText: document.getElementById('comm-search-trigger-text'),
    communitySearchPage: document.getElementById('community-search-page'),
    btnCloseCommunitySearch: document.getElementById('btn-close-community-search'),
    commSearchInput: document.getElementById('comm-search-input'),
    btnClearCommSearch: document.getElementById('btn-clear-comm-search'),
    btnSubmitCommSearch: document.getElementById('btn-submit-comm-search'),
    commSpMoreWrap: document.getElementById('comm-sp-more-wrap'),
    btnCommSearchMore: document.getElementById('btn-comm-search-more'),
    commSearchSortPopover: document.getElementById('comm-search-sort-popover'),
    commSearchDiscoveryView: document.getElementById('comm-search-discovery-view'),
    commSpRecentWrap: document.getElementById('comm-sp-recent-wrap'),
    btnRefreshCommSuggestions: document.getElementById('btn-refresh-comm-suggestions'),
    commSpYouMayLikeList: document.getElementById('comm-sp-you-may-like-list'),
    commSpTrendingTabs: document.getElementById('comm-sp-trending-tabs'),
    commSpTrendingList: document.getElementById('comm-sp-trending-list'),
    commSearchAutocompleteView: document.getElementById('comm-search-autocomplete-view'),
    commSpAutocompleteList: document.getElementById('comm-sp-autocomplete-list'),
    commSearchResultsView: document.getElementById('comm-search-results-view'),
    commSearchResultTabs: document.getElementById('comm-search-result-tabs'),
    commSearchResultsBody: document.getElementById('comm-search-results-body'),
    commFeedTabs: document.getElementById('comm-feed-tabs'),
    commTagFilterList: document.getElementById('comm-tag-filter-list'),
    feedViewBanner: document.getElementById('feed-view-banner'),
    feedViewBannerTitle: document.getElementById('feed-view-banner-title'),
    feedViewBannerCount: document.getElementById('feed-view-banner-count'),
    btnResetFeedView: document.getElementById('btn-reset-feed-view'),
    composerAvatar: document.getElementById('composer-avatar'),
    threadsInputText: document.getElementById('threads-input-text'),
    threadsMediaPreview: document.getElementById('threads-media-preview'),
    threadsStickerPreview: document.getElementById('threads-sticker-preview'),
    threadsImageInput: document.getElementById('threads-image-input'),
    threadsVideoInput: document.getElementById('threads-video-input'),
    threadsComposerTag: document.getElementById('threads-composer-tag'),
    btnAttachThreadImages: document.getElementById('btn-attach-thread-images'),
    btnAttachThreadVideo: document.getElementById('btn-attach-thread-video'),
    btnAttachThreadSticker: document.getElementById('btn-attach-thread-sticker'),
    threadsCharCount: document.getElementById('threads-char-count'),
    btnPostThread: document.getElementById('btn-post-thread'),
    threadsFeedList: document.getElementById('threads-feed-list'),

    // Tab 3: Leaderboard (Glassmorphism inspired by user image)
    lbCurrentMonthDisplay: document.getElementById('lb-current-month-display'),
    btnAdminManageScores: document.getElementById('btn-admin-manage-scores'),
    btnLbMonthly: document.getElementById('btn-lb-monthly'),
    btnLbAlltime: document.getElementById('btn-lb-alltime'),
    lbPodiumRoot: document.getElementById('lb-podium-root'),
    userMyRankBanner: document.getElementById('user-my-rank-banner'),
    myRankNumber: document.getElementById('my-rank-number'),
    myRankName: document.getElementById('my-rank-name'),
    myRankDetail: document.getElementById('my-rank-detail'),
    btnGotoAddWord: document.getElementById('btn-goto-add-word'),
    lbRankListItems: document.getElementById('lb-rank-list-items'),

    // Tab 4: Learn (Browse + Quiz)
    btnSubBrowse: document.getElementById('btn-sub-browse'),
    btnSubQuiz: document.getElementById('btn-sub-quiz'),
    subviewBrowse: document.getElementById('subview-browse'),
    subviewQuiz: document.getElementById('subview-quiz'),

    browseFilterInput: document.getElementById('browse-filter-input'),
    browseCategorySelect: document.getElementById('browse-category-select'),
    browseTotalCount: document.getElementById('browse-total-count'),
    browseDictionaryList: document.getElementById('browse-dictionary-list'),

    quizIntroScreen: document.getElementById('quiz-intro-screen'),
    quizStudyScreen: document.getElementById('quiz-study-screen'),
    quizTestScreen: document.getElementById('quiz-test-screen'),
    quizResultScreen: document.getElementById('quiz-result-screen'),
    btnStartQuiz: document.getElementById('btn-start-quiz'),
    btnShuffleStudy: document.getElementById('btn-shuffle-study'),
    quizStudyList: document.getElementById('quiz-study-list'),
    btnStartRecallTest: document.getElementById('btn-start-recall-test'),
    quizFilledCounter: document.getElementById('quiz-filled-counter'),
    quizTestList: document.getElementById('quiz-test-list'),
    btnSubmitRecallTest: document.getElementById('btn-submit-recall-test'),
    quizFinalScore: document.getElementById('quiz-final-score'),
    quizFinalRating: document.getElementById('quiz-final-rating'),
    quizFinalMessage: document.getElementById('quiz-final-message'),
    quizResultBreakdown: document.getElementById('quiz-result-breakdown'),
    btnQuizRetrySame: document.getElementById('btn-quiz-retry-same'),
    btnQuizRestart: document.getElementById('btn-quiz-restart'),

    // Tab 5: Account & Admin
    guestSubnav: document.getElementById('guest-subnav'),
    accountGuestView: document.getElementById('account-guest-view'),
    accountLoggedView: document.getElementById('account-logged-view'),
    accountSubnav: document.getElementById('account-subnav'),
    accountSubProfile: document.getElementById('account-sub-profile'),
    accountSubContribute: document.getElementById('account-sub-contribute'),
    accountAboutPanel: document.getElementById('account-about-panel'),
    authPanelUsername: document.getElementById('auth-panel-username'),
    btnUserModeLogin: document.getElementById('btn-user-mode-login'),
    btnUserModeRegister: document.getElementById('btn-user-mode-register'),
    usernameAuthNotice: document.getElementById('username-auth-notice'),
    formUsernameLogin: document.getElementById('form-username-login'),
    loginUsername: document.getElementById('login-username'),
    loginPassword: document.getElementById('login-password'),
    formUsernameRegister: document.getElementById('form-username-register'),
    regUsername: document.getElementById('reg-username'),
    regDisplayname: document.getElementById('reg-displayname'),
    regPassword: document.getElementById('reg-password'),
    regPasswordRules: document.getElementById('reg-password-rules'),
    regConfirmPassword: document.getElementById('reg-confirm-password'),
    btnGoogleSignin: document.getElementById('btn-google-signin'),
    btnExportLocalLegacy: document.getElementById('btn-export-local-legacy'),

    // Logged profile
    profileAvatarBig: document.getElementById('profile-avatar-big'),
    profileDisplayName: document.getElementById('profile-display-name'),
    profileCrownBadge: document.getElementById('profile-crown-badge'),
    profileBadgesRow: document.getElementById('profile-badges-row'),
    profileContactInfo: document.getElementById('profile-contact-info'),
    profileJoinDate: document.getElementById('profile-join-date'),
    statPointsMonth: document.getElementById('stat-points-month'),
    statPointsAll: document.getElementById('stat-points-all'),
    statWordsAdded: document.getElementById('stat-words-added'),
    btnOpenProfileCustomize: document.getElementById('btn-open-profile-customize'),
    btnLogout: document.getElementById('btn-logout'),

    // Contact Link Card
    contactAuthBadge: document.getElementById('contact-auth-badge'),
    formLinkContact: document.getElementById('form-link-contact'),
    inputLinkEmail: document.getElementById('input-link-email'),
    inputLinkPhone: document.getElementById('input-link-phone'),
    btnSaveContactLink: document.getElementById('btn-save-contact-link'),
    btnLinkGoogleAccount: document.getElementById('btn-link-google-account'),

    // Admin Tools
    adminToolsCard: document.getElementById('admin-tools-card'),
    btnOpenUserManager: document.getElementById('btn-open-user-manager'),
    btnExportBackupJson: document.getElementById('btn-export-backup-json'),
    inputImportBackupFile: document.getElementById('input-import-backup-file'),

    // Add Word Form
    formAddWord: document.getElementById('form-add-word'),
    inputNewVi: document.getElementById('input-new-vi'),
    inputNewJrai: document.getElementById('input-new-jrai'),
    selectNewType: document.getElementById('select-new-type'),
    inputNewExVi: document.getElementById('input-new-ex-vi'),
    inputNewExJrai: document.getElementById('input-new-ex-jrai'),
    inputNewAudioJrai: document.getElementById('input-new-audio-jrai'),
    userWordsCount: document.getElementById('user-words-count'),
    userWordsList: document.getElementById('user-words-list'),
    btnClearUserWords: document.getElementById('btn-clear-user-words'),

    // Navigation
    bottomNav: document.getElementById('bottom-nav'),
    navNotchSvg: document.getElementById('nav-notch-svg'),
    navNotchPath: document.getElementById('nav-notch-path'),
    navNotchCircle: document.getElementById('nav-notch-circle'),
    navGlassOrb: document.getElementById('nav-glass-orb'),
    navItems: document.querySelectorAll('.nav-item'),
    navAdminPendingDot: document.getElementById('nav-admin-pending-dot'),
    tabPanels: document.querySelectorAll('.tab-panel'),
    toastContainer: document.getElementById('toast-container'),

    // Full-Page Thread Detail & Drawer / Collection Modals
    threadDetailPage: document.getElementById('thread-detail-page'),
    btnCloseThreadDetail: document.getElementById('btn-close-thread-detail'),
    detailThreadReplyBadge: document.getElementById('detail-thread-reply-badge'),
    detailThreadTag: document.getElementById('detail-thread-tag'),
    threadDetailParent: document.getElementById('thread-detail-parent'),
    detailRepliesCount: document.getElementById('detail-replies-count'),
    btnSortRepliesTop: document.getElementById('btn-sort-replies-top'),
    btnSortRepliesNewest: document.getElementById('btn-sort-replies-newest'),
    threadDetailRepliesList: document.getElementById('thread-detail-replies-list'),
    formSubmitReply: document.getElementById('form-submit-reply'),
    detailReplyAvatar: document.getElementById('detail-reply-avatar'),
    replyMediaPreview: document.getElementById('reply-media-preview'),
    replyImageInput: document.getElementById('reply-image-input'),
    replyVideoInput: document.getElementById('reply-video-input'),
    btnAttachReplyImage: document.getElementById('btn-attach-reply-image'),
    btnAttachReplyVideo: document.getElementById('btn-attach-reply-video'),
    btnAttachReplySticker: document.getElementById('btn-attach-reply-sticker'),
    replyInputText: document.getElementById('reply-input-text'),

    feedDrawerModal: document.getElementById('feed-drawer-modal'),
    btnCloseFeedDrawer: document.getElementById('btn-close-feed-drawer'),
    btnDrawerLiked: document.getElementById('btn-drawer-liked'),
    drawerLikedCount: document.getElementById('drawer-liked-count'),
    btnDrawerSaved: document.getElementById('btn-drawer-saved'),
    drawerSavedCount: document.getElementById('drawer-saved-count'),
    btnDrawerSavedWords: document.getElementById('btn-drawer-saved-words'),
    drawerWordsCount: document.getElementById('drawer-words-count'),
    btnDrawerFollowingAccounts: document.getElementById('btn-drawer-following-accounts'),
    drawerFollowingCount: document.getElementById('drawer-following-count'),
    btnDrawerFriends: document.getElementById('btn-drawer-friends'),
    drawerFriendsCount: document.getElementById('drawer-friends-count'),
    btnDrawerNotifications: document.getElementById('btn-drawer-notifications'),
    drawerNotifCount: document.getElementById('drawer-notif-count'),
    btnDrawerMessages: document.getElementById('btn-drawer-messages'),
    drawerUnreadCount: document.getElementById('drawer-unread-count'),
    noelBgmAudio: document.getElementById('noel-bgm-audio'),

    stickerPickerModal: document.getElementById('sticker-picker-modal'),
    btnCloseStickerModal: document.getElementById('btn-close-sticker-modal'),
    inputStickerSearch: document.getElementById('input-sticker-search'),
    btnClearStickerSearch: document.getElementById('btn-clear-sticker-search'),
    stickerPackTabs: document.getElementById('sticker-pack-tabs'),
    stickerGridContainer: document.getElementById('sticker-grid-container'),
    stickerUploadPanel: document.getElementById('sticker-upload-panel'),
    stickerUploadPreviewBox: document.getElementById('sticker-upload-preview-box'),
    inputUserStickerName: document.getElementById('input-user-sticker-name'),
    inputUserStickerFile: document.getElementById('input-user-sticker-file'),
    btnPickUserStickerFile: document.getElementById('btn-pick-user-sticker-file'),
    btnSubmitUserSticker: document.getElementById('btn-submit-user-sticker'),
    stickerMyStatusList: document.getElementById('sticker-my-status-list'),

    welcomeNoelModal: document.getElementById('welcome-noel-modal'),
    btnWelcomeAudioStopClose: document.getElementById('btn-welcome-audio-stop-close'),
    btnWelcomeAudioKeepClose: document.getElementById('btn-welcome-audio-keep-close'),
    btnWelcomeSnooze24h: document.getElementById('btn-welcome-snooze-24h'),
    btnWelcomeClose: document.getElementById('btn-welcome-close'),
    btnWelcomeCloseX: document.getElementById('btn-welcome-close-x'),

    threadLikesModal: document.getElementById('thread-likes-modal'),
    btnCloseLikesModal: document.getElementById('btn-close-likes-modal'),
    threadLikesModalCount: document.getElementById('thread-likes-modal-count'),
    threadLikesList: document.getElementById('thread-likes-list'),

    savedWordsModal: document.getElementById('saved-words-modal'),
    btnCloseSavedWordsModal: document.getElementById('btn-close-saved-words-modal'),
    savedWordsModalCount: document.getElementById('saved-words-modal-count'),
    savedWordsList: document.getElementById('saved-words-list'),

    followingAccountsModal: document.getElementById('following-accounts-modal'),
    btnCloseFollowingModal: document.getElementById('btn-close-following-modal'),
    followingAccountsModalCount: document.getElementById('following-accounts-modal-count'),
    followingAccountsList: document.getElementById('following-accounts-list'),

    friendsModal: document.getElementById('friends-modal'),
    btnCloseFriendsModal: document.getElementById('btn-close-friends-modal'),
    friendsModalCount: document.getElementById('friends-modal-count'),
    friendsModalList: document.getElementById('friends-modal-list'),

    messagesPage: document.getElementById('messages-page'),
    messagesInboxView: document.getElementById('messages-inbox-view'),
    messagesChatView: document.getElementById('messages-chat-view'),
    btnCloseMessagesPage: document.getElementById('btn-close-messages-page'),
    messagesFriendsSummary: document.getElementById('messages-friends-summary'),
    btnOpenFriendsFromInbox: document.getElementById('btn-open-friends-from-inbox'),
    btnInboxTabPrimary: document.getElementById('btn-inbox-tab-primary'),
    btnInboxTabRequests: document.getElementById('btn-inbox-tab-requests'),
    inboxRequestsBadge: document.getElementById('inbox-requests-badge'),
    inboxPrimaryPane: document.getElementById('inbox-primary-pane'),
    inboxRequestsPane: document.getElementById('inbox-requests-pane'),
    messagesFriendsStrip: document.getElementById('messages-friends-strip'),
    messagesConversationsList: document.getElementById('messages-conversations-list'),
    messagesRequestsList: document.getElementById('messages-requests-list'),
    btnChatBackInbox: document.getElementById('btn-chat-back-inbox'),
    chatPeerHeader: document.getElementById('chat-peer-header'),
    chatPeerAvatar: document.getElementById('chat-peer-avatar'),
    chatPeerName: document.getElementById('chat-peer-name'),
    chatPeerSub: document.getElementById('chat-peer-sub'),
    chatRequestBanner: document.getElementById('chat-request-banner'),
    btnChatDeclineRequest: document.getElementById('btn-chat-decline-request'),
    btnChatAcceptRequest: document.getElementById('btn-chat-accept-request'),
    chatMessagesScroll: document.getElementById('chat-messages-scroll'),
    chatMessagesList: document.getElementById('chat-messages-list'),
    chatStickerPreview: document.getElementById('chat-sticker-preview'),
    chatRecordingBar: document.getElementById('chat-recording-bar'),
    chatRecordingTimer: document.getElementById('chat-recording-timer'),
    btnChatCancelRecord: document.getElementById('btn-chat-cancel-record'),
    btnChatFinishRecord: document.getElementById('btn-chat-finish-record'),
    formSendChatMessage: document.getElementById('form-send-chat-message'),
    chatImageInput: document.getElementById('chat-image-input'),
    chatVideoInput: document.getElementById('chat-video-input'),
    btnAttachChatImage: document.getElementById('btn-attach-chat-image'),
    btnAttachChatVideo: document.getElementById('btn-attach-chat-video'),
    btnAttachChatVoice: document.getElementById('btn-attach-chat-voice'),
    btnAttachChatSticker: document.getElementById('btn-attach-chat-sticker'),
    chatMessageInput: document.getElementById('chat-message-input'),
    btnSendChatMessage: document.getElementById('btn-send-chat-message'),

    notificationsModal: document.getElementById('notifications-modal'),
    notificationsModalCount: document.getElementById('notifications-modal-count'),
    btnMarkAllNotifsRead: document.getElementById('btn-mark-all-notifs-read'),
    btnCloseNotificationsModal: document.getElementById('btn-close-notifications-modal'),
    notificationsList: document.getElementById('notifications-list'),

    settingsModal: document.getElementById('settings-modal'),
    btnCloseSettingsModal: document.getElementById('btn-close-settings-modal'),
    settingFontSizeValue: document.getElementById('setting-font-size-value'),
    settingsFontPreviewBox: document.getElementById('settings-font-preview-box'),
    settingsFontPresets: document.getElementById('settings-font-presets'),
    inputSettingFontSize: document.getElementById('input-setting-font-size'),
    settingAppFontValue: document.getElementById('setting-app-font-value'),
    settingsAppFontGroups: document.getElementById('settings-app-font-groups'),
    settingsAppFontStrip: document.getElementById('settings-app-font-strip'),
    settingAppFontNote: document.getElementById('setting-app-font-note'),
    jraiAudioNoticeModal: document.getElementById('jrai-audio-notice-modal'),
    jraiAudioNoticeStatus: document.getElementById('jrai-audio-notice-status'),
    jraiAudioNoticeCountdownBadge: document.getElementById('jrai-audio-notice-countdown-badge'),
    jraiAudioNoticeProgressFill: document.getElementById('jrai-audio-notice-progress-fill'),
    btnJraiAudioNoticeContribute: document.getElementById('btn-jrai-audio-notice-contribute'),
    btnJraiAudioNoticeClose: document.getElementById('btn-jrai-audio-notice-close'),
    toggleSettingSnowfall: document.getElementById('toggle-setting-snowfall'),
    toggleSettingReducedMotion: document.getElementById('toggle-setting-reduced-motion'),
    toggleSettingWelcomeAudio: document.getElementById('toggle-setting-welcome-audio'),
    toggleSettingAutoSpeak: document.getElementById('toggle-setting-auto-speak'),
    settingsTtsRates: document.getElementById('settings-tts-rates'),
    btnSettingsStopBgm: document.getElementById('btn-settings-stop-bgm'),
    btnReopenWelcomeFromSettings: document.getElementById('btn-reopen-welcome-from-settings'),
    toggleNotifFollowPost: document.getElementById('toggle-notif-follow-post'),
    toggleNotifEngagement: document.getElementById('toggle-notif-engagement'),
    toggleNotifFollowUser: document.getElementById('toggle-notif-follow-user'),
    toggleSettingStrangerRequests: document.getElementById('toggle-setting-stranger-requests'),
    navStyleActiveBadge: document.getElementById('nav-style-active-badge'),
    settingsNavStyleGrid: document.getElementById('settings-nav-style-grid'),
    btnResetAppSettings: document.getElementById('btn-reset-app-settings'),
    settingsChangelogList: document.getElementById('settings-changelog-list'),

    uiThemeModeBadge: document.getElementById('ui-theme-mode-badge'),
    uiThemeModeGrid: document.getElementById('ui-theme-mode-grid'),
    uiThemeHsvSection: document.getElementById('ui-theme-hsv-section'),
    uiSlotBg: document.getElementById('ui-slot-bg'),
    uiSlotGradTo: document.getElementById('ui-slot-grad-to'),
    uiSlotAccent: document.getElementById('ui-slot-accent'),
    uiHsvHexBadge: document.getElementById('ui-hsv-hex-badge'),
    uiHsvSvCanvas: document.getElementById('ui-hsv-sv-canvas'),
    uiHsvSvThumb: document.getElementById('ui-hsv-sv-thumb'),
    uiHsvHueCanvas: document.getElementById('ui-hsv-hue-canvas'),
    uiHsvHueThumb: document.getElementById('ui-hsv-hue-thumb'),
    uiThemePresets: document.getElementById('ui-theme-presets'),
    btnResetUiTheme: document.getElementById('btn-reset-ui-theme'),

    upFriendBadge: document.getElementById('up-friend-badge'),
    btnMessageUser: document.getElementById('btn-message-user'),

    mediaLightboxModal: document.getElementById('media-lightbox-modal'),
    btnCloseMediaLightbox: document.getElementById('btn-close-media-lightbox'),
    mediaLightboxImg: document.getElementById('media-lightbox-img'),

    adminUserModal: document.getElementById('admin-user-modal'),
    btnCloseUserModal: document.getElementById('btn-close-user-modal'),
    btnAdminResetMonth: document.getElementById('btn-admin-reset-month'),
    mainBulkSelectAllCb: document.getElementById('main-bulk-select-all-cb'),
    mainBulkSelectedCount: document.getElementById('main-bulk-selected-count'),
    mainBulkBadgeInput: document.getElementById('main-bulk-badge-input'),
    mainBulkBadgeColor: document.getElementById('main-bulk-badge-color'),
    btnMainBulkApply: document.getElementById('btn-main-bulk-apply'),
    adminUserListContainer: document.getElementById('admin-user-list-container'),

    // User Profile Modal (Click avatar anywhere)
    userProfileModal: document.getElementById('user-profile-modal'),
    btnCloseProfileModal: document.getElementById('btn-close-profile-modal'),
    modalProfileAvatar: document.getElementById('modal-profile-avatar'),
    modalProfileName: document.getElementById('modal-profile-name'),
    modalProfileBadges: document.getElementById('modal-profile-badges'),
    modalProfileJoined: document.getElementById('modal-profile-joined'),
    modalProfileFollowers: document.getElementById('modal-profile-followers'),
    modalProfileFollowing: document.getElementById('modal-profile-following'),
    modalProfilePoints: document.getElementById('modal-profile-points'),
    modalProfileWords: document.getElementById('modal-profile-words'),
    btnToggleFollowUser: document.getElementById('btn-toggle-follow-user'),
    btnAdminEditThisUser: document.getElementById('btn-admin-edit-this-user'),
    modalProfilePostsCount: document.getElementById('modal-profile-posts-count'),
    modalProfilePostsList: document.getElementById('modal-profile-posts-list'),

    // Admin User Edit Modal (Points, Badges & Contributed Words)
    adminUserEditModal: document.getElementById('admin-user-edit-modal'),
    btnCloseEditModal: document.getElementById('btn-close-edit-modal'),
    formAdminEditUser: document.getElementById('form-admin-edit-user'),
    adminEditUserId: document.getElementById('admin-edit-user-id'),
    adminEditTargetName: document.getElementById('admin-edit-target-name'),
    adminEditMonthLabel: document.getElementById('admin-edit-month-label'),
    inputEditPointsMonth: document.getElementById('input-edit-points-month'),
    inputEditPointsAll: document.getElementById('input-edit-points-all'),
    adminEditBadgesContainer: document.getElementById('admin-edit-badges-container'),
    mainAdminCloudBadgesQuick: document.getElementById('main-admin-cloud-badges-quick'),
    mainBadgeEditorTitle: document.getElementById('main-badge-editor-title'),
    adminEmblemPicker: document.getElementById('admin-emblem-picker'),
    selectPresetBadge: document.getElementById('select-preset-badge'),
    selectBadgeColor: document.getElementById('select-badge-color'),
    mainBadgeGradRow: document.getElementById('main-badge-grad-row'),
    mainBadgeGradFrom: document.getElementById('main-badge-grad-from'),
    mainBadgeGradTo: document.getElementById('main-badge-grad-to'),
    mainEditBadgeImageFile: document.getElementById('main-edit-badge-image-file'),
    mainEditBadgeImgPreview: document.getElementById('main-edit-badge-img-preview'),
    btnClearMainBadgeImg: document.getElementById('btn-clear-main-badge-img'),
    inputCustomBadge: document.getElementById('input-custom-badge'),
    btnCancelMainBadgeEdit: document.getElementById('btn-cancel-main-badge-edit'),
    btnAddBadgeToUser: document.getElementById('btn-add-badge-to-user'),
    adminUserWordsCount: document.getElementById('admin-user-words-count'),
    adminUserContributedWords: document.getElementById('admin-user-contributed-words'),
    selectEditRole: document.getElementById('select-edit-role'),
    btnCancelUserEdit: document.getElementById('btn-cancel-user-edit'),

    // Profile Customize Modal
    profileCustomizeModal: document.getElementById('profile-customize-modal'),
    btnCloseCustModal: document.getElementById('btn-close-cust-modal'),
    formProfileCustomize: document.getElementById('form-profile-customize'),
    custPreviewAvatar: document.getElementById('cust-preview-avatar'),
    custPreviewName: document.getElementById('cust-preview-name'),
    custUnlockNotice: document.getElementById('cust-unlock-notice'),
    inputCustAvatarFile: document.getElementById('input-cust-avatar-file'),
    btnCustResetAvatar: document.getElementById('btn-cust-reset-avatar'),
    inputCustDisplayName: document.getElementById('input-cust-display-name'),
    custFontPicker: document.getElementById('cust-font-picker'),
    custColorPicker: document.getElementById('cust-color-picker'),
    custHsvSection: document.getElementById('cust-hsv-section'),
    custSlotFrom: document.getElementById('cust-slot-from'),
    custSlotTo: document.getElementById('cust-slot-to'),
    custHsvSvCanvas: document.getElementById('cust-hsv-sv-canvas'),
    custHsvSvThumb: document.getElementById('cust-hsv-sv-thumb'),
    custHsvHueCanvas: document.getElementById('cust-hsv-hue-canvas'),
    custHsvHueThumb: document.getElementById('cust-hsv-hue-thumb'),
    custHsvHexBadge: document.getElementById('cust-hsv-hex-badge'),
    custGradPresets: document.getElementById('cust-grad-presets'),
    custMilestoneBadgeBox: document.getElementById('cust-milestone-badge-box'),
    custMilestoneBadgePreview: document.getElementById('cust-milestone-badge-preview'),
    custBadgeGradFrom: document.getElementById('cust-badge-grad-from'),
    custBadgeGradTo: document.getElementById('cust-badge-grad-to'),
    btnResetMilestoneColors: document.getElementById('btn-reset-milestone-colors'),
    btnCancelCust: document.getElementById('btn-cancel-cust'),

    // Jrai Virtual Keyboard Dock
    jraiKeyboardDock: document.getElementById('jrai-keyboard-dock'),
    jraiKbTargetHint: document.getElementById('jrai-kb-target-hint'),
    jraiKbRows: document.getElementById('jrai-kb-rows'),
    btnJraiKbSys: document.getElementById('btn-jrai-kb-sys'),
    btnCloseJraiKb: document.getElementById('btn-close-jrai-kb')
  };

  // ==========================================================================
  // TOAST NOTIFICATIONS (Subtle & Clean)
  // ==========================================================================
  function showToast(message, isError = false) {
    if (!el.toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'toast-error' : ''}`;
    toast.textContent = message;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 2800);
  }

  function formatActionError(err, fallback) {
    if (!(err instanceof Error)) return fallback;
    const msg = String(err.message || '').trim();
    if (!msg || msg.startsWith('{')) return fallback;
    return msg;
  }

  // ==========================================================================
  // THEME MANAGEMENT
  // ==========================================================================
  function applyTheme(theme) {
    state.theme = theme;
    el.html.setAttribute('data-theme', theme);
    localStorage.setItem('app_theme', theme);
    applyUiThemeToRoot();
  }

  function initTheme() {
    applyTheme(state.theme);
    let themeAnimTimer = null;
    el.btnTheme?.addEventListener('click', () => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      if (el.btnTheme) {
        restartAnimClass(el.btnTheme, 'is-switching');
        if (themeAnimTimer) clearTimeout(themeAnimTimer);
        themeAnimTimer = setTimeout(() => el.btnTheme?.classList.remove('is-switching'), 560);
      }
      const ui = sanitizeUiTheme(state.appSettings?.uiTheme);
      if (ui.mode === 'full' || ui.mode === 'gradient') {
        state.appSettings.uiTheme = { ...ui, mode: 'accent' };
        saveAppSettings();
        syncUiThemeSettingsUI();
        showToast('Đã chuyển sang giao diện Sáng/Tối (giữ màu nhấn tùy chỉnh).');
      }
      applyTheme(nextTheme);
    });
  }

  // ==========================================================================
  // AUTHENTICATION & FIREBASE REALTIME SYNC
  // ==========================================================================
  function hasLegacyLocalData() {
    try {
      const u = JSON.parse(localStorage.getItem('jraifast_users') || '[]');
      const w = JSON.parse(localStorage.getItem('user_custom_words') || '[]');
      const t = JSON.parse(localStorage.getItem('jraifast_threads') || '[]');
      return (Array.isArray(u) && u.length > 0) || (Array.isArray(w) && w.length > 0) || (Array.isArray(t) && t.length > 0);
    } catch {
      return false;
    }
  }

  function exportLegacyLocalOnly() {
    let users = [];
    let threads = [];
    let customWords = [];
    try { users = JSON.parse(localStorage.getItem('jraifast_users') || '[]'); } catch {}
    try { threads = JSON.parse(localStorage.getItem('jraifast_threads') || '[]'); } catch {}
    try { customWords = JSON.parse(localStorage.getItem('user_custom_words') || '[]'); } catch {}

    const payload = {
      appName: 'JraiFast',
      source: 'legacy-localstorage',
      exportDate: new Date().toISOString(),
      users: Array.isArray(users) ? users : [],
      threads: Array.isArray(threads) ? threads : [],
      customWords: Array.isArray(customWords) ? customWords : []
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jraifast_legacy_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Đã xuất dữ liệu cũ ra file JSON! Hãy nạp vào trang /admin.html.');
  }

  function initUsersAndAuth() {
    if (el.btnExportLocalLegacy) {
      el.btnExportLocalLegacy.classList.toggle('hidden', !hasLegacyLocalData());
    }

    subscribeAuth(async fbUser => {
      if (typeof state.favoritesUnsub === 'function') {
        state.favoritesUnsub();
        state.favoritesUnsub = null;
      }
      if (typeof state.savedThreadsUnsub === 'function') {
        state.savedThreadsUnsub();
        state.savedThreadsUnsub = null;
      }
      if (typeof state.conversationsUnsub === 'function') {
        state.conversationsUnsub();
        state.conversationsUnsub = null;
      }
      if (typeof state.activeChatMessagesUnsub === 'function') {
        state.activeChatMessagesUnsub();
        state.activeChatMessagesUnsub = null;
      }
      if (typeof state.notificationsUnsub === 'function') {
        state.notificationsUnsub();
        state.notificationsUnsub = null;
      }

      if (!fbUser) {
        state.currentUser = null;
        state.authEmail = '';
        state.hasGoogleProvider = false;
        state.privateInfo = { email: '', phone: '', authType: 'google' };
        state.favoriteWordIds = [];
        state.favoriteWords = [];
        state.savedThreadIds = [];
        state.conversations = [];
        state.notifications = [];
        state.activeChatFriendUid = null;
        state.activeChatConvId = null;
        state.activeChatMessages = [];
        state.favoritesLoadedForUid = null;
        state.badgeBaselineReadyForUid = null;
        state.knownBadgeKeys = new Set();
        updateFavButtonState();
        updateAuthUI();
        updateFeedDrawerCounts();
        updateHeaderUnreadIndicators();
        updateNotificationsUI();
        renderThreadsFeed();
        renderLeaderboard();
        if (state.activeDetailThreadId) renderThreadDetailPage();
        if (!el.savedWordsModal?.classList.contains('hidden')) renderSavedWordsModal();
        if (!el.followingAccountsModal?.classList.contains('hidden')) renderFollowingAccountsModal();
        if (!el.friendsModal?.classList.contains('hidden')) renderFriendsModal();
        if (!el.notificationsModal?.classList.contains('hidden')) renderNotificationsList();
        if (!el.messagesPage?.classList.contains('hidden')) closeMessagesPage();
        return;
      }

      try {
        const [profile, isAdmin, privInfo] = await Promise.all([
          ensureUserProfile(fbUser),
          checkIsFirebaseAdmin(fbUser),
          getMyPrivateInfo(sanitizeId(fbUser.uid, 'usr')).catch(() => ({ email: '', phone: '', authType: 'google' }))
        ]);
        const finalProfile = {
          ...profile,
          role: isAdmin ? 'admin' : profile.role
        };
        state.currentUser = finalProfile;
        state.hasGoogleProvider = fbUser.providerData?.some(p => p.providerId === 'google.com') || false;
        const rawEmail = fbUser.email || '';
        state.authEmail = rawEmail.endsWith('@jraifast.local') ? (privInfo.email || '') : rawEmail;
        state.privateInfo = privInfo;

        if (el.inputLinkEmail) el.inputLinkEmail.value = privInfo.email || state.authEmail || '';
        if (el.inputLinkPhone) {
          const rawSavedPhone = String(privInfo.phone || '').trim();
          el.inputLinkPhone.value = /^\+84\d{9}$/.test(rawSavedPhone) ? `0${rawSavedPhone.slice(3)}` : rawSavedPhone;
        }

        state.favoritesUnsub = subscribeFavorites(finalProfile.id, (favIds, favWords) => {
          state.favoriteWordIds = favIds;
          state.favoriteWords = Array.isArray(favWords) ? favWords : [];
          state.favoritesLoadedForUid = finalProfile.id;
          updateFavButtonState();
          syncBrowseFavButtons();
          updateAuthUI();
          updateFeedDrawerCounts();
          if (!el.savedWordsModal?.classList.contains('hidden')) {
            renderSavedWordsModal();
          }
          if (state.badgeBaselineReadyForUid !== finalProfile.id) {
            if (state.usersLoaded && state.threadsLoaded) {
              syncBadgeUnlockTracking(false);
            }
          } else {
            syncBadgeUnlockTracking(true);
          }
        });

        state.savedThreadsUnsub = subscribeSavedThreads(finalProfile.id, savedIds => {
          state.savedThreadIds = Array.isArray(savedIds) ? savedIds : [];
          updateFeedDrawerCounts();
          renderThreadsFeed();
          if (typeof renderCommSearchPageIfOpen === 'function') renderCommSearchPageIfOpen();
          if (state.activeDetailThreadId) {
            renderThreadDetailPage();
          }
        });

        state.conversationsUnsub = subscribeUserConversations(
          finalProfile.id,
          convs => {
            state.conversations = Array.isArray(convs) ? convs : [];
            updateFeedDrawerCounts();
            updateHeaderUnreadIndicators();
            if (el.messagesPage && !el.messagesPage.classList.contains('hidden')) {
              if (!el.messagesInboxView?.classList.contains('hidden')) {
                renderMessagesInbox();
              } else if (state.activeChatConvId) {
                const activeConv = state.conversations.find(c => c.id === state.activeChatConvId);
                if (activeConv) {
                  updateChatRoomAccessUI(activeConv);
                  markConversationReadInCloud(activeConv, finalProfile.id).catch(() => {});
                }
              }
            }
          },
          () => {}
        );

        state.notificationsUnsub = subscribeUserNotifications(
          finalProfile.id,
          items => {
            state.notifications = Array.isArray(items) ? items : [];
            updateNotificationsUI();
          },
          () => {}
        );

        if (finalProfile.role === 'admin') {
          try {
            const autoRes = await tryAutoMigrateLegacyOnAdminLogin();
            if (autoRes.migrated && el.btnExportLocalLegacy) {
              el.btnExportLocalLegacy.classList.add('hidden');
            }
          } catch (migErr) {
            console.warn('Auto migration skipped:', migErr);
          }
        }

        const existingIdx = state.users.findIndex(u => u.id === finalProfile.id);
        if (existingIdx === -1) {
          state.users.unshift(finalProfile);
        } else {
          state.users[existingIdx] = finalProfile;
        }

        // Bảo đảm sau khi đăng nhập luôn lấy đầy đủ danh sách người dùng từ máy chủ
        fetchUsersFromCloud()
          .then(serverUsers => {
            if (Array.isArray(serverUsers) && serverUsers.length > 0) {
              const merged = serverUsers.map(u => (u.id === finalProfile.id ? { ...u, role: finalProfile.role } : u));
              if (!merged.some(u => u.id === finalProfile.id)) merged.unshift(finalProfile);
              state.users = merged;
              updateAuthUI();
              updateFeedDrawerCounts();
              renderThreadsFeed();
              renderLeaderboard();
            }
          })
          .catch(() => {});

        updateAuthUI();
        updateFeedDrawerCounts();
        renderThreadsFeed();
        renderLeaderboard();
      } catch (err) {
        console.warn('Background profile sync warning:', err);
      }
    });

    // Real-time cloud listeners (public non-PII collections)
    subscribeUsers(
      users => {
        if (state.currentUser) {
          const updatedMe = users.find(u => u.id === state.currentUser.id);
          if (updatedMe) {
            state.currentUser = {
              ...updatedMe,
              role: state.currentUser.role === 'admin' ? 'admin' : updatedMe.role
            };
          }
        }
        state.users = users;
        state.usersLoaded = true;
        updateAuthUI();
        updateFeedDrawerCounts();
        if (state.currentUser) {
          if (state.badgeBaselineReadyForUid !== state.currentUser.id) {
            if (state.threadsLoaded && state.favoritesLoadedForUid === state.currentUser.id) {
              syncBadgeUnlockTracking(false);
            }
          } else {
            syncBadgeUnlockTracking(true);
          }
        }
        renderLeaderboard();
        renderThreadsFeed();
        if (typeof renderCommSearchPageIfOpen === 'function') renderCommSearchPageIfOpen();
        if (state.activeDetailThreadId) {
          renderThreadDetailPage();
        }
        if (state.activeLikesModalThreadId && !el.threadLikesModal?.classList.contains('hidden')) {
          renderThreadLikesModal();
        }
        if (!el.followingAccountsModal?.classList.contains('hidden')) {
          renderFollowingAccountsModal();
        }
        if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
          openUserProfileModal(state.activeViewingUserId);
        }
      },
      err => {
        console.warn('Background user list sync warning:', err);
      }
    );

    subscribeCustomBadges(
      badges => {
        state.customBadges = badges;
        if (state.activeEditingUserId && !el.adminUserEditModal?.classList.contains('hidden')) {
          renderMainPresetBadgeOptions();
          renderMainQuickCloudBadges();
        }
      },
      () => {}
    );

    subscribeSystemBadges(
      overrides => {
        state.systemOverrides = overrides;
        updateAuthUI();
        renderLeaderboard();
        renderThreadsFeed();
        if (state.activeDetailThreadId) {
          renderThreadDetailPage();
        }
        if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
          openUserProfileModal(state.activeViewingUserId);
        }
      },
      () => {}
    );

    subscribeFollows(edges => {
      state.followEdges = edges;
      updateFeedDrawerCounts();
      if (state.activeFeedView === 'following') {
        renderThreadsFeed();
      }
      if (typeof renderCommSearchPageIfOpen === 'function') renderCommSearchPageIfOpen();
      if (state.activeDetailThreadId) {
        renderThreadDetailPage();
      }
      if (state.activeLikesModalThreadId && !el.threadLikesModal?.classList.contains('hidden')) {
        renderThreadLikesModal();
      }
      if (!el.followingAccountsModal?.classList.contains('hidden')) {
        renderFollowingAccountsModal();
      }
      if (!el.friendsModal?.classList.contains('hidden')) {
        renderFriendsModal();
      }
      if (el.messagesPage && !el.messagesPage.classList.contains('hidden') && !el.messagesInboxView?.classList.contains('hidden')) {
        renderMessagesInbox();
      }
      if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
        openUserProfileModal(state.activeViewingUserId);
      }
    });

    subscribeGlobalAppAppearance(
      cfg => {
        state.cloudGlobalFont = sanitizeGlobalAppFont(cfg.globalFont);
        if (!state.appSettings?.appFont || state.appSettings.appFont === 'auto') {
          applyGlobalAppFont(state.cloudGlobalFont, false);
          syncSettingsModalUI();
        }
      },
      () => {}
    );

    updateAuthUI();
  }

  function showUsernameAuthNotice(msg) {
    if (!el.usernameAuthNotice) return;
    if (!msg) {
      el.usernameAuthNotice.classList.add('hidden');
      el.usernameAuthNotice.textContent = '';
      return;
    }
    el.usernameAuthNotice.textContent = msg;
    el.usernameAuthNotice.classList.remove('hidden');
  }

  async function handleGoogleSignIn() {
    try {
      await signInWithGoogle();
      showToast('Đăng nhập Google thành công!');
    } catch (err) {
      console.error('Google Sign-In error:', err);
      showToast(formatGoogleAuthError(err), true);
    }
  }

  async function handleUsernameLogin(e) {
    e.preventDefault();
    showUsernameAuthNotice('');
    const username = el.loginUsername?.value || '';
    const password = el.loginPassword?.value || '';
    try {
      await signInWithUsername(username, password);
      if (el.formUsernameLogin) el.formUsernameLogin.reset();
      showToast('Đăng nhập thành công!');
    } catch (err) {
      const msg = formatActionError(err, 'Không thể đăng nhập. Vui lòng thử lại.');
      if (msg.startsWith('ADMIN_NEED_ENABLE_EMAIL_PASS:')) {
        showUsernameAuthNotice(msg.replace('ADMIN_NEED_ENABLE_EMAIL_PASS:', '').trim());
      } else {
        showToast(msg, true);
      }
    }
  }

  function updatePasswordChecklistUI(pw) {
    if (!el.regPasswordRules) return;
    const { checks } = validateStrongPassword(pw || '');
    el.regPasswordRules.querySelectorAll('[data-pw-rule]').forEach(item => {
      const ruleKey = item.getAttribute('data-pw-rule');
      const ok = Boolean(pw && ruleKey && checks[ruleKey]);
      item.classList.toggle('is-ok', ok);
    });
  }

  async function handleUsernameRegister(e) {
    e.preventDefault();
    showUsernameAuthNotice('');
    const username = el.regUsername?.value || '';
    const displayName = el.regDisplayname?.value || '';
    const password = el.regPassword?.value || '';
    const confirmPw = el.regConfirmPassword?.value || '';

    const userCheck = validateUsernameForRegister(username);
    if (!userCheck.valid) {
      const msg = userCheck.error || 'Tên đăng nhập không hợp lệ.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    const nameCheck = validateDisplayName(displayName);
    if (!nameCheck.valid) {
      const msg = nameCheck.error || 'Tên hiển thị không hợp lệ.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    const pwCheck = validateStrongPassword(password);
    if (!pwCheck.valid) {
      const msg = pwCheck.error || 'Mật khẩu chưa đạt yêu cầu.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    if (password !== confirmPw) {
      const msg = 'Mật khẩu nhập lại chưa khớp.';
      showUsernameAuthNotice(msg);
      showToast(msg, true);
      return;
    }

    try {
      await registerWithUsername(userCheck.username, password, nameCheck.name);
      if (el.formUsernameRegister) el.formUsernameRegister.reset();
      updatePasswordChecklistUI('');
      showToast('Tạo tài khoản thành công! Đã tự động đồng bộ lên cơ sở dữ liệu.');
    } catch (err) {
      const msg = formatActionError(err, 'Không thể tạo tài khoản. Vui lòng thử lại.');
      if (msg.startsWith('ADMIN_NEED_ENABLE_EMAIL_PASS:')) {
        showUsernameAuthNotice(msg.replace('ADMIN_NEED_ENABLE_EMAIL_PASS:', '').trim());
      } else {
        showUsernameAuthNotice(msg);
        showToast(msg, true);
      }
    }
  }

  async function handleSaveContactLink(e) {
    e.preventDefault();
    if (!state.currentUser) return;
    const rawEmail = el.inputLinkEmail?.value.trim() || '';
    const rawPhone = el.inputLinkPhone?.value.trim() || '';

    if (!rawEmail && !rawPhone) {
      showToast('Vui lòng nhập Gmail/Email hoặc Số điện thoại (bắt đầu bằng số 0) để kết nối.', true);
      return;
    }

    const phoneCheck = validateVietnamPhone(rawPhone);
    if (!phoneCheck.valid) {
      showToast(phoneCheck.error || 'Số điện thoại không hợp lệ (phải bắt đầu bằng số 0).', true);
      return;
    }

    const submitBtn = el.btnSaveContactLink;
    const prevBtnText = submitBtn ? submitBtn.textContent : 'Lưu Email / SĐT';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = rawEmail ? 'Đang kiểm tra Email...' : 'Đang lưu...';
    }

    try {
      const emailCheck = await verifyEmailAddressExists(rawEmail);
      if (!emailCheck.valid) {
        showToast(emailCheck.error || 'Email không hợp lệ hoặc không tồn tại.', true);
        return;
      }

      if (el.inputLinkEmail && emailCheck.normalized) {
        el.inputLinkEmail.value = emailCheck.normalized;
      }
      if (el.inputLinkPhone && phoneCheck.normalized) {
        el.inputLinkPhone.value = phoneCheck.normalized;
      }

      await updateMyPrivateContactInCloud(state.currentUser.id, {
        email: emailCheck.normalized,
        phone: phoneCheck.normalized
      });
      state.privateInfo = {
        ...state.privateInfo,
        email: emailCheck.normalized,
        phone: phoneCheck.normalized
      };
      if (emailCheck.normalized) state.authEmail = emailCheck.normalized;
      updateAuthUI();
      if (emailCheck.warning) {
        showToast(`Đã lưu liên kết. Lưu ý: ${emailCheck.warning}`);
      } else {
        showToast('Đã xác thực & lưu Email / SĐT kết nối lên cơ sở dữ liệu!');
      }
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể lưu thông tin liên kết.'), true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = prevBtnText;
      }
    }
  }

  async function handleLinkGoogleAccount() {
    if (!state.currentUser) return;
    try {
      const linkedEmail = await linkGoogleToCurrentUser();
      state.hasGoogleProvider = true;
      if (linkedEmail) {
        state.authEmail = linkedEmail;
        state.privateInfo = { ...state.privateInfo, email: linkedEmail };
        if (el.inputLinkEmail) el.inputLinkEmail.value = linkedEmail;
      }
      updateAuthUI();
      showToast('Đã liên kết tài khoản Google thành công!');
    } catch (err) {
      const msg = formatActionError(err, 'Không thể liên kết Google.');
      showToast(msg, true);
    }
  }

  async function handleLogout() {
    try {
      await signOutFirebase();
      state.currentUser = null;
      state.authEmail = '';
      state.hasGoogleProvider = false;
      state.privateInfo = { email: '', phone: '', authType: 'google' };
      state.favoriteWordIds = [];
      state.favoriteWords = [];
      state.savedThreadIds = [];
      state.conversations = [];
      state.notifications = [];
      state.activeChatFriendUid = null;
      state.activeChatConvId = null;
      state.activeChatMessages = [];
      updateAuthUI();
      updateFeedDrawerCounts();
      updateHeaderUnreadIndicators();
      updateNotificationsUI();
      renderThreadsFeed();
      renderLeaderboard();
      showToast('Đã đăng xuất tài khoản.');
    } catch (err) {
      console.error('Logout error:', err);
      showToast('Có lỗi khi đăng xuất.', true);
    }
  }

  function syncAccountSubViews() {
    const isLogged = Boolean(state.currentUser);
    if (isLogged) {
      const sub = ['profile', 'contribute', 'about'].includes(state.activeAccountSub)
        ? state.activeAccountSub
        : 'profile';
      state.activeAccountSub = sub;
      el.guestSubnav?.classList.add('hidden');
      el.accountGuestView?.classList.add('hidden');
      el.accountLoggedView?.classList.remove('hidden');

      el.accountSubnav?.querySelectorAll('[data-account-sub]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-account-sub') === sub);
      });
      el.accountSubProfile?.classList.toggle('hidden', sub !== 'profile');
      el.accountSubContribute?.classList.toggle('hidden', sub !== 'contribute');
      el.accountAboutPanel?.classList.toggle('hidden', sub !== 'about');
    } else {
      const sub = ['auth', 'about'].includes(state.activeGuestSub) ? state.activeGuestSub : 'auth';
      state.activeGuestSub = sub;
      el.guestSubnav?.classList.remove('hidden');
      el.accountLoggedView?.classList.add('hidden');

      el.guestSubnav?.querySelectorAll('[data-guest-sub]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-guest-sub') === sub);
      });
      el.accountGuestView?.classList.toggle('hidden', sub !== 'auth');
      el.accountAboutPanel?.classList.toggle('hidden', sub !== 'about');
    }
  }

  function switchAccountSubView(sub, options = {}) {
    const allowed = ['profile', 'contribute', 'about'];
    const nextSub = allowed.includes(sub) ? sub : 'profile';
    const prevSub = state.activeAccountSub || 'profile';
    const recordHistory = options.recordHistory !== false;
    if (recordHistory && state.activeTab === 'tab-account' && state.currentUser && prevSub !== nextSub) {
      pushNavHistory({ type: 'accountSub', prevSub });
    }
    state.activeAccountSub = nextSub;
    syncAccountSubViews();
    if (prevSub !== nextSub) {
      const dir = allowed.indexOf(nextSub) >= allowed.indexOf(prevSub) ? 1 : -1;
      const targetPane = nextSub === 'profile'
        ? el.accountSubProfile
        : (nextSub === 'contribute' ? el.accountSubContribute : el.accountAboutPanel);
      triggerDirectionalEnter(targetPane, dir);
    }
  }

  function switchGuestSubView(sub, options = {}) {
    const allowed = ['auth', 'about'];
    const nextSub = allowed.includes(sub) ? sub : 'auth';
    const prevSub = state.activeGuestSub || 'auth';
    const recordHistory = options.recordHistory !== false;
    if (recordHistory && state.activeTab === 'tab-account' && !state.currentUser && prevSub !== nextSub) {
      pushNavHistory({ type: 'guestSub', prevSub });
    }
    state.activeGuestSub = nextSub;
    syncAccountSubViews();
    if (prevSub !== nextSub) {
      const dir = allowed.indexOf(nextSub) >= allowed.indexOf(prevSub) ? 1 : -1;
      const targetPane = nextSub === 'about' ? el.accountAboutPanel : el.accountGuestView;
      triggerDirectionalEnter(targetPane, dir);
    }
  }

  function updateAuthUI() {
    const user = state.currentUser;
    const isLogged = !!user;
    const isAdmin = isLogged && user.role === 'admin';

    // Community Composer Avatar & Detail Reply Bar Avatar
    if (el.composerAvatar) {
      el.composerAvatar.innerHTML = renderUserAvatarHtml(user, 38);
    }
    if (el.detailReplyAvatar) {
      el.detailReplyAvatar.innerHTML = renderUserAvatarHtml(user, 32);
    }

    // Tab Account: Guest vs Logged + Sub-views
    syncAccountSubViews();

    if (isLogged) {
      if (el.profileAvatarBig) {
        el.profileAvatarBig.innerHTML = renderUserAvatarHtml(user, 56);
      }
      if (el.profileDisplayName) {
        el.profileDisplayName.innerHTML = renderStyledNameHtml(user.name, user);
        applyStyledNameToElement(el.profileDisplayName, user, 'profile-name');
      }
      if (el.profileCrownBadge) el.profileCrownBadge.classList.toggle('hidden', !isAdmin);

      if (el.profileBadgesRow) {
        const sorted = [...state.users].sort((a, b) => (Number(b.pointsMonth) || 0) - (Number(a.pointsMonth) || 0));
        const isTop1 = sorted[0] && sorted[0].id === user.id;
        const badges = getUserBadges(user, isTop1, getUserBadgeStats(user.id), state.systemOverrides);
        el.profileBadgesRow.innerHTML = badges.map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
      }

      if (el.profileContactInfo) {
        const parts = [];
        if (user.username) parts.push(`@${user.username}`);
        if (state.privateInfo.email || state.authEmail) parts.push(state.privateInfo.email || state.authEmail);
        if (state.privateInfo.phone) parts.push(state.privateInfo.phone);
        el.profileContactInfo.textContent = parts.length > 0 ? parts.join(' · ') : 'Chưa liên kết Email / SĐT';
      }
      if (el.profileJoinDate) {
        const d = new Date(user.joinedAt || Date.now());
        el.profileJoinDate.textContent = `Gia nhập: ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
      }

      if (el.contactAuthBadge) {
        if (state.hasGoogleProvider && user.username) {
          el.contactAuthBadge.textContent = 'Google + Tên ĐN';
        } else if (user.username) {
          el.contactAuthBadge.textContent = `Tên ĐN: @${user.username}`;
        } else {
          el.contactAuthBadge.textContent = 'Đã xác thực Google';
        }
      }
      if (el.btnLinkGoogleAccount) {
        el.btnLinkGoogleAccount.classList.toggle('hidden', state.hasGoogleProvider);
      }

      if (el.statPointsMonth) el.statPointsMonth.textContent = String(user.pointsMonth || 0);
      if (el.statPointsAll) el.statPointsAll.textContent = String(user.pointsAll || 0);
      if (el.statWordsAdded) el.statWordsAdded.textContent = String(user.wordsAdded || 0);

      if (el.adminToolsCard) el.adminToolsCard.classList.toggle('hidden', !isAdmin);
      renderUserWordsList();
    }
    updateAdminPendingNavDot();
  }

  function updateAdminPendingNavDot() {
    if (!el.navAdminPendingDot) return;
    const isAdmin = Boolean(state.currentUser && state.currentUser.role === 'admin');
    const pendingWordsCount = state.customWords.filter(w => w.status === 'pending').length;
    const pendingThreadsCount = state.threads.filter(t => t.moderationStatus === 'pending_review').length;
    const pendingStickersCount = state.stickers.filter(s => s.status === 'pending').length;
    el.navAdminPendingDot.classList.toggle('hidden', !(isAdmin && (pendingWordsCount + pendingThreadsCount + pendingStickersCount) > 0));
  }

  // ==========================================================================
  // CỘNG ĐỒNG & KIỂM DUYỆT NỘI DUNG (Firebase Firestore Real-time)
  // ==========================================================================
  function canViewThread(thread) {
    if (!thread) return false;
    const status = thread.moderationStatus || 'approved';
    if (status === 'approved') return true;
    const uid = state.currentUser?.id;
    const isAdmin = Boolean(state.currentUser && state.currentUser.role === 'admin');
    return Boolean(isAdmin || (uid && (uid === thread.authorUid || uid === thread.authorId)));
  }

  function getUserPostsCount(uid) {
    if (!uid) return 0;
    return state.threads.filter(
      t => (t.authorId === uid || t.authorUid === uid) && (t.moderationStatus || 'approved') === 'approved'
    ).length;
  }

  function getUserBadgeStats(uid) {
    return {
      postsCount: getUserPostsCount(uid),
      favoritesCount: state.currentUser && state.currentUser.id === uid ? state.favoriteWordIds.length : 0
    };
  }

  function getCurrentUserResolvedBadges() {
    if (!state.currentUser) return [];
    const sorted = [...state.users].sort((a, b) => (Number(b.pointsMonth) || 0) - (Number(a.pointsMonth) || 0));
    const isTop1 = sorted[0] && sorted[0].id === state.currentUser.id;
    return getUserBadges(state.currentUser, isTop1, getUserBadgeStats(state.currentUser.id), state.systemOverrides);
  }

  function getCurrentUserBadgeCount() {
    return getCurrentUserResolvedBadges().length;
  }

  function syncBadgeUnlockTracking(announce = true) {
    if (!state.currentUser) {
      state.badgeBaselineReadyForUid = null;
      state.knownBadgeKeys = new Set();
      return;
    }
    const badges = getCurrentUserResolvedBadges();
    const keys = new Set(badges.map(b => b.autoKey || `lbl:${(b.label || '').toLowerCase()}`));

    if (!announce || state.badgeBaselineReadyForUid !== state.currentUser.id) {
      state.badgeBaselineReadyForUid = state.currentUser.id;
      state.knownBadgeKeys = keys;
      return;
    }

    const newlyEarned = badges.filter(b => {
      const k = b.autoKey || `lbl:${(b.label || '').toLowerCase()}`;
      return !state.knownBadgeKeys.has(k);
    });
    state.knownBadgeKeys = keys;

    if (newlyEarned.length > 0) {
      const labels = newlyEarned.slice(0, 3).map(b => b.label).join(', ');
      const extra = newlyEarned.length > 3 ? ` (+${newlyEarned.length - 3})` : '';
      showToast(`Chúc mừng! Bạn vừa đạt danh hiệu mới: ${labels}${extra}`);
    }
  }

  function initThreadsCommunity() {
    subscribeThreads(threads => {
      state.threads = threads;
      state.threadsLoaded = true;
      updateAuthUI();
      updateFeedDrawerCounts();
      if (state.currentUser) {
        if (state.badgeBaselineReadyForUid !== state.currentUser.id) {
          if (state.usersLoaded && state.favoritesLoadedForUid === state.currentUser.id) {
            syncBadgeUnlockTracking(false);
          }
        } else {
          syncBadgeUnlockTracking(true);
        }
      }
      renderThreadsFeed();
      if (typeof renderCommSearchPageIfOpen === 'function') renderCommSearchPageIfOpen();
      if (state.activeDetailThreadId) {
        const activeThread = state.threads.find(t => t.id === state.activeDetailThreadId);
        if (activeThread) {
          renderThreadDetailPage();
        } else {
          closeThreadDetailPage();
        }
      }
      if (state.activeLikesModalThreadId && !el.threadLikesModal?.classList.contains('hidden')) {
        renderThreadLikesModal();
      }
      if (state.activeViewingUserId && !el.userProfileModal?.classList.contains('hidden')) {
        openUserProfileModal(state.activeViewingUserId);
      }
    });
    subscribeStickers(stickers => {
      state.stickers = Array.isArray(stickers) ? stickers : [];
      updateAdminPendingNavDot();
      if (!el.stickerPickerModal?.classList.contains('hidden')) {
        renderStickerPickerBody();
      }
    });
    updateFeedDrawerCounts();
    renderThreadsFeed();
  }

  function getBookmarkSvg(filled = false, size = 18) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
      </svg>
    `;
  }

  function getThreadCommentSvg(size = 18) {
    return `
      <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
      </svg>
    `;
  }

  function getThreadHeartSvg(filled = false, size = 18) {
    return `
      <svg class="heart-icon" viewBox="0 0 24 24" width="${size}" height="${size}" fill="${filled ? '#ef4444' : 'none'}" stroke="${filled ? '#ef4444' : 'currentColor'}" stroke-width="2" aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    `;
  }

  function renderThreadMediaGalleryHtml(mediaList, compact = false) {
    if (!Array.isArray(mediaList) || mediaList.length === 0) return '';
    const valid = mediaList.filter(m => m && (m.type === 'image' || m.type === 'video') && typeof m.url === 'string' && m.url);
    if (valid.length === 0) return '';

    const images = valid.filter(m => m.type === 'image');
    const videos = valid.filter(m => m.type === 'video');
    let html = '<div class="thread-media-stack">';

    if (images.length === 1) {
      html += `
        <div class="thread-media-single ${compact ? 'is-compact' : ''}">
          <img class="thread-media-img" src="${escapeHTML(images[0].url)}" alt="Ảnh đính kèm" loading="lazy" data-lightbox-src="${escapeHTML(images[0].url)}" />
        </div>
      `;
    } else if (images.length > 1) {
      html += `
        <div class="thread-media-scroller ${compact ? 'is-compact' : ''}">
          ${images.map(img => `
            <div class="thread-media-slide">
              <img class="thread-media-img" src="${escapeHTML(img.url)}" alt="Ảnh đính kèm" loading="lazy" data-lightbox-src="${escapeHTML(img.url)}" />
            </div>
          `).join('')}
        </div>
      `;
    }

    videos.forEach(vid => {
      html += `
        <div class="thread-media-video-wrap ${compact ? 'is-compact' : ''}">
          <video class="thread-media-video" src="${escapeHTML(vid.url)}" controls playsinline preload="metadata"></video>
        </div>
      `;
    });

    html += '</div>';
    return html;
  }

  function renderStickerAttachmentHtml(sticker, variant = 'post') {
    if (!sticker || typeof sticker !== 'object') return '';
    const safeUrl = sanitizeStickerUrl(sticker.url || sticker.imageUrl);
    if (!safeUrl) return '';
    const alt = escapeHTML(sticker.name || 'Nhãn dán');
    if (variant === 'reply') {
      return `
        <div class="reply-sticker-wrap">
          <img class="reply-sticker-img" src="${escapeHTML(safeUrl)}" alt="${alt}" loading="lazy" />
        </div>
      `;
    }
    return `
      <div class="thread-sticker-wrap">
        <img class="thread-sticker-img" src="${escapeHTML(safeUrl)}" alt="${alt}" loading="lazy" />
      </div>
    `;
  }

  function renderReplyMediaHtml(mediaList) {
    if (!Array.isArray(mediaList) || mediaList.length === 0) return '';
    const valid = mediaList.filter(
      m => m && (m.type === 'image' || m.type === 'video') && typeof m.url === 'string' && m.url
    );
    if (valid.length === 0) return '';
    return valid
      .map(m =>
        m.type === 'video'
          ? `<div class="reply-media-box"><video src="${escapeHTML(m.url)}" controls playsinline preload="metadata"></video></div>`
          : `<div class="reply-media-box"><img src="${escapeHTML(m.url)}" alt="Ảnh bình luận" loading="lazy" data-lightbox-src="${escapeHTML(m.url)}" /></div>`
      )
      .join('');
  }

  function renderPendingThreadSticker() {
    if (!el.threadsStickerPreview) return;
    const stk = state.pendingThreadSticker;
    const stkUrl = stk ? (stk.url || stk.imageUrl || '') : '';
    if (!stk || !stkUrl) {
      el.threadsStickerPreview.innerHTML = '';
      el.threadsStickerPreview.classList.add('hidden');
      return;
    }
    el.threadsStickerPreview.classList.remove('hidden');
    el.threadsStickerPreview.innerHTML = `
      <div class="composer-sticker-chip">
        <img src="${escapeHTML(stkUrl)}" alt="${escapeHTML(stk.name || 'Nhãn dán')}" />
        <span>${escapeHTML(stk.name || 'Nhãn dán')}</span>
        <button type="button" class="composer-media-remove" aria-label="Gỡ nhãn dán" title="Gỡ nhãn dán">×</button>
      </div>
    `;
    el.threadsStickerPreview.querySelector('.composer-media-remove')?.addEventListener('click', clearPendingThreadSticker);
  }

  function clearPendingThreadSticker() {
    state.pendingThreadSticker = null;
    renderPendingThreadSticker();
  }

  function renderPendingReplyAttachments() {
    if (!el.replyMediaPreview) return;
    const hasMedia = Boolean(state.pendingReplyMedia);
    const replyStkUrl = state.pendingReplySticker ? (state.pendingReplySticker.url || state.pendingReplySticker.imageUrl || '') : '';
    const hasSticker = Boolean(state.pendingReplySticker && replyStkUrl);
    if (!hasMedia && !hasSticker) {
      el.replyMediaPreview.innerHTML = '';
      el.replyMediaPreview.classList.add('hidden');
      return;
    }

    el.replyMediaPreview.classList.remove('hidden');
    el.replyMediaPreview.innerHTML = '';

    if (hasMedia) {
      const item = state.pendingReplyMedia;
      const chip = document.createElement('div');
      chip.className = 'reply-media-chip';
      if (item.type === 'video') {
        chip.innerHTML = `
          <video src="${escapeHTML(item.previewUrl)}" muted playsinline preload="metadata"></video>
          <span class="reply-media-chip-label">Video (${Number(item.duration || 0).toFixed(1)}s)</span>
          <button type="button" class="composer-media-remove" aria-label="Gỡ video" title="Gỡ video">×</button>
        `;
      } else {
        chip.innerHTML = `
          <img src="${escapeHTML(item.previewUrl)}" alt="Ảnh bình luận" />
          <span class="reply-media-chip-label">Ảnh đính kèm</span>
          <button type="button" class="composer-media-remove" aria-label="Gỡ ảnh" title="Gỡ ảnh">×</button>
        `;
      }
      chip.querySelector('.composer-media-remove')?.addEventListener('click', () => {
        if (state.pendingReplyMedia?.previewUrl) {
          try { URL.revokeObjectURL(state.pendingReplyMedia.previewUrl); } catch {}
        }
        state.pendingReplyMedia = null;
        renderPendingReplyAttachments();
      });
      el.replyMediaPreview.appendChild(chip);
    }

    if (hasSticker) {
      const stk = state.pendingReplySticker;
      const chip = document.createElement('div');
      chip.className = 'reply-media-chip';
      chip.innerHTML = `
        <img src="${escapeHTML(replyStkUrl)}" alt="${escapeHTML(stk.name || 'Nhãn dán')}" style="object-fit: contain;" />
        <span class="reply-media-chip-label">${escapeHTML(stk.name || 'Nhãn dán')}</span>
        <button type="button" class="composer-media-remove" aria-label="Gỡ nhãn dán" title="Gỡ nhãn dán">×</button>
      `;
      chip.querySelector('.composer-media-remove')?.addEventListener('click', () => {
        state.pendingReplySticker = null;
        renderPendingReplyAttachments();
      });
      el.replyMediaPreview.appendChild(chip);
    }
  }

  function clearPendingReplyAttachments() {
    if (state.pendingReplyMedia?.previewUrl) {
      try { URL.revokeObjectURL(state.pendingReplyMedia.previewUrl); } catch {}
    }
    state.pendingReplyMedia = null;
    state.pendingReplySticker = null;
    renderPendingReplyAttachments();
  }

  function handleSelectReplyImage(fileList) {
    const file = Array.from(fileList || []).find(f => f && f.type.startsWith('image/'));
    if (!file) return;
    if (state.pendingReplyMedia?.previewUrl) {
      try { URL.revokeObjectURL(state.pendingReplyMedia.previewUrl); } catch {}
    }
    state.pendingReplyMedia = {
      type: 'image',
      file,
      previewUrl: URL.createObjectURL(file)
    };
    renderPendingReplyAttachments();
  }

  async function handleSelectReplyVideo(fileList) {
    const file = Array.from(fileList || []).find(f => f && f.type.startsWith('video/'));
    if (!file) return;
    if (file.size > 30 * 1024 * 1024) {
      showToast('Video bình luận tối đa 30MB.', true);
      return;
    }
    try {
      const meta = await getVideoMetadata(file);
      if (!meta || meta.duration <= 0 || meta.duration >= 10) {
        showToast('Video bình luận phải ngắn hơn 10 giây!', true);
        return;
      }
      if (state.pendingReplyMedia?.previewUrl) {
        try { URL.revokeObjectURL(state.pendingReplyMedia.previewUrl); } catch {}
      }
      state.pendingReplyMedia = {
        type: 'video',
        file,
        duration: meta.duration,
        previewUrl: URL.createObjectURL(file)
      };
      renderPendingReplyAttachments();
    } catch (err) {
      console.error(err);
      showToast('Không đọc được thời lượng video. Vui lòng chọn video ngắn hơn 10 giây.', true);
    }
  }

  function applyPulseToButtons(selector, animClass) {
    document.querySelectorAll(selector).forEach(btn => {
      restartAnimClass(btn, animClass);
    });
  }

  function triggerLikeAnimation(threadId) {
    state.recentlyAnimatedLikeThreadId = threadId;
    if (state.likeAnimTimer) clearTimeout(state.likeAnimTimer);
    applyPulseToButtons(
      `#thread-card-${threadId} .btn-like-action, #thread-detail-parent .btn-like-action`,
      'is-animating-like'
    );
    state.likeAnimTimer = setTimeout(() => {
      if (state.recentlyAnimatedLikeThreadId === threadId) {
        state.recentlyAnimatedLikeThreadId = null;
      }
      document.querySelectorAll('.btn-like-action.is-animating-like').forEach(b => b.classList.remove('is-animating-like'));
    }, 560);
  }

  function triggerSaveAnimation(threadId) {
    state.recentlyAnimatedSaveThreadId = threadId;
    if (state.saveAnimTimer) clearTimeout(state.saveAnimTimer);
    applyPulseToButtons(
      `#thread-card-${threadId} .btn-save-action, #thread-detail-parent .btn-save-action`,
      'is-animating-save'
    );
    state.saveAnimTimer = setTimeout(() => {
      if (state.recentlyAnimatedSaveThreadId === threadId) {
        state.recentlyAnimatedSaveThreadId = null;
      }
      document.querySelectorAll('.btn-save-action.is-animating-save').forEach(b => b.classList.remove('is-animating-save'));
    }, 560);
  }

  function triggerFollowAnimation(targetUid) {
    if (!targetUid) return;
    state.recentlyAnimatedFollowUid = targetUid;
    if (state.followAnimTimer) clearTimeout(state.followAnimTimer);
    const selectors = [
      `[data-detail-follow-uid="${targetUid}"]`,
      `[data-row-follow-uid="${targetUid}"]`,
      `[data-unfollow-uid="${targetUid}"]`
    ];
    if (state.activeViewingUserId === targetUid && el.btnToggleFollowUser) {
      selectors.push('#btn-toggle-follow-user');
    }
    applyPulseToButtons(selectors.join(', '), 'is-animating-follow');
    state.followAnimTimer = setTimeout(() => {
      if (state.recentlyAnimatedFollowUid === targetUid) {
        state.recentlyAnimatedFollowUid = null;
      }
      document.querySelectorAll('.is-animating-follow').forEach(b => b.classList.remove('is-animating-follow'));
    }, 540);
  }

  function triggerFavWordAnimation(wordId) {
    state.recentlyAnimatedFavWordId = wordId || null;
    if (state.favAnimTimer) clearTimeout(state.favAnimTimer);
    if (el.btnFavTarget) {
      restartAnimClass(el.btnFavTarget, 'is-animating-save');
    }
    if (wordId) {
      applyPulseToButtons(`[data-browse-fav-id="${wordId}"]`, 'is-animating-save');
    }
    state.favAnimTimer = setTimeout(() => {
      if (state.recentlyAnimatedFavWordId === wordId) {
        state.recentlyAnimatedFavWordId = null;
      }
      el.btnFavTarget?.classList.remove('is-animating-save');
      document.querySelectorAll('.btn-browse-fav.is-animating-save').forEach(b => b.classList.remove('is-animating-save'));
    }, 560);
  }

  const overlayCloseTimers = new WeakMap();

  function isOverlayVisible(node) {
    return Boolean(node && !node.classList.contains('hidden') && !node.classList.contains('is-closing'));
  }

  function showOverlay(node, options = {}) {
    if (!node) return;
    const wasVisible = isOverlayVisible(node);
    const prevTimer = overlayCloseTimers.get(node);
    if (prevTimer) {
      clearTimeout(prevTimer);
      overlayCloseTimers.delete(node);
    }
    node.classList.remove('is-closing');
    node.classList.remove('hidden');
    const shouldRecord = options.recordHistory !== false && node.id && node.id !== 'welcome-noel-modal';
    if (shouldRecord && !wasVisible) {
      pushNavHistory({ type: 'overlay', id: node.id });
    }
  }

  function animateHideOverlay(node, onDone, durationMs = 155, options = {}) {
    if (!node) {
      if (onDone) onDone();
      return;
    }
    const isManualClose = !options.fromPopState;
    if (isManualClose && node.id && node.id !== 'welcome-noel-modal') {
      popOverlayFromHistoryIfTop(node.id);
    }
    if (node.classList.contains('hidden')) {
      node.classList.remove('is-closing');
      if (onDone) onDone();
      return;
    }
    if (isMotionReduced()) {
      node.classList.remove('is-closing');
      node.classList.add('hidden');
      if (onDone) onDone();
      return;
    }
    const prevTimer = overlayCloseTimers.get(node);
    if (prevTimer) clearTimeout(prevTimer);
    node.classList.add('is-closing');
    const timer = setTimeout(() => {
      overlayCloseTimers.delete(node);
      node.classList.remove('is-closing');
      node.classList.add('hidden');
      if (onDone) onDone();
    }, durationMs);
    overlayCloseTimers.set(node, timer);
  }

  function openStickerPicker(target = 'thread') {
    state.stickerPickerTarget = target === 'reply' ? 'reply' : target === 'chat' ? 'chat' : 'thread';
    if (!state.stickerPickerTab) state.stickerPickerTab = 'bun';
    state.stickerSearchQuery = '';
    if (el.inputStickerSearch) el.inputStickerSearch.value = '';
    el.btnClearStickerSearch?.classList.add('hidden');
    renderStickerPickerBody();
    showOverlay(el.stickerPickerModal);
    if (el.stickerGridContainer && state.stickerPickerTab !== 'upload') {
      el.stickerGridContainer.scrollTop = 0;
    }
  }

  function closeStickerPicker() {
    animateHideOverlay(el.stickerPickerModal);
  }

  function applySelectedSticker(stk) {
    const ref = {
      id: stk.id || `stk_${Date.now()}`,
      name: stk.name || 'Nhãn dán',
      url: stk.url || stk.imageUrl
    };
    if (state.stickerPickerTarget === 'reply') {
      state.pendingReplySticker = ref;
      renderPendingReplyAttachments();
    } else if (state.stickerPickerTarget === 'chat') {
      state.pendingChatSticker = ref;
      renderPendingChatAttachments();
    } else {
      state.pendingThreadSticker = ref;
      renderPendingThreadSticker();
    }
    closeStickerPicker();
  }

  function normalizeStickerSearchText(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function setActiveStickerTabUI(tabKey) {
    el.stickerPackTabs?.querySelectorAll('.sticker-pack-tab').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-sticker-tab') === tabKey);
    });
  }

  function scrollToStickerPackSection(packKey) {
    if (!el.stickerGridContainer) return;
    const sectionEl = el.stickerGridContainer.querySelector(`[data-sticker-section="${packKey}"]`);
    if (sectionEl) {
      el.stickerGridContainer.scrollTo({
        top: Math.max(0, sectionEl.offsetTop - 2),
        behavior: 'smooth'
      });
    }
  }

  function renderStickerPickerBody() {
    if (!el.stickerPickerModal) return;
    const activeTab = state.stickerPickerTab || 'bun';
    setActiveStickerTabUI(activeTab);

    if (activeTab === 'upload') {
      el.stickerGridContainer?.classList.add('hidden');
      el.stickerUploadPanel?.classList.remove('hidden');

      if (el.stickerUploadPreviewBox) {
        el.stickerUploadPreviewBox.innerHTML = state.pendingUploadStickerUrl
          ? `<img src="${escapeHTML(state.pendingUploadStickerUrl)}" alt="Xem trước nhãn dán" />`
          : '<span style="font-size:0.68rem;color:var(--text-muted);">Ảnh</span>';
      }

      if (el.stickerMyStatusList) {
        const myUid = state.currentUser?.id || '';
        const myStickers = myUid ? state.stickers.filter(s => s.creatorUid === myUid) : [];
        if (!state.currentUser) {
          el.stickerMyStatusList.innerHTML = '<p class="empty-list-notice" style="padding:8px 0;">Vui lòng đăng nhập để tải nhãn dán lên kho.</p>';
        } else if (myStickers.length === 0) {
          el.stickerMyStatusList.innerHTML = '<p class="empty-list-notice" style="padding:8px 0;">Bạn chưa gửi nhãn dán nào.</p>';
        } else {
          el.stickerMyStatusList.innerHTML = '';
          myStickers.forEach(s => {
            const stLabel = s.status === 'approved' ? 'Đã duyệt' : s.status === 'rejected' ? 'Từ chối' : 'Chờ duyệt';
            const stCls = s.status === 'approved' ? 'is-approved' : s.status === 'rejected' ? 'is-rejected' : 'is-pending';
            const row = document.createElement('div');
            row.className = 'sticker-my-status-row';
            row.innerHTML = `
              <div class="sticker-my-status-left">
                <img src="${escapeHTML(s.imageUrl)}" alt="${escapeHTML(s.name)}" />
                <span><strong>${escapeHTML(s.name)}</strong>${s.status === 'rejected' && s.rejectReason ? `<br><small style="color:var(--danger);">${escapeHTML(s.rejectReason)}</small>` : ''}</span>
              </div>
              <span class="word-status-pill ${stCls}">${stLabel}</span>
            `;
            el.stickerMyStatusList.appendChild(row);
          });
        }
      }
      return;
    }

    el.stickerUploadPanel?.classList.add('hidden');
    el.stickerGridContainer?.classList.remove('hidden');
    if (!el.stickerGridContainer) return;

    const approvedCloud = state.stickers.filter(s => s.status === 'approved');
    const systemPackKeys = new Set(SYSTEM_STICKER_PACKS.map(p => p.key));
    const q = normalizeStickerSearchText(state.stickerSearchQuery);

    const sections = SYSTEM_STICKER_PACKS.map(pack => {
      const items = [
        ...SYSTEM_BUILTIN_STICKERS.filter(s => s.category === pack.key).map(s => ({ id: s.id, name: s.name, imageUrl: s.url })),
        ...approvedCloud.filter(s => s.category === pack.key).map(s => ({ id: s.id, name: s.name, imageUrl: s.imageUrl }))
      ];
      return { key: pack.key, label: pack.label, items };
    });

    const communityItems = approvedCloud
      .filter(s => !systemPackKeys.has(s.category))
      .map(s => ({ id: s.id, name: s.name, imageUrl: s.imageUrl }));
    sections.push({ key: 'community', label: 'Cộng đồng', items: communityItems });

    el.stickerGridContainer.innerHTML = '';
    let renderedCount = 0;

    sections.forEach(sec => {
      const filteredItems = q
        ? sec.items.filter(item =>
            normalizeStickerSearchText(item.name).includes(q) ||
            normalizeStickerSearchText(sec.label).includes(q)
          )
        : sec.items;

      if (filteredItems.length === 0) return;
      renderedCount += filteredItems.length;

      const groupEl = document.createElement('div');
      groupEl.className = 'sticker-section-group';
      groupEl.setAttribute('data-sticker-section', sec.key);

      const titleEl = document.createElement('h4');
      titleEl.className = 'sticker-section-title';
      titleEl.textContent = sec.label;
      groupEl.appendChild(titleEl);

      const gridEl = document.createElement('div');
      gridEl.className = 'sticker-section-grid';

      filteredItems.forEach(item => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'sticker-tile';
        tile.title = item.name;
        tile.setAttribute('aria-label', item.name);
        tile.innerHTML = `<img class="sticker-tile-img" src="${escapeHTML(item.imageUrl)}" alt="${escapeHTML(item.name)}" loading="lazy" />`;
        tile.addEventListener('click', () => applySelectedSticker(item));
        gridEl.appendChild(tile);
      });

      groupEl.appendChild(gridEl);
      el.stickerGridContainer.appendChild(groupEl);
    });

    if (renderedCount === 0) {
      el.stickerGridContainer.innerHTML = q
        ? '<p class="empty-list-notice" style="padding:28px 12px;">Không tìm thấy nhãn dán phù hợp với từ khóa.</p>'
        : '<p class="empty-list-notice" style="padding:28px 12px;">Chưa có nhãn dán nào khả dụng.</p>';
    }
  }

  async function handleSubmitUserSticker() {
    if (!state.currentUser) {
      closeStickerPicker();
      showToast('Vui lòng đăng nhập tài khoản để tải nhãn dán!');
      switchTab('tab-account');
      return;
    }
    const name = cleanString(el.inputUserStickerName?.value);
    if (!name) {
      showToast('Vui lòng nhập tên nhãn dán.', true);
      return;
    }
    if (!state.pendingUploadStickerUrl) {
      showToast('Vui lòng chọn file ảnh hoặc GIF cho nhãn dán.', true);
      return;
    }
    const btn = el.btnSubmitUserSticker;
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Đang gửi...';
    }
    try {
      const res = await submitStickerInCloud(state.currentUser, {
        name,
        category: state.currentUser.role === 'admin' ? 'noel' : 'community',
        imageUrl: state.pendingUploadStickerUrl
      });
      state.pendingUploadStickerUrl = '';
      if (el.inputUserStickerName) el.inputUserStickerName.value = '';
      renderStickerPickerBody();
      if (res.status === 'approved') {
        showToast(`Đã thêm nhãn dán "${name}" lên kho!`);
      } else {
        showToast(`Đã gửi nhãn dán "${name}" chờ Quản trị viên duyệt!`);
      }
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể gửi nhãn dán.'), true);
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Gửi duyệt';
      }
    }
  }

  const WELCOME_SNOOZE_KEY = 'jraifast_welcome_4_7_2_snooze_until';
  let welcomeAudioUnlockCleanup = null;
  let welcomeAudioStateBound = false;

  function syncWelcomeAudioButton() {
    const audio = el.noelBgmAudio;
    const isPlaying = Boolean(audio && !audio.paused && !audio.ended && !audio.muted);
    const keepOnClose = Boolean(state.appSettings?.keepAudioOnClose);
    if (el.btnWelcomeAudioStopClose) {
      el.btnWelcomeAudioStopClose.classList.toggle('active', !keepOnClose);
      el.btnWelcomeAudioStopClose.setAttribute('aria-pressed', String(!keepOnClose));
    }
    if (el.btnWelcomeAudioKeepClose) {
      el.btnWelcomeAudioKeepClose.classList.toggle('active', keepOnClose);
      el.btnWelcomeAudioKeepClose.setAttribute('aria-pressed', String(keepOnClose));
    }
    if (el.btnSettingsStopBgm) {
      el.btnSettingsStopBgm.classList.toggle('hidden', !isPlaying);
    }
  }

  function bindWelcomeAudioEvents() {
    const audio = el.noelBgmAudio;
    if (!audio || welcomeAudioStateBound) return;
    welcomeAudioStateBound = true;
    audio.addEventListener('play', syncWelcomeAudioButton);
    audio.addEventListener('pause', syncWelcomeAudioButton);
    audio.addEventListener('ended', syncWelcomeAudioButton);
    audio.addEventListener('volumechange', syncWelcomeAudioButton);
  }

  function setWelcomeCloseAudioMode(keepOnClose) {
    if (!state.appSettings) {
      state.appSettings = loadAppSettings();
    }
    state.appSettings.keepAudioOnClose = Boolean(keepOnClose);
    saveAppSettings();
    syncWelcomeAudioButton();

    const audio = el.noelBgmAudio;
    if (!audio) return;
    bindWelcomeAudioEvents();
    if (state.appSettings.welcomeAudio !== false && (audio.paused || audio.muted)) {
      audio.volume = 0.85;
      audio.muted = false;
      audio.play().then(() => {
        if (welcomeAudioUnlockCleanup) {
          welcomeAudioUnlockCleanup();
          welcomeAudioUnlockCleanup = null;
        }
        syncWelcomeAudioButton();
      }).catch(() => {
        syncWelcomeAudioButton();
      });
    }
  }

  function stopWelcomeAudio() {
    if (welcomeAudioUnlockCleanup) {
      welcomeAudioUnlockCleanup();
      welcomeAudioUnlockCleanup = null;
    }
    const audio = el.noelBgmAudio;
    if (!audio) return;
    try {
      audio.pause();
      audio.muted = false;
      audio.currentTime = 0;
    } catch {}
    syncWelcomeAudioButton();
  }

  function startWelcomeAudio(forcePlay = false) {
    const audio = el.noelBgmAudio;
    if (!audio || !state.welcomePopupOpen) return;
    if (!forcePlay && state.appSettings && state.appSettings.welcomeAudio === false) {
      stopWelcomeAudio();
      return;
    }
    bindWelcomeAudioEvents();
    audio.volume = 0.85;
    audio.muted = false;
    syncWelcomeAudioButton();

    const attachUnlock = () => {
      if (!state.welcomePopupOpen || welcomeAudioUnlockCleanup) return;
      const onUnlock = (e) => {
        if (!state.welcomePopupOpen) {
          if (!state.appSettings?.keepAudioOnClose) stopWelcomeAudio();
          return;
        }
        const target = e.target;
        if (target && typeof target.closest === 'function') {
          if (target.closest('#btn-welcome-close, #btn-welcome-close-x, #btn-welcome-snooze-24h, #btn-welcome-audio-stop-close, #btn-welcome-audio-keep-close')) {
            return;
          }
        }
        if (target === el.welcomeNoelModal) {
          return;
        }
        audio.volume = 0.85;
        audio.muted = false;
        audio.play().then(() => {
          if (welcomeAudioUnlockCleanup) {
            welcomeAudioUnlockCleanup();
            welcomeAudioUnlockCleanup = null;
          }
          syncWelcomeAudioButton();
        }).catch(() => {
          syncWelcomeAudioButton();
        });
      };

      document.addEventListener('touchend', onUnlock, { passive: true, capture: true });
      document.addEventListener('pointerup', onUnlock, { passive: true, capture: true });
      document.addEventListener('click', onUnlock, { passive: true, capture: true });
      document.addEventListener('keydown', onUnlock, { passive: true, capture: true });

      welcomeAudioUnlockCleanup = () => {
        document.removeEventListener('touchend', onUnlock, { capture: true });
        document.removeEventListener('pointerup', onUnlock, { capture: true });
        document.removeEventListener('click', onUnlock, { capture: true });
        document.removeEventListener('keydown', onUnlock, { capture: true });
      };
    };

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => {
          if (!state.welcomePopupOpen && !state.appSettings?.keepAudioOnClose) {
            stopWelcomeAudio();
            return;
          }
          syncWelcomeAudioButton();
        }).catch(() => {
          // Warm up buffered playback silently while waiting for first screen tap
          try {
            audio.muted = true;
            audio.play().catch(() => {});
          } catch {}
          syncWelcomeAudioButton();
          attachUnlock();
        });
      } else {
        syncWelcomeAudioButton();
      }
    } catch {
      syncWelcomeAudioButton();
      attachUnlock();
    }
  }

  function initWelcomePopup() {
    if (!el.welcomeNoelModal) return;
    bindWelcomeAudioEvents();
    syncWelcomeAudioButton();
    try {
      const snoozeUntil = Number(localStorage.getItem(WELCOME_SNOOZE_KEY) || 0);
      if (Number.isFinite(snoozeUntil) && snoozeUntil > Date.now()) {
        state.welcomePopupOpen = false;
        stopWelcomeAudio();
        return;
      }
    } catch {}
    state.welcomePopupOpen = true;
    showOverlay(el.welcomeNoelModal, { recordHistory: false });
    startWelcomeAudio(false);
  }

  function reopenWelcomePopupFromSettings() {
    if (!el.welcomeNoelModal) return;
    closeSettingsModal();
    state.welcomePopupOpen = true;
    syncWelcomeAudioButton();
    showOverlay(el.welcomeNoelModal, { recordHistory: false });
    startWelcomeAudio(true);
  }

  function closeWelcomePopup(snooze24h = false) {
    state.welcomePopupOpen = false;
    if (welcomeAudioUnlockCleanup) {
      welcomeAudioUnlockCleanup();
      welcomeAudioUnlockCleanup = null;
    }

    if (state.appSettings?.keepAudioOnClose) {
      const audio = el.noelBgmAudio;
      if (audio && state.appSettings.welcomeAudio !== false) {
        bindWelcomeAudioEvents();
        if (audio.paused || audio.muted) {
          audio.volume = 0.85;
          audio.muted = false;
          audio.play().catch(() => {});
        }
      }
      syncWelcomeAudioButton();
    } else {
      stopWelcomeAudio();
    }

    if (snooze24h) {
      try {
        localStorage.setItem(WELCOME_SNOOZE_KEY, String(Date.now() + 24 * 60 * 60 * 1000));
      } catch {}
    }
    animateHideOverlay(el.welcomeNoelModal, null, 150, { fromPopState: true });
  }

  function renderPendingThreadMedia() {
    if (!el.threadsMediaPreview) return;
    if (state.pendingThreadMedia.length === 0) {
      el.threadsMediaPreview.innerHTML = '';
      el.threadsMediaPreview.classList.add('hidden');
      return;
    }

    el.threadsMediaPreview.classList.remove('hidden');
    el.threadsMediaPreview.innerHTML = '';

    state.pendingThreadMedia.forEach(item => {
      const box = document.createElement('div');
      box.className = 'composer-media-thumb';
      if (item.type === 'video') {
        box.innerHTML = `
          <video src="${escapeHTML(item.previewUrl)}" muted playsinline preload="metadata"></video>
          <span class="composer-media-badge">VIDEO</span>
          <button type="button" class="composer-media-remove" aria-label="Gỡ video" title="Gỡ">×</button>
        `;
      } else {
        box.innerHTML = `
          <img src="${escapeHTML(item.previewUrl)}" alt="Ảnh xem trước" />
          <button type="button" class="composer-media-remove" aria-label="Gỡ ảnh" title="Gỡ">×</button>
        `;
      }
      box.querySelector('.composer-media-remove')?.addEventListener('click', () => {
        removePendingThreadMedia(item.id);
      });
      el.threadsMediaPreview.appendChild(box);
    });
  }

  function removePendingThreadMedia(itemId) {
    const target = state.pendingThreadMedia.find(m => m.id === itemId);
    if (target && target.previewUrl) {
      try { URL.revokeObjectURL(target.previewUrl); } catch {}
    }
    state.pendingThreadMedia = state.pendingThreadMedia.filter(m => m.id !== itemId);
    renderPendingThreadMedia();
  }

  function clearPendingThreadMedia() {
    state.pendingThreadMedia.forEach(m => {
      if (m.previewUrl) {
        try { URL.revokeObjectURL(m.previewUrl); } catch {}
      }
    });
    state.pendingThreadMedia = [];
    renderPendingThreadMedia();
  }

  function handleSelectThreadImages(fileList) {
    const files = Array.from(fileList || []).filter(f => f && f.type.startsWith('image/'));
    if (files.length === 0) return;
    const remainingSlots = 4 - state.pendingThreadMedia.length;
    if (remainingSlots <= 0) {
      showToast('Mỗi bài viết chỉ đính kèm tối đa 4 ảnh/video.', true);
      return;
    }
    if (files.length > remainingSlots) {
      showToast(`Chỉ thêm được ${remainingSlots} tệp nữa (tối đa 4 tệp/bài).`);
    }
    files.slice(0, remainingSlots).forEach(file => {
      state.pendingThreadMedia.push({
        id: `med_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: 'image',
        file,
        previewUrl: URL.createObjectURL(file)
      });
    });
    renderPendingThreadMedia();
  }

  function handleSelectThreadVideo(fileList) {
    const file = Array.from(fileList || []).find(f => f && f.type.startsWith('video/'));
    if (!file) return;
    if (file.size > 60 * 1024 * 1024) {
      showToast('Video tối đa 60MB. Vui lòng chọn video ngắn hơn.', true);
      return;
    }
    if (state.pendingThreadMedia.length >= 4) {
      showToast('Mỗi bài viết chỉ đính kèm tối đa 4 ảnh/video.', true);
      return;
    }
    state.pendingThreadMedia.push({
      id: `vid_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: 'video',
      file,
      previewUrl: URL.createObjectURL(file)
    });
    renderPendingThreadMedia();
  }

  async function handleCreateThread() {
    if (state.isPublishingThread) return;
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để đăng bài thảo luận!');
      switchTab('tab-account');
      return;
    }

    const text = cleanString(el.threadsInputText?.value);
    const tag = el.threadsComposerTag?.value || 'hỏi-đáp';
    const hasMedia = state.pendingThreadMedia.length > 0;
    const pendingSticker = state.pendingThreadSticker;
    const hasSticker = Boolean(pendingSticker && (pendingSticker.url || pendingSticker.imageUrl));

    if (!text && !hasMedia && !hasSticker) {
      showToast('Vui lòng nhập nội dung, chọn nhãn dán hoặc ảnh/video để đăng bài.');
      return;
    }

    if (text.length > 500) {
      showToast('Nội dung tối đa 500 ký tự.');
      return;
    }

    state.isPublishingThread = true;
    const btnPost = el.btnPostThread;
    const prevHtml = btnPost ? btnPost.innerHTML : '';
    const isAdminUser = state.currentUser.role === 'admin';
    if (btnPost) {
      btnPost.disabled = true;
      btnPost.textContent = hasMedia ? 'Đang tải & kiểm tra...' : 'Đang kiểm tra...';
    }

    try {
      const uploadPromise = hasMedia
        ? uploadThreadMediaFiles(
            state.currentUser.id,
            state.pendingThreadMedia.map(m => ({ type: m.type, file: m.file }))
          )
        : Promise.resolve([]);

      const moderationPromise = isAdminUser
        ? Promise.resolve({ flagged: false, reason: '', category: 'ok' })
        : (async () => {
            const imgFiles = state.pendingThreadMedia.filter(m => m.type === 'image').slice(0, 3);
            const vidFiles = state.pendingThreadMedia.filter(m => m.type === 'video').slice(0, 1);
            const [imgPreviews, vidFramesNested] = await Promise.all([
              Promise.all(imgFiles.map(m => compressThreadImageToDataUrl(m.file, 512, 95000).catch(() => ''))),
              Promise.all(vidFiles.map(m => extractVideoPreviewFrames(m.file, 2).catch(() => [])))
            ]);
            return moderatePostContent({
              text,
              images: imgPreviews.filter(Boolean),
              videoFrames: vidFramesNested.flat().slice(0, 3)
            });
          })();

      const [uploadedMedia, modResult] = await Promise.all([uploadPromise, moderationPromise]);
      const moderationPayload = (!isAdminUser && modResult?.flagged)
        ? {
            status: 'pending_review',
            reason: modResult.reason || 'Nội dung cần Quản trị viên kiểm duyệt trước khi hiển thị công khai.'
          }
        : { status: 'approved' };

      const newThreadId = await createThreadInCloud(
        state.currentUser,
        tag,
        text,
        uploadedMedia,
        moderationPayload,
        hasSticker ? pendingSticker : null
      );
      if (el.threadsInputText) el.threadsInputText.value = '';
      if (el.threadsCharCount) el.threadsCharCount.textContent = '0/500';
      clearPendingThreadMedia();
      clearPendingThreadSticker();

      if (moderationPayload.status === 'pending_review') {
        showToast('Bài viết đang chờ Quản trị viên kiểm duyệt trước khi hiển thị công khai.');
      } else {
        showToast('Đã đăng bài viết mới lên cộng đồng!');
        const followerUids = state.followEdges
          .filter(e => e.targetUid === state.currentUser.id)
          .map(e => e.followerUid);
        if (followerUids.length > 0 && newThreadId) {
          const preview = text || (hasSticker ? '[Nhãn dán]' : '[Ảnh / Video]');
          notifyFollowersNewPostInCloud(
            state.currentUser.id,
            state.currentUser.name,
            newThreadId,
            preview,
            followerUids
          ).catch(() => {});
        }
      }
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể đăng bài viết. Vui lòng thử lại.'), true);
    } finally {
      state.isPublishingThread = false;
      if (btnPost) {
        btnPost.disabled = false;
        btnPost.innerHTML = prevHtml;
      }
    }
  }

  function patchThreadLikeSaveUI(threadId) {
    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;
    const uid = state.currentUser?.id || '';
    const isLiked = Boolean(uid && Array.isArray(thread.likes) && thread.likes.includes(uid));
    const likesCount = Array.isArray(thread.likes) ? thread.likes.length : 0;
    const isSaved = state.savedThreadIds.includes(threadId);
    const repliesCount = Array.isArray(thread.replies) ? thread.replies.length : 0;

    const patchScope = (container, isDetail) => {
      if (!container) return;
      const likeBtn = container.querySelector('.btn-like-action');
      if (likeBtn) {
        likeBtn.classList.toggle('liked', isLiked);
        const svg = likeBtn.querySelector('svg');
        if (svg) {
          svg.setAttribute('fill', isLiked ? '#ef4444' : 'none');
          svg.setAttribute('stroke', isLiked ? '#ef4444' : 'currentColor');
        }
        const cnt = likeBtn.querySelector('.action-count');
        if (cnt) cnt.textContent = String(likesCount);
      }

      const saveBtn = container.querySelector('.btn-save-action');
      if (saveBtn) {
        saveBtn.classList.toggle('saved', isSaved);
        saveBtn.setAttribute('aria-label', isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết');
        saveBtn.setAttribute('title', isSaved ? 'Bỏ lưu' : 'Lưu bài viết');
        const svg = saveBtn.querySelector('svg');
        if (svg) {
          svg.setAttribute('fill', isSaved ? 'currentColor' : 'none');
        }
        if (isDetail) {
          const lbl = saveBtn.querySelector('.action-count');
          if (lbl) lbl.textContent = isSaved ? 'Đã lưu' : 'Lưu';
        }
      }

      const replyBtn = container.querySelector('.btn-reply-action .action-count, .btn-focus-reply .action-count');
      if (replyBtn) {
        replyBtn.textContent = String(repliesCount);
      }
      if (isDetail) {
        const sumEl = container.querySelector('.thread-activity-summary');
        if (sumEl) {
          sumEl.textContent = `${likesCount} lượt thích · ${repliesCount} bình luận`;
        }
      }
    };

    patchScope(document.getElementById(`thread-card-${threadId}`), false);
    if (state.activeDetailThreadId === threadId && el.threadDetailParent) {
      patchScope(el.threadDetailParent, true);
    }
  }

  async function toggleLikeThread(threadId) {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để thả tim bài viết!');
      closeThreadDetailPage();
      switchTab('tab-account');
      return;
    }

    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    const uid = state.currentUser.id;
    const prevLikes = Array.isArray(thread.likes) ? [...thread.likes] : [];
    const wasLiked = prevLikes.includes(uid);
    thread.likes = wasLiked ? prevLikes.filter(id => id !== uid) : [...prevLikes, uid];
    thread.likesCount = thread.likes.length;

    patchThreadLikeSaveUI(threadId);
    triggerLikeAnimation(threadId);
    updateFeedDrawerCounts();

    try {
      await toggleLikeInCloud({ ...thread, likes: prevLikes }, uid);
      const targetAuthorUid = thread.authorUid || thread.authorId || '';
      if (!wasLiked && targetAuthorUid && targetAuthorUid !== uid) {
        upsertActivityNotificationInCloud({
          recipientUid: targetAuthorUid,
          senderUid: uid,
          senderName: state.currentUser.name,
          type: 'like_post',
          threadId: thread.id,
          previewText: thread.content || '[Bài viết đính kèm]'
        }).catch(() => {});
      }
    } catch (err) {
      thread.likes = prevLikes;
      thread.likesCount = prevLikes.length;
      patchThreadLikeSaveUI(threadId);
      updateFeedDrawerCounts();
      console.error(err);
      showToast('Không thể cập nhật lượt thích.', true);
    }
  }

  async function toggleSaveThread(threadId) {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để lưu bài viết!');
      closeThreadDetailPage();
      switchTab('tab-account');
      return;
    }
    const prevSaved = [...state.savedThreadIds];
    const isSaved = prevSaved.includes(threadId);
    state.savedThreadIds = isSaved
      ? prevSaved.filter(id => id !== threadId)
      : [threadId, ...prevSaved];

    patchThreadLikeSaveUI(threadId);
    triggerSaveAnimation(threadId);
    updateFeedDrawerCounts();

    try {
      const added = await toggleSavedThreadInCloud(state.currentUser.id, threadId, isSaved);
      showToast(added ? 'Đã lưu bài viết vào danh sách đã lưu.' : 'Đã bỏ lưu bài viết.');
    } catch (err) {
      state.savedThreadIds = prevSaved;
      patchThreadLikeSaveUI(threadId);
      updateFeedDrawerCounts();
      console.error(err);
      showToast('Không thể cập nhật bài viết đã lưu.', true);
    }
  }

  async function toggleFollowTargetUid(targetUid) {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để theo dõi thành viên!');
      closeThreadLikesModal();
      closeFollowingAccountsModal();
      closeThreadDetailPage();
      closeUserProfileModal();
      switchTab('tab-account');
      return;
    }
    if (!targetUid || targetUid === state.currentUser.id) return;
    const isFollowing = state.followEdges.some(
      e => e.followerUid === state.currentUser.id && e.targetUid === targetUid
    );
    triggerFollowAnimation(targetUid);
    try {
      await toggleFollowInCloud(state.currentUser.id, targetUid, isFollowing);
      if (!isFollowing) {
        upsertActivityNotificationInCloud({
          recipientUid: targetUid,
          senderUid: state.currentUser.id,
          senderName: state.currentUser.name,
          type: 'follow_user',
          previewText: 'đã bắt đầu theo dõi bạn'
        }).catch(() => {});
      }
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật theo dõi.', true);
    }
  }

  // Admin Pin / Unpin Post
  async function togglePinThread(threadId) {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới có quyền ghim bài!', true);
      return;
    }

    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    try {
      await togglePinThreadInCloud(threadId, !thread.isPinned);
      showToast(!thread.isPinned ? 'Đã ghim bài viết lên đầu trang!' : 'Đã bỏ ghim bài viết.');
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật trạng thái ghim.', true);
    }
  }

  // Delete Post (Admin deletes any, user deletes own)
  async function deleteThread(threadId) {
    const thread = state.threads.find(t => t.id === threadId);
    if (!thread) return;

    const isAuthor = state.currentUser && (state.currentUser.id === thread.authorId || state.currentUser.id === thread.authorUid);
    const isAdmin = state.currentUser && state.currentUser.role === 'admin';

    if (!isAuthor && !isAdmin) {
      showToast('Bạn không có quyền xóa bài viết này!', true);
      return;
    }

    if (confirm('Xác nhận xóa bài thảo luận này?')) {
      try {
        await deleteThreadInCloud(threadId);
        if (state.activeDetailThreadId === threadId) {
          closeThreadDetailPage();
        }
        showToast('Đã xóa bài viết.');
      } catch (err) {
        console.error(err);
        showToast('Không thể xóa bài viết.', true);
      }
    }
  }

  function syncDetailPageBodyLock() {
    const anyFullPageOpen =
      isOverlayVisible(el.threadDetailPage) ||
      isOverlayVisible(el.messagesPage) ||
      isOverlayVisible(el.communitySearchPage);
    document.body.classList.toggle('detail-page-open', Boolean(anyFullPageOpen));
  }

  // ==========================================================================
  // TRANG CHI TIẾT BÀI VIẾT & BÌNH LUẬN
  // ==========================================================================
  function openThreadDetailPage(threadId, focusReplyInput = false) {
    const thread = state.threads.find(t => t.id === threadId);
    if (!thread || !canViewThread(thread)) return;

    state.activeDetailThreadId = threadId;
    state.editingReplyId = null;
    state.editingThreadId = null;
    clearPendingReplyAttachments();
    renderThreadDetailPage();

    if (el.threadDetailPage) {
      showOverlay(el.threadDetailPage);
      syncDetailPageBodyLock();
    }
    if (el.detailReplyAvatar) {
      el.detailReplyAvatar.innerHTML = renderUserAvatarHtml(state.currentUser, 32);
    }
    if (el.replyInputText) {
      el.replyInputText.value = '';
      if (focusReplyInput) {
        setTimeout(() => el.replyInputText?.focus(), 140);
      }
    }
  }

  function closeThreadDetailPage() {
    state.activeDetailThreadId = null;
    state.editingReplyId = null;
    state.editingThreadId = null;
    clearPendingReplyAttachments();
    animateHideOverlay(el.threadDetailPage, () => {
      syncDetailPageBodyLock();
    }, 185);
  }

  function renderThreadDetailPage() {
    if (!state.activeDetailThreadId) return;
    const thread = state.threads.find(t => t.id === state.activeDetailThreadId);
    if (!thread || !canViewThread(thread)) {
      closeThreadDetailPage();
      return;
    }

    const currentUserId = state.currentUser ? state.currentUser.id : null;
    const isCurrentUserAdmin = Boolean(state.currentUser && state.currentUser.role === 'admin');
    const parentAuthor = state.users.find(u => u.id === thread.authorId || u.id === thread.authorUid || u.name === thread.authorName);
    const parentAuthorId = thread.authorUid || thread.authorId || (parentAuthor ? parentAuthor.id : '');
    const parentDisplayName = parentAuthor ? parentAuthor.name : thread.authorName;
    const parentNameAttrs = getStyledNameAttrs(parentAuthor);
    const parentBadges = getUserBadges(parentAuthor, false, getUserBadgeStats(parentAuthorId), state.systemOverrides)
      .map(b => renderBadgeSymbolHtml(b, 'sm'))
      .join('');

    const isLiked = Array.isArray(thread.likes) && currentUserId ? thread.likes.includes(currentUserId) : false;
    const isSaved = state.savedThreadIds.includes(thread.id);
    const likesCount = Array.isArray(thread.likes) ? thread.likes.length : 0;
    const replies = Array.isArray(thread.replies) ? thread.replies : [];
    const repliesCount = replies.length;
    const isAuthor = Boolean(currentUserId && (currentUserId === thread.authorId || currentUserId === thread.authorUid));
    const isFollowingAuthor = Boolean(
      currentUserId &&
      parentAuthorId &&
      state.followEdges.some(e => e.followerUid === currentUserId && e.targetUid === parentAuthorId)
    );
    const isEditingPost = Boolean((isAuthor || isCurrentUserAdmin) && state.editingThreadId === thread.id);
    const modStatus = thread.moderationStatus || 'approved';
    const modBannerHtml = modStatus === 'pending_review'
      ? `<div class="thread-moderation-banner"><span>Bài viết đang được ẩn để Quản trị viên kiểm duyệt trước khi hiển thị công khai.${thread.moderationReason ? ` (${escapeHTML(thread.moderationReason)})` : ''}</span></div>`
      : modStatus === 'rejected'
        ? `<div class="thread-moderation-banner is-rejected"><span>Bài viết đã bị ẩn bởi Quản trị viên.${thread.moderationReason ? ` Lý do: ${escapeHTML(thread.moderationReason)}` : ''}</span></div>`
        : '';

    if (el.detailThreadReplyBadge) {
      el.detailThreadReplyBadge.textContent = `${repliesCount} bình luận`;
    }
    if (el.detailThreadTag) {
      el.detailThreadTag.textContent = `#${thread.tag || 'thảo-luận'}`;
    }
    if (el.detailRepliesCount) {
      el.detailRepliesCount.textContent = String(repliesCount);
    }
    if (el.replyInputText) {
      el.replyInputText.placeholder = `Trả lời ${parentDisplayName}...`;
    }

    el.btnSortRepliesTop?.classList.toggle('active', state.detailReplySort === 'top');
    el.btnSortRepliesNewest?.classList.toggle('active', state.detailReplySort === 'newest');

    if (el.threadDetailParent) {
      const detailStructSig = JSON.stringify([
        thread.id,
        thread.content || '',
        thread.tag || '',
        Boolean(thread.isPinned),
        modStatus,
        thread.moderationReason || '',
        isEditingPost,
        parentDisplayName,
        parentAuthor?.avatarUrl || '',
        parentAuthor?.nameFont || '',
        parentAuthor?.nameColor || '',
        parentAuthor?.nameGradientFrom || '',
        parentAuthor?.nameGradientTo || '',
        Array.isArray(thread.media) ? thread.media.map(m => `${m.type}:${m.url}`) : [],
        thread.sticker?.url || '',
        parentBadges.length
      ]);

      const sameParentCard =
        el.threadDetailParent.dataset.threadId === thread.id &&
        el.threadDetailParent.dataset.renderSig === detailStructSig &&
        Boolean(el.threadDetailParent.querySelector('.detail-parent-card'));

      if (sameParentCard) {
        patchThreadLikeSaveUI(thread.id);
        const followPill = el.threadDetailParent.querySelector('[data-detail-follow-uid]');
        if (followPill) {
          followPill.classList.toggle('is-following', isFollowingAuthor);
          followPill.textContent = isFollowingAuthor ? 'Đang theo dõi' : '+ Theo dõi';
        }
      } else {
        const pinTagHtml = thread.isPinned
          ? `<span class="pinned-tag">${getPinSvg(11)}<span>Đã ghim</span></span>`
          : '';

        el.threadDetailParent.dataset.threadId = thread.id;
        el.threadDetailParent.dataset.renderSig = detailStructSig;
        el.threadDetailParent.innerHTML = `
          <div class="detail-parent-card">
            <div class="thread-card-top">
              <div class="thread-avatar-circle" data-user-id="${escapeHTML(parentAuthorId)}" title="Bấm xem hồ sơ ${escapeHTML(parentDisplayName)}">
                ${renderUserAvatarHtml(parentAuthor, 40)}
              </div>
              <div class="thread-header-meta">
                <div class="thread-author-line">
                  <span class="thread-user-name ${parentNameAttrs.className}"${parentNameAttrs.styleAttr} data-user-id="${escapeHTML(parentAuthorId)}">${renderStyledNameHtml(parentDisplayName, parentAuthor)}</span>
                  ${parentBadges}
                </div>
                <span class="thread-pub-time">${formatRelativeTime(thread.createdAt)}</span>
              </div>
              <div class="thread-top-right">
                ${pinTagHtml}
                ${!isAuthor && parentAuthorId ? `
                  <button type="button" class="detail-follow-pill ${isFollowingAuthor ? 'is-following' : ''} ${state.recentlyAnimatedFollowUid === parentAuthorId ? 'is-animating-follow' : ''}" data-detail-follow-uid="${escapeHTML(parentAuthorId)}">
                    ${isFollowingAuthor ? 'Đang theo dõi' : '+ Theo dõi'}
                  </button>
                ` : ''}
                ${(isAuthor || isCurrentUserAdmin) ? `
                  <div class="post-menu-actions">
                    ${isCurrentUserAdmin ? `
                      <button type="button" class="btn-pin-post ${thread.isPinned ? 'active' : ''}" title="${thread.isPinned ? 'Bỏ ghim' : 'Ghim bài'}" aria-label="Ghim bài">${getPinSvg(14)}</button>
                    ` : ''}
                    <button type="button" class="btn-edit-post" title="Sửa bài viết" aria-label="Sửa bài">${getPencilSvg(13)}</button>
                    <button type="button" class="btn-delete-post" title="Xóa bài viết" aria-label="Xóa bài">${getTrashSvg(14)}</button>
                  </div>
                ` : ''}
              </div>
            </div>

            <div class="detail-parent-body">
              ${modBannerHtml}
              ${isEditingPost ? `
                <form class="reply-edit-form post-edit-form">
                  <textarea class="reply-edit-input post-edit-input" rows="3" maxlength="500">${escapeHTML(thread.content)}</textarea>
                  <div class="reply-edit-actions">
                    <button type="button" class="btn-secondary-sm btn-cancel-post-edit">Hủy</button>
                    <button type="submit" class="btn-user-action-sm promote">Lưu bài</button>
                  </div>
                </form>
              ` : (thread.content ? `<p class="detail-parent-text">${escapeHTML(thread.content)}</p>` : '')}
              ${renderThreadMediaGalleryHtml(thread.media, false)}
              ${renderStickerAttachmentHtml(thread.sticker, 'post')}
            </div>

            <div class="detail-parent-actions">
              <button type="button" class="thread-action-btn btn-like-action ${isLiked ? 'liked' : ''} ${state.recentlyAnimatedLikeThreadId === thread.id ? 'is-animating-like' : ''}" aria-label="Thích">
                ${getThreadHeartSvg(isLiked, 19)}
                <span class="action-count">${likesCount}</span>
              </button>
              <button type="button" class="thread-action-btn btn-focus-reply" aria-label="Bình luận">
                ${getThreadCommentSvg(19)}
                <span class="action-count">${repliesCount}</span>
              </button>
              <button type="button" class="thread-action-btn btn-save-action ${isSaved ? 'saved' : ''} ${state.recentlyAnimatedSaveThreadId === thread.id ? 'is-animating-save' : ''}" aria-label="${isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}">
                ${getBookmarkSvg(isSaved, 18)}
                <span class="action-count">${isSaved ? 'Đã lưu' : 'Lưu'}</span>
              </button>
            </div>

            <button type="button" class="thread-activity-trigger" id="btn-open-thread-activity">
              <span class="thread-activity-summary">${likesCount} lượt thích · ${repliesCount} bình luận</span>
              <span class="thread-activity-cta">
                <span>Xem hoạt động</span>
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2">
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </span>
            </button>
          </div>
        `;

        el.threadDetailParent.querySelector('[data-detail-follow-uid]')?.addEventListener('click', () => {
          toggleFollowTargetUid(parentAuthorId);
        });
        el.threadDetailParent.querySelector('.btn-like-action')?.addEventListener('click', throttle(() => toggleLikeThread(thread.id), 300));
        el.threadDetailParent.querySelector('.btn-save-action')?.addEventListener('click', throttle(() => toggleSaveThread(thread.id), 300));
        el.threadDetailParent.querySelector('.btn-focus-reply')?.addEventListener('click', () => {
          el.replyInputText?.focus();
        });
        el.threadDetailParent.querySelector('#btn-open-thread-activity')?.addEventListener('click', () => {
          openThreadLikesModal(thread.id);
        });
        el.threadDetailParent.querySelector('.btn-pin-post')?.addEventListener('click', () => togglePinThread(thread.id));
        el.threadDetailParent.querySelector('.btn-delete-post')?.addEventListener('click', () => deleteThread(thread.id));
        el.threadDetailParent.querySelector('.btn-edit-post')?.addEventListener('click', () => {
          state.editingThreadId = state.editingThreadId === thread.id ? null : thread.id;
          renderThreadDetailPage();
        });
        el.threadDetailParent.querySelector('.btn-cancel-post-edit')?.addEventListener('click', () => {
          state.editingThreadId = null;
          renderThreadDetailPage();
        });
        el.threadDetailParent.querySelector('.post-edit-form')?.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const input = el.threadDetailParent.querySelector('.post-edit-input');
          const nextText = cleanString(input?.value || '');
          const hasExistingAttachment =
            (Array.isArray(thread.media) && thread.media.length > 0) ||
            Boolean(thread.sticker && (thread.sticker.url || thread.sticker.imageUrl));
          if (!nextText && !hasExistingAttachment) {
            showToast('Nội dung bài viết không được để trống.', true);
            return;
          }
          try {
            let moderationArg;
            if (!isCurrentUserAdmin) {
              const inlineImgs = (Array.isArray(thread.media) ? thread.media : [])
                .filter(m => m.type === 'image' && typeof m.url === 'string' && m.url.startsWith('data:image/'))
                .map(m => m.url)
                .slice(0, 3);
              const modRes = await moderatePostContent({ text: nextText, images: inlineImgs });
              moderationArg = modRes.flagged
                ? { status: 'pending_review', reason: modRes.reason || 'Nội dung cần Quản trị viên kiểm duyệt.' }
                : { status: 'approved' };
            }
            await updateThreadInCloud(thread.id, nextText || ' ', undefined, moderationArg);
            state.editingThreadId = null;
            showToast(
              moderationArg?.status === 'pending_review'
                ? 'Bài viết sau chỉnh sửa đang chờ Quản trị viên kiểm duyệt!'
                : 'Đã cập nhật bài viết!'
            );
          } catch (err) {
            console.error(err);
            showToast(formatActionError(err, 'Không thể cập nhật bài viết.'), true);
          }
        });
        el.threadDetailParent.querySelectorAll('.thread-media-img[data-lightbox-src]').forEach(imgEl => {
          imgEl.addEventListener('click', (ev) => {
            ev.stopPropagation();
            const src = imgEl.getAttribute('data-lightbox-src');
            if (src) openMediaLightbox(src);
          });
        });
      }
    }

    renderDetailReplyList(thread, parentAuthorId);
  }

  function renderDetailReplyList(thread, parentAuthorId) {
    if (!el.threadDetailRepliesList) return;
    const repliesSig = JSON.stringify([
      thread.id,
      state.detailReplySort,
      state.editingReplyId || '',
      currentUserKeyForReplies(),
      (thread.replies || []).map(r => `${r.id}:${r.text}:${r.editedAt || 0}:${r.sticker?.url || ''}:${(r.media || []).length}`)
    ]);
    if (el.threadDetailRepliesList.dataset.repliesSig === repliesSig) {
      return;
    }
    el.threadDetailRepliesList.dataset.repliesSig = repliesSig;
    el.threadDetailRepliesList.innerHTML = '';

    function currentUserKeyForReplies() {
      return `${state.currentUser?.id || ''}:${state.currentUser?.role || ''}`;
    }

    const replies = [...(thread.replies || [])];
    if (replies.length === 0) {
      el.threadDetailRepliesList.innerHTML = `
        <p class="empty-list-notice">Chưa có bình luận nào. Hãy là người đầu tiên trả lời!</p>
      `;
      return;
    }

    if (state.detailReplySort === 'newest') {
      replies.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    } else {
      replies.sort((a, b) => Number(a.createdAt || 0) - Number(b.createdAt || 0));
    }

    replies.forEach((rep, idx) => {
      const item = document.createElement('div');
      const isLast = idx === replies.length - 1;
      item.className = `detail-reply-row ${isLast ? 'is-last' : ''}`;
      const repAuthor = state.users.find(u => u.id === rep.authorId || u.id === rep.authorUid || u.name === rep.authorName);
      const repAuthorId = rep.authorUid || rep.authorId || (repAuthor ? repAuthor.id : '');
      const repDisplayName = repAuthor ? repAuthor.name : rep.authorName;
      const repNameAttrs = getStyledNameAttrs(repAuthor);
      const repBadgesHtml = repAuthor
        ? getUserBadges(repAuthor, false, getUserBadgeStats(repAuthor.id), state.systemOverrides).map(b => renderBadgeSymbolHtml(b, 'sm')).join('')
        : (rep.authorRole === 'admin' ? renderBadgeSymbolHtml({ icon: 'crown', label: 'Quản trị viên (Admin)', color: 'gold' }, 'sm') : '');
      const isPostAuthor = Boolean(parentAuthorId && repAuthorId && repAuthorId === parentAuthorId);
      const isCanEditOrDelete = state.currentUser && (state.currentUser.role === 'admin' || state.currentUser.id === repAuthorId);
      const isEditingThis = Boolean(isCanEditOrDelete && state.editingReplyId === rep.id);
      const editedTagHtml = rep.editedAt ? '<span class="reply-edited-tag">(đã sửa)</span>' : '';

      item.innerHTML = `
        <div class="detail-reply-rail">
          <div class="user-avatar-sm" data-user-id="${escapeHTML(repAuthorId)}" title="Bấm xem hồ sơ">${renderUserAvatarHtml(repAuthor, 32)}</div>
          <span class="detail-reply-connector" aria-hidden="true"></span>
        </div>
        <div class="detail-reply-content">
          <div class="reply-header-line">
            <span class="reply-author-name ${repNameAttrs.className}"${repNameAttrs.styleAttr} data-user-id="${escapeHTML(repAuthorId)}" title="Bấm xem hồ sơ">${renderStyledNameHtml(repDisplayName, repAuthor)}</span>
            ${isPostAuthor ? '<span class="author-role-pill">Tác giả</span>' : ''}
            ${repBadgesHtml}
            <span class="reply-time">${formatRelativeTime(rep.createdAt)}</span>
            ${editedTagHtml}
            ${isCanEditOrDelete ? `
              <span class="reply-header-actions">
                <button type="button" class="btn-edit-reply" title="Sửa bình luận" aria-label="Sửa bình luận">${getPencilSvg(12)}</button>
                <button type="button" class="btn-del-reply" title="Xóa trả lời">×</button>
              </span>
            ` : ''}
          </div>
          ${isEditingThis ? `
            <form class="reply-edit-form">
              <input type="text" class="reply-edit-input" maxlength="400" value="${escapeHTML(rep.text)}" required />
              <div class="reply-edit-actions">
                <button type="button" class="btn-secondary-sm btn-cancel-reply-edit">Hủy</button>
                <button type="submit" class="btn-user-action-sm promote">Lưu</button>
              </div>
            </form>
          ` : (rep.text ? `<p class="reply-text">${escapeHTML(rep.text)}</p>` : '')}
          ${renderReplyMediaHtml(rep.media)}
          ${renderStickerAttachmentHtml(rep.sticker, 'reply')}
        </div>
      `;

      item.querySelectorAll('.reply-media-box img[data-lightbox-src]').forEach(imgEl => {
        imgEl.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const src = imgEl.getAttribute('data-lightbox-src');
          if (src) openMediaLightbox(src);
        });
      });

      if (isCanEditOrDelete) {
        item.querySelector('.btn-edit-reply')?.addEventListener('click', () => {
          state.editingReplyId = state.editingReplyId === rep.id ? null : rep.id;
          renderDetailReplyList(thread, parentAuthorId);
        });

        item.querySelector('.btn-cancel-reply-edit')?.addEventListener('click', () => {
          state.editingReplyId = null;
          renderDetailReplyList(thread, parentAuthorId);
        });

        item.querySelector('.reply-edit-form')?.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const input = item.querySelector('.reply-edit-input');
          const nextText = cleanString(input?.value || '');
          if (!nextText) {
            showToast('Nội dung bình luận không được để trống.', true);
            return;
          }
          try {
            await updateReplyInCloud(thread.id, rep.id, nextText);
            state.editingReplyId = null;
            showToast('Đã cập nhật bình luận!');
          } catch (err) {
            console.error(err);
            showToast(formatActionError(err, 'Không thể sửa bình luận.'), true);
          }
        });

        item.querySelector('.btn-del-reply')?.addEventListener('click', async () => {
          try {
            await deleteReplyInCloud(thread, rep.id);
            showToast('Đã xóa phản hồi.');
          } catch (err) {
            console.error(err);
            showToast('Không thể xóa phản hồi.', true);
          }
        });
      }

      el.threadDetailRepliesList.appendChild(item);
      if (isEditingThis) {
        item.querySelector('.reply-edit-input')?.focus();
      }
    });
  }

  async function handleAddReply(e) {
    e.preventDefault();

    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để bình luận!');
      closeThreadDetailPage();
      switchTab('tab-account');
      return;
    }

    const thread = state.threads.find(t => t.id === state.activeDetailThreadId);
    if (!thread) return;

    const text = cleanString(el.replyInputText?.value);
    const pendingMedia = state.pendingReplyMedia;
    const pendingSticker = state.pendingReplySticker;
    const hasMedia = Boolean(pendingMedia);
    const hasSticker = Boolean(pendingSticker && (pendingSticker.url || pendingSticker.imageUrl));

    if (!text && !hasMedia && !hasSticker) {
      showToast('Vui lòng nhập bình luận, chọn nhãn dán hoặc đính kèm ảnh/video.');
      return;
    }

    const sendBtn = el.formSubmitReply?.querySelector('.btn-reply-send');
    if (sendBtn) sendBtn.disabled = true;

    try {
      const isAdminUser = state.currentUser.role === 'admin';
      if (!isAdminUser && (text || hasMedia)) {
        let previewImgs = [];
        let videoFrames = [];
        if (pendingMedia?.type === 'image') {
          const preview = await compressThreadImageToDataUrl(pendingMedia.file, 512, 95000).catch(() => '');
          if (preview) previewImgs = [preview];
        } else if (pendingMedia?.type === 'video') {
          videoFrames = await extractVideoPreviewFrames(pendingMedia.file, 2).catch(() => []);
        }
        const modRes = await moderatePostContent({
          text,
          images: previewImgs,
          videoFrames: videoFrames.slice(0, 2)
        });
        if (modRes?.flagged) {
          showToast('Bình luận chứa nội dung không phù hợp và đã bị chặn.', true);
          return;
        }
      }

      let uploadedReplyMedia = [];
      if (hasMedia) {
        const mediaItem = await uploadReplyMediaFile(state.currentUser.id, {
          type: pendingMedia.type,
          file: pendingMedia.file
        });
        uploadedReplyMedia = [mediaItem];
      }

      const newReplyId = await addReplyInCloud(thread, state.currentUser, text, {
        media: uploadedReplyMedia,
        sticker: hasSticker ? pendingSticker : null
      });
      if (el.replyInputText) el.replyInputText.value = '';
      clearPendingReplyAttachments();
      showToast('Đã gửi phản hồi thành công!');

      const postAuthorUid = thread.authorUid || thread.authorId || '';
      if (postAuthorUid && postAuthorUid !== state.currentUser.id) {
        upsertActivityNotificationInCloud({
          recipientUid: postAuthorUid,
          senderUid: state.currentUser.id,
          senderName: state.currentUser.name,
          type: 'reply_post',
          threadId: thread.id,
          replyId: newReplyId || '',
          previewText: text || (hasSticker ? '[Nhãn dán]' : '[Ảnh / Video]')
        }).catch(() => {});
      }
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể gửi phản hồi.'), true);
    } finally {
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  // ==========================================================================
  // TOP-LEFT FEED DRAWER, LIKES ACTIVITY, SAVED WORDS, FOLLOWING & LIGHTBOX
  // ==========================================================================
  function isFollowingUid(followerUid, targetUid) {
    if (!followerUid || !targetUid || followerUid === targetUid) return false;
    return state.followEdges.some(e => e.followerUid === followerUid && e.targetUid === targetUid);
  }

  function isMutualFriend(uidA, uidB) {
    return isFollowingUid(uidA, uidB) && isFollowingUid(uidB, uidA);
  }

  function getMutualFriendUids(myUid) {
    if (!myUid) return [];
    const followingSet = new Set(state.followEdges.filter(e => e.followerUid === myUid).map(e => e.targetUid));
    const followersSet = new Set(state.followEdges.filter(e => e.targetUid === myUid).map(e => e.followerUid));
    const result = [];
    followingSet.forEach(uid => {
      if (uid !== myUid && followersSet.has(uid)) {
        result.push(uid);
      }
    });
    return result;
  }

  function isConversationUnread(conv, myUid) {
    if (!conv || !myUid || !conv.lastMessageAt || !conv.lastSenderUid) return false;
    if (conv.lastSenderUid === myUid) return false;
    const myReadAt = myUid === conv.participantA ? Number(conv.readAtA || 0) : Number(conv.readAtB || 0);
    return Number(conv.lastMessageAt) > myReadAt;
  }

  function getInboxPartitions(myUid) {
    const primaryConvs = [];
    const requests = [];
    if (!myUid) return { primaryConvs, requests };

    state.conversations.forEach(conv => {
      if (!conv) return;
      const peerUid = conv.participantA === myUid ? conv.participantB : conv.participantA;
      const mutual = isMutualFriend(myUid, peerUid);
      const status = conv.status || 'accepted';
      const requestedBy = conv.requestedBy || '';

      if (status === 'declined' && requestedBy !== myUid && !mutual) {
        return;
      }

      if (!mutual && status === 'pending' && requestedBy !== myUid) {
        requests.push(conv);
      } else {
        primaryConvs.push(conv);
      }
    });

    return { primaryConvs, requests };
  }

  function getTotalUnreadMessagesCount() {
    const myUid = state.currentUser?.id || '';
    if (!myUid) return 0;
    const allowRequests = state.appSettings?.allowStrangerRequests !== false;
    const { primaryConvs, requests } = getInboxPartitions(myUid);
    const primaryUnread = primaryConvs.filter(c => isConversationUnread(c, myUid)).length;
    const reqUnread = allowRequests ? requests.filter(c => isConversationUnread(c, myUid)).length : 0;
    return primaryUnread + reqUnread;
  }

  function updateHeaderUnreadIndicators() {
    const unreadCount = getTotalUnreadMessagesCount();
    if (el.headerUnreadDot) {
      el.headerUnreadDot.classList.toggle('hidden', unreadCount === 0);
    }
    if (el.drawerUnreadCount) {
      el.drawerUnreadCount.textContent = String(unreadCount);
    }
  }

  function getEnabledNotifications() {
    const s = state.appSettings || DEFAULT_APP_SETTINGS;
    return (state.notifications || []).filter(n => {
      if (!n) return false;
      if (n.type === 'follow_post') return s.notifFollowPost !== false;
      if (n.type === 'like_post' || n.type === 'reply_post') return s.notifEngagement !== false;
      if (n.type === 'follow_user') return s.notifFollowUser !== false;
      return true;
    });
  }

  function updateNotificationsUI() {
    const items = getEnabledNotifications();
    const unreadCount = state.currentUser ? items.filter(n => !n.isRead).length : 0;
    if (el.headerNotifDot) {
      el.headerNotifDot.classList.toggle('hidden', unreadCount === 0);
    }
    if (el.drawerNotifCount) {
      el.drawerNotifCount.textContent = String(unreadCount);
    }
    if (el.notificationsModalCount) {
      el.notificationsModalCount.textContent = String(unreadCount);
    }
    if (isOverlayVisible(el.notificationsModal)) {
      renderNotificationsList();
    }
  }

  function renderNotificationsList() {
    if (!el.notificationsList) return;
    const allItems = getEnabledNotifications();
    const filtered = state.activeNotifFilter === 'unread'
      ? allItems.filter(n => !n.isRead)
      : allItems;

    document.querySelectorAll('.notif-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-notif-filter') === state.activeNotifFilter);
    });

    el.notificationsList.innerHTML = '';
    if (!state.currentUser) {
      el.notificationsList.innerHTML = '<p class="empty-list-notice">Đăng nhập tài khoản để nhận thông báo hoạt động.</p>';
      return;
    }

    if (filtered.length === 0) {
      el.notificationsList.innerHTML = state.activeNotifFilter === 'unread'
        ? '<p class="empty-list-notice">Không có thông báo chưa đọc.</p>'
        : '<p class="empty-list-notice">Chưa có thông báo nào. Khi có người theo dõi, thả tim, bình luận hoặc người bạn theo dõi đăng bài, thông báo sẽ hiện ở đây.</p>';
      return;
    }

    filtered.forEach(n => {
      const senderUser = state.users.find(u => u.id === n.senderUid);
      const senderName = senderUser ? senderUser.name : (n.senderName || 'Thành viên JraiFast');
      let actionLabel = 'đã tương tác với bạn';
      if (n.type === 'follow_post') actionLabel = 'vừa đăng một bài viết mới';
      else if (n.type === 'like_post') actionLabel = 'đã thích bài viết của bạn';
      else if (n.type === 'reply_post') actionLabel = 'đã bình luận bài viết của bạn';
      else if (n.type === 'follow_user') actionLabel = 'đã bắt đầu theo dõi bạn';

      const row = document.createElement('button');
      row.type = 'button';
      row.className = `notif-item-row ${n.isRead ? '' : 'is-unread'}`;
      row.innerHTML = `
        <div class="user-avatar-sm">${renderUserAvatarHtml(senderUser, 36)}</div>
        <div class="notif-item-body">
          <div class="notif-item-text"><strong>${escapeHTML(senderName)}</strong> ${escapeHTML(actionLabel)}</div>
          ${n.previewText ? `<div class="notif-item-preview">${escapeHTML(n.previewText)}</div>` : ''}
          <span class="notif-item-time">${formatRelativeTime(n.createdAt)}</span>
        </div>
        ${!n.isRead ? '<span class="conv-unread-dot" aria-label="Chưa đọc"></span>' : ''}
      `;
      row.addEventListener('click', () => {
        if (!n.isRead) {
          markNotificationReadInCloud(n.id).catch(() => {});
        }
        closeNotificationsModal();
        if (n.threadId) {
          switchTab('tab-community');
          openThreadDetailPage(n.threadId, false);
        } else if (n.senderUid) {
          openUserProfileModal(n.senderUid);
        }
      });
      el.notificationsList.appendChild(row);
    });
  }

  function openNotificationsModal() {
    closeFeedDrawer();
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để xem thông báo!');
      switchTab('tab-account');
      return;
    }
    updateNotificationsUI();
    renderNotificationsList();
    showOverlay(el.notificationsModal);
  }

  function closeNotificationsModal() {
    animateHideOverlay(el.notificationsModal);
  }

  function renderSettingsChangelog() {
    if (!el.settingsChangelogList) return;
    el.settingsChangelogList.innerHTML = '';
    CHANGELOG_VERSIONS.forEach(entry => {
      const card = document.createElement('div');
      card.className = 'changelog-entry';
      const itemsHtml = (entry.items || [])
        .map(text => `<li>${escapeHTML(text)}</li>`)
        .join('');
      card.innerHTML = `
        <div class="changelog-entry-head">
          <span class="changelog-ver-tag">${escapeHTML(entry.version)}</span>
          <span class="changelog-date-tag">${escapeHTML(entry.date)}</span>
        </div>
        <ul class="changelog-items-ul">${itemsHtml}</ul>
      `;
      el.settingsChangelogList.appendChild(card);
    });
  }

  function getUiSlotEffectiveHex(slot) {
    const ui = sanitizeUiTheme(state.appSettings?.uiTheme);
    if (slot === 'bg') return ui.bgHex;
    if (slot === 'gradTo') return ui.gradToHex;
    return ui.accentHex;
  }

  function syncUiHsvFromActiveHex() {
    const hex = getUiSlotEffectiveHex(state.uiHsv.activeSlot);
    const { h, s, v } = hexToHsv(hex);
    state.uiHsv.h = h;
    state.uiHsv.s = s;
    state.uiHsv.v = v;
  }

  function drawUiHsvSvCanvas() {
    const canvas = el.uiHsvSvCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.fillStyle = hsvToHex(state.uiHsv.h, 1, 1);
    ctx.fillRect(0, 0, w, h);

    const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
    whiteGrad.addColorStop(0, '#ffffff');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, w, h);

    const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, '#000000');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, w, h);

    if (el.uiHsvSvThumb) {
      el.uiHsvSvThumb.style.left = `${Math.max(0, Math.min(100, state.uiHsv.s * 100))}%`;
      el.uiHsvSvThumb.style.top = `${Math.max(0, Math.min(100, (1 - state.uiHsv.v) * 100))}%`;
      el.uiHsvSvThumb.style.background = hsvToHex(state.uiHsv.h, state.uiHsv.s, state.uiHsv.v);
    }
  }

  function drawUiHsvHueCanvas() {
    const canvas = el.uiHsvHueCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#ff0000');
    grad.addColorStop(1 / 6, '#ffff00');
    grad.addColorStop(2 / 6, '#00ff00');
    grad.addColorStop(3 / 6, '#00ffff');
    grad.addColorStop(4 / 6, '#0000ff');
    grad.addColorStop(5 / 6, '#ff00ff');
    grad.addColorStop(1, '#ff0000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (el.uiHsvHueThumb) {
      el.uiHsvHueThumb.style.left = `${Math.max(0, Math.min(100, (state.uiHsv.h / 360) * 100))}%`;
      el.uiHsvHueThumb.style.background = hsvToHex(state.uiHsv.h, 1, 1);
    }
  }

  function renderUiThemePresets() {
    if (!el.uiThemePresets) return;
    el.uiThemePresets.innerHTML = '';
    UI_THEME_PRESETS.forEach(preset => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cust-grad-preset-btn';
      const dotBg = preset.mode === 'gradient'
        ? `linear-gradient(135deg, ${preset.bgHex}, ${preset.gradToHex})`
        : `linear-gradient(135deg, ${preset.bgHex} 55%, ${preset.accentHex} 55%)`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${dotBg};"></span><span>${escapeHTML(preset.label)}</span>`;
      btn.addEventListener('click', () => {
        if (!state.appSettings) state.appSettings = loadAppSettings();
        state.appSettings.uiTheme = sanitizeUiTheme({
          mode: preset.mode,
          bgHex: preset.bgHex,
          gradToHex: preset.gradToHex,
          accentHex: preset.accentHex
        });
        saveAppSettings();
        applyAppSettings();
        syncUiHsvFromActiveHex();
        syncUiThemeSettingsUI();
      });
      el.uiThemePresets.appendChild(btn);
    });
  }

  function syncUiThemeSettingsUI() {
    const ui = sanitizeUiTheme(state.appSettings?.uiTheme);
    if (el.uiThemeModeBadge) {
      el.uiThemeModeBadge.textContent = UI_THEME_MODES[ui.mode] || 'Mặc định';
    }
    el.uiThemeModeGrid?.querySelectorAll('[data-ui-mode]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-ui-mode') === ui.mode);
    });

    const isDefault = ui.mode === 'default';
    el.uiThemeHsvSection?.classList.toggle('hidden', isDefault);
    el.btnResetUiTheme?.classList.toggle('hidden', isDefault);
    if (isDefault) return;

    const showBg = ui.mode === 'full' || ui.mode === 'gradient';
    const showGradTo = ui.mode === 'gradient';
    if (!showBg && state.uiHsv.activeSlot !== 'accent') {
      state.uiHsv.activeSlot = 'accent';
      syncUiHsvFromActiveHex();
    } else if (!showGradTo && state.uiHsv.activeSlot === 'gradTo') {
      state.uiHsv.activeSlot = 'bg';
      syncUiHsvFromActiveHex();
    }

    el.uiSlotBg?.classList.toggle('hidden', !showBg);
    el.uiSlotGradTo?.classList.toggle('hidden', !showGradTo);

    if (el.uiSlotBg) {
      el.uiSlotBg.classList.toggle('active', state.uiHsv.activeSlot === 'bg');
      const dot = el.uiSlotBg.querySelector('.cust-slot-dot');
      if (dot) dot.style.background = ui.bgHex;
    }
    if (el.uiSlotGradTo) {
      el.uiSlotGradTo.classList.toggle('active', state.uiHsv.activeSlot === 'gradTo');
      const dot = el.uiSlotGradTo.querySelector('.cust-slot-dot');
      if (dot) dot.style.background = ui.gradToHex;
    }
    if (el.uiSlotAccent) {
      el.uiSlotAccent.classList.toggle('active', state.uiHsv.activeSlot === 'accent');
      const dot = el.uiSlotAccent.querySelector('.cust-slot-dot');
      if (dot) dot.style.background = ui.accentHex;
    }

    if (el.uiHsvHexBadge) {
      el.uiHsvHexBadge.textContent = getUiSlotEffectiveHex(state.uiHsv.activeSlot).toUpperCase();
    }
    drawUiHsvSvCanvas();
    drawUiHsvHueCanvas();
  }

  function applyUiHsvSelection() {
    if (!state.appSettings) state.appSettings = loadAppSettings();
    const ui = sanitizeUiTheme(state.appSettings.uiTheme);
    const chosenHex = hsvToHex(state.uiHsv.h, state.uiHsv.s, state.uiHsv.v);
    if (ui.mode === 'default') ui.mode = 'accent';
    if (state.uiHsv.activeSlot === 'bg') {
      ui.bgHex = chosenHex;
    } else if (state.uiHsv.activeSlot === 'gradTo') {
      ui.gradToHex = chosenHex;
    } else {
      ui.accentHex = chosenHex;
    }
    state.appSettings.uiTheme = ui;
    saveAppSettings();
    applyAppSettings();
    syncUiThemeSettingsUI();
  }

  function renderSettingsAppFontStrip() {
    if (!el.settingsAppFontStrip) return;
    const activeFontKey = resolveEffectiveAppFontKey();
    const activeGroup = state.activeFontPickerGroup || 'all';
    const filtered = APP_FONT_PICKER_OPTIONS.filter(opt => {
      if (activeGroup === 'all') return true;
      return opt.group === activeGroup || opt.key === 'be_vietnam_pro';
    });

    el.settingsAppFontGroups?.querySelectorAll('[data-font-group]').forEach(btn => {
      const isSelected = btn.getAttribute('data-font-group') === activeGroup;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    el.settingsAppFontStrip.innerHTML = '';
    filtered.forEach(opt => {
      const cfg = getGlobalAppFontConfig(opt.key);
      const isActive = opt.key === activeFontKey;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `app-font-chip${isActive ? ' active' : ''}`;
      chip.setAttribute('role', 'option');
      chip.setAttribute('aria-selected', String(isActive));
      chip.setAttribute('data-app-font', opt.key);
      chip.style.fontFamily = cfg.fontFamily;
      if (opt.key === 'squeeze') {
        chip.style.letterSpacing = '0.03em';
      }
      chip.textContent = opt.label;
      el.settingsAppFontStrip.appendChild(chip);
    });

    const activeOpt = APP_FONT_PICKER_OPTIONS.find(o => o.key === activeFontKey);
    const activeCfg = getGlobalAppFontConfig(activeFontKey);
    if (el.settingAppFontValue) {
      el.settingAppFontValue.textContent = activeOpt ? activeOpt.label : (activeCfg.label || 'Mặc định');
    }
    if (el.settingAppFontNote) {
      el.settingAppFontNote.textContent = activeCfg.note || 'Đồng nhất toàn web, sắc nét và chuẩn tiếng Việt – Jrai';
    }
  }

  function syncSettingsModalUI() {
    const s = state.appSettings || DEFAULT_APP_SETTINGS;
    const fontVal = sanitizeFontSize(s.fontSize);
    if (el.settingFontSizeValue) el.settingFontSizeValue.textContent = `${fontVal}px`;
    if (el.inputSettingFontSize) el.inputSettingFontSize.value = String(fontVal);
    if (el.settingsFontPreviewBox) el.settingsFontPreviewBox.style.fontSize = `${fontVal}px`;
    el.settingsFontPresets?.querySelectorAll('[data-font-size]').forEach(btn => {
      const target = Number(btn.getAttribute('data-font-size'));
      btn.classList.toggle('active', Math.abs(target - fontVal) < 0.25);
    });

    renderSettingsAppFontStrip();

    if (el.toggleSettingSnowfall) el.toggleSettingSnowfall.checked = Boolean(s.snowfall);
    if (el.toggleSettingReducedMotion) el.toggleSettingReducedMotion.checked = Boolean(s.reducedMotion);
    if (el.toggleSettingWelcomeAudio) el.toggleSettingWelcomeAudio.checked = Boolean(s.welcomeAudio);
    if (el.toggleSettingAutoSpeak) el.toggleSettingAutoSpeak.checked = Boolean(s.autoSpeak);
    if (el.toggleNotifFollowPost) el.toggleNotifFollowPost.checked = s.notifFollowPost !== false;
    if (el.toggleNotifEngagement) el.toggleNotifEngagement.checked = s.notifEngagement !== false;
    if (el.toggleNotifFollowUser) el.toggleNotifFollowUser.checked = s.notifFollowUser !== false;
    if (el.toggleSettingStrangerRequests) el.toggleSettingStrangerRequests.checked = s.allowStrangerRequests !== false;

    const ttsRate = sanitizeTtsRate(s.ttsRate);
    el.settingsTtsRates?.querySelectorAll('[data-tts-rate]').forEach(btn => {
      const target = Number(btn.getAttribute('data-tts-rate'));
      btn.classList.toggle('active', Math.abs(target - ttsRate) < 0.04);
    });

    const navStyleMode = s.navStyle === 'glass' ? 'glass' : 'notch';
    if (el.navStyleActiveBadge) {
      el.navStyleActiveBadge.textContent = navStyleMode === 'glass' ? 'Dạng 2' : 'Dạng 1';
    }
    el.settingsNavStyleGrid?.querySelectorAll('[data-nav-style-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-nav-style-choice') === navStyleMode);
    });

    syncWelcomeAudioButton();
    syncUiThemeSettingsUI();
  }

  function openSettingsModal() {
    if (isOverlayVisible(el.feedDrawerModal)) {
      closeFeedDrawer();
    }
    syncUiHsvFromActiveHex();
    syncSettingsModalUI();
    renderSettingsChangelog();
    showOverlay(el.settingsModal);
  }

  function closeSettingsModal() {
    animateHideOverlay(el.settingsModal);
  }

  function updateSettingField(key, value) {
    if (!state.appSettings) {
      state.appSettings = loadAppSettings();
    }
    state.appSettings[key] = value;
    saveAppSettings();
    applyAppSettings();
    syncSettingsModalUI();
  }

  function initAppSettings() {
    renderSettingsChangelog();
    renderUiThemePresets();
    syncUiHsvFromActiveHex();
    syncSettingsModalUI();

    el.uiThemeModeGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ui-mode]');
      if (!btn) return;
      const nextMode = btn.getAttribute('data-ui-mode') || 'default';
      if (!state.appSettings) state.appSettings = loadAppSettings();
      const ui = sanitizeUiTheme(state.appSettings.uiTheme);
      ui.mode = ['default', 'accent', 'full', 'gradient'].includes(nextMode) ? nextMode : 'default';
      if (ui.mode === 'full' || ui.mode === 'gradient') {
        state.uiHsv.activeSlot = 'bg';
      } else {
        state.uiHsv.activeSlot = 'accent';
      }
      state.appSettings.uiTheme = ui;
      saveAppSettings();
      applyAppSettings();
      syncUiHsvFromActiveHex();
      syncUiThemeSettingsUI();
    });

    [el.uiSlotBg, el.uiSlotGradTo, el.uiSlotAccent].forEach(slotBtn => {
      slotBtn?.addEventListener('click', () => {
        const slot = slotBtn.getAttribute('data-ui-slot') || 'accent';
        state.uiHsv.activeSlot = slot;
        syncUiHsvFromActiveHex();
        syncUiThemeSettingsUI();
      });
    });

    bindHsvCanvasDrag(el.uiHsvSvCanvas, (nx, ny) => {
      state.uiHsv.s = nx;
      state.uiHsv.v = 1 - ny;
      applyUiHsvSelection();
    });
    bindHsvCanvasDrag(el.uiHsvHueCanvas, (nx) => {
      state.uiHsv.h = Math.min(359.9, Math.max(0, nx * 360));
      applyUiHsvSelection();
    });

    el.btnResetUiTheme?.addEventListener('click', () => {
      if (!state.appSettings) state.appSettings = loadAppSettings();
      state.appSettings.uiTheme = { ...DEFAULT_UI_THEME };
      state.uiHsv.activeSlot = 'accent';
      saveAppSettings();
      applyAppSettings();
      syncUiHsvFromActiveHex();
      syncUiThemeSettingsUI();
      showToast('Đã khôi phục màu giao diện mặc định.');
    });

    el.inputSettingFontSize?.addEventListener('input', (e) => {
      updateSettingField('fontSize', sanitizeFontSize(e.target.value));
    });
    el.settingsFontPresets?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-font-size]');
      if (!btn) return;
      updateSettingField('fontSize', sanitizeFontSize(btn.getAttribute('data-font-size')));
    });

    el.settingsAppFontGroups?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-font-group]');
      if (!btn) return;
      state.activeFontPickerGroup = btn.getAttribute('data-font-group') || 'all';
      renderSettingsAppFontStrip();
    });
    el.settingsAppFontStrip?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-app-font]');
      if (!chip) return;
      const chosenFont = sanitizeGlobalAppFont(chip.getAttribute('data-app-font'));
      updateSettingField('appFont', chosenFont);
      const nextChip = el.settingsAppFontStrip?.querySelector(`[data-app-font="${chosenFont}"]`);
      try {
        nextChip?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      } catch {}
    });

    el.toggleSettingSnowfall?.addEventListener('change', (e) => {
      updateSettingField('snowfall', Boolean(e.target.checked));
    });
    el.toggleSettingReducedMotion?.addEventListener('change', (e) => {
      updateSettingField('reducedMotion', Boolean(e.target.checked));
    });
    el.toggleSettingWelcomeAudio?.addEventListener('change', (e) => {
      const enabled = Boolean(e.target.checked);
      updateSettingField('welcomeAudio', enabled);
      if (!enabled) stopWelcomeAudio();
    });
    el.toggleSettingAutoSpeak?.addEventListener('change', (e) => {
      updateSettingField('autoSpeak', Boolean(e.target.checked));
    });
    el.settingsTtsRates?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tts-rate]');
      if (!btn) return;
      updateSettingField('ttsRate', sanitizeTtsRate(btn.getAttribute('data-tts-rate')));
    });

    el.toggleNotifFollowPost?.addEventListener('change', (e) => {
      updateSettingField('notifFollowPost', Boolean(e.target.checked));
      updateNotificationsUI();
    });
    el.toggleNotifEngagement?.addEventListener('change', (e) => {
      updateSettingField('notifEngagement', Boolean(e.target.checked));
      updateNotificationsUI();
    });
    el.toggleNotifFollowUser?.addEventListener('change', (e) => {
      updateSettingField('notifFollowUser', Boolean(e.target.checked));
      updateNotificationsUI();
    });
    el.toggleSettingStrangerRequests?.addEventListener('change', (e) => {
      updateSettingField('allowStrangerRequests', Boolean(e.target.checked));
      updateHeaderUnreadIndicators();
      updateFeedDrawerCounts();
    });

    el.settingsNavStyleGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-nav-style-choice]');
      if (!btn) return;
      const choice = btn.getAttribute('data-nav-style-choice') === 'glass' ? 'glass' : 'notch';
      updateSettingField('navStyle', choice);
      showToast(choice === 'glass' ? 'Đã chọn thanh công cụ Lơ lửng trượt kính.' : 'Đã chọn thanh công cụ Khuyết nổi tròn.');
    });

    el.btnSettingsStopBgm?.addEventListener('click', () => {
      stopWelcomeAudio();
      showToast('Đã tắt nhạc nền Noel.');
    });
    el.btnReopenWelcomeFromSettings?.addEventListener('click', reopenWelcomePopupFromSettings);
    el.btnResetAppSettings?.addEventListener('click', () => {
      state.appSettings = { ...DEFAULT_APP_SETTINGS, uiTheme: { ...DEFAULT_UI_THEME } };
      state.uiHsv.activeSlot = 'accent';
      saveAppSettings();
      applyAppSettings();
      syncUiHsvFromActiveHex();
      syncSettingsModalUI();
      updateNotificationsUI();
      updateHeaderUnreadIndicators();
      showToast('Đã khôi phục cài đặt mặc định.');
    });
  }

  function isEditableKeyboardElement(node) {
    if (!node || !(node instanceof HTMLElement)) return false;
    const tag = node.tagName;
    if (tag === 'TEXTAREA') return true;
    if (tag === 'INPUT') {
      const type = (node.getAttribute('type') || 'text').toLowerCase();
      return !['checkbox', 'radio', 'range', 'file', 'button', 'submit', 'reset', 'color'].includes(type);
    }
    return node.isContentEditable;
  }

  function initViewportKeyboardLock() {
    const root = document.documentElement;
    let blurTimer = 0;

    const syncViewportMetrics = () => {
      const vv = window.visualViewport;
      const vvHeight = vv ? vv.height : window.innerHeight;
      const vvTop = vv ? vv.offsetTop : 0;
      root.style.setProperty('--app-vvh', `${Math.round(vvHeight)}px`);
      root.style.setProperty('--app-vvt', `${Math.round(vvTop)}px`);

      const activeEl = document.activeElement;
      const focusedInput = isEditableKeyboardElement(activeEl);
      const heightDiff = window.innerHeight - vvHeight;
      const isKeyboardOpen = Boolean(focusedInput && heightDiff > 120);
      document.body.classList.toggle('keyboard-open', isKeyboardOpen);

      if (vv && heightDiff > 80) {
        const occludedBottom = Math.max(0, window.innerHeight - (vvHeight + vvTop));
        root.style.setProperty('--jrai-kb-bottom', `${Math.round(occludedBottom + 8)}px`);
      } else {
        root.style.removeProperty('--jrai-kb-bottom');
      }

      if (isKeyboardOpen && el.chatMessagesScroll && el.messagesChatView && !el.messagesChatView.classList.contains('hidden')) {
        requestAnimationFrame(() => {
          if (el.chatMessagesScroll) {
            el.chatMessagesScroll.scrollTop = el.chatMessagesScroll.scrollHeight;
          }
        });
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncViewportMetrics);
      window.visualViewport.addEventListener('scroll', syncViewportMetrics);
    }
    window.addEventListener('resize', syncViewportMetrics);

    document.addEventListener('focusin', () => {
      if (blurTimer) {
        clearTimeout(blurTimer);
        blurTimer = 0;
      }
      setTimeout(syncViewportMetrics, 60);
    });

    document.addEventListener('focusout', () => {
      if (blurTimer) clearTimeout(blurTimer);
      blurTimer = setTimeout(syncViewportMetrics, 140);
    });

    syncViewportMetrics();
  }

  function updateFeedDrawerCounts() {
    const uid = state.currentUser?.id || '';
    const visibleThreads = state.threads.filter(canViewThread);
    const likedCount = uid
      ? visibleThreads.filter(t => Array.isArray(t.likes) && t.likes.includes(uid)).length
      : 0;
    const savedCount = uid
      ? visibleThreads.filter(t => state.savedThreadIds.includes(t.id)).length
      : 0;
    const wordsCount = uid ? state.favoriteWords.length : 0;
    const followingCount = uid
      ? state.followEdges.filter(e => e.followerUid === uid).length
      : 0;
    const friendsCount = uid ? getMutualFriendUids(uid).length : 0;
    const unreadCount = getTotalUnreadMessagesCount();

    if (el.drawerLikedCount) el.drawerLikedCount.textContent = String(likedCount);
    if (el.drawerSavedCount) el.drawerSavedCount.textContent = String(savedCount);
    if (el.drawerWordsCount) el.drawerWordsCount.textContent = String(wordsCount);
    if (el.drawerFollowingCount) el.drawerFollowingCount.textContent = String(followingCount);
    if (el.drawerFriendsCount) el.drawerFriendsCount.textContent = String(friendsCount);
    if (el.drawerUnreadCount) el.drawerUnreadCount.textContent = String(unreadCount);

    el.commFeedTabs?.querySelectorAll('[data-feed-view]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-feed-view') === state.activeFeedView);
    });
    el.btnDrawerLiked?.classList.toggle('active', state.activeFeedView === 'liked');
    el.btnDrawerSaved?.classList.toggle('active', state.activeFeedView === 'saved');
    updateHeaderUnreadIndicators();
  }

  function openFeedDrawer() {
    updateFeedDrawerCounts();
    showOverlay(el.feedDrawerModal);
  }

  function closeFeedDrawer() {
    animateHideOverlay(el.feedDrawerModal, null, 165);
  }

  function setActiveFeedView(view, options = {}) {
    const recordHistory = options.recordHistory !== false;
    if ((view === 'following' || view === 'liked' || view === 'saved') && !state.currentUser) {
      closeFeedDrawer();
      showToast('Vui lòng đăng nhập tài khoản để xem mục này!');
      switchTab('tab-account');
      return;
    }
    const nextView = view || 'all';
    const prevView = state.activeFeedView || 'all';
    const feedOrder = ['all', 'following', 'liked', 'saved'];
    if (recordHistory && state.activeTab === 'tab-community' && prevView !== nextView) {
      pushNavHistory({ type: 'feedView', prevView });
    }
    state.activeFeedView = nextView;
    updateFeedDrawerCounts();
    closeFeedDrawer();
    switchTab('tab-community', { recordHistory });
    renderThreadsFeed();
    if (prevView !== nextView && el.threadsFeedList) {
      const dir = feedOrder.indexOf(nextView) >= feedOrder.indexOf(prevView) ? 1 : -1;
      triggerDirectionalEnter(el.threadsFeedList, dir);
    }
  }

  function openThreadLikesModal(threadId) {
    state.activeLikesModalThreadId = threadId;
    renderThreadLikesModal();
    showOverlay(el.threadLikesModal);
  }

  function closeThreadLikesModal() {
    state.activeLikesModalThreadId = null;
    animateHideOverlay(el.threadLikesModal);
  }

  function renderThreadLikesModal() {
    if (!el.threadLikesList || !state.activeLikesModalThreadId) return;
    const thread = state.threads.find(t => t.id === state.activeLikesModalThreadId);
    const likerUids = thread && Array.isArray(thread.likes) ? thread.likes : [];
    if (el.threadLikesModalCount) el.threadLikesModalCount.textContent = String(likerUids.length);
    el.threadLikesList.innerHTML = '';

    if (likerUids.length === 0) {
      el.threadLikesList.innerHTML = '<p class="empty-list-notice">Chưa có lượt thích nào cho bài viết này.</p>';
      return;
    }

    const myUid = state.currentUser?.id || '';
    likerUids.forEach(uid => {
      const userObj = state.users.find(u => u.id === uid);
      const displayName = userObj ? userObj.name : 'Thành viên JraiFast';
      const nameAttrs = getStyledNameAttrs(userObj);
      const badgesHtml = userObj
        ? getUserBadges(userObj, false, getUserBadgeStats(uid), state.systemOverrides)
            .slice(0, 3)
            .map(b => renderBadgeSymbolHtml(b, 'sm'))
            .join('')
        : '';
      const isSelf = myUid && myUid === uid;
      const isFollowing = Boolean(
        myUid && state.followEdges.some(e => e.followerUid === myUid && e.targetUid === uid)
      );

      const row = document.createElement('div');
      row.className = 'activity-account-row';
      row.innerHTML = `
        <div class="activity-account-main" data-user-id="${escapeHTML(uid)}">
          <div class="user-avatar-sm">${renderUserAvatarHtml(userObj, 34)}</div>
          <div class="activity-account-meta">
            <div class="activity-account-name-row">
              <span class="activity-account-name ${nameAttrs.className}"${nameAttrs.styleAttr}>${renderStyledNameHtml(displayName, userObj)}</span>
              ${badgesHtml}
            </div>
            <span class="activity-account-sub">${userObj ? `${userObj.wordsAdded || 0} từ · ${userObj.pointsAll || 0} điểm` : 'Thành viên'}</span>
          </div>
        </div>
        ${!isSelf ? `
          <button type="button" class="detail-follow-pill ${isFollowing ? 'is-following' : ''} ${state.recentlyAnimatedFollowUid === uid ? 'is-animating-follow' : ''}" data-row-follow-uid="${escapeHTML(uid)}">
            ${isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
          </button>
        ` : '<span class="activity-self-label">Bạn</span>'}
      `;

      row.querySelector('[data-user-id]')?.addEventListener('click', () => {
        closeThreadLikesModal();
        openUserProfileModal(uid);
      });
      row.querySelector('[data-row-follow-uid]')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleFollowTargetUid(uid);
      });
      el.threadLikesList.appendChild(row);
    });
  }

  function openSavedWordsModal() {
    closeFeedDrawer();
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập để xem từ vựng đã lưu!');
      switchTab('tab-account');
      return;
    }
    renderSavedWordsModal();
    showOverlay(el.savedWordsModal);
  }

  function closeSavedWordsModal() {
    animateHideOverlay(el.savedWordsModal);
  }

  function renderSavedWordsModal() {
    if (!el.savedWordsList) return;
    const list = state.currentUser ? state.favoriteWords : [];
    if (el.savedWordsModalCount) el.savedWordsModalCount.textContent = String(list.length);
    el.savedWordsList.innerHTML = '';

    if (!state.currentUser) {
      el.savedWordsList.innerHTML = '<p class="empty-list-notice">Đăng nhập để đồng bộ từ vựng đã lưu.</p>';
      return;
    }

    if (list.length === 0) {
      el.savedWordsList.innerHTML = '<p class="empty-list-notice">Bạn chưa lưu từ vựng nào. Hãy bấm biểu tượng đánh dấu ở kết quả tra từ!</p>';
      return;
    }

    list.forEach(item => {
      const dictEntry = state.dictionary.find(
        d => sanitizeId(String(d.id || d.tiengViet), 'fav') === item.id || d.tiengViet === item.tiengViet
      );
      const row = document.createElement('div');
      row.className = 'saved-word-item-row';
      row.innerHTML = `
        <div class="saved-word-main">
          <span class="saved-word-vi">${escapeHTML(item.tiengViet)}</span>
          <span class="saved-word-jrai">${escapeHTML(item.tiengJrai)}</span>
        </div>
        <div class="saved-word-actions">
          <button type="button" class="inline-audio-btn btn-saved-word-speak" aria-label="Phát âm" title="Phát âm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
          <button type="button" class="btn-secondary-sm btn-unsave-word" title="Bỏ lưu">Bỏ lưu</button>
        </div>
      `;

      row.querySelector('.saved-word-main')?.addEventListener('click', () => {
        closeSavedWordsModal();
        switchTab('tab-translate');
        if (el.searchInput) {
          state.direction = 'vi-jrai';
          if (el.sourceLangLabel) el.sourceLangLabel.textContent = 'Tiếng Việt';
          if (el.targetLangLabel) el.targetLangLabel.textContent = 'Tiếng Jrai';
          el.searchInput.value = item.tiengViet;
          performSearch(item.tiengViet);
        }
      });

      const speakBtn = row.querySelector('.btn-saved-word-speak');
      speakBtn?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        pronounce(item.tiengJrai, dictEntry?.amThanhJrai || '', 'vi-VN', speakBtn, { isJrai: true, userInitiated: true });
      });

      row.querySelector('.btn-unsave-word')?.addEventListener('click', async (ev) => {
        ev.stopPropagation();
        if (!state.currentUser) return;
        try {
          await toggleFavoriteInCloud(
            state.currentUser.id,
            { id: item.wordId || item.id, tiengViet: item.tiengViet, tiengJrai: item.tiengJrai },
            true
          );
          showToast(`Đã bỏ lưu từ "${item.tiengViet}".`);
        } catch (err) {
          console.error(err);
          showToast('Không thể bỏ lưu từ này.', true);
        }
      });

      el.savedWordsList.appendChild(row);
    });
  }

  function openFollowingAccountsModal() {
    closeFeedDrawer();
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập để xem tài khoản đang theo dõi!');
      switchTab('tab-account');
      return;
    }
    renderFollowingAccountsModal();
    showOverlay(el.followingAccountsModal);
  }

  function closeFollowingAccountsModal() {
    animateHideOverlay(el.followingAccountsModal);
  }

  function renderFollowingAccountsModal() {
    if (!el.followingAccountsList) return;
    const myUid = state.currentUser?.id || '';
    const targetUids = myUid
      ? state.followEdges.filter(e => e.followerUid === myUid).map(e => e.targetUid)
      : [];
    if (el.followingAccountsModalCount) el.followingAccountsModalCount.textContent = String(targetUids.length);
    el.followingAccountsList.innerHTML = '';

    if (!state.currentUser) {
      el.followingAccountsList.innerHTML = '<p class="empty-list-notice">Đăng nhập để xem danh sách đang theo dõi.</p>';
      return;
    }

    if (targetUids.length === 0) {
      el.followingAccountsList.innerHTML = '<p class="empty-list-notice">Bạn chưa theo dõi tài khoản nào.</p>';
      return;
    }

    targetUids.forEach(uid => {
      const userObj = state.users.find(u => u.id === uid);
      const displayName = userObj ? userObj.name : 'Thành viên JraiFast';
      const nameAttrs = getStyledNameAttrs(userObj);
      const badgesHtml = userObj
        ? getUserBadges(userObj, false, getUserBadgeStats(uid), state.systemOverrides)
            .slice(0, 3)
            .map(b => renderBadgeSymbolHtml(b, 'sm'))
            .join('')
        : '';

      const row = document.createElement('div');
      row.className = 'activity-account-row';
      row.innerHTML = `
        <div class="activity-account-main" data-user-id="${escapeHTML(uid)}">
          <div class="user-avatar-sm">${renderUserAvatarHtml(userObj, 34)}</div>
          <div class="activity-account-meta">
            <div class="activity-account-name-row">
              <span class="activity-account-name ${nameAttrs.className}"${nameAttrs.styleAttr}>${renderStyledNameHtml(displayName, userObj)}</span>
              ${badgesHtml}
            </div>
            <span class="activity-account-sub">${userObj ? `${userObj.wordsAdded || 0} từ · ${userObj.pointsAll || 0} pts` : 'Thành viên'}</span>
          </div>
        </div>
        <button type="button" class="detail-follow-pill is-following ${state.recentlyAnimatedFollowUid === uid ? 'is-animating-follow' : ''}" data-unfollow-uid="${escapeHTML(uid)}">
          Đang theo dõi
        </button>
      `;

      row.querySelector('[data-user-id]')?.addEventListener('click', () => {
        closeFollowingAccountsModal();
        openUserProfileModal(uid);
      });
      row.querySelector('[data-unfollow-uid]')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleFollowTargetUid(uid);
      });

      el.followingAccountsList.appendChild(row);
    });
  }

  function openFriendsModal() {
    closeFeedDrawer();
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để xem danh sách bạn bè!');
      switchTab('tab-account');
      return;
    }
    renderFriendsModal();
    showOverlay(el.friendsModal);
  }

  function closeFriendsModal() {
    animateHideOverlay(el.friendsModal);
  }

  function renderFriendsModal() {
    if (!el.friendsModalList) return;
    const myUid = state.currentUser?.id || '';
    const friendUids = getMutualFriendUids(myUid);
    if (el.friendsModalCount) el.friendsModalCount.textContent = String(friendUids.length);
    el.friendsModalList.innerHTML = '';

    if (!state.currentUser) {
      el.friendsModalList.innerHTML = '<p class="empty-list-notice">Đăng nhập để xem danh sách bạn bè.</p>';
      return;
    }

    if (friendUids.length === 0) {
      el.friendsModalList.innerHTML = '<p class="empty-list-notice">Chưa có bạn bè nào. Khi 2 người theo dõi lẫn nhau, hai bạn sẽ trở thành bạn bè và có thể nhắn tin cho nhau!</p>';
      return;
    }

    friendUids.forEach(uid => {
      const userObj = state.users.find(u => u.id === uid);
      const displayName = userObj ? userObj.name : 'Thành viên JraiFast';
      const nameAttrs = getStyledNameAttrs(userObj);
      const badgesHtml = userObj
        ? getUserBadges(userObj, false, getUserBadgeStats(uid), state.systemOverrides)
            .slice(0, 3)
            .map(b => renderBadgeSymbolHtml(b, 'sm'))
            .join('')
        : '';

      const row = document.createElement('div');
      row.className = 'activity-account-row';
      row.innerHTML = `
        <div class="activity-account-main" data-user-id="${escapeHTML(uid)}">
          <div class="user-avatar-sm">${renderUserAvatarHtml(userObj, 34)}</div>
          <div class="activity-account-meta">
            <div class="activity-account-name-row">
              <span class="activity-account-name ${nameAttrs.className}"${nameAttrs.styleAttr}>${renderStyledNameHtml(displayName, userObj)}</span>
              ${badgesHtml}
            </div>
            <span class="activity-account-sub">Bạn bè · ${userObj ? `${userObj.wordsAdded || 0} từ · ${userObj.pointsAll || 0} pts` : 'Thành viên'}</span>
          </div>
        </div>
        <div class="friend-row-actions">
          <button type="button" class="btn-friend-chat-sm" data-chat-friend-uid="${escapeHTML(uid)}">Nhắn tin</button>
        </div>
      `;

      row.querySelector('[data-user-id]')?.addEventListener('click', () => {
        closeFriendsModal();
        openUserProfileModal(uid);
      });
      row.querySelector('[data-chat-friend-uid]')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        closeFriendsModal();
        openMessagesPage(uid);
      });
      el.friendsModalList.appendChild(row);
    });
  }

  function formatChatDuration(sec) {
    const clean = Math.max(0, Math.round(Number(sec) || 0));
    const m = Math.floor(clean / 60);
    const s = clean % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function clearPendingChatAttachments() {
    if (state.pendingChatMedia?.previewUrl && String(state.pendingChatMedia.previewUrl).startsWith('blob:')) {
      try {
        URL.revokeObjectURL(state.pendingChatMedia.previewUrl);
      } catch {}
    }
    state.pendingChatMedia = null;
    state.pendingChatSticker = null;
    renderPendingChatAttachments();
  }

  function renderPendingChatAttachments() {
    if (!el.chatStickerPreview) return;
    const stk = state.pendingChatSticker;
    const stkUrl = stk ? (stk.url || stk.imageUrl || '') : '';
    const hasSticker = Boolean(stk && stkUrl);
    const media = state.pendingChatMedia;

    if (!hasSticker && !media) {
      el.chatStickerPreview.innerHTML = '';
      el.chatStickerPreview.classList.add('hidden');
      return;
    }

    el.chatStickerPreview.classList.remove('hidden');
    el.chatStickerPreview.innerHTML = '';

    if (media) {
      const chip = document.createElement('div');
      chip.className = 'reply-media-chip';
      if (media.type === 'video') {
        chip.innerHTML = `
          <video src="${escapeHTML(media.previewUrl)}" muted playsinline preload="metadata"></video>
          <span class="reply-media-chip-label">Video${media.durationSec ? ` (${formatChatDuration(media.durationSec)})` : ''}</span>
          <button type="button" class="composer-media-remove" aria-label="Gỡ video" title="Gỡ video">×</button>
        `;
      } else if (media.type === 'audio') {
        chip.innerHTML = `
          <audio src="${escapeHTML(media.previewUrl)}" controls style="height:30px;max-width:170px;"></audio>
          <span class="reply-media-chip-label">Ghi âm ${formatChatDuration(media.durationSec || 1)}</span>
          <button type="button" class="composer-media-remove" aria-label="Gỡ ghi âm" title="Gỡ ghi âm">×</button>
        `;
      } else {
        chip.innerHTML = `
          <img src="${escapeHTML(media.previewUrl)}" alt="Ảnh đính kèm" />
          <span class="reply-media-chip-label">Hình ảnh</span>
          <button type="button" class="composer-media-remove" aria-label="Gỡ ảnh" title="Gỡ ảnh">×</button>
        `;
      }
      chip.querySelector('.composer-media-remove')?.addEventListener('click', () => {
        if (media.previewUrl && String(media.previewUrl).startsWith('blob:')) {
          try {
            URL.revokeObjectURL(media.previewUrl);
          } catch {}
        }
        state.pendingChatMedia = null;
        renderPendingChatAttachments();
      });
      el.chatStickerPreview.appendChild(chip);
    }

    if (hasSticker) {
      const stkChip = document.createElement('div');
      stkChip.className = 'reply-media-chip';
      stkChip.innerHTML = `
        <img src="${escapeHTML(stkUrl)}" alt="${escapeHTML(stk.name || 'Nhãn dán')}" style="object-fit: contain;" />
        <span class="reply-media-chip-label">${escapeHTML(stk.name || 'Nhãn dán')}</span>
        <button type="button" class="composer-media-remove" aria-label="Gỡ nhãn dán" title="Gỡ nhãn dán">×</button>
      `;
      stkChip.querySelector('.composer-media-remove')?.addEventListener('click', () => {
        state.pendingChatSticker = null;
        renderPendingChatAttachments();
      });
      el.chatStickerPreview.appendChild(stkChip);
    }
  }

  function renderPendingChatSticker() {
    renderPendingChatAttachments();
  }

  function handleSelectChatImage(fileList) {
    const file = fileList && fileList[0];
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      showToast('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP, GIF).', true);
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      showToast('Ảnh gửi tin nhắn tối đa 20MB.', true);
      return;
    }
    if (state.pendingChatMedia?.previewUrl && String(state.pendingChatMedia.previewUrl).startsWith('blob:')) {
      try {
        URL.revokeObjectURL(state.pendingChatMedia.previewUrl);
      } catch {}
    }
    state.pendingChatMedia = {
      type: 'image',
      file,
      previewUrl: URL.createObjectURL(file)
    };
    renderPendingChatAttachments();
  }

  async function handleSelectChatVideo(fileList) {
    const file = fileList && fileList[0];
    if (!file) return;
    if (!file.type || !file.type.startsWith('video/')) {
      showToast('Vui lòng chọn tệp video hợp lệ (MP4, WebM, MOV).', true);
      return;
    }
    if (file.size > 45 * 1024 * 1024) {
      showToast('Video gửi tin nhắn tối đa 45MB.', true);
      return;
    }
    try {
      const meta = await getVideoMetadata(file);
      if (!meta.duration || meta.duration > 30) {
        showToast('Video gửi tin nhắn phải có thời lượng dưới 30 giây.', true);
        return;
      }
      if (state.pendingChatMedia?.previewUrl && String(state.pendingChatMedia.previewUrl).startsWith('blob:')) {
        try {
          URL.revokeObjectURL(state.pendingChatMedia.previewUrl);
        } catch {}
      }
      state.pendingChatMedia = {
        type: 'video',
        file,
        previewUrl: URL.createObjectURL(file),
        durationSec: Math.round(meta.duration)
      };
      renderPendingChatAttachments();
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Không thể đọc video này.', true);
    }
  }

  function cleanupVoiceRecorderResources() {
    if (state.voiceRecorder.timerId) {
      clearInterval(state.voiceRecorder.timerId);
      state.voiceRecorder.timerId = null;
    }
    if (state.voiceRecorder.stream) {
      try {
        state.voiceRecorder.stream.getTracks().forEach(t => t.stop());
      } catch {}
      state.voiceRecorder.stream = null;
    }
    state.voiceRecorder.mediaRecorder = null;
    state.voiceRecorder.chunks = [];
    state.voiceRecorder.active = false;
    el.chatRecordingBar?.classList.add('hidden');
    el.btnAttachChatVoice?.classList.remove('is-recording');
  }

  function updateRecordingTimerUI() {
    if (!state.voiceRecorder.active) return;
    const elapsedSec = Math.max(0, Math.floor((Date.now() - state.voiceRecorder.startAt) / 1000));
    if (el.chatRecordingTimer) {
      el.chatRecordingTimer.textContent = formatChatDuration(elapsedSec);
    }
    if (elapsedSec >= 45) {
      finishChatVoiceRecording();
    }
  }

  function cancelChatVoiceRecording() {
    const rec = state.voiceRecorder.mediaRecorder;
    if (rec && rec.state !== 'inactive') {
      rec.onstop = () => {};
      try {
        rec.stop();
      } catch {}
    }
    cleanupVoiceRecorderResources();
  }

  function finishChatVoiceRecording() {
    const rec = state.voiceRecorder.mediaRecorder;
    if (!rec || rec.state === 'inactive') {
      cleanupVoiceRecorderResources();
      return;
    }
    try {
      rec.stop();
    } catch {
      cleanupVoiceRecorderResources();
    }
  }

  async function toggleChatVoiceRecording() {
    if (state.voiceRecorder.active) {
      finishChatVoiceRecording();
      return;
    }
    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' || typeof MediaRecorder === 'undefined') {
      showToast('Trình duyệt hiện tại chưa hỗ trợ ghi âm trực tiếp.', true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeCandidates = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
        'audio/ogg'
      ];
      const chosenMime = mimeCandidates.find(m => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m)) || '';
      let recorder;
      try {
        recorder = new MediaRecorder(
          stream,
          chosenMime ? { mimeType: chosenMime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 }
        );
      } catch {
        recorder = new MediaRecorder(stream);
      }

      const chunks = [];
      state.voiceRecorder.active = true;
      state.voiceRecorder.stream = stream;
      state.voiceRecorder.mediaRecorder = recorder;
      state.voiceRecorder.chunks = chunks;
      state.voiceRecorder.startAt = Date.now();

      el.chatRecordingBar?.classList.remove('hidden');
      el.btnAttachChatVoice?.classList.add('is-recording');
      if (el.chatRecordingTimer) el.chatRecordingTimer.textContent = '00:00';
      state.voiceRecorder.timerId = setInterval(updateRecordingTimerUI, 250);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        const durationSec = Math.max(1, Math.round((Date.now() - state.voiceRecorder.startAt) / 1000));
        const blobType = recorder.mimeType || chosenMime || 'audio/webm';
        const audioBlob = new Blob(chunks, { type: blobType });
        cleanupVoiceRecorderResources();

        if (!audioBlob || audioBlob.size === 0) {
          showToast('Chưa ghi nhận được âm thanh, vui lòng thử lại.', true);
          return;
        }
        if (state.pendingChatMedia?.previewUrl && String(state.pendingChatMedia.previewUrl).startsWith('blob:')) {
          try {
            URL.revokeObjectURL(state.pendingChatMedia.previewUrl);
          } catch {}
        }
        state.pendingChatMedia = {
          type: 'audio',
          file: audioBlob,
          previewUrl: URL.createObjectURL(audioBlob),
          durationSec
        };
        renderPendingChatAttachments();
      };

      recorder.start(250);
    } catch (err) {
      cleanupVoiceRecorderResources();
      console.error('Voice recorder error:', err);
      showToast('Không thể truy cập micro. Vui lòng cấp quyền ghi âm trong trình duyệt.', true);
    }
  }

  function setActiveInboxTab(tab) {
    const prevTab = state.activeInboxTab || 'primary';
    state.activeInboxTab = tab === 'requests' ? 'requests' : 'primary';
    const isRequests = state.activeInboxTab === 'requests';
    el.btnInboxTabPrimary?.classList.toggle('active', !isRequests);
    el.btnInboxTabRequests?.classList.toggle('active', isRequests);
    el.inboxPrimaryPane?.classList.toggle('hidden', isRequests);
    el.inboxRequestsPane?.classList.toggle('hidden', !isRequests);
    if (prevTab !== state.activeInboxTab) {
      triggerDirectionalEnter(isRequests ? el.inboxRequestsPane : el.inboxPrimaryPane, isRequests ? 1 : -1);
    }
  }

  function renderMessagesInbox() {
    if (!el.messagesFriendsStrip || !el.messagesConversationsList) return;
    const myUid = state.currentUser?.id || '';
    const friendUids = getMutualFriendUids(myUid);

    if (el.messagesFriendsSummary) {
      el.messagesFriendsSummary.textContent = `${friendUids.length} bạn bè`;
    }

    el.messagesFriendsStrip.innerHTML = '';
    if (friendUids.length === 0) {
      el.messagesFriendsStrip.innerHTML = '<p class="empty-list-notice" style="padding:4px 0;">Theo dõi lẫn nhau với thành viên khác để trở thành bạn bè.</p>';
    } else {
      friendUids.forEach(uid => {
        const userObj = state.users.find(u => u.id === uid);
        const displayName = userObj ? userObj.name : 'Thành viên';
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'msg-friend-chip';
        chip.innerHTML = `
          ${renderUserAvatarHtml(userObj, 38)}
          <span class="msg-friend-chip-name">${escapeHTML(displayName)}</span>
        `;
        chip.addEventListener('click', () => openChatWithFriend(uid));
        el.messagesFriendsStrip.appendChild(chip);
      });
    }

    const { primaryConvs, requests } = getInboxPartitions(myUid);
    const friendSet = new Set(friendUids);

    setActiveInboxTab(state.activeInboxTab);

    if (el.inboxRequestsBadge) {
      const reqCount = requests.length;
      el.inboxRequestsBadge.textContent = String(reqCount);
      el.inboxRequestsBadge.classList.toggle('hidden', reqCount === 0);
    }

    const visiblePrimaryConvs = primaryConvs.filter(c => {
      const peerUid = c.participantA === myUid ? c.participantB : c.participantA;
      return friendSet.has(peerUid) || Boolean(c.lastMessageText);
    });

    el.messagesConversationsList.innerHTML = '';
    if (visiblePrimaryConvs.length === 0) {
      el.messagesConversationsList.innerHTML = friendUids.length > 0
        ? '<p class="empty-list-notice">Chưa có tin nhắn nào. Chọn một người bạn ở trên để bắt đầu trò chuyện!</p>'
        : '<p class="empty-list-notice">Chưa có cuộc trò chuyện nào. Bạn vẫn có thể mở hồ sơ thành viên bất kỳ để gửi tin nhắn chờ.</p>';
    } else {
      visiblePrimaryConvs.forEach(conv => {
        const peerUid = conv.participantA === myUid ? conv.participantB : conv.participantA;
        const peerUser = state.users.find(u => u.id === peerUid);
        const peerName = peerUser ? peerUser.name : 'Thành viên JraiFast';
        const nameAttrs = getStyledNameAttrs(peerUser);
        const unread = isConversationUnread(conv, myUid);
        const mutual = friendSet.has(peerUid);
        const status = conv.status || 'accepted';
        const statusTag = !mutual && status === 'pending'
          ? ' · Đang chờ'
          : !mutual && status === 'declined'
            ? ' · Đã từ chối'
            : '';
        const previewText = conv.lastMessageText
          ? `${conv.lastSenderUid === myUid ? 'Bạn: ' : ''}${conv.lastMessageText}${statusTag}`
          : `Bắt đầu cuộc trò chuyện${statusTag}`;

        const row = document.createElement('button');
        row.type = 'button';
        row.className = `conv-row-card ${unread ? 'is-unread' : ''}`;
        row.innerHTML = `
          <div class="user-avatar-sm">${renderUserAvatarHtml(peerUser, 42)}</div>
          <div class="conv-row-meta">
            <div class="conv-row-top">
              <span class="conv-row-name ${nameAttrs.className}"${nameAttrs.styleAttr}>${renderStyledNameHtml(peerName, peerUser)}</span>
              <span class="conv-row-time">${formatRelativeTime(conv.lastMessageAt || conv.updatedAt)}</span>
            </div>
            <span class="conv-row-preview">${escapeHTML(previewText)}</span>
          </div>
          ${unread ? '<span class="conv-unread-dot" aria-label="Tin nhắn chưa đọc"></span>' : ''}
        `;
        row.addEventListener('click', () => openChatWithFriend(peerUid));
        el.messagesConversationsList.appendChild(row);
      });
    }

    if (el.messagesRequestsList) {
      el.messagesRequestsList.innerHTML = '';
      if (requests.length === 0) {
        el.messagesRequestsList.innerHTML = '<p class="empty-list-notice">Không có tin nhắn chờ nào từ người lạ.</p>';
      } else {
        requests.forEach(conv => {
          const peerUid = conv.participantA === myUid ? conv.participantB : conv.participantA;
          const peerUser = state.users.find(u => u.id === peerUid);
          const peerName = peerUser ? peerUser.name : 'Thành viên JraiFast';
          const nameAttrs = getStyledNameAttrs(peerUser);
          const unread = isConversationUnread(conv, myUid);
          const previewText = conv.lastMessageText || 'Đã gửi tin nhắn chờ cho bạn';

          const card = document.createElement('div');
          card.className = `conv-row-card ${unread ? 'is-unread' : ''}`;
          card.style.cursor = 'pointer';
          card.innerHTML = `
            <div class="user-avatar-sm">${renderUserAvatarHtml(peerUser, 42)}</div>
            <div class="conv-row-meta">
              <div class="conv-row-top">
                <span class="conv-row-name ${nameAttrs.className}"${nameAttrs.styleAttr}>${renderStyledNameHtml(peerName, peerUser)}</span>
                <span class="conv-row-time">${formatRelativeTime(conv.lastMessageAt || conv.updatedAt)}</span>
              </div>
              <span class="conv-row-preview">${escapeHTML(previewText)}</span>
              <div class="chat-request-banner-actions" style="margin-top:6px;">
                <button type="button" class="btn-primary-sm btn-req-accept">Chấp nhận</button>
                <button type="button" class="btn-secondary-sm btn-req-decline">Từ chối</button>
              </div>
            </div>
            ${unread ? '<span class="conv-unread-dot" aria-label="Tin nhắn chưa đọc"></span>' : ''}
          `;
          card.addEventListener('click', (ev) => {
            if (ev.target.closest('button')) return;
            openChatWithFriend(peerUid);
          });
          card.querySelector('.btn-req-accept')?.addEventListener('click', async (ev) => {
            ev.stopPropagation();
            try {
              await acceptMessageRequestInCloud(conv.id);
              showToast(`Đã chấp nhận tin nhắn từ ${peerName}.`);
            } catch (err) {
              console.error(err);
              showToast('Không thể chấp nhận tin nhắn chờ.', true);
            }
          });
          card.querySelector('.btn-req-decline')?.addEventListener('click', async (ev) => {
            ev.stopPropagation();
            try {
              await declineMessageRequestInCloud(conv.id);
              showToast(`Đã từ chối tin nhắn từ ${peerName}.`);
            } catch (err) {
              console.error(err);
              showToast('Không thể từ chối tin nhắn chờ.', true);
            }
          });
          el.messagesRequestsList.appendChild(card);
        });
      }
    }
  }

  function renderChatMessages() {
    if (!el.chatMessagesList) return;
    const myUid = state.currentUser?.id || '';
    const msgs = state.activeChatMessages || [];
    el.chatMessagesList.innerHTML = '';

    if (msgs.length === 0) {
      el.chatMessagesList.innerHTML = '<p class="empty-list-notice" style="padding:24px 12px;">Hãy gửi lời chào đầu tiên!</p>';
      return;
    }

    msgs.forEach(m => {
      const isMe = m.senderUid === myUid;
      const row = document.createElement('div');
      row.className = `chat-msg-row ${isMe ? 'is-me' : 'is-peer'}`;

      let bodyHtml = '';
      if (m.text) {
        bodyHtml += `<div class="chat-msg-bubble">${escapeHTML(m.text)}</div>`;
      }
      if (Array.isArray(m.media) && m.media.length > 0) {
        m.media.forEach(item => {
          if (!item || !item.url) return;
          if (item.type === 'video') {
            bodyHtml += `
              <div class="chat-msg-media-wrap">
                <video class="chat-msg-media-video" src="${escapeHTML(item.url)}" controls playsinline preload="metadata"></video>
              </div>
            `;
          } else if (item.type === 'audio') {
            bodyHtml += `
              <div class="chat-msg-audio-wrap">
                <audio class="chat-msg-audio-player" src="${escapeHTML(item.url)}" controls preload="metadata"></audio>
                ${item.durationSec ? `<span class="chat-msg-audio-dur">${formatChatDuration(item.durationSec)}</span>` : ''}
              </div>
            `;
          } else {
            bodyHtml += `
              <div class="chat-msg-media-wrap">
                <img class="chat-msg-media-img" src="${escapeHTML(item.url)}" alt="Ảnh tin nhắn" data-lightbox-src="${escapeHTML(item.url)}" loading="lazy" />
              </div>
            `;
          }
        });
      }
      if (m.sticker) {
        const safeUrl = sanitizeStickerUrl(m.sticker.url || m.sticker.imageUrl);
        if (safeUrl) {
          bodyHtml += `
            <div class="chat-msg-sticker-wrap">
              <img class="chat-msg-sticker-img" src="${escapeHTML(safeUrl)}" alt="${escapeHTML(m.sticker.name || 'Nhãn dán')}" loading="lazy" />
            </div>
          `;
        }
      }

      const timeStr = m.createdAt
        ? new Date(m.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        : 'Đang gửi';

      row.innerHTML = `${bodyHtml}<span class="chat-msg-time">${escapeHTML(timeStr)}</span>`;
      row.querySelectorAll('.chat-msg-media-img[data-lightbox-src]').forEach(img => {
        img.addEventListener('click', () => {
          const src = img.getAttribute('data-lightbox-src');
          if (src) openMediaLightbox(src);
        });
      });
      el.chatMessagesList.appendChild(row);
    });

    if (el.chatMessagesScroll) {
      requestAnimationFrame(() => {
        if (el.chatMessagesScroll) {
          el.chatMessagesScroll.scrollTop = el.chatMessagesScroll.scrollHeight;
        }
      });
    }
  }

  function updateChatRoomAccessUI(conv, mutualOpt, peerNameOpt) {
    const myUid = state.currentUser?.id || '';
    const friendUid = state.activeChatFriendUid || '';
    if (!myUid || !friendUid) return;

    const peerUser = state.users.find(u => u.id === friendUid);
    const peerName = peerNameOpt || (peerUser ? peerUser.name : 'Thành viên');
    const mutual = typeof mutualOpt === 'boolean' ? mutualOpt : isMutualFriend(myUid, friendUid);
    const status = conv?.status || (mutual ? 'accepted' : 'pending');
    const requestedBy = conv?.requestedBy || '';

    const isIncomingRequest = Boolean(!mutual && conv && status === 'pending' && requestedBy !== myUid);
    const isDeclined = Boolean(!mutual && conv && status === 'declined');

    if (el.chatPeerSub) {
      if (mutual) {
        el.chatPeerSub.textContent = 'Bạn bè · Theo dõi lẫn nhau';
      } else if (isIncomingRequest) {
        el.chatPeerSub.textContent = 'Tin nhắn chờ · Chưa kết bạn';
      } else if (isDeclined) {
        el.chatPeerSub.textContent = requestedBy === myUid
          ? 'Người nhận đã từ chối tin nhắn chờ'
          : 'Bạn đã từ chối tin nhắn chờ này';
      } else if (conv && status === 'pending') {
        el.chatPeerSub.textContent = 'Tin nhắn chờ · Đợi đối phương chấp nhận';
      } else if (conv && status === 'accepted') {
        el.chatPeerSub.textContent = 'Đã kết nối trò chuyện';
      } else {
        el.chatPeerSub.textContent = 'Tin nhắn đầu tiên sẽ vào mục Tin nhắn chờ';
      }
    }

    el.chatRequestBanner?.classList.toggle('hidden', !isIncomingRequest);

    const disableComposer = isDeclined;
    if (el.chatMessageInput) {
      el.chatMessageInput.disabled = disableComposer;
      el.chatMessageInput.placeholder = disableComposer
        ? 'Cuộc trò chuyện đã bị từ chối'
        : isIncomingRequest
          ? `Trả lời ${peerName} để tự động chấp nhận...`
          : `Nhắn tin cho ${peerName}...`;
    }
    if (el.btnSendChatMessage) el.btnSendChatMessage.disabled = disableComposer;
    if (el.btnAttachChatImage) el.btnAttachChatImage.disabled = disableComposer;
    if (el.btnAttachChatVideo) el.btnAttachChatVideo.disabled = disableComposer;
    if (el.btnAttachChatVoice) el.btnAttachChatVoice.disabled = disableComposer;
    if (el.btnAttachChatSticker) el.btnAttachChatSticker.disabled = disableComposer;
  }

  function backToMessagesInbox() {
    cancelChatVoiceRecording();
    clearPendingChatAttachments();
    if (typeof state.activeChatMessagesUnsub === 'function') {
      state.activeChatMessagesUnsub();
      state.activeChatMessagesUnsub = null;
    }
    state.activeChatFriendUid = null;
    state.activeChatConvId = null;
    state.activeChatMessages = [];
    el.messagesChatView?.classList.add('hidden');
    el.messagesInboxView?.classList.remove('hidden');
    renderMessagesInbox();
  }

  function openChatWithFriend(friendUid) {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập để nhắn tin!');
      closeMessagesPage();
      switchTab('tab-account');
      return;
    }
    const myUid = state.currentUser.id;
    if (!friendUid || friendUid === myUid) return;

    cancelChatVoiceRecording();
    clearPendingChatAttachments();

    const mutual = isMutualFriend(myUid, friendUid);
    const convId = getConversationId(myUid, friendUid);
    const existingConv = state.conversations.find(c => c.id === convId) || null;

    if (typeof state.activeChatMessagesUnsub === 'function') {
      state.activeChatMessagesUnsub();
      state.activeChatMessagesUnsub = null;
    }

    state.activeChatFriendUid = friendUid;
    state.activeChatConvId = convId;
    state.activeChatMessages = [];

    const peerUser = state.users.find(u => u.id === friendUid);
    const peerName = peerUser ? peerUser.name : 'Thành viên JraiFast';
    if (el.chatPeerAvatar) el.chatPeerAvatar.innerHTML = renderUserAvatarHtml(peerUser, 36);
    if (el.chatPeerName) {
      el.chatPeerName.innerHTML = renderStyledNameHtml(peerName, peerUser);
      applyStyledNameToElement(el.chatPeerName, peerUser, 'chat-peer-name');
    }

    updateChatRoomAccessUI(existingConv, mutual, peerName);

    el.messagesInboxView?.classList.add('hidden');
    el.messagesChatView?.classList.remove('hidden');
    renderChatMessages();

    if (mutual && !existingConv) {
      ensureConversationInCloud(myUid, friendUid, true).catch(err => {
        console.warn('ensureConversationInCloud:', err);
      });
    } else if (existingConv) {
      if (mutual && existingConv.status !== 'accepted') {
        ensureConversationInCloud(myUid, friendUid, true).catch(() => {});
      }
      markConversationReadInCloud(existingConv, myUid).catch(() => {});
    }

    state.activeChatMessagesUnsub = subscribeConversationMessages(
      convId,
      msgs => {
        if (state.activeChatConvId !== convId) return;
        state.activeChatMessages = msgs;
        renderChatMessages();
        const conv = state.conversations.find(c => c.id === convId);
        if (conv) {
          updateChatRoomAccessUI(conv, mutual, peerName);
          markConversationReadInCloud(conv, myUid).catch(() => {});
        }
      },
      err => {
        console.warn('Chat messages listener warning:', err);
      }
    );

    if (!existingConv || existingConv.status !== 'declined') {
      setTimeout(() => el.chatMessageInput?.focus(), 140);
    }
  }

  function openMessagesPage(targetFriendUid = null) {
    closeFeedDrawer();
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để nhắn tin!');
      switchTab('tab-account');
      return;
    }
    showOverlay(el.messagesPage);
    syncDetailPageBodyLock();
    if (targetFriendUid) {
      openChatWithFriend(targetFriendUid);
    } else {
      backToMessagesInbox();
    }
  }

  function closeMessagesPage() {
    cancelChatVoiceRecording();
    clearPendingChatAttachments();
    if (typeof state.activeChatMessagesUnsub === 'function') {
      state.activeChatMessagesUnsub();
      state.activeChatMessagesUnsub = null;
    }
    state.activeChatFriendUid = null;
    state.activeChatConvId = null;
    state.activeChatMessages = [];
    animateHideOverlay(el.messagesPage, () => {
      syncDetailPageBodyLock();
    }, 185);
  }

  async function handleSendChatMessage(e) {
    e.preventDefault();
    if (state.isSendingChatMessage) return;
    if (!state.currentUser || !state.activeChatFriendUid) return;

    const myUid = state.currentUser.id;
    const friendUid = state.activeChatFriendUid;
    const convId = getConversationId(myUid, friendUid);
    const existingConv = state.conversations.find(c => c.id === convId) || null;
    const mutual = isMutualFriend(myUid, friendUid);

    if (!mutual && existingConv && existingConv.status === 'declined') {
      showToast(
        existingConv.requestedBy === myUid
          ? 'Người nhận đã từ chối tin nhắn chờ từ bạn.'
          : 'Bạn đã từ chối tin nhắn chờ này.',
        true
      );
      return;
    }

    const text = cleanString(el.chatMessageInput?.value || '');
    const stk = state.pendingChatSticker;
    const hasSticker = Boolean(stk && (stk.url || stk.imageUrl));
    const mediaDraft = state.pendingChatMedia;
    if (!text && !hasSticker && !mediaDraft) {
      return;
    }

    state.isSendingChatMessage = true;
    if (el.btnSendChatMessage) el.btnSendChatMessage.disabled = true;

    const optimisticId = `tmp_${Date.now()}`;
    const optimisticMedia = mediaDraft
      ? [{
          type: mediaDraft.type,
          url: mediaDraft.previewUrl,
          ...(mediaDraft.durationSec ? { durationSec: mediaDraft.durationSec } : {})
        }]
      : [];

    state.activeChatMessages = [
      ...state.activeChatMessages,
      {
        id: optimisticId,
        senderUid: myUid,
        text,
        ...(hasSticker ? { sticker: stk } : {}),
        ...(optimisticMedia.length > 0 ? { media: optimisticMedia } : {}),
        createdAt: Date.now()
      }
    ];
    if (el.chatMessageInput) el.chatMessageInput.value = '';
    state.pendingChatSticker = null;
    state.pendingChatMedia = null;
    renderPendingChatAttachments();
    renderChatMessages();

    try {
      let uploadedMediaList = [];
      if (mediaDraft && mediaDraft.file) {
        const uploaded = await uploadChatMediaAttachment(myUid, {
          type: mediaDraft.type,
          file: mediaDraft.file,
          durationSec: mediaDraft.durationSec
        });
        uploadedMediaList = [uploaded];
      }
      await sendChatMessageInCloud(myUid, friendUid, {
        text,
        sticker: hasSticker ? stk : null,
        media: uploadedMediaList,
        isMutualFriend: mutual
      });
    } catch (err) {
      state.activeChatMessages = state.activeChatMessages.filter(m => m.id !== optimisticId);
      renderChatMessages();
      console.error(err);
      showToast(formatActionError(err, 'Không thể gửi tin nhắn. Vui lòng thử lại.'), true);
    } finally {
      if (mediaDraft?.previewUrl && String(mediaDraft.previewUrl).startsWith('blob:')) {
        try {
          URL.revokeObjectURL(mediaDraft.previewUrl);
        } catch {}
      }
      state.isSendingChatMessage = false;
      updateChatRoomAccessUI(state.conversations.find(c => c.id === convId) || existingConv, mutual);
    }
  }

  function isSafeMediaUrl(raw) {
    if (typeof raw !== 'string') return false;
    const trimmed = raw.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('blob:')) return true;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
    if (/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return true;
    if (/^data:video\/(?:mp4|webm|quicktime);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return true;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function openMediaLightbox(src) {
    if (!isSafeMediaUrl(src) || !el.mediaLightboxModal || !el.mediaLightboxImg) return;
    el.mediaLightboxImg.src = src;
    showOverlay(el.mediaLightboxModal);
  }

  function closeMediaLightbox() {
    animateHideOverlay(el.mediaLightboxModal, () => {
      if (el.mediaLightboxImg && el.mediaLightboxModal?.classList.contains('hidden')) {
        el.mediaLightboxImg.src = '';
      }
    }, 160);
  }

  // ==========================================================================
  // DEDICATED COMMUNITY SEARCH PAGE & SMART RANKING ENGINE
  // ==========================================================================
  const COMM_RECENT_SEARCHES_KEY = 'jraifast_comm_recent_searches_v1';

  function loadCommRecentSearches() {
    try {
      const parsed = JSON.parse(localStorage.getItem(COMM_RECENT_SEARCHES_KEY) || '[]');
      return Array.isArray(parsed)
        ? parsed.map(x => String(x || '').trim()).filter(Boolean).slice(0, 8)
        : [];
    } catch {
      return [];
    }
  }

  function persistCommRecentSearches(list) {
    try {
      localStorage.setItem(COMM_RECENT_SEARCHES_KEY, JSON.stringify((list || []).slice(0, 8)));
    } catch {}
  }

  function saveCommRecentSearch(rawQuery) {
    const cleaned = String(rawQuery || '').trim().replace(/\s+/g, ' ');
    if (cleaned.length < 1) return;
    const norm = normalizeCommSearchText(cleaned);
    const next = [cleaned, ...(state.commRecentSearches || []).filter(item => normalizeCommSearchText(item) !== norm)].slice(0, 8);
    state.commRecentSearches = next;
    persistCommRecentSearches(next);
  }

  function clearCommRecentSearches() {
    state.commRecentSearches = [];
    persistCommRecentSearches([]);
    if (state.commSearchViewMode === 'discovery') {
      renderCommSearchDiscovery();
    }
  }

  function normalizeCommChar(ch) {
    if (!ch) return '';
    if (ch === 'đ' || ch === 'Đ') return 'd';
    if (ch === 'ƀ' || ch === 'Ƀ' || ch === 'ᵬ' || ch === 'Ᵽ') return 'b';
    if (ch === 'ӑ' || ch === 'Ӑ') return 'a';
    return ch
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  }

  function normalizeCommSearchText(str) {
    if (!str) return '';
    return String(str)
      .replace(/[đĐ]/g, 'd')
      .replace(/[ƀɃᵬⱣ]/g, 'b')
      .replace(/[ӑӐ]/g, 'a')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function tokenizeCommSearch(rawQuery) {
    const clean = String(rawQuery || '').trim();
    if (!clean) return [];
    return clean
      .split(/\s+/)
      .map(tok => tok.replace(/^[@#]+/, ''))
      .map(normalizeCommSearchText)
      .filter(Boolean);
  }

  function highlightMatchedTerms(rawText, rawQuery) {
    const text = String(rawText || '');
    const query = String(rawQuery || '').trim();
    if (!text) return '';
    if (!query) return escapeHTML(text);

    const tokens = Array.from(new Set(tokenizeCommSearch(query))).filter(t => t.length >= 1);
    if (tokens.length === 0) return escapeHTML(text);

    let normStr = '';
    const normToOrigStart = [];
    const normToOrigEnd = [];
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const folded = normalizeCommChar(ch);
      for (let k = 0; k < folded.length; k++) {
        normStr += folded[k];
        normToOrigStart.push(i);
        normToOrigEnd.push(i + 1);
      }
    }
    if (!normStr) return escapeHTML(text);

    const ranges = [];
    tokens.forEach(tok => {
      let from = 0;
      while (from < normStr.length) {
        const hitIdx = normStr.indexOf(tok, from);
        if (hitIdx === -1) break;
        const startOrig = normToOrigStart[hitIdx];
        const endOrig = normToOrigEnd[hitIdx + tok.length - 1];
        if (typeof startOrig === 'number' && typeof endOrig === 'number' && endOrig > startOrig) {
          ranges.push([startOrig, endOrig]);
        }
        from = hitIdx + tok.length;
      }
    });

    if (ranges.length === 0) return escapeHTML(text);
    ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const merged = [ranges[0]];
    for (let i = 1; i < ranges.length; i++) {
      const prev = merged[merged.length - 1];
      const cur = ranges[i];
      if (cur[0] <= prev[1]) {
        prev[1] = Math.max(prev[1], cur[1]);
      } else {
        merged.push(cur);
      }
    }

    let out = '';
    let cursor = 0;
    merged.forEach(([start, end]) => {
      if (start > cursor) out += escapeHTML(text.slice(cursor, start));
      out += `<mark class="comm-search-highlight">${escapeHTML(text.slice(start, end))}</mark>`;
      cursor = end;
    });
    if (cursor < text.length) out += escapeHTML(text.slice(cursor));
    return out;
  }

  function getUserFollowerCount(uid) {
    if (!uid) return 0;
    return state.followEdges.filter(e => e.targetUid === uid).length;
  }

  function scoreAndRankUsers(usersList, rawQuery, sortMode = 'relevance') {
    const trimmed = String(rawQuery || '').trim();
    const isAtQuery = trimmed.startsWith('@');
    const cleanRawLower = trimmed.replace(/^@+/, '').toLowerCase();
    const normFull = normalizeCommSearchText(trimmed.replace(/^@+/, ''));
    const tokens = tokenizeCommSearch(trimmed);
    const myUid = state.currentUser?.id || '';

    const ranked = [];
    (usersList || []).forEach(user => {
      if (!user || !user.id) return;
      const displayName = String(user.name || '');
      const username = String(user.username || '');
      const normName = normalizeCommSearchText(displayName);
      const normUser = normalizeCommSearchText(username);
      const lowerName = displayName.toLowerCase();
      const lowerUser = username.toLowerCase();
      const followersCount = getUserFollowerCount(user.id);
      const postsCount = getUserPostsCount(user.id);
      const pointsAll = Number(user.pointsAll || 0);
      const wordsAdded = Number(user.wordsAdded || 0);
      const authorityBoost = Math.log1p(followersCount * 3 + pointsAll * 1.2 + wordsAdded * 2 + postsCount * 2) * 4;
      const followingBoost = myUid && isFollowingUid(myUid, user.id) ? 14 : 0;

      let textScore = 0;
      if (normFull) {
        if (normUser && normUser === normFull) textScore += 160;
        else if (normName === normFull) textScore += 145;
        else if (normUser && normUser.startsWith(normFull)) textScore += 110;
        else if (normName.startsWith(normFull)) textScore += 98;
        else if (normName.includes(` ${normFull}`)) textScore += 74;
        else if ((normUser && normUser.includes(normFull)) || normName.includes(normFull)) textScore += 52;

        if (lowerUser && lowerUser === cleanRawLower) textScore += 28;
        else if (lowerName === cleanRawLower) textScore += 24;
        else if (lowerName.includes(cleanRawLower) || (lowerUser && lowerUser.includes(cleanRawLower))) textScore += 12;

        if (tokens.length > 0) {
          const hay = `${normName} ${normUser}`.trim();
          let matchedTokens = 0;
          tokens.forEach(tok => {
            if (hay.includes(tok)) {
              matchedTokens += 1;
              if (normName.split(' ').some(w => w.startsWith(tok)) || (normUser && normUser.startsWith(tok))) {
                textScore += 22;
              } else {
                textScore += 12;
              }
            }
          });
          if (matchedTokens === 0 && textScore === 0) return;
          textScore += (matchedTokens / tokens.length) * 35;
        }
        if (isAtQuery && normUser && normUser.includes(normFull)) {
          textScore += 30;
        }
        if (textScore <= 0) return;
      }

      const finalScore =
        sortMode === 'top'
          ? authorityBoost * 4 + textScore * 0.4 + followersCount * 2 + pointsAll
          : sortMode === 'newest'
            ? Number(user.createdAt || 0)
            : textScore + authorityBoost + followingBoost;

      ranked.push({
        user,
        followersCount,
        postsCount,
        pointsAll,
        score: finalScore
      });
    });

    ranked.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.followersCount !== a.followersCount) return b.followersCount - a.followersCount;
      return b.pointsAll - a.pointsAll;
    });

    return ranked;
  }

  function scoreThreadSearch(thread, rawQuery, sortMode = 'relevance') {
    const trimmed = String(rawQuery || '').trim();
    const likesCount = Array.isArray(thread.likes) ? thread.likes.length : 0;
    const repliesList = Array.isArray(thread.replies) ? thread.replies : [];
    const repliesCount = repliesList.length;
    const ageHours = Math.max(0, (Date.now() - Number(thread.createdAt || Date.now())) / 3600000);
    const gravityScore = ((likesCount * 2.2 + repliesCount * 3.1 + (thread.isPinned ? 2 : 0)) + 1) / Math.pow(ageHours + 2, 1.12);

    if (!trimmed) {
      if (sortMode === 'top') return gravityScore * 100 + likesCount * 3 + repliesCount * 4;
      return Number(thread.createdAt || 0);
    }

    const isTagQuery = trimmed.startsWith('#');
    const isAtQuery = trimmed.startsWith('@');
    const cleanLower = trimmed.replace(/^[@#]+/, '').toLowerCase();
    const normFull = normalizeCommSearchText(trimmed.replace(/^[@#]+/, ''));
    const tokens = tokenizeCommSearch(trimmed);

    const authorUser = state.users.find(
      u => u.id === thread.authorId || u.id === thread.authorUid || u.name === thread.authorName
    );
    const normContent = normalizeCommSearchText(thread.content || '');
    const normTag = normalizeCommSearchText(thread.tag || '');
    const normAuthor = normalizeCommSearchText(authorUser ? authorUser.name : (thread.authorName || ''));
    const normAuthorUsername = normalizeCommSearchText(authorUser?.username || '');
    const normReplies = normalizeCommSearchText(repliesList.map(r => `${r.authorName || ''} ${r.text || ''}`).join(' '));

    let textScore = 0;
    if (normFull) {
      if (normTag && normTag === normFull) textScore += 130;
      else if (normTag && normTag.includes(normFull)) textScore += 75;

      if (normContent === normFull) textScore += 140;
      else if (normContent.startsWith(normFull)) textScore += 88;
      else if (normContent.includes(` ${normFull}`)) textScore += 68;
      else if (normContent.includes(normFull)) textScore += 54;

      if (normAuthor === normFull || (normAuthorUsername && normAuthorUsername === normFull)) textScore += 96;
      else if (normAuthor.includes(normFull) || (normAuthorUsername && normAuthorUsername.includes(normFull))) textScore += 50;

      if (normReplies && normReplies.includes(normFull)) textScore += 22;

      if ((thread.content || '').toLowerCase().includes(cleanLower)) textScore += 16;
    }

    if (tokens.length > 0) {
      const combined = `${normContent} ${normTag} ${normAuthor} ${normAuthorUsername} ${normReplies}`;
      let matched = 0;
      tokens.forEach(tok => {
        if (normTag.includes(tok)) {
          textScore += 28;
          matched += 1;
        } else if (normContent.includes(tok)) {
          textScore += 22;
          matched += 1;
        } else if (normAuthor.includes(tok) || (normAuthorUsername && normAuthorUsername.includes(tok))) {
          textScore += 18;
          matched += 1;
        } else if (normReplies.includes(tok)) {
          textScore += 10;
          matched += 1;
        } else if (combined.includes(tok)) {
          matched += 1;
          textScore += 8;
        }
      });
      if (matched === 0 && textScore === 0) return -1;
      textScore += (matched / tokens.length) * 32;
    }

    if (isTagQuery && normTag.includes(normFull)) textScore += 40;
    if (isAtQuery && (normAuthorUsername.includes(normFull) || normAuthor.includes(normFull))) textScore += 40;

    if (textScore <= 0) return -1;

    if (sortMode === 'newest') return Number(thread.createdAt || 0);
    if (sortMode === 'top') return gravityScore * 120 + likesCount * 4 + repliesCount * 5 + textScore * 0.25;
    return textScore + Math.min(35, gravityScore * 8) + Math.max(0, 12 - ageHours * 0.08);
  }

  function scoreDictionaryWordMatch(item, rawQuery) {
    const trimmed = String(rawQuery || '').trim();
    if (!trimmed) return 1;
    const normQ = normalizeCommSearchText(trimmed.replace(/^[@#]+/, ''));
    const tokens = tokenizeCommSearch(trimmed);
    const jrai = normalizeCommSearchText(item.tiengJrai || '');
    const viet = normalizeCommSearchText(item.tiengViet || '');
    const pos = normalizeCommSearchText(item.loaiTu || '');
    const exJrai = normalizeCommSearchText(item.viDuJrai || '');
    const exViet = normalizeCommSearchText(item.viDuViet || '');

    let sc = 0;
    if (normQ) {
      if (jrai === normQ || viet === normQ) sc += 150;
      else if (jrai.startsWith(normQ) || viet.startsWith(normQ)) sc += 95;
      else if (jrai.includes(` ${normQ}`) || viet.includes(` ${normQ}`)) sc += 70;
      else if (jrai.includes(normQ) || viet.includes(normQ)) sc += 52;
      else if (exJrai.includes(normQ) || exViet.includes(normQ) || pos.includes(normQ)) sc += 24;
    }
    if (tokens.length > 0) {
      const hay = `${jrai} ${viet} ${pos} ${exJrai} ${exViet}`;
      let hits = 0;
      tokens.forEach(tok => {
        if (jrai.includes(tok) || viet.includes(tok)) {
          sc += 24;
          hits += 1;
        } else if (hay.includes(tok)) {
          sc += 10;
          hits += 1;
        }
      });
      if (hits === 0 && sc === 0) return -1;
      sc += (hits / tokens.length) * 28;
    }
    return sc > 0 ? sc : -1;
  }

  function renderSearchUserCardHtml(entry, rawQuery = '') {
    const { user, followersCount, postsCount, pointsAll } = entry;
    const myUid = state.currentUser?.id || '';
    const attrs = getStyledNameAttrs(user);
    const badges = getUserBadges(user, false, getUserBadgeStats(user.id), state.systemOverrides);
    const badgesHtml = badges.slice(0, 3).map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
    const isMe = Boolean(myUid && myUid === user.id);
    const following = Boolean(myUid && !isMe && isFollowingUid(myUid, user.id));
    const mutual = Boolean(myUid && !isMe && isMutualFriend(myUid, user.id));
    const handleHtml = user.username
      ? `@${rawQuery ? highlightMatchedTerms(user.username, rawQuery) : escapeHTML(user.username)}`
      : '';
    const subParts = [
      handleHtml,
      `${followersCount} theo dõi`,
      `${postsCount} bài đăng`,
      `${pointsAll} điểm`
    ].filter(Boolean);

    return `
      <div class="comm-user-search-card" data-search-user-id="${escapeHTML(user.id)}">
        <div class="comm-user-search-main">
          ${renderUserAvatarHtml(user, 42)}
          <div class="comm-user-search-meta">
            <div class="comm-user-search-name-row">
              <span class="comm-user-search-name ${attrs.className}"${attrs.styleAttr}>${
                rawQuery
                  ? highlightMatchedTerms(user.name || 'Thành viên', rawQuery)
                  : renderStyledNameHtml(user.name || 'Thành viên', user)
              }</span>
              ${badgesHtml}
            </div>
            <div class="comm-user-search-sub">${subParts.join(' · ')}</div>
          </div>
        </div>
        ${isMe
          ? `<span class="badge-chip-label">Bạn</span>`
          : `<button type="button" class="btn-follow-inline ${following ? 'following' : ''}" data-search-follow-uid="${escapeHTML(user.id)}">${
              mutual ? 'Bạn bè' : following ? 'Đang theo dõi' : '+ Theo dõi'
            }</button>`}
      </div>
    `;
  }

  function bindSearchUserCardsEvents(container) {
    if (!container) return;
    container.querySelectorAll('.comm-user-search-card[data-search-user-id]').forEach(card => {
      card.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-search-follow-uid]')) return;
        const uid = card.getAttribute('data-search-user-id');
        if (uid) openUserProfileModal(uid);
      });
    });
    container.querySelectorAll('[data-search-follow-uid]').forEach(btn => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const uid = btn.getAttribute('data-search-follow-uid');
        if (uid) toggleFollowTargetUid(uid);
      });
    });
  }

  function seededShuffleList(items, seedNumber) {
    const arr = [...items];
    let s = (Number(seedNumber) || 1) * 9301 + 49297;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildCommunitySuggestionsPool() {
    const seenNorm = new Set();
    const pool = [];
    const pushItem = (label, query) => {
      const cleanLabel = String(label || '').trim();
      const cleanQuery = String(query || cleanLabel).trim();
      const norm = normalizeCommSearchText(cleanQuery);
      if (!cleanLabel || !norm || seenNorm.has(norm)) return;
      seenNorm.add(norm);
      pool.push({ label: cleanLabel, query: cleanQuery });
    };

    const viewableThreads = state.threads.filter(canViewThread);
    const rankedThreads = [...viewableThreads].sort((a, b) => scoreThreadSearch(b, '', 'top') - scoreThreadSearch(a, '', 'top'));
    rankedThreads.slice(0, 10).forEach(t => {
      const txt = String(t.content || '').replace(/\s+/g, ' ').trim();
      if (txt.length >= 4) {
        const snippet = txt.split(' ').slice(0, 6).join(' ');
        pushItem(snippet, snippet);
      }
      if (t.tag) pushItem(`#${t.tag}`, `#${t.tag}`);
    });

    ['#hỏi-đáp', '#dịch-thuật', '#ngữ-pháp', '#văn-hóa', '#giao-lưu'].forEach(tag => {
      pushItem(tag, tag);
    });

    const topUsers = scoreAndRankUsers(state.users, '', 'top').slice(0, 6);
    topUsers.forEach(({ user }) => {
      if (user.username) pushItem(`@${user.username}`, `@${user.username}`);
      else if (user.name) pushItem(user.name, user.name);
    });

    ['nhà rông', 'cồng chiêng', 'xin chào', 'cảm ơn', 'học tiếng Jrai', 'amĭ ama'].forEach(phrase => {
      pushItem(phrase, phrase);
    });

    if (Array.isArray(state.dictionary) && state.dictionary.length > 0) {
      state.dictionary.slice(0, 8).forEach(w => {
        if (w.tiengViet) pushItem(w.tiengViet, w.tiengViet);
      });
    }

    return pool;
  }

  function getTrendArrowSvg() {
    return `
      <span class="comm-sp-trend-arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/>
          <polyline points="16 7 22 7 22 13"/>
        </svg>
      </span>
    `;
  }

  function renderCommSearchDiscovery() {
    if (el.commSpRecentWrap) {
      const recents = state.commRecentSearches || [];
      if (recents.length === 0) {
        el.commSpRecentWrap.classList.add('hidden');
        el.commSpRecentWrap.innerHTML = '';
      } else {
        el.commSpRecentWrap.classList.remove('hidden');
        el.commSpRecentWrap.innerHTML = `
          <div class="comm-sp-section-head">
            <h3 class="comm-sp-section-title">Tìm kiếm gần đây</h3>
            <button type="button" class="comm-sp-refresh-btn" data-clear-recent-sp="1">Xóa tất cả</button>
          </div>
          <div class="comm-sp-recent-chips">
            ${recents.map(q => `<button type="button" class="comm-sp-recent-chip" data-sp-query="${escapeHTML(q)}">${escapeHTML(q)}</button>`).join('')}
          </div>
        `;
        el.commSpRecentWrap.querySelector('[data-clear-recent-sp]')?.addEventListener('click', clearCommRecentSearches);
        el.commSpRecentWrap.querySelectorAll('[data-sp-query]').forEach(btn => {
          btn.addEventListener('click', () => {
            const q = btn.getAttribute('data-sp-query') || '';
            submitCommunitySearch(q);
          });
        });
      }
    }

    if (el.commSpYouMayLikeList) {
      const pool = buildCommunitySuggestionsPool();
      const ordered = state.commSuggestShuffleSeed > 0
        ? seededShuffleList(pool, state.commSuggestShuffleSeed)
        : pool;
      const picks = ordered.slice(0, 8);
      if (picks.length === 0) {
        el.commSpYouMayLikeList.innerHTML = '<p class="empty-list-notice">Chưa có gợi ý nào lúc này.</p>';
      } else {
        el.commSpYouMayLikeList.innerHTML = picks.map((item, idx) => `
          <button type="button" class="comm-sp-suggest-row ${idx < 2 ? 'is-hot' : ''}" data-sp-suggest-q="${escapeHTML(item.query)}">
            <span class="comm-sp-dot" aria-hidden="true"></span>
            <span>${escapeHTML(item.label)}</span>
          </button>
        `).join('');
        el.commSpYouMayLikeList.querySelectorAll('[data-sp-suggest-q]').forEach(btn => {
          btn.addEventListener('click', () => {
            const q = btn.getAttribute('data-sp-suggest-q') || '';
            submitCommunitySearch(q);
          });
        });
      }
    }

    if (el.commSpTrendingTabs) {
      el.commSpTrendingTabs.querySelectorAll('[data-trending-tab]').forEach(tabBtn => {
        const key = tabBtn.getAttribute('data-trending-tab');
        tabBtn.classList.toggle('active', key === state.commSearchTrendingTab);
      });
    }

    if (el.commSpTrendingList) {
      if (state.commSearchTrendingTab === 'creators') {
        const creators = scoreAndRankUsers(state.users, '', 'top').slice(0, 8);
        if (creators.length === 0) {
          el.commSpTrendingList.innerHTML = '<p class="empty-list-notice">Chưa có thành viên nổi bật.</p>';
        } else {
          el.commSpTrendingList.innerHTML = creators.map(({ user, followersCount, postsCount, pointsAll }, idx) => {
            const handleTxt = user.username ? `@${user.username} · ` : '';
            const subtitle = `${handleTxt}${followersCount} theo dõi · ${postsCount} bài đăng · ${pointsAll} điểm`;
            return `
              <button type="button" class="comm-sp-trend-row ${idx < 3 ? 'is-top' : ''}" data-sp-trend-uid="${escapeHTML(user.id)}">
                <span class="comm-sp-dot" aria-hidden="true"></span>
                ${renderUserAvatarHtml(user, 34)}
                <div class="comm-sp-trend-meta">
                  <div class="comm-sp-trend-title-line">
                    <span class="comm-sp-trend-title">${escapeHTML(user.name || 'Thành viên')}</span>
                    ${idx < 3 ? getTrendArrowSvg() : ''}
                  </div>
                  <span class="comm-sp-trend-sub">${escapeHTML(subtitle)}</span>
                </div>
              </button>
            `;
          }).join('');
          el.commSpTrendingList.querySelectorAll('[data-sp-trend-uid]').forEach(row => {
            row.addEventListener('click', () => {
              const uid = row.getAttribute('data-sp-trend-uid');
              if (uid) openUserProfileModal(uid);
            });
          });
        }
      } else {
        const viewableThreads = state.threads.filter(canViewThread);
        const rankedTopics = [...viewableThreads]
          .map(t => ({
            thread: t,
            score: scoreThreadSearch(t, '', 'top'),
            likes: Array.isArray(t.likes) ? t.likes.length : 0,
            replies: Array.isArray(t.replies) ? t.replies.length : 0
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 6);

        const trendItems = [];
        const usedTitles = new Set();
        rankedTopics.forEach(({ thread, likes, replies }) => {
          const cleanContent = String(thread.content || '').replace(/\s+/g, ' ').trim();
          const title = cleanContent
            ? (cleanContent.length > 52 ? `${cleanContent.slice(0, 52)}...` : cleanContent)
            : `#${thread.tag || 'thảo-luận'}`;
          const searchQ = cleanContent
            ? cleanContent.split(' ').slice(0, 5).join(' ')
            : `#${thread.tag || 'thảo-luận'}`;
          const normTitle = normalizeCommSearchText(searchQ);
          if (!normTitle || usedTitles.has(normTitle)) return;
          usedTitles.add(normTitle);
          const reason =
            likes + replies >= 5
              ? `Lượng tương tác cao · ${likes} thích · ${replies} bình luận`
              : thread.isPinned
                ? 'Chủ đề được ghim trong cộng đồng'
                : `Đang thảo luận sôi nổi · #${thread.tag || 'thảo-luận'}`;
          trendItems.push({ title, searchQ, reason });
        });

        [
          { title: 'Hỏi đáp từ vựng Jrai hằng ngày', searchQ: '#hỏi-đáp', reason: 'Chủ đề thảo luận phổ biến' },
          { title: 'Văn hóa Nhà Rông & Cồng Chiêng Tây Nguyên', searchQ: '#văn-hóa', reason: 'Thịnh hành trong cộng đồng' },
          { title: 'Chia sẻ mẹo dịch thuật Việt – Jrai', searchQ: '#dịch-thuật', reason: 'Nhiều thành viên quan tâm' }
        ].forEach(fallback => {
          const norm = normalizeCommSearchText(fallback.searchQ);
          if (trendItems.length < 6 && !usedTitles.has(norm)) {
            usedTitles.add(norm);
            trendItems.push(fallback);
          }
        });

        el.commSpTrendingList.innerHTML = trendItems.map((item, idx) => `
          <button type="button" class="comm-sp-trend-row ${idx < 3 ? 'is-top' : ''}" data-sp-trend-q="${escapeHTML(item.searchQ)}">
            <span class="comm-sp-dot" aria-hidden="true"></span>
            <div class="comm-sp-trend-meta">
              <div class="comm-sp-trend-title-line">
                <span class="comm-sp-trend-title">${escapeHTML(item.title)}</span>
                ${idx < 3 ? getTrendArrowSvg() : ''}
              </div>
              <span class="comm-sp-trend-sub">${escapeHTML(item.reason)}</span>
            </div>
          </button>
        `).join('');

        el.commSpTrendingList.querySelectorAll('[data-sp-trend-q]').forEach(row => {
          row.addEventListener('click', () => {
            const q = row.getAttribute('data-sp-trend-q') || '';
            submitCommunitySearch(q);
          });
        });
      }
    }
  }

  function renderCommSearchAutocomplete(rawQuery) {
    if (!el.commSpAutocompleteList) return;
    const q = String(rawQuery || '').trim();
    if (!q) {
      el.commSpAutocompleteList.innerHTML = '';
      return;
    }

    const searchIconSvg = `
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="7.5"/><line x1="20.5" y1="20.5" x2="16.3" y2="16.3"/>
      </svg>
    `;

    const rowsHtml = [];
    rowsHtml.push(`
      <button type="button" class="comm-sp-auto-item" data-sp-auto-q="${escapeHTML(q)}">
        <span class="comm-sp-auto-icon">${searchIconSvg}</span>
        <div class="comm-sp-auto-main">
          <span class="comm-sp-auto-title">Tìm kiếm "${escapeHTML(q)}"</span>
          <span class="comm-sp-auto-sub">Xem tất cả Bài đăng, Video, Ảnh, Người dùng &amp; Từ vựng</span>
        </div>
      </button>
    `);

    const userHits = scoreAndRankUsers(state.users, q, 'relevance').slice(0, 4);
    userHits.forEach(({ user }) => {
      rowsHtml.push(`
        <button type="button" class="comm-sp-auto-item" data-sp-auto-uid="${escapeHTML(user.id)}">
          ${renderUserAvatarHtml(user, 30)}
          <div class="comm-sp-auto-main">
            <span class="comm-sp-auto-title">${highlightMatchedTerms(user.name || 'Thành viên', q)}</span>
            <span class="comm-sp-auto-sub">${user.username ? `@${escapeHTML(user.username)} · ` : ''}Hồ sơ thành viên</span>
          </div>
        </button>
      `);
    });

    const pool = buildCommunitySuggestionsPool();
    const normQ = normalizeCommSearchText(q.replace(/^[@#]+/, ''));
    const phraseHits = [];
    const seenPhrase = new Set([normalizeCommSearchText(q)]);
    pool.forEach(item => {
      const n = normalizeCommSearchText(item.query);
      if (seenPhrase.has(n)) return;
      if (n.includes(normQ)) {
        seenPhrase.add(n);
        phraseHits.push(item);
      }
    });

    if (Array.isArray(state.dictionary)) {
      for (let i = 0; i < state.dictionary.length && phraseHits.length < 7; i++) {
        const w = state.dictionary[i];
        const j = String(w.tiengJrai || '').trim();
        const v = String(w.tiengViet || '').trim();
        if (normalizeCommSearchText(`${j} ${v}`).includes(normQ)) {
          const phrase = normalizeCommSearchText(j).includes(normQ) ? j : v;
          const np = normalizeCommSearchText(phrase);
          if (phrase && !seenPhrase.has(np)) {
            seenPhrase.add(np);
            phraseHits.push({ label: `${j} — ${v}`, query: phrase });
          }
        }
      }
    }

    phraseHits.slice(0, 6).forEach(hit => {
      rowsHtml.push(`
        <button type="button" class="comm-sp-auto-item" data-sp-auto-q="${escapeHTML(hit.query)}">
          <span class="comm-sp-auto-icon">${searchIconSvg}</span>
          <div class="comm-sp-auto-main">
            <span class="comm-sp-auto-title">${highlightMatchedTerms(hit.label, q)}</span>
          </div>
        </button>
      `);
    });

    el.commSpAutocompleteList.innerHTML = rowsHtml.join('');

    el.commSpAutocompleteList.querySelectorAll('[data-sp-auto-q]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextQ = btn.getAttribute('data-sp-auto-q') || '';
        submitCommunitySearch(nextQ);
      });
    });

    el.commSpAutocompleteList.querySelectorAll('[data-sp-auto-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-sp-auto-uid');
        if (uid) openUserProfileModal(uid);
      });
    });
  }

  function getCommSearchResultsBundle(rawQuery, sortMode = 'relevance') {
    const query = String(rawQuery || '').trim();
    const matchedUsers = scoreAndRankUsers(state.users, query, sortMode);

    const viewableThreads = state.threads.filter(canViewThread);
    const threadEntries = [];
    viewableThreads.forEach(thread => {
      const sc = scoreThreadSearch(thread, query, sortMode);
      if (sc < 0) return;
      threadEntries.push({ thread, score: sc });
    });

    threadEntries.sort((a, b) => {
      if (sortMode === 'newest') {
        return Number(b.thread.createdAt || 0) - Number(a.thread.createdAt || 0);
      }
      if (b.score !== a.score) return b.score - a.score;
      return Number(b.thread.createdAt || 0) - Number(a.thread.createdAt || 0);
    });

    const matchedThreads = threadEntries.map(e => e.thread);
    const matchedVideoThreads = matchedThreads.filter(
      t => Array.isArray(t.media) && t.media.some(m => m && m.type === 'video' && m.url)
    );
    const matchedPhotoItems = [];
    matchedThreads.forEach(t => {
      const imgs = Array.isArray(t.media) ? t.media.filter(m => m && m.type === 'image' && m.url) : [];
      imgs.forEach(img => {
        matchedPhotoItems.push({ thread: t, imgUrl: img.url });
      });
    });

    const wordEntries = [];
    (state.dictionary || []).forEach(word => {
      const sc = scoreDictionaryWordMatch(word, query);
      if (sc > 0) wordEntries.push({ word, score: sc });
    });
    wordEntries.sort((a, b) => b.score - a.score);
    const matchedWords = wordEntries.slice(0, 40).map(e => e.word);

    return {
      query,
      matchedUsers,
      matchedThreads,
      matchedVideoThreads,
      matchedPhotoItems,
      matchedWords
    };
  }

  function renderWordResultCardsHtml(words, rawQuery) {
    return words.map(w => `
      <div class="comm-sp-word-card" data-sp-word-q="${escapeHTML(w.tiengViet || w.tiengJrai || '')}">
        <div class="comm-sp-word-main">
          <span class="comm-sp-word-jrai">${highlightMatchedTerms(w.tiengJrai || '', rawQuery)}</span>
          <span class="comm-sp-word-vi">${highlightMatchedTerms(w.tiengViet || '', rawQuery)}</span>
        </div>
        ${w.loaiTu ? `<span class="comm-sp-word-pos">${escapeHTML(w.loaiTu)}</span>` : ''}
      </div>
    `).join('');
  }

  function bindSearchWordCardsEvents(container) {
    if (!container) return;
    container.querySelectorAll('.comm-sp-word-card[data-sp-word-q]').forEach(card => {
      card.addEventListener('click', () => {
        const wordQ = card.getAttribute('data-sp-word-q') || '';
        if (!wordQ) return;
        closeCommunitySearchPage();
        switchTab('tab-translate');
        if (el.searchInput) {
          el.searchInput.value = wordQ;
        }
        state.direction = 'vi-jrai';
        updateDirectionLabels?.();
        performSearch(wordQ);
      });
    });
  }

  function renderMediaGridCardsHtml(items, mode, rawQuery) {
    return items.map(entry => {
      const thread = entry.thread;
      const authorUser = state.users.find(
        u => u.id === thread.authorId || u.id === thread.authorUid || u.name === thread.authorName
      );
      const authorName = authorUser ? authorUser.name : (thread.authorName || 'Thành viên');
      const likesCount = Array.isArray(thread.likes) ? thread.likes.length : 0;
      const caption = String(thread.content || '').trim() || `#${thread.tag || 'thảo-luận'}`;
      const safeVideoUrl = isSafeMediaUrl(entry.videoUrl) ? entry.videoUrl : '';
      const safeImgUrl = isSafeMediaUrl(entry.imgUrl) ? entry.imgUrl : '';
      const mediaHtml = mode === 'video'
        ? (safeVideoUrl ? `
          <video src="${escapeHTML(safeVideoUrl)}" preload="metadata" muted playsinline></video>
          <span class="comm-sp-video-badge">
            <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
            Video
          </span>
        ` : '')
        : (safeImgUrl ? `<img src="${escapeHTML(safeImgUrl)}" alt="Ảnh bài đăng" loading="lazy" data-sp-lightbox="${escapeHTML(safeImgUrl)}" />` : '');

      return `
        <div class="comm-sp-media-card" data-sp-thread-id="${escapeHTML(thread.id)}">
          <div class="comm-sp-media-thumb-box">${mediaHtml}</div>
          <div class="comm-sp-media-meta">
            <div class="comm-sp-media-caption">${highlightMatchedTerms(caption, rawQuery)}</div>
            <div class="comm-sp-media-author">
              <span>${escapeHTML(authorName)}</span>
              <span>♥ ${likesCount}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function bindSearchMediaCardsEvents(container) {
    if (!container) return;
    container.querySelectorAll('.comm-sp-media-card[data-sp-thread-id]').forEach(card => {
      card.addEventListener('click', (ev) => {
        const lbImg = ev.target.closest('[data-sp-lightbox]');
        if (lbImg) {
          ev.stopPropagation();
          const src = lbImg.getAttribute('data-sp-lightbox');
          if (src) openMediaLightbox(src);
          return;
        }
        const tid = card.getAttribute('data-sp-thread-id');
        if (tid) openThreadDetailPage(tid, false);
      });
    });
  }

  function renderCommSearchResults() {
    if (!el.commSearchResultsBody) return;

    const activeTab = state.commSearchResultTab || 'top';
    if (el.commSearchResultTabs) {
      el.commSearchResultTabs.querySelectorAll('[data-search-tab]').forEach(tabBtn => {
        const key = tabBtn.getAttribute('data-search-tab');
        tabBtn.classList.toggle('active', key === activeTab);
      });
    }

    if (el.commSearchSortPopover) {
      el.commSearchSortPopover.querySelectorAll('[data-comm-sort]').forEach(opt => {
        const sortKey = opt.getAttribute('data-comm-sort');
        opt.classList.toggle('active', sortKey === state.commSearchSort);
      });
    }

    const bundle = getCommSearchResultsBundle(state.commSearchQuery, state.commSearchSort);
    const body = el.commSearchResultsBody;
    body.innerHTML = '';

    const appendEmpty = (msg) => {
      const box = document.createElement('div');
      box.className = 'empty-feed-card';
      box.innerHTML = `<p class="empty-list-notice">${msg}</p>`;
      body.appendChild(box);
    };

    const appendThreadsList = (threads, container) => {
      threads.forEach(thread => {
        const card = buildThreadCardElement(thread, {
          searchQuery: bundle.query,
          onMutate: () => {
            renderThreadsFeed();
            renderCommSearchPageIfOpen();
          }
        });
        container.appendChild(card);
      });
    };

    if (activeTab === 'top') {
      const hasAny =
        bundle.matchedUsers.length > 0 ||
        bundle.matchedWords.length > 0 ||
        bundle.matchedThreads.length > 0;

      if (!hasAny) {
        appendEmpty(`Không tìm thấy kết quả nào cho "${escapeHTML(bundle.query)}". Thử từ khóa khác hoặc gõ bằng bàn phím Jrai nhé.`);
        return;
      }

      if (bundle.matchedUsers.length > 0) {
        const userBlock = document.createElement('div');
        userBlock.className = 'comm-sp-result-block';
        userBlock.innerHTML = `
          <div class="comm-sp-block-head">
            <span>Người dùng (${bundle.matchedUsers.length})</span>
            ${bundle.matchedUsers.length > 3 ? '<button type="button" class="comm-sp-block-more" data-jump-tab="users">Xem tất cả</button>' : ''}
          </div>
          <div class="comm-user-results-list">
            ${bundle.matchedUsers.slice(0, 3).map(u => renderSearchUserCardHtml(u, bundle.query)).join('')}
          </div>
        `;
        bindSearchUserCardsEvents(userBlock);
        userBlock.querySelector('[data-jump-tab="users"]')?.addEventListener('click', () => {
          state.commSearchResultTab = 'users';
          renderCommSearchResults();
        });
        body.appendChild(userBlock);
      }

      if (bundle.matchedWords.length > 0) {
        const wordBlock = document.createElement('div');
        wordBlock.className = 'comm-sp-result-block';
        wordBlock.innerHTML = `
          <div class="comm-sp-block-head">
            <span>Từ vựng Việt – Jrai (${bundle.matchedWords.length})</span>
            ${bundle.matchedWords.length > 2 ? '<button type="button" class="comm-sp-block-more" data-jump-tab="words">Xem tất cả</button>' : ''}
          </div>
          ${renderWordResultCardsHtml(bundle.matchedWords.slice(0, 2), bundle.query)}
        `;
        bindSearchWordCardsEvents(wordBlock);
        wordBlock.querySelector('[data-jump-tab="words"]')?.addEventListener('click', () => {
          state.commSearchResultTab = 'words';
          renderCommSearchResults();
        });
        body.appendChild(wordBlock);
      }

      if (bundle.matchedThreads.length > 0) {
        const postBlock = document.createElement('div');
        postBlock.className = 'comm-sp-result-block';
        postBlock.innerHTML = `
          <div class="comm-sp-block-head">
            <span>Bài đăng (${bundle.matchedThreads.length})</span>
            ${bundle.matchedThreads.length > 6 ? '<button type="button" class="comm-sp-block-more" data-jump-tab="posts">Xem tất cả</button>' : ''}
          </div>
        `;
        const postsHolder = document.createElement('div');
        postsHolder.className = 'threads-feed-list';
        appendThreadsList(bundle.matchedThreads.slice(0, 12), postsHolder);
        postBlock.appendChild(postsHolder);
        postBlock.querySelector('[data-jump-tab="posts"]')?.addEventListener('click', () => {
          state.commSearchResultTab = 'posts';
          renderCommSearchResults();
        });
        body.appendChild(postBlock);
      }
      return;
    }

    if (activeTab === 'posts') {
      if (bundle.matchedThreads.length === 0) {
        appendEmpty(`Không tìm thấy bài đăng nào khớp với "${escapeHTML(bundle.query)}".`);
        return;
      }
      const postsHolder = document.createElement('div');
      postsHolder.className = 'threads-feed-list';
      appendThreadsList(bundle.matchedThreads, postsHolder);
      body.appendChild(postsHolder);
      return;
    }

    if (activeTab === 'videos') {
      if (bundle.matchedVideoThreads.length === 0) {
        appendEmpty(`Chưa có video nào khớp với "${escapeHTML(bundle.query)}".`);
        return;
      }
      const grid = document.createElement('div');
      grid.className = 'comm-sp-media-grid';
      const videoItems = bundle.matchedVideoThreads.map(t => {
        const vid = t.media.find(m => m && m.type === 'video' && m.url);
        return { thread: t, videoUrl: vid.url };
      });
      grid.innerHTML = renderMediaGridCardsHtml(videoItems, 'video', bundle.query);
      bindSearchMediaCardsEvents(grid);
      body.appendChild(grid);
      return;
    }

    if (activeTab === 'photos') {
      if (bundle.matchedPhotoItems.length === 0) {
        appendEmpty(`Chưa có hình ảnh nào khớp với "${escapeHTML(bundle.query)}".`);
        return;
      }
      const grid = document.createElement('div');
      grid.className = 'comm-sp-media-grid';
      grid.innerHTML = renderMediaGridCardsHtml(bundle.matchedPhotoItems, 'photo', bundle.query);
      bindSearchMediaCardsEvents(grid);
      body.appendChild(grid);
      return;
    }

    if (activeTab === 'users') {
      if (bundle.matchedUsers.length === 0) {
        appendEmpty(`Không tìm thấy người dùng nào khớp với "${escapeHTML(bundle.query)}".`);
        return;
      }
      const listEl = document.createElement('div');
      listEl.className = 'comm-user-results-list';
      listEl.innerHTML = bundle.matchedUsers.map(u => renderSearchUserCardHtml(u, bundle.query)).join('');
      bindSearchUserCardsEvents(listEl);
      body.appendChild(listEl);
      return;
    }

    if (activeTab === 'words') {
      if (bundle.matchedWords.length === 0) {
        appendEmpty(`Không tìm thấy từ vựng Việt – Jrai nào khớp với "${escapeHTML(bundle.query)}".`);
        return;
      }
      const wordsWrap = document.createElement('div');
      wordsWrap.className = 'comm-sp-result-block';
      wordsWrap.innerHTML = renderWordResultCardsHtml(bundle.matchedWords, bundle.query);
      bindSearchWordCardsEvents(wordsWrap);
      body.appendChild(wordsWrap);
    }
  }

  function syncCommSearchTriggerBar() {
    if (!el.commSearchTriggerText) return;
    const q = String(state.commSearchQuery || '').trim();
    el.commSearchTriggerText.textContent = q || 'Tìm bài viết, #tag hoặc người dùng...';
  }

  function switchCommSearchView(mode) {
    state.commSearchViewMode = mode;
    const isDiscovery = mode === 'discovery';
    const isAutocomplete = mode === 'autocomplete';
    const isResults = mode === 'results';

    el.commSearchDiscoveryView?.classList.toggle('hidden', !isDiscovery);
    el.commSearchAutocompleteView?.classList.toggle('hidden', !isAutocomplete);
    el.commSearchResultsView?.classList.toggle('hidden', !isResults);

    el.btnSubmitCommSearch?.classList.toggle('hidden', isResults);
    el.commSpMoreWrap?.classList.toggle('hidden', !isResults);
    if (!isResults) {
      el.commSearchSortPopover?.classList.add('hidden');
    }

    if (isDiscovery) renderCommSearchDiscovery();
    else if (isAutocomplete) renderCommSearchAutocomplete(el.commSearchInput?.value || '');
    else if (isResults) renderCommSearchResults();
  }

  function submitCommunitySearch(rawQuery) {
    const cleaned = String(rawQuery || '').trim().replace(/\s+/g, ' ');
    if (!cleaned) {
      state.commSearchQuery = '';
      syncCommSearchTriggerBar();
      switchCommSearchView('discovery');
      el.commSearchInput?.focus();
      return;
    }
    state.commSearchQuery = cleaned;
    if (el.commSearchInput && el.commSearchInput.value !== cleaned) {
      el.commSearchInput.value = cleaned;
    }
    el.btnClearCommSearch?.classList.toggle('hidden', false);
    saveCommRecentSearch(cleaned);
    syncCommSearchTriggerBar();
    switchCommSearchView('results');
    el.commSearchInput?.blur();
  }

  function openCommunitySearchPage(initialQuery = null) {
    if (!el.communitySearchPage) return;
    if (typeof initialQuery === 'string') {
      state.commSearchQuery = initialQuery;
    }
    if (el.commSearchInput) {
      el.commSearchInput.value = state.commSearchQuery || '';
    }
    el.btnClearCommSearch?.classList.toggle('hidden', !String(state.commSearchQuery || '').trim());
    el.commSearchSortPopover?.classList.add('hidden');
    showOverlay(el.communitySearchPage);
    syncDetailPageBodyLock();

    if (String(state.commSearchQuery || '').trim()) {
      switchCommSearchView('results');
    } else {
      switchCommSearchView('discovery');
      setTimeout(() => el.commSearchInput?.focus(), 140);
    }
  }

  function closeCommunitySearchPage() {
    el.commSearchSortPopover?.classList.add('hidden');
    animateHideOverlay(el.communitySearchPage, () => {
      syncDetailPageBodyLock();
    }, 185);
  }

  function renderCommSearchPageIfOpen() {
    if (!isOverlayVisible(el.communitySearchPage)) return;
    if (state.commSearchViewMode === 'results') {
      renderCommSearchResults();
    } else if (state.commSearchViewMode === 'autocomplete') {
      renderCommSearchAutocomplete(el.commSearchInput?.value || '');
    } else {
      renderCommSearchDiscovery();
    }
  }

  function patchFeedCardCounts(card, thread, currentUserId, savedSet) {
    if (!card || !thread) return;
    const isLiked = Boolean(currentUserId && Array.isArray(thread.likes) && thread.likes.includes(currentUserId));
    const isSaved = savedSet.has(thread.id);
    const likesCount = Array.isArray(thread.likes) ? thread.likes.length : 0;
    const repliesCount = Array.isArray(thread.replies) ? thread.replies.length : 0;

    const likeBtn = card.querySelector('.btn-like-action');
    if (likeBtn) {
      likeBtn.classList.toggle('liked', isLiked);
      const svg = likeBtn.querySelector('svg');
      if (svg) {
        svg.setAttribute('fill', isLiked ? '#ef4444' : 'none');
        svg.setAttribute('stroke', isLiked ? '#ef4444' : 'currentColor');
      }
      const cnt = likeBtn.querySelector('.action-count');
      if (cnt) cnt.textContent = String(likesCount);
    }

    const replyBtnCount = card.querySelector('.btn-reply-action .action-count');
    if (replyBtnCount) {
      replyBtnCount.textContent = String(repliesCount);
    }

    const saveBtn = card.querySelector('.btn-save-action');
    if (saveBtn) {
      saveBtn.classList.toggle('saved', isSaved);
      saveBtn.setAttribute('aria-label', isSaved ? 'Bỏ lưu' : 'Lưu bài viết');
      saveBtn.setAttribute('title', isSaved ? 'Bỏ lưu' : 'Lưu bài viết');
      const svg = saveBtn.querySelector('svg');
      if (svg) svg.setAttribute('fill', isSaved ? 'currentColor' : 'none');
    }
  }

  function buildThreadCardElement(thread, options = {}) {
    const searchQuery = String(options.searchQuery || '').trim();
    const onMutate = typeof options.onMutate === 'function' ? options.onMutate : null;
    const currentUserId = state.currentUser ? state.currentUser.id : null;
    const isCurrentUserAdmin = Boolean(state.currentUser && state.currentUser.role === 'admin');
    const savedSet = new Set(state.savedThreadIds);

    const isLiked = Array.isArray(thread.likes) && currentUserId && thread.likes.includes(currentUserId);
    const isSaved = savedSet.has(thread.id);
    const likesCount = Array.isArray(thread.likes) ? thread.likes.length : 0;
    const repliesCount = Array.isArray(thread.replies) ? thread.replies.length : 0;
    const isAuthor = Boolean(currentUserId && (currentUserId === thread.authorId || currentUserId === thread.authorUid));
    const authorUser = state.users.find(u => u.id === thread.authorId || u.id === thread.authorUid || u.name === thread.authorName);
    const authorId = thread.authorUid || thread.authorId || (authorUser ? authorUser.id : '');
    const authorDisplayName = authorUser ? authorUser.name : thread.authorName;
    const authorNameAttrs = getStyledNameAttrs(authorUser);
    const authorBadges = getUserBadges(authorUser, false, getUserBadgeStats(authorId), state.systemOverrides);
    const isEditingPost = Boolean((isAuthor || isCurrentUserAdmin) && state.editingThreadId === thread.id);
    const modStatus = thread.moderationStatus || 'approved';

    const structSig = JSON.stringify([
      thread.id,
      thread.content || '',
      thread.tag || '',
      searchQuery,
      Boolean(thread.isPinned),
      modStatus,
      thread.moderationReason || '',
      isEditingPost,
      Boolean(isAuthor),
      Boolean(isCurrentUserAdmin),
      authorDisplayName,
      authorUser?.avatarUrl || '',
      authorUser?.nameFont || '',
      authorUser?.nameColor || '',
      authorUser?.nameGradientFrom || '',
      authorUser?.nameGradientTo || '',
      authorBadges.map(b => `${b.label}:${b.color}:${b.icon}:${b.imageUrl || ''}`),
      Array.isArray(thread.media) ? thread.media.map(m => `${m.type}:${m.url}`) : [],
      thread.sticker?.url || ''
    ]);

    let card = options.existingCard || null;
    if (card && card.dataset.renderSig === structSig) {
      patchFeedCardCounts(card, thread, currentUserId, savedSet);
      return card;
    }

    const badgesHtml = authorBadges.map(b => renderBadgeSymbolHtml(b, 'sm')).join('');
    const pinLabel = thread.isPinned ? `
      <span class="pinned-tag">
        ${getPinSvg(11)}
        <span>Đã ghim</span>
      </span>` : '';
    const modBannerHtml = modStatus === 'pending_review'
      ? `<div class="thread-moderation-banner"><span>Bài viết đang chờ Quản trị viên kiểm duyệt trước khi hiển thị công khai.${thread.moderationReason ? ` (${escapeHTML(thread.moderationReason)})` : ''}</span></div>`
      : modStatus === 'rejected'
        ? `<div class="thread-moderation-banner is-rejected"><span>Bài viết đã bị ẩn bởi Quản trị viên.${thread.moderationReason ? ` Lý do: ${escapeHTML(thread.moderationReason)}` : ''}</span></div>`
        : '';

    const isNewCard = !card;
    if (!card) {
      card = document.createElement('div');
    }
    card.className = `thread-post-card is-clickable ${thread.isPinned ? 'pinned-post' : ''}`;
    if (!searchQuery) {
      card.id = `thread-card-${thread.id}`;
    }
    card.setAttribute('data-thread-id', thread.id);
    card.dataset.renderSig = structSig;
    card.innerHTML = `
      <div class="thread-card-top">
        <div class="thread-avatar-circle" data-user-id="${escapeHTML(authorId)}" title="Bấm xem hồ sơ ${escapeHTML(authorDisplayName)}">${renderUserAvatarHtml(authorUser, 38)}</div>
        <div class="thread-header-meta">
          <div class="thread-author-line">
            <span class="thread-user-name ${authorNameAttrs.className}"${authorNameAttrs.styleAttr} data-user-id="${escapeHTML(authorId)}" title="Bấm xem hồ sơ ${escapeHTML(authorDisplayName)}">${
              searchQuery
                ? highlightMatchedTerms(authorDisplayName, searchQuery)
                : renderStyledNameHtml(authorDisplayName, authorUser)
            }</span>
            ${badgesHtml}
            <span class="thread-tag-badge">#${highlightMatchedTerms(thread.tag || 'thảo-luận', searchQuery)}</span>
          </div>
          <span class="thread-pub-time">${formatRelativeTime(thread.createdAt)}</span>
        </div>
        <div class="thread-top-right">
          ${pinLabel}
          ${(isAuthor || isCurrentUserAdmin) ? `
            <div class="post-menu-actions">
              ${isCurrentUserAdmin ? `
                <button type="button" class="btn-pin-post ${thread.isPinned ? 'active' : ''}" title="${thread.isPinned ? 'Bỏ ghim' : 'Ghim bài'}" aria-label="Ghim bài">
                  ${getPinSvg(14)}
                </button>
              ` : ''}
              <button type="button" class="btn-edit-post" title="Sửa bài viết" aria-label="Sửa bài">
                ${getPencilSvg(13)}
              </button>
              <button type="button" class="btn-delete-post" title="Xóa bài viết" aria-label="Xóa bài">
                ${getTrashSvg(14)}
              </button>
            </div>
          ` : ''}
        </div>
      </div>

      <div class="thread-content-body">
        ${modBannerHtml}
        ${isEditingPost ? `
          <form class="reply-edit-form post-edit-form">
            <textarea class="reply-edit-input post-edit-input" rows="3" maxlength="500">${escapeHTML(thread.content)}</textarea>
            <div class="reply-edit-actions">
              <button type="button" class="btn-secondary-sm btn-cancel-post-edit">Hủy</button>
              <button type="submit" class="btn-user-action-sm promote">Lưu bài</button>
            </div>
          </form>
        ` : (thread.content ? `<p class="thread-post-text">${highlightMatchedTerms(thread.content, searchQuery)}</p>` : '')}
        ${renderThreadMediaGalleryHtml(thread.media, false)}
        ${renderStickerAttachmentHtml(thread.sticker, 'post')}
      </div>

      <div class="thread-footer-interactions">
        <button type="button" class="thread-action-btn btn-like-action ${isLiked ? 'liked' : ''} ${state.recentlyAnimatedLikeThreadId === thread.id ? 'is-animating-like' : ''}" aria-label="Thích">
          ${getThreadHeartSvg(isLiked, 18)}
          <span class="action-count">${likesCount}</span>
        </button>

        <button type="button" class="thread-action-btn btn-reply-action" aria-label="Bình luận">
          ${getThreadCommentSvg(18)}
          <span class="action-count">${repliesCount}</span>
        </button>

        <button type="button" class="thread-action-btn btn-save-action ${isSaved ? 'saved' : ''} ${state.recentlyAnimatedSaveThreadId === thread.id ? 'is-animating-save' : ''}" aria-label="${isSaved ? 'Bỏ lưu' : 'Lưu bài viết'}" title="${isSaved ? 'Bỏ lưu' : 'Lưu bài viết'}">
          ${getBookmarkSvg(isSaved, 17)}
        </button>
      </div>
    `;

    card.querySelector('.btn-like-action')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      toggleLikeThread(thread.id);
    });

    card.querySelector('.btn-reply-action')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      openThreadDetailPage(thread.id, true);
    });

    card.querySelector('.btn-save-action')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      toggleSaveThread(thread.id);
    });

    card.querySelector('.btn-pin-post')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      togglePinThread(thread.id);
    });

    card.querySelector('.btn-edit-post')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      state.editingThreadId = state.editingThreadId === thread.id ? null : thread.id;
      if (onMutate) onMutate();
      else renderThreadsFeed();
    });

    card.querySelector('.btn-cancel-post-edit')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      state.editingThreadId = null;
      if (onMutate) onMutate();
      else renderThreadsFeed();
    });

    card.querySelector('.post-edit-form')?.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const input = card.querySelector('.post-edit-input');
      const nextText = cleanString(input?.value || '');
      const hasExistingAttachment =
        (Array.isArray(thread.media) && thread.media.length > 0) ||
        Boolean(thread.sticker && (thread.sticker.url || thread.sticker.imageUrl));
      if (!nextText && !hasExistingAttachment) {
        showToast('Nội dung bài viết không được để trống.', true);
        return;
      }
      try {
        let moderationArg;
        if (!isCurrentUserAdmin) {
          const inlineImgs = (Array.isArray(thread.media) ? thread.media : [])
            .filter(m => m.type === 'image' && typeof m.url === 'string' && m.url.startsWith('data:image/'))
            .map(m => m.url)
            .slice(0, 3);
          const modRes = await moderatePostContent({ text: nextText, images: inlineImgs });
          moderationArg = modRes.flagged
            ? { status: 'pending_review', reason: modRes.reason || 'Nội dung cần Quản trị viên kiểm duyệt.' }
            : { status: 'approved' };
        }
        await updateThreadInCloud(thread.id, nextText || ' ', undefined, moderationArg);
        state.editingThreadId = null;
        showToast(
          moderationArg?.status === 'pending_review'
            ? 'Bài viết sau chỉnh sửa đang chờ Quản trị viên kiểm duyệt!'
            : 'Đã cập nhật bài viết!'
        );
      } catch (err) {
        console.error(err);
        showToast(formatActionError(err, 'Không thể cập nhật bài viết.'), true);
      }
    });

    card.querySelector('.btn-delete-post')?.addEventListener('click', (ev) => {
      ev.stopPropagation();
      deleteThread(thread.id);
    });

    card.querySelectorAll('.thread-media-img[data-lightbox-src]').forEach(imgEl => {
      imgEl.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const src = imgEl.getAttribute('data-lightbox-src');
        if (src) openMediaLightbox(src);
      });
    });

    if (isNewCard) {
      card.addEventListener('click', (ev) => {
        if (state.editingThreadId === thread.id) return;
        if (ev.target.closest('button, a, form, input, textarea, video, [data-user-id], [data-lightbox-src], .post-menu-actions')) {
          return;
        }
        openThreadDetailPage(thread.id, false);
      });
    }

    return card;
  }

  function renderThreadsFeed() {
    if (!el.threadsFeedList) return;
    el.threadsFeedList.classList.remove('hidden');

    const currentUserId = state.currentUser ? state.currentUser.id : null;
    const followingSet = new Set(
      currentUserId
        ? state.followEdges.filter(e => e.followerUid === currentUserId).map(e => e.targetUid)
        : []
    );
    const savedSet = new Set(state.savedThreadIds);

    let list = state.threads.filter(canViewThread);

    // Lọc theo bộ sưu tập từ Mục lục (góc trái)
    if (state.activeFeedView === 'following') {
      list = list.filter(t => followingSet.has(t.authorId) || followingSet.has(t.authorUid));
    } else if (state.activeFeedView === 'liked') {
      list = list.filter(t => currentUserId && Array.isArray(t.likes) && t.likes.includes(currentUserId));
    } else if (state.activeFeedView === 'saved') {
      list = list.filter(t => savedSet.has(t.id));
    }

    // Lọc theo tag
    if (state.activeTagFilter !== 'all') {
      list = list.filter(t => t.tag === state.activeTagFilter);
    }

    // Sắp xếp bảng tin chính: bài ghim trước, mới nhất trước
    list.sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return Number(b.createdAt) - Number(a.createdAt);
    });

    if (el.feedViewBanner) {
      if (state.activeFeedView !== 'all') {
        const viewLabels = {
          following: 'Đang theo dõi',
          liked: 'Bài viết đã thích',
          saved: 'Bài viết đã lưu'
        };
        if (el.feedViewBannerTitle) {
          el.feedViewBannerTitle.textContent = viewLabels[state.activeFeedView] || 'Mục lục';
        }
        if (el.feedViewBannerCount) {
          el.feedViewBannerCount.textContent = `${list.length} bài viết`;
        }
        el.feedViewBanner.classList.remove('hidden');
      } else {
        el.feedViewBanner.classList.add('hidden');
      }
    }

    if (list.length === 0) {
      const emptyMsg = state.activeFeedView === 'liked'
        ? 'Bạn chưa thích bài viết nào.'
        : state.activeFeedView === 'saved'
          ? 'Bạn chưa lưu bài viết nào.'
          : state.activeFeedView === 'following'
            ? 'Chưa có bài viết nào từ tài khoản bạn đang theo dõi.'
            : 'Chưa có bài viết nào trong chủ đề này. Hãy là người đầu tiên chia sẻ!';
      el.threadsFeedList.innerHTML = `
        <div class="empty-feed-card">
          <p class="empty-list-notice">${emptyMsg}</p>
        </div>
      `;
      return;
    }

    const emptyNotice = el.threadsFeedList.querySelector('.empty-feed-card');
    if (emptyNotice) emptyNotice.remove();

    const existingCards = new Map();
    el.threadsFeedList.querySelectorAll('.thread-post-card[data-thread-id]').forEach(node => {
      existingCards.set(node.getAttribute('data-thread-id'), node);
    });

    const wantedIds = new Set(list.map(t => t.id));
    existingCards.forEach((node, tid) => {
      if (!wantedIds.has(tid)) {
        node.remove();
        existingCards.delete(tid);
      }
    });

    if (existingCards.size === 0) {
      const frag = document.createDocumentFragment();
      list.forEach((thread) => {
        frag.appendChild(buildThreadCardElement(thread));
      });
      el.threadsFeedList.appendChild(frag);
    } else {
      list.forEach((thread, idx) => {
        const card = buildThreadCardElement(thread, {
          existingCard: existingCards.get(thread.id) || null
        });
        const currentChildAtIdx = el.threadsFeedList.children[idx];
        if (currentChildAtIdx !== card) {
          el.threadsFeedList.insertBefore(card, currentChildAtIdx || null);
        }
      });
    }
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Bespoke Hand-Drawn SVG Podium Trophy / Medals (no HTML number overlay)
  function getTrophySvg(rank) {
    if (rank === 1) {
      return `
        <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
          <defs>
            <linearGradient id="goldCupGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="55%" stop-color="#facc15"/>
              <stop offset="100%" stop-color="#ca8a04"/>
            </linearGradient>
          </defs>
          <path d="M13 10H35V20C35 26.2 30.1 31 24 31C17.9 31 13 26.2 13 20V10Z" fill="url(#goldCupGrad)" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M13 13H8C8 18.8 10.2 22.5 13.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M35 13H40C40 18.8 37.8 22.5 34.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
          <rect x="21.5" y="31" width="5" height="6" fill="#ca8a04"/>
          <rect x="15" y="37" width="18" height="4.5" rx="2" fill="#92400e" stroke="#facc15" stroke-width="1"/>
          <text x="24" y="23.5" text-anchor="middle" font-size="13" font-weight="900" fill="#78350f" font-family="system-ui, sans-serif">1</text>
        </svg>
      `;
    } else if (rank === 2) {
      return `
        <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
          <path d="M15 6L19 15H13L9 6H15Z" fill="#3b82f6"/>
          <path d="M29 6L25 15H31L35 6H29Z" fill="#2563eb"/>
          <circle cx="22" cy="25" r="13" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
          <circle cx="22" cy="25" r="9.5" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1.2"/>
          <text x="22" y="29.5" text-anchor="middle" font-size="13" font-weight="900" fill="#1e293b" font-family="system-ui, sans-serif">2</text>
        </svg>
      `;
    } else {
      return `
        <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
          <path d="M15 6L19 15H13L9 6H15Z" fill="#ea580c"/>
          <path d="M29 6L25 15H31L35 6H29Z" fill="#c2410c"/>
          <circle cx="22" cy="25" r="13" fill="#fed7aa" stroke="#9a3412" stroke-width="2"/>
          <circle cx="22" cy="25" r="9.5" fill="#fb923c" stroke="#c2410c" stroke-width="1.2"/>
          <text x="22" y="29.5" text-anchor="middle" font-size="13" font-weight="900" fill="#431407" font-family="system-ui, sans-serif">3</text>
        </svg>
      `;
    }
  }

  function getBestPlayerTrophySvg() {
    return `
      <svg viewBox="0 0 48 48" width="42" height="42" aria-hidden="true">
        <path d="M13 10H35V20C35 26.2 30.1 31 24 31C17.9 31 13 26.2 13 20V10Z" fill="#facc15" stroke="#92400e" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M13 13H8C8 18.8 10.2 22.5 13.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M35 13H40C40 18.8 37.8 22.5 34.5 23.2" fill="none" stroke="#eab308" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="21.5" y="31" width="5" height="6" fill="#ca8a04"/>
        <rect x="15" y="37" width="18" height="4.5" rx="2" fill="#92400e" stroke="#facc15" stroke-width="1"/>
        <text x="24" y="23.5" text-anchor="middle" font-size="13" font-weight="900" fill="#78350f" font-family="system-ui, sans-serif">1</text>
      </svg>
    `;
  }

  // ==========================================================================
  // LEADERBOARD (Glassmorphism Inspired by User Image: Monthly & All-time)
  // ==========================================================================
  function initLeaderboard() {
    if (el.lbCurrentMonthDisplay) {
      el.lbCurrentMonthDisplay.textContent = getCurrentMonthDisplay();
    }

    el.btnLbMonthly?.addEventListener('click', () => {
      const changed = state.activeLbPeriod !== 'month';
      state.activeLbPeriod = 'month';
      el.btnLbMonthly.classList.add('active');
      el.btnLbAlltime?.classList.remove('active');
      renderLeaderboard();
      if (changed) {
        triggerDirectionalEnter(el.lbPodiumRoot, -1);
        triggerDirectionalEnter(el.lbRankListItems?.closest('.lb-glass-table-wrapper'), -1);
      }
    });

    el.btnLbAlltime?.addEventListener('click', () => {
      const changed = state.activeLbPeriod !== 'all';
      state.activeLbPeriod = 'all';
      el.btnLbAlltime.classList.add('active');
      el.btnLbMonthly?.classList.remove('active');
      renderLeaderboard();
      if (changed) {
        triggerDirectionalEnter(el.lbPodiumRoot, 1);
        triggerDirectionalEnter(el.lbRankListItems?.closest('.lb-glass-table-wrapper'), 1);
      }
    });

    el.btnGotoAddWord?.addEventListener('click', () => {
      switchTab('tab-account');
      if (state.currentUser) {
        switchAccountSubView('contribute', { recordHistory: false });
        setTimeout(() => {
          el.inputNewVi?.focus();
        }, 300);
      } else {
        switchGuestSubView('auth', { recordHistory: false });
      }
    });

    // Admin Quick Edit Shortcut Button on Leaderboard Header
    el.btnAdminManageScores?.addEventListener('click', () => {
      if (state.currentUser && state.currentUser.role === 'admin') {
        openUserManagerModal();
      }
    });

    renderLeaderboard();
  }

  function renderLeaderboard() {
    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';

    // Đảm bảo nút quản lý BXH của admin hiển thị nếu là Admin
    if (el.btnAdminManageScores) {
      const isAdmin = state.currentUser && state.currentUser.role === 'admin';
      el.btnAdminManageScores.classList.toggle('hidden', !isAdmin);
    }

    // Sắp xếp chuẩn xác logic: Điểm giảm dần -> Số từ giảm dần -> Ngày tham gia sớm hơn
    const sorted = [...state.users].sort((a, b) => {
      const scoreA = Number(a[scoreKey]) || 0;
      const scoreB = Number(b[scoreKey]) || 0;
      if (scoreB !== scoreA) return scoreB - scoreA;
      const wordsA = Number(a.wordsAdded) || 0;
      const wordsB = Number(b.wordsAdded) || 0;
      if (wordsB !== wordsA) return wordsB - wordsA;
      return (Number(a.joinedAt) || 0) - (Number(b.joinedAt) || 0);
    });

    const top1 = sorted[0];
    const top2 = sorted[1];
    const top3 = sorted[2];

    // 1. RENDER TOP 3 PODIUM (#2 bên trái, #1 ở giữa cao hơn, #3 bên phải)
    if (el.lbPodiumRoot) {
      el.lbPodiumRoot.innerHTML = '';

      function createPodiumBlock(user, rankNum, rankClass) {
        if (!user) return `
          <div class="lb-glass-trophy-block ${rankClass}">
            <div class="lb-trophy-icon-wrap">
              ${getTrophySvg(rankNum)}
            </div>
            <div class="lb-podium-avatar">${renderUserAvatarHtml(null, rankNum === 1 ? 40 : 34)}</div>
            <div class="lb-podium-name-row">
              <span class="lb-podium-user-name">Chưa có</span>
            </div>
            <div class="lb-podium-badges-row"></div>
            <span class="lb-podium-points-pill">0 điểm</span>
            <span class="lb-podium-words-label">0 từ</span>
          </div>
        `;

        const score = Number(user[scoreKey]) || 0;
        const words = Number(user.wordsAdded) || 0;
        const userBadges = getUserBadges(user, rankNum === 1, getUserBadgeStats(user.id), state.systemOverrides);
        const badgesHtml = renderBadgesWithCapHtml(userBadges, 4, 'sm');
        const podiumNameAttrs = getStyledNameAttrs(user);

        return `
          <div class="lb-glass-trophy-block ${rankClass}" data-user-id="${user.id}" title="Bấm để xem hồ sơ ${escapeHTML(user.name)}">
            <div class="lb-trophy-icon-wrap">
              ${getTrophySvg(rankNum)}
            </div>
            <div class="lb-podium-avatar">
              ${renderUserAvatarHtml(user, rankNum === 1 ? 40 : 34)}
            </div>
            <div class="lb-podium-name-row">
              <span class="lb-podium-user-name ${podiumNameAttrs.className}"${podiumNameAttrs.styleAttr}>${renderStyledNameHtml(user.name, user)}</span>
            </div>
            <div class="lb-podium-badges-row">${badgesHtml}</div>
            <span class="lb-podium-points-pill">${score} điểm</span>
            <span class="lb-podium-words-label">${words} từ đóng góp</span>
          </div>
        `;
      }

      el.lbPodiumRoot.innerHTML = `
        ${createPodiumBlock(top2, 2, 'rank-2')}
        ${createPodiumBlock(top1, 1, 'rank-1')}
        ${createPodiumBlock(top3, 3, 'rank-3')}
      `;
    }

    // 3. RENDER USER CURRENT STICKY RANK BAR
    if (el.userMyRankBanner) {
      if (state.currentUser) {
        const myRankIndex = sorted.findIndex(u => u.id === state.currentUser.id);
        const myRankNum = myRankIndex !== -1 ? myRankIndex + 1 : '--';
        const formattedMyRank = typeof myRankNum === 'number' && myRankNum < 10 ? `0${myRankNum}` : `${myRankNum}`;
        const myScore = Number(state.currentUser[scoreKey]) || 0;

        if (el.myRankNumber) el.myRankNumber.textContent = `#${formattedMyRank}`;
        if (el.myRankName) {
          el.myRankName.innerHTML = renderStyledNameHtml(state.currentUser.name, state.currentUser);
          applyStyledNameToElement(el.myRankName, state.currentUser, 'my-rank-name');
        }
        if (el.myRankDetail) {
          el.myRankDetail.textContent = `${myScore} điểm cống hiến · Đã đóng góp ${state.currentUser.wordsAdded || 0} từ`;
        }
      } else {
        if (el.myRankNumber) el.myRankNumber.textContent = '#--';
        if (el.myRankName) {
          el.myRankName.textContent = 'Chưa đăng nhập';
          el.myRankName.className = 'my-rank-name';
          el.myRankName.style.removeProperty('--uname-solid-color');
          el.myRankName.style.removeProperty('--uname-grad-from');
          el.myRankName.style.removeProperty('--uname-grad-to');
        }
        if (el.myRankDetail) el.myRankDetail.textContent = 'Đăng nhập để nhận điểm và ghi danh bảng vàng';
      }
    }

    // 4. RENDER GLASS RANK LIST TABLE (01, 02, 03...)
    if (el.lbRankListItems) {
      el.lbRankListItems.innerHTML = '';

      if (sorted.length === 0) {
        el.lbRankListItems.innerHTML = `
          <p class="empty-list-notice">Hãy đóng góp từ mới đầu tiên để ghi danh vào bảng vàng!</p>
        `;
        return;
      }

      sorted.forEach((u, index) => {
        const rankPos = index + 1;
        const rankStr = rankPos < 10 ? `0${rankPos}` : `${rankPos}`;
        const isMe = state.currentUser && state.currentUser.id === u.id;
        const badges = getUserBadges(u, rankPos === 1, getUserBadgeStats(u.id), state.systemOverrides);
        const badgesHtml = renderBadgesWithCapHtml(badges, 4, 'sm');
        const rowNameAttrs = getStyledNameAttrs(u);

        const row = document.createElement('div');
        row.className = `lb-glass-row ${isMe ? 'is-me' : ''}`;
        row.setAttribute('data-user-id', u.id);
        row.setAttribute('title', `Bấm để xem hồ sơ ${escapeHTML(u.name)}`);

        row.innerHTML = `
          <span class="lb-row-rank">${rankStr}</span>
          <div class="lb-row-user-col">
            <div class="lb-row-avatar">${renderUserAvatarHtml(u, 28)}</div>
            <div class="lb-row-name-wrap">
              <span class="lb-row-name ${rowNameAttrs.className}"${rowNameAttrs.styleAttr}>${renderStyledNameHtml(u.name, u)}</span>
              <span class="lb-row-badges">${badgesHtml}</span>
            </div>
          </div>
          <span class="lb-row-points">${Number(u[scoreKey]) || 0} điểm</span>
        `;

        el.lbRankListItems.appendChild(row);
      });
    }
  }

  // ==========================================================================
  // USER PROFILE MODAL & FOLLOW ENGINE
  // ==========================================================================
  function openUserProfileModal(userId) {
    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    state.activeViewingUserId = userId;

    if (el.modalProfileAvatar) {
      el.modalProfileAvatar.innerHTML = renderUserAvatarHtml(user, 58);
    }
    if (el.modalProfileName) {
      el.modalProfileName.innerHTML = renderStyledNameHtml(user.name, user);
      applyStyledNameToElement(el.modalProfileName, user, 'up-name');
    }

    // Top 1 user ID hiện tại
    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';
    const sorted = [...state.users].sort((a, b) => (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0));
    const isTop1 = sorted[0] && sorted[0].id === user.id;

    if (el.modalProfileBadges) {
      const badges = getUserBadges(user, isTop1, getUserBadgeStats(user.id), state.systemOverrides);
      el.modalProfileBadges.innerHTML = badges.map(b => renderBadgeSymbolHtml(b)).join('');
    }

    if (el.modalProfileJoined) {
      const joinStr = user.joinedAt ? new Date(user.joinedAt).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit' }) : '01/01/2025';
      el.modalProfileJoined.textContent = `Gia nhập: ${joinStr}`;
    }

    // Số liệu người theo dõi / đang theo dõi từ bảng follows trên Firebase
    const followerUids = state.followEdges.filter(e => e.targetUid === user.id).map(e => e.followerUid);
    const followingUids = state.followEdges.filter(e => e.followerUid === user.id).map(e => e.targetUid);
    if (el.modalProfileFollowers) el.modalProfileFollowers.textContent = followerUids.length;
    if (el.modalProfileFollowing) el.modalProfileFollowing.textContent = followingUids.length;
    if (el.modalProfilePoints) el.modalProfilePoints.textContent = user.pointsAll || 0;
    if (el.modalProfileWords) el.modalProfileWords.textContent = user.wordsAdded || 0;

    // Nút theo dõi & trạng thái Bạn bè + Nhắn tin
    const isSelf = Boolean(state.currentUser && state.currentUser.id === user.id);
    const isMutual = Boolean(state.currentUser && !isSelf && isMutualFriend(state.currentUser.id, user.id));
    if (el.upFriendBadge) {
      el.upFriendBadge.classList.toggle('hidden', !isMutual);
    }
    if (el.btnMessageUser) {
      el.btnMessageUser.classList.toggle('hidden', isSelf);
    }

    if (el.btnToggleFollowUser) {
      if (isSelf) {
        el.btnToggleFollowUser.textContent = 'Hồ sơ của bạn';
        el.btnToggleFollowUser.classList.add('following');
        el.btnToggleFollowUser.classList.remove('is-animating-follow');
        el.btnToggleFollowUser.disabled = true;
      } else {
        el.btnToggleFollowUser.disabled = false;
        const isFollowing = Boolean(state.currentUser && followerUids.includes(state.currentUser.id));
        el.btnToggleFollowUser.classList.toggle('following', isFollowing);
        el.btnToggleFollowUser.classList.toggle('is-animating-follow', state.recentlyAnimatedFollowUid === user.id);
        el.btnToggleFollowUser.textContent = isFollowing ? 'Đang theo dõi' : '+ Theo dõi';
      }
    }

    // Nút quản lý của Admin
    if (el.btnAdminEditThisUser) {
      const isAdmin = state.currentUser && state.currentUser.role === 'admin';
      el.btnAdminEditThisUser.classList.toggle('hidden', !isAdmin);
    }

    // Danh sách bài viết của thành viên này
    if (el.modalProfilePostsList) {
      const userPosts = state.threads
        .filter(t => canViewThread(t) && (t.authorUid === user.id || t.authorId === user.id || (!t.authorId && !t.authorUid && t.authorName === user.name)))
        .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
      if (el.modalProfilePostsCount) el.modalProfilePostsCount.textContent = String(userPosts.length);

      if (userPosts.length === 0) {
        el.modalProfilePostsList.innerHTML = `
          <p class="empty-list-notice">Thành viên này chưa đăng bài viết nào.</p>
        `;
      } else {
        el.modalProfilePostsList.innerHTML = '';
        userPosts.forEach(post => {
          const item = document.createElement('div');
          item.className = 'profile-post-card';
          const mediaArr = Array.isArray(post.media) ? post.media : [];
          const hasSticker = Boolean(post.sticker && (post.sticker.url || post.sticker.imageUrl));
          const previewMediaHtml = (mediaArr.length > 0 || hasSticker)
            ? `<div class="profile-post-media-row">
                ${mediaArr.slice(0, 3).map(m => m.type === 'video'
                  ? '<span class="profile-media-video-pill">Video đính kèm</span>'
                  : `<img class="profile-media-thumb" src="${escapeHTML(m.url)}" alt="Ảnh bài viết" loading="lazy" />`
                ).join('')}
                ${mediaArr.length > 3 ? `<span class="profile-media-more">+${mediaArr.length - 3}</span>` : ''}
                ${hasSticker ? '<span class="profile-media-video-pill">Nhãn dán</span>' : ''}
              </div>`
            : '';
          const modStatus = post.moderationStatus || 'approved';
          const modPill = modStatus === 'pending_review'
            ? '<span class="word-status-pill is-pending">Chờ duyệt</span>'
            : modStatus === 'rejected'
              ? '<span class="word-status-pill is-rejected">Bị ẩn</span>'
              : '';

          item.innerHTML = `
            <div class="post-preview-header">
              <span class="post-tag">#${escapeHTML(post.tag)}</span>
              ${modPill}
              <span class="post-time">${formatRelativeTime(post.createdAt)}</span>
            </div>
            ${post.content ? `<p class="post-preview-text">${escapeHTML(post.content)}</p>` : ''}
            ${previewMediaHtml}
            <div class="post-preview-stats">
              <span class="post-stat-pill">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                <span>${(post.likes || []).length} thích</span>
              </span>
              <span class="post-stat-pill">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                <span>${(post.replies || []).length} bình luận</span>
              </span>
            </div>
          `;
          item.addEventListener('click', () => {
            closeUserProfileModal();
            switchTab('tab-community');
            openThreadDetailPage(post.id, false);
          });
          el.modalProfilePostsList.appendChild(item);
        });
      }
    }

    showOverlay(el.userProfileModal);
  }

  function closeUserProfileModal() {
    animateHideOverlay(el.userProfileModal, null, 165);
    state.activeViewingUserId = null;
  }

  async function toggleFollowUser() {
    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để theo dõi thành viên!', true);
      closeUserProfileModal();
      switchTab('tab-account');
      return;
    }

    const targetUserId = state.activeViewingUserId;
    if (!targetUserId || targetUserId === state.currentUser.id) return;

    const target = state.users.find(u => u.id === targetUserId);
    if (!target) return;

    const isFollowing = state.followEdges.some(
      e => e.followerUid === state.currentUser.id && e.targetUid === target.id
    );

    triggerFollowAnimation(target.id);
    try {
      await toggleFollowInCloud(state.currentUser.id, target.id, isFollowing);
      if (!isFollowing) {
        upsertActivityNotificationInCloud({
          recipientUid: target.id,
          senderUid: state.currentUser.id,
          senderName: state.currentUser.name || 'Thành viên JraiFast',
          type: 'follow_user',
          previewText: 'Đã bắt đầu theo dõi bạn'
        }).catch(() => {});
      }
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật theo dõi.', true);
    }
  }

  // ==========================================================================
  // ADMIN USER SCORE, BADGES & CONTRIBUTIONS EDIT MODAL
  // ==========================================================================
  function renderMainPresetBadgeOptions() {
    if (!el.selectPresetBadge) return;
    const prev = el.selectPresetBadge.value;
    el.selectPresetBadge.innerHTML = '<option value="">-- Chọn danh hiệu có sẵn --</option>';

    const seen = new Set();
    state.customBadges.forEach(b => {
      const k = b.label.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        const opt = document.createElement('option');
        opt.value = b.label;
        opt.textContent = `[Cloud] ${b.label}`;
        opt.dataset.icon = b.icon;
        opt.dataset.color = b.color;
        if (b.gradientFrom) opt.dataset.gradientFrom = b.gradientFrom;
        if (b.gradientTo) opt.dataset.gradientTo = b.gradientTo;
        if (b.imageUrl) opt.dataset.imageUrl = b.imageUrl;
        el.selectPresetBadge.appendChild(opt);
      }
    });

    PRESET_BADGE_TEMPLATES.forEach(tpl => {
      const k = tpl.label.toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        const opt = document.createElement('option');
        opt.value = tpl.label;
        opt.textContent = tpl.label;
        opt.dataset.icon = tpl.icon;
        opt.dataset.color = tpl.color;
        if (tpl.gradientFrom) opt.dataset.gradientFrom = tpl.gradientFrom;
        if (tpl.gradientTo) opt.dataset.gradientTo = tpl.gradientTo;
        el.selectPresetBadge.appendChild(opt);
      }
    });
    el.selectPresetBadge.value = prev;
  }

  function renderMainQuickCloudBadges() {
    if (!el.mainAdminCloudBadgesQuick) return;
    el.mainAdminCloudBadgesQuick.innerHTML = '';

    const items = [
      ...state.customBadges,
      ...PRESET_BADGE_TEMPLATES.filter(t => !state.customBadges.some(c => c.label.toLowerCase() === t.label.toLowerCase())).slice(0, 6)
    ];

    items.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quick-cloud-badge-btn';
      btn.innerHTML = `${getBadgeVisualHtml(item, 16)}<span>+ ${escapeHTML(item.label)}</span>`;
      btn.addEventListener('click', () => {
        const exists = state.tempEditBadges.some(b => b.label.toLowerCase() === item.label.toLowerCase());
        if (!exists) {
          state.tempEditBadges.push({
            icon: item.icon,
            label: item.label,
            color: item.color,
            ...(item.color === 'gradient' ? {
              gradientFrom: sanitizeHexColor(item.gradientFrom, DEFAULT_GRADIENT_FROM),
              gradientTo: sanitizeHexColor(item.gradientTo, DEFAULT_GRADIENT_TO)
            } : {}),
            ...(item.imageUrl ? { imageUrl: item.imageUrl } : {})
          });
          renderAdminEditBadges();
          showToast(`Đã gắn "${item.label}"!`);
        } else {
          showToast('Thành viên đã có danh hiệu này rồi.');
        }
      });
      el.mainAdminCloudBadgesQuick.appendChild(btn);
    });
  }

  function syncMainBadgeGradVisibility() {
    const isGrad = el.selectBadgeColor?.value === 'gradient';
    el.mainBadgeGradRow?.classList.toggle('hidden', !isGrad);
  }

  function renderMainBadgeImagePreview() {
    const hasImg = Boolean(state.mainUserBadgeImageUrl);
    el.btnClearMainBadgeImg?.classList.toggle('hidden', !hasImg);
    if (!el.mainEditBadgeImgPreview) return;
    if (!hasImg) {
      el.mainEditBadgeImgPreview.classList.add('hidden');
      el.mainEditBadgeImgPreview.innerHTML = '';
    } else {
      el.mainEditBadgeImgPreview.classList.remove('hidden');
      el.mainEditBadgeImgPreview.innerHTML = `${getBadgeVisualHtml({ icon: 'star', color: 'gray', imageUrl: state.mainUserBadgeImageUrl, label: 'Ảnh' }, 18)}<span>Ảnh đã tải</span>`;
    }
  }

  function resetMainBadgeChipEditor() {
    state.editingMainBadgeChipIdx = null;
    state.mainUserBadgeImageUrl = '';
    state.selectedEmblemKey = 'star';
    if (el.mainBadgeEditorTitle) el.mainBadgeEditorTitle.textContent = 'Chọn biểu tượng tự vẽ hoặc tải ảnh huy hiệu:';
    if (el.selectPresetBadge) el.selectPresetBadge.value = '';
    if (el.selectBadgeColor) el.selectBadgeColor.value = 'gray';
    if (el.mainBadgeGradFrom) el.mainBadgeGradFrom.value = DEFAULT_GRADIENT_FROM;
    if (el.mainBadgeGradTo) el.mainBadgeGradTo.value = DEFAULT_GRADIENT_TO;
    if (el.inputCustomBadge) el.inputCustomBadge.value = '';
    if (el.btnAddBadgeToUser) el.btnAddBadgeToUser.textContent = '+ Thêm danh hiệu';
    el.btnCancelMainBadgeEdit?.classList.add('hidden');
    syncMainBadgeGradVisibility();
    renderMainBadgeImagePreview();
    renderAdminEmblemPicker();
  }

  function renderAdminEmblemPicker() {
    if (!el.adminEmblemPicker) return;
    const chosenColor = sanitizeBadgeColor(el.selectBadgeColor?.value, 'gray');
    const gFrom = el.mainBadgeGradFrom?.value || DEFAULT_GRADIENT_FROM;
    const gTo = el.mainBadgeGradTo?.value || DEFAULT_GRADIENT_TO;
    el.adminEmblemPicker.innerHTML = '';

    CUSTOM_BADGE_CATALOG.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `emblem-pick-btn ${state.selectedEmblemKey === item.key && !state.mainUserBadgeImageUrl ? 'active' : ''}`;
      btn.setAttribute('data-emblem-key', item.key);
      btn.setAttribute('title', item.name);
      btn.setAttribute('aria-label', item.name);
      btn.innerHTML = getBadgeEmblemSvg(item.key, chosenColor, 24, gFrom, gTo);
      btn.addEventListener('click', () => {
        state.selectedEmblemKey = item.key;
        state.mainUserBadgeImageUrl = '';
        renderMainBadgeImagePreview();
        renderAdminEmblemPicker();
      });
      el.adminEmblemPicker.appendChild(btn);
    });
  }

  function openAdminEditUserModal(userId) {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới được chỉnh sửa điểm & danh sách!', true);
      return;
    }

    const target = state.users.find(u => u.id === userId);
    if (!target) return;

    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';
    const sorted = [...state.users].sort((a, b) => (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0));
    const isTop1 = sorted[0] && sorted[0].id === target.id;

    state.activeEditingUserId = userId;
    state.tempSuppressedAuto = Array.isArray(target.suppressedAutoBadges) ? [...target.suppressedAutoBadges] : [];
    state.tempEditBadges = getUserBadges(target, isTop1, getUserBadgeStats(target.id), state.systemOverrides).map(b => ({ ...b }));

    if (el.adminEditUserId) el.adminEditUserId.value = target.id;
    if (el.adminEditTargetName) el.adminEditTargetName.textContent = target.name;
    if (el.adminEditMonthLabel) el.adminEditMonthLabel.textContent = getCurrentMonthDisplay();
    if (el.inputEditPointsMonth) el.inputEditPointsMonth.value = String(target.pointsMonth ?? 0);
    if (el.inputEditPointsAll) el.inputEditPointsAll.value = String(target.pointsAll ?? 0);
    if (el.selectEditRole) el.selectEditRole.value = target.role || 'user';

    resetMainBadgeChipEditor();
    renderMainPresetBadgeOptions();
    renderMainQuickCloudBadges();
    renderAdminEditBadges();
    renderAdminUserContributedWords(target);

    showOverlay(el.adminUserEditModal);
  }

  function closeAdminEditUserModal() {
    animateHideOverlay(el.adminUserEditModal, null, 165);
    state.activeEditingUserId = null;
    state.tempEditBadges = [];
    state.tempSuppressedAuto = [];
    resetMainBadgeChipEditor();
  }

  function renderAdminEditBadges() {
    if (!el.adminEditBadgesContainer) return;
    el.adminEditBadgesContainer.innerHTML = '';

    if (state.tempEditBadges.length === 0) {
      el.adminEditBadgesContainer.innerHTML = '<span style="font-size: 0.74rem; color: var(--text-muted);">(Chưa có danh hiệu)</span>';
      return;
    }

    state.tempEditBadges.forEach((badge, idx) => {
      const chip = document.createElement('span');
      chip.className = 'admin-badge-chip';
      chip.innerHTML = `
        ${getBadgeVisualHtml(badge, 18)}
        <span>${escapeHTML(badge.label)}</span>
        <button type="button" class="btn-edit-badge-chip" data-idx="${idx}" title="Sửa tên / ảnh danh hiệu">✎</button>
        <button type="button" class="btn-remove-badge-chip" data-idx="${idx}" title="Xóa danh hiệu">×</button>
      `;
      chip.querySelector('.btn-edit-badge-chip')?.addEventListener('click', () => {
        state.editingMainBadgeChipIdx = idx;
        state.selectedEmblemKey = badge.icon || 'star';
        state.mainUserBadgeImageUrl = sanitizeDataImageUrl(badge.imageUrl, 120000);
        if (el.mainBadgeEditorTitle) el.mainBadgeEditorTitle.textContent = `Đang sửa danh hiệu: ${badge.label}`;
        if (el.inputCustomBadge) el.inputCustomBadge.value = badge.label;
        if (el.selectBadgeColor) el.selectBadgeColor.value = sanitizeBadgeColor(badge.color, 'gray');
        if (el.mainBadgeGradFrom) el.mainBadgeGradFrom.value = sanitizeHexColor(badge.gradientFrom, DEFAULT_GRADIENT_FROM);
        if (el.mainBadgeGradTo) el.mainBadgeGradTo.value = sanitizeHexColor(badge.gradientTo, DEFAULT_GRADIENT_TO);
        if (el.btnAddBadgeToUser) el.btnAddBadgeToUser.textContent = 'Cập nhật danh hiệu';
        el.btnCancelMainBadgeEdit?.classList.remove('hidden');
        syncMainBadgeGradVisibility();
        renderMainBadgeImagePreview();
        renderAdminEmblemPicker();
        el.inputCustomBadge?.focus();
      });
      chip.querySelector('.btn-remove-badge-chip')?.addEventListener('click', () => {
        const removed = state.tempEditBadges.splice(idx, 1)[0];
        if (removed && removed.autoKey && !state.tempSuppressedAuto.includes(removed.autoKey)) {
          state.tempSuppressedAuto.push(removed.autoKey);
        }
        if (state.editingMainBadgeChipIdx === idx) resetMainBadgeChipEditor();
        renderAdminEditBadges();
      });
      el.adminEditBadgesContainer.appendChild(chip);
    });
  }

  function handleAddBadgeToUser() {
    const preset = el.selectPresetBadge?.value?.trim();
    const custom = el.inputCustomBadge?.value?.trim();
    const badgeLabel = (custom || preset || '').slice(0, 40);
    const chosenColor = sanitizeBadgeColor(el.selectBadgeColor?.value, 'gray');
    const chosenIcon = state.selectedEmblemKey || 'star';
    const gradFrom = sanitizeHexColor(el.mainBadgeGradFrom?.value, DEFAULT_GRADIENT_FROM);
    const gradTo = sanitizeHexColor(el.mainBadgeGradTo?.value, DEFAULT_GRADIENT_TO);

    if (!badgeLabel) {
      showToast('Vui lòng chọn hoặc nhập tên danh hiệu.');
      return;
    }

    const nextBadge = {
      icon: chosenIcon,
      label: badgeLabel,
      color: chosenColor,
      ...(chosenColor === 'gradient' ? { gradientFrom: gradFrom, gradientTo: gradTo } : {}),
      ...(state.mainUserBadgeImageUrl ? { imageUrl: state.mainUserBadgeImageUrl } : {})
    };

    if (state.editingMainBadgeChipIdx !== null && state.tempEditBadges[state.editingMainBadgeChipIdx]) {
      const oldBadge = state.tempEditBadges[state.editingMainBadgeChipIdx];
      if (oldBadge.autoKey && !state.tempSuppressedAuto.includes(oldBadge.autoKey)) {
        state.tempSuppressedAuto.push(oldBadge.autoKey);
      }
      state.tempEditBadges[state.editingMainBadgeChipIdx] = nextBadge;
      renderAdminEditBadges();
      resetMainBadgeChipEditor();
      showToast(`Đã cập nhật danh hiệu "${badgeLabel}".`);
      return;
    }

    const exists = state.tempEditBadges.some(b => b.label.toLowerCase() === badgeLabel.toLowerCase());
    if (!exists) {
      state.tempEditBadges.push(nextBadge);
      const lower = badgeLabel.toLowerCase();
      SYSTEM_DEFAULT_BADGES.forEach(def => {
        if (lower.includes(def.label.toLowerCase())) {
          state.tempSuppressedAuto = state.tempSuppressedAuto.filter(k => k !== def.autoKey);
        }
      });
      renderAdminEditBadges();
      showToast(`Đã thêm danh hiệu "${badgeLabel}".`);
    } else {
      showToast('Thành viên đã có danh hiệu này rồi.');
    }

    resetMainBadgeChipEditor();
  }

  function renderAdminUserContributedWords(targetUser) {
    if (!el.adminUserContributedWords) return;
    el.adminUserContributedWords.innerHTML = '';

    const words = state.customWords.filter(w =>
      w.contributedByUserId === targetUser.id ||
      (!w.contributedByUserId && w.contributedBy === targetUser.name)
    );

    if (el.adminUserWordsCount) el.adminUserWordsCount.textContent = String(words.length);

    if (words.length === 0) {
      el.adminUserContributedWords.innerHTML = '<p class="empty-list-notice">Thành viên này chưa đóng góp từ nào.</p>';
      return;
    }

    words.forEach(w => {
      const row = document.createElement('div');
      row.className = 'admin-word-row';
      row.innerHTML = `
        <span class="admin-word-text"><strong>${escapeHTML(w.tiengViet)}</strong> → ${escapeHTML(w.tiengJrai)}</span>
        <button type="button" class="btn-del-contrib-word" data-word-id="${escapeHTML(w.id)}" title="Admin xóa từ này của thành viên">
          Xóa từ
        </button>
      `;

      row.querySelector('.btn-del-contrib-word')?.addEventListener('click', async () => {
        if (confirm(`Admin xác nhận xóa từ "${w.tiengViet}" của thành viên ${targetUser.name}?`)) {
          try {
            await deleteWordInCloud(w.id, targetUser);
            if (el.inputEditPointsMonth) el.inputEditPointsMonth.value = String(Math.max(0, (Number(targetUser.pointsMonth) || 1) - 1));
            if (el.inputEditPointsAll) el.inputEditPointsAll.value = String(Math.max(0, (Number(targetUser.pointsAll) || 1) - 1));
            showToast(`Đã xóa từ "${w.tiengViet}" và giảm 1 điểm cống hiến cho ${targetUser.name}.`);
          } catch (err) {
            console.error(err);
            showToast('Không thể xóa từ vựng.', true);
          }
        }
      });

      el.adminUserContributedWords.appendChild(row);
    });
  }

  async function handleAdminSaveUser(e) {
    e.preventDefault();

    const userId = state.activeEditingUserId;
    if (!userId) return;

    const user = state.users.find(u => u.id === userId);
    if (!user) return;

    const newPointsMonth = Math.max(0, parseInt(el.inputEditPointsMonth?.value, 10) || 0);
    const newPointsAll = Math.max(0, parseInt(el.inputEditPointsAll?.value, 10) || 0);
    const newRole = el.selectEditRole?.value === 'admin' ? 'admin' : 'user';
    const customBadges = state.tempEditBadges
      .filter(b => !b.isAuto)
      .map(b => ({
        icon: b.icon,
        label: b.label,
        color: b.color,
        ...(b.color === 'gradient' ? {
          gradientFrom: sanitizeHexColor(b.gradientFrom, DEFAULT_GRADIENT_FROM),
          gradientTo: sanitizeHexColor(b.gradientTo, DEFAULT_GRADIENT_TO)
        } : {}),
        ...(b.imageUrl ? { imageUrl: b.imageUrl } : {})
      }));

    try {
      await adminUpdateUserInCloud(userId, {
        pointsMonth: newPointsMonth,
        pointsAll: newPointsAll,
        role: newRole,
        badges: customBadges,
        suppressedAutoBadges: [...state.tempSuppressedAuto]
      });
      closeAdminEditUserModal();
      showToast(`Đã cập nhật điểm & danh hiệu cho ${user.name}!`);
    } catch (err) {
      console.error(err);
      showToast('Không thể lưu thay đổi lên Firebase.', true);
    }
  }

  // ==========================================================================
  // PROFILE CUSTOMIZATION MODAL (12 FONTS, 7 COLOR EFFECTS, 2D HSV + HUE PICKER)
  // ==========================================================================
  function getMiniLockSvg() {
    return `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
  }

  function hsvToHex(h, s, v) {
    const hue = ((Number(h) % 360) + 360) % 360;
    const sat = Math.max(0, Math.min(1, Number(s) || 0));
    const val = Math.max(0, Math.min(1, Number(v) || 0));
    const c = val * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = val - c;
    let r = 0, g = 0, b = 0;
    if (hue < 60) { r = c; g = x; b = 0; }
    else if (hue < 120) { r = x; g = c; b = 0; }
    else if (hue < 180) { r = 0; g = c; b = x; }
    else if (hue < 240) { r = 0; g = x; b = c; }
    else if (hue < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    const toHex = n => Math.round((n + m) * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function hexToHsv(hex) {
    const clean = sanitizeHexColor(hex, '#2dd4bf').slice(1);
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d > 0) {
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    const s = max === 0 ? 0 : d / max;
    const v = max;
    return { h, s, v };
  }

  function getActiveEffectDefaults(colorKey) {
    const found = NAME_COLORS.find(c => c.key === colorKey);
    return found
      ? { from: found.defaultFrom, to: found.defaultTo }
      : { from: DEFAULT_GRADIENT_FROM, to: DEFAULT_GRADIENT_TO };
  }

  function getSlotEffectiveHex(slot) {
    const rawFrom = sanitizeHexColorOrEmpty(state.custDraft.nameGradientFrom);
    const rawTo = sanitizeHexColorOrEmpty(state.custDraft.nameGradientTo);
    const defs = getActiveEffectDefaults(state.custDraft.nameColor);
    if (slot === 'to') return rawTo || defs.to;
    if (state.custDraft.nameColor === 'solid' || state.custDraft.nameColor === 'default') {
      return rawFrom || '#2563eb';
    }
    return rawFrom || defs.from;
  }

  function drawHsvSvCanvas() {
    const canvas = el.custHsvSvCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const pureHue = hsvToHex(state.custHsv.h, 1, 1);

    ctx.fillStyle = pureHue;
    ctx.fillRect(0, 0, w, h);

    const whiteGrad = ctx.createLinearGradient(0, 0, w, 0);
    whiteGrad.addColorStop(0, '#ffffff');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, w, h);

    const blackGrad = ctx.createLinearGradient(0, 0, 0, h);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, '#000000');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, w, h);

    if (el.custHsvSvThumb) {
      const leftPct = Math.max(0, Math.min(100, state.custHsv.s * 100));
      const topPct = Math.max(0, Math.min(100, (1 - state.custHsv.v) * 100));
      el.custHsvSvThumb.style.left = `${leftPct}%`;
      el.custHsvSvThumb.style.top = `${topPct}%`;
      el.custHsvSvThumb.style.background = hsvToHex(state.custHsv.h, state.custHsv.s, state.custHsv.v);
    }
  }

  function drawHsvHueCanvas() {
    const canvas = el.custHsvHueCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#ff0000');
    grad.addColorStop(1 / 6, '#ffff00');
    grad.addColorStop(2 / 6, '#00ff00');
    grad.addColorStop(3 / 6, '#00ffff');
    grad.addColorStop(4 / 6, '#0000ff');
    grad.addColorStop(5 / 6, '#ff00ff');
    grad.addColorStop(1, '#ff0000');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (el.custHsvHueThumb) {
      const leftPct = Math.max(0, Math.min(100, (state.custHsv.h / 360) * 100));
      el.custHsvHueThumb.style.left = `${leftPct}%`;
      el.custHsvHueThumb.style.background = hsvToHex(state.custHsv.h, 1, 1);
    }
  }

  function syncHsvFromActiveHex() {
    const hex = getSlotEffectiveHex(state.custHsv.activeSlot);
    const { h, s, v } = hexToHsv(hex);
    state.custHsv.h = h;
    state.custHsv.s = s;
    state.custHsv.v = v;
  }

  function syncHsvSectionUi() {
    const { unlockedEffects } = getProfileCustomizePermissions();
    const colorKey = sanitizeNameColor(state.custDraft.nameColor);
    const isRainbow = colorKey === 'gummy' || colorKey === 'prism';
    const showHsv = unlockedEffects && !isRainbow;

    el.custHsvSection?.classList.toggle('hidden', !showHsv);
    if (!showHsv) return;

    const isSolid = colorKey === 'solid' || colorKey === 'default';
    if (isSolid && state.custHsv.activeSlot !== 'from') {
      state.custHsv.activeSlot = 'from';
    }
    el.custSlotTo?.classList.toggle('hidden', isSolid);
    el.custGradPresets?.classList.toggle('hidden', isSolid);

    const fromHex = getSlotEffectiveHex('from');
    const toHex = getSlotEffectiveHex('to');
    if (el.custSlotFrom) {
      el.custSlotFrom.classList.toggle('active', state.custHsv.activeSlot === 'from');
      const dot = el.custSlotFrom.querySelector('.cust-slot-dot');
      if (dot) dot.style.background = fromHex;
    }
    if (el.custSlotTo) {
      el.custSlotTo.classList.toggle('active', state.custHsv.activeSlot === 'to');
      const dot = el.custSlotTo.querySelector('.cust-slot-dot');
      if (dot) dot.style.background = toHex;
    }
    if (el.custHsvHexBadge) {
      const currentHex = state.custHsv.activeSlot === 'to' ? toHex : fromHex;
      el.custHsvHexBadge.textContent = currentHex.toUpperCase();
    }
    drawHsvSvCanvas();
    drawHsvHueCanvas();
  }

  function applyHsvSelection() {
    const { badgeCount, unlockedEffects } = getProfileCustomizePermissions();
    if (!unlockedEffects) {
      showToast(`Cần từ ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu trở lên để tùy biến màu tên (bạn hiện có ${badgeCount}/${PROFILE_STYLE_REQUIRED_BADGES}).`, true);
      return;
    }
    const chosenHex = hsvToHex(state.custHsv.h, state.custHsv.s, state.custHsv.v);
    if (state.custDraft.nameColor === 'solid' || state.custDraft.nameColor === 'default') {
      state.custDraft.nameColor = 'solid';
      state.custDraft.nameGradientFrom = chosenHex;
      state.custDraft.nameGradientTo = '';
    } else if (state.custHsv.activeSlot === 'to') {
      if (!sanitizeHexColorOrEmpty(state.custDraft.nameGradientFrom)) {
        state.custDraft.nameGradientFrom = getSlotEffectiveHex('from');
      }
      state.custDraft.nameGradientTo = chosenHex;
    } else {
      state.custDraft.nameGradientFrom = chosenHex;
      if (!sanitizeHexColorOrEmpty(state.custDraft.nameGradientTo)) {
        state.custDraft.nameGradientTo = getSlotEffectiveHex('to');
      }
    }
    syncHsvSectionUi();
    renderCustPreview();
  }

  function getProfileCustomizePermissions() {
    const badgeCount = getCurrentUserBadgeCount();
    const unlockedEffects = hasUnlockedProfileEffects(state.currentUser, badgeCount);
    const unlockedMilestone = canCustomizeMilestoneBadge(state.currentUser);
    return { badgeCount, unlockedEffects, unlockedMilestone };
  }

  function renderCustMilestoneBadgePreview() {
    if (!el.custMilestoneBadgePreview) return;
    el.custMilestoneBadgePreview.innerHTML = getBadgeVisualHtml({
      icon: 'book',
      color: 'gradient',
      gradientFrom: state.custDraft.badgeGradientFrom,
      gradientTo: state.custDraft.badgeGradientTo,
      label: 'Người đóng góp (100+ từ)'
    }, 28);
  }

  function renderCustPreview() {
    if (el.custPreviewAvatar) {
      el.custPreviewAvatar.innerHTML = renderUserAvatarHtml({
        name: state.custDraft.name || 'Thành viên',
        avatarUrl: state.custDraft.avatarUrl
      }, 56);
    }
    if (el.custPreviewName) {
      el.custPreviewName.innerHTML = renderStyledNameHtml(state.custDraft.name || 'Tên người dùng', state.custDraft);
      applyStyledNameToElement(el.custPreviewName, state.custDraft, 'cust-preview-name');
    }
  }

  function renderCustFontPicker() {
    if (!el.custFontPicker) return;
    const { badgeCount, unlockedEffects } = getProfileCustomizePermissions();
    el.custFontPicker.innerHTML = '';
    NAME_FONTS.forEach(f => {
      const isLocked = !unlockedEffects && f.key !== 'default';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cust-font-tile ${state.custDraft.nameFont === f.key ? 'active' : ''} ${isLocked ? 'is-locked' : ''}`;
      btn.setAttribute('title', `${f.label} — ${f.note}`);
      btn.setAttribute('aria-label', f.label);
      btn.innerHTML = `
        ${isLocked ? `<span class="cust-lock-corner">${getMiniLockSvg()}</span>` : ''}
        <span class="cust-font-sample uname-font-${f.key}">${escapeHTML(f.sample || 'Gg')}</span>
        <span class="cust-font-tile-label">${escapeHTML(f.label)}</span>
      `;
      btn.addEventListener('click', () => {
        if (isLocked) {
          showToast(`Cần từ ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu trở lên để đổi kiểu chữ (bạn hiện có ${badgeCount}/${PROFILE_STYLE_REQUIRED_BADGES}).`, true);
          return;
        }
        state.custDraft.nameFont = f.key;
        renderCustFontPicker();
        renderCustPreview();
      });
      el.custFontPicker.appendChild(btn);
    });
  }

  function renderCustGradPresets() {
    if (!el.custGradPresets) return;
    el.custGradPresets.innerHTML = '';
    NAME_GRADIENT_PRESETS.forEach(preset => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cust-grad-preset-btn';
      btn.innerHTML = `<span class="swatch-dot" style="background: linear-gradient(135deg, ${preset.from}, ${preset.to});"></span><span>${escapeHTML(preset.label)}</span>`;
      btn.addEventListener('click', () => {
        state.custDraft.nameGradientFrom = preset.from;
        state.custDraft.nameGradientTo = preset.to;
        syncHsvFromActiveHex();
        syncHsvSectionUi();
        renderCustPreview();
      });
      el.custGradPresets.appendChild(btn);
    });
  }

  function renderCustColorPicker() {
    if (!el.custColorPicker) return;
    const { badgeCount, unlockedEffects } = getProfileCustomizePermissions();
    el.custColorPicker.innerHTML = '';
    NAME_COLORS.forEach(c => {
      const isSpecialEffect = c.key !== 'solid';
      const isLocked = !unlockedEffects && isSpecialEffect;
      const sampleUser = {
        nameColor: c.key,
        nameGradientFrom: c.key === 'solid' ? '' : c.defaultFrom,
        nameGradientTo: c.key === 'solid' ? '' : c.defaultTo
      };
      const sampleAttrs = getStyledNameAttrs(sampleUser);
      const isActive =
        state.custDraft.nameColor === c.key ||
        (c.key === 'solid' && state.custDraft.nameColor === 'default') ||
        (c.key === 'gradient' && (state.custDraft.nameColor === 'gradient-sunset' || state.custDraft.nameColor === 'gradient-ocean' || state.custDraft.nameColor === 'custom-gradient'));

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cust-effect-card ${isActive ? 'active' : ''} ${isLocked ? 'is-locked' : ''}`;
      btn.innerHTML = `
        ${c.isRainbowDot ? '<span class="cust-rainbow-dot" aria-hidden="true"></span>' : ''}
        ${isLocked ? `<span class="cust-lock-corner">${getMiniLockSvg()}</span>` : ''}
        <span class="cust-effect-preview ${sampleAttrs.className}"${sampleAttrs.styleAttr}>${renderStyledNameHtml(c.label, sampleUser)}</span>
      `;
      btn.addEventListener('click', () => {
        if (isLocked) {
          showToast(`Cần từ ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu trở lên để dùng hiệu ứng màu tên (bạn hiện có ${badgeCount}/${PROFILE_STYLE_REQUIRED_BADGES}).`, true);
          return;
        }
        const prevColor = state.custDraft.nameColor;
        state.custDraft.nameColor = c.key;
        if (c.key === 'solid') {
          state.custDraft.nameGradientFrom = '';
          state.custDraft.nameGradientTo = '';
          state.custHsv.activeSlot = 'from';
        } else if (c.key === 'gummy' || c.key === 'prism') {
          state.custDraft.nameGradientFrom = '';
          state.custDraft.nameGradientTo = '';
        } else {
          if (prevColor !== c.key || !sanitizeHexColorOrEmpty(state.custDraft.nameGradientFrom)) {
            state.custDraft.nameGradientFrom = c.defaultFrom;
            state.custDraft.nameGradientTo = c.defaultTo;
          }
        }
        syncHsvFromActiveHex();
        renderCustColorPicker();
        renderCustPreview();
      });
      el.custColorPicker.appendChild(btn);
    });
    syncHsvSectionUi();
  }

  function openProfileCustomizeModal() {
    if (!state.currentUser) return;
    const { badgeCount, unlockedEffects, unlockedMilestone } = getProfileCustomizePermissions();
    const rawFont = sanitizeNameFont(state.currentUser.nameFont);
    let rawColor = sanitizeNameColor(state.currentUser.nameColor);
    if (rawColor === 'gradient-sunset' || rawColor === 'gradient-ocean' || rawColor === 'custom-gradient') {
      rawColor = 'gradient';
    }
    const rawFrom = sanitizeHexColorOrEmpty(state.currentUser.nameGradientFrom);
    const rawTo = sanitizeHexColorOrEmpty(state.currentUser.nameGradientTo);
    const isEffectLocked = !unlockedEffects && isSpecialNameColor(rawColor, rawFrom);

    state.custDraft = {
      name: state.currentUser.name || '',
      avatarUrl: sanitizeDataImageUrl(state.currentUser.avatarUrl, 200000),
      nameFont: unlockedEffects ? rawFont : 'default',
      nameColor: isEffectLocked ? 'solid' : rawColor,
      nameGradientFrom: isEffectLocked ? '' : rawFrom,
      nameGradientTo: isEffectLocked ? '' : rawTo,
      badgeGradientFrom: sanitizeHexColor(state.currentUser.badgeGradientFrom, DEFAULT_GRADIENT_FROM),
      badgeGradientTo: sanitizeHexColor(state.currentUser.badgeGradientTo, DEFAULT_GRADIENT_TO)
    };
    state.custHsv.activeSlot = 'from';
    syncHsvFromActiveHex();

    if (el.inputCustDisplayName) el.inputCustDisplayName.value = state.custDraft.name;
    if (el.custBadgeGradFrom) el.custBadgeGradFrom.value = state.custDraft.badgeGradientFrom;
    if (el.custBadgeGradTo) el.custBadgeGradTo.value = state.custDraft.badgeGradientTo;

    if (el.custUnlockNotice) {
      if (!unlockedEffects) {
        el.custUnlockNotice.textContent = `Bạn hiện có ${badgeCount}/${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu. Đạt từ ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu trở lên để mở khóa kiểu chữ (Font) và hiệu ứng màu tên!`;
        el.custUnlockNotice.classList.remove('hidden');
      } else {
        el.custUnlockNotice.classList.add('hidden');
      }
    }
    if (el.custMilestoneBadgeBox) {
      el.custMilestoneBadgeBox.classList.toggle('hidden', !unlockedMilestone);
      if (unlockedMilestone) renderCustMilestoneBadgePreview();
    }

    renderCustFontPicker();
    renderCustGradPresets();
    renderCustColorPicker();
    renderCustPreview();
    showOverlay(el.profileCustomizeModal);
  }

  function closeProfileCustomizeModal() {
    animateHideOverlay(el.profileCustomizeModal, null, 165);
  }

  async function handleSaveProfileCustomize(e) {
    e.preventDefault();
    if (!state.currentUser) return;
    const nameCheck = validateDisplayName(el.inputCustDisplayName?.value || '');
    if (!nameCheck.valid) {
      showToast(nameCheck.error || 'Tên hiển thị không hợp lệ.', true);
      return;
    }
    const { unlockedEffects, unlockedMilestone } = getProfileCustomizePermissions();
    const safeColor = unlockedEffects
      ? sanitizeNameColor(state.custDraft.nameColor)
      : 'solid';
    try {
      await updateOwnProfileInCloud(
        state.currentUser.id,
        {
          name: nameCheck.name,
          avatarUrl: state.custDraft.avatarUrl,
          nameFont: unlockedEffects ? state.custDraft.nameFont : 'default',
          nameColor: safeColor,
          nameGradientFrom: unlockedEffects ? sanitizeHexColorOrEmpty(state.custDraft.nameGradientFrom) : '',
          nameGradientTo: unlockedEffects ? sanitizeHexColorOrEmpty(state.custDraft.nameGradientTo) : '',
          ...(unlockedMilestone ? {
            badgeGradientFrom: state.custDraft.badgeGradientFrom,
            badgeGradientTo: state.custDraft.badgeGradientTo
          } : {})
        },
        { unlockedEffects, unlockedMilestoneBadge: unlockedMilestone }
      );
      closeProfileCustomizeModal();
      showToast('Đã lưu tùy chỉnh hồ sơ lên Firebase!');
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể lưu hồ sơ.'), true);
    }
  }

  function bindHsvCanvasDrag(canvas, onPick) {
    if (!canvas) return;
    const updateFromPointer = (ev) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
      onPick(nx, ny);
    };
    let isDragging = false;
    canvas.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      isDragging = true;
      canvas.setPointerCapture?.(ev.pointerId);
      updateFromPointer(ev);
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (!isDragging) return;
      updateFromPointer(ev);
    });
    const endDrag = (ev) => {
      if (!isDragging) return;
      isDragging = false;
      try { canvas.releasePointerCapture?.(ev.pointerId); } catch {}
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
  }

  function initUserProfileAndAdminEdit() {
    // User profile modal listeners
    el.btnCloseProfileModal?.addEventListener('click', closeUserProfileModal);
    el.userProfileModal?.addEventListener('click', (e) => {
      if (e.target === el.userProfileModal) closeUserProfileModal();
    });
    el.btnToggleFollowUser?.addEventListener('click', toggleFollowUser);
    el.btnMessageUser?.addEventListener('click', () => {
      const targetUid = state.activeViewingUserId;
      if (!targetUid) return;
      closeUserProfileModal();
      openMessagesPage(targetUid);
    });
    el.btnAdminEditThisUser?.addEventListener('click', () => {
      if (state.activeViewingUserId) {
        closeUserProfileModal();
        openAdminEditUserModal(state.activeViewingUserId);
      }
    });

    // Profile customization modal listeners
    el.btnOpenProfileCustomize?.addEventListener('click', openProfileCustomizeModal);
    el.btnCloseCustModal?.addEventListener('click', closeProfileCustomizeModal);
    el.btnCancelCust?.addEventListener('click', closeProfileCustomizeModal);
    el.profileCustomizeModal?.addEventListener('click', (e) => {
      if (e.target === el.profileCustomizeModal) closeProfileCustomizeModal();
    });
    el.inputCustDisplayName?.addEventListener('input', (e) => {
      state.custDraft.name = e.target.value;
      renderCustPreview();
    });
    el.custSlotFrom?.addEventListener('click', () => {
      state.custHsv.activeSlot = 'from';
      syncHsvFromActiveHex();
      syncHsvSectionUi();
    });
    el.custSlotTo?.addEventListener('click', () => {
      state.custHsv.activeSlot = 'to';
      syncHsvFromActiveHex();
      syncHsvSectionUi();
    });
    bindHsvCanvasDrag(el.custHsvSvCanvas, (nx, ny) => {
      state.custHsv.s = nx;
      state.custHsv.v = 1 - ny;
      applyHsvSelection();
    });
    bindHsvCanvasDrag(el.custHsvHueCanvas, (nx) => {
      state.custHsv.h = Math.min(359.9, Math.max(0, nx * 360));
      applyHsvSelection();
    });
    el.custBadgeGradFrom?.addEventListener('input', (e) => {
      state.custDraft.badgeGradientFrom = sanitizeHexColor(e.target.value, DEFAULT_GRADIENT_FROM);
      renderCustMilestoneBadgePreview();
    });
    el.custBadgeGradTo?.addEventListener('input', (e) => {
      state.custDraft.badgeGradientTo = sanitizeHexColor(e.target.value, DEFAULT_GRADIENT_TO);
      renderCustMilestoneBadgePreview();
    });
    el.btnResetMilestoneColors?.addEventListener('click', () => {
      state.custDraft.badgeGradientFrom = DEFAULT_GRADIENT_FROM;
      state.custDraft.badgeGradientTo = DEFAULT_GRADIENT_TO;
      if (el.custBadgeGradFrom) el.custBadgeGradFrom.value = DEFAULT_GRADIENT_FROM;
      if (el.custBadgeGradTo) el.custBadgeGradTo.value = DEFAULT_GRADIENT_TO;
      renderCustMilestoneBadgePreview();
    });
    el.inputCustAvatarFile?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        state.custDraft.avatarUrl = await compressImageFileToDataUrl(file, 160, 0.8);
        renderCustPreview();
        showToast('Đã chọn ảnh đại diện mới! Bấm "Lưu hồ sơ" để áp dụng.');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể xử lý ảnh.', true);
      } finally {
        e.target.value = '';
      }
    });
    el.btnCustResetAvatar?.addEventListener('click', () => {
      state.custDraft.avatarUrl = '';
      renderCustPreview();
    });
    el.formProfileCustomize?.addEventListener('submit', handleSaveProfileCustomize);

    // Admin user edit modal listeners
    el.btnCloseEditModal?.addEventListener('click', closeAdminEditUserModal);
    el.btnCancelUserEdit?.addEventListener('click', closeAdminEditUserModal);
    el.adminUserEditModal?.addEventListener('click', (e) => {
      if (e.target === el.adminUserEditModal) closeAdminEditUserModal();
    });
    el.selectBadgeColor?.addEventListener('change', () => {
      syncMainBadgeGradVisibility();
      renderAdminEmblemPicker();
    });
    el.mainBadgeGradFrom?.addEventListener('input', renderAdminEmblemPicker);
    el.mainBadgeGradTo?.addEventListener('input', renderAdminEmblemPicker);
    el.selectPresetBadge?.addEventListener('change', (e) => {
      const opt = e.target.selectedOptions?.[0];
      if (!opt || !opt.value) return;
      if (opt.dataset.icon) state.selectedEmblemKey = opt.dataset.icon;
      if (opt.dataset.color && el.selectBadgeColor) {
        el.selectBadgeColor.value = sanitizeBadgeColor(opt.dataset.color, 'gray');
      }
      if (opt.dataset.gradientFrom && el.mainBadgeGradFrom) {
        el.mainBadgeGradFrom.value = sanitizeHexColor(opt.dataset.gradientFrom, DEFAULT_GRADIENT_FROM);
      }
      if (opt.dataset.gradientTo && el.mainBadgeGradTo) {
        el.mainBadgeGradTo.value = sanitizeHexColor(opt.dataset.gradientTo, DEFAULT_GRADIENT_TO);
      }
      state.mainUserBadgeImageUrl = opt.dataset.imageUrl || '';
      syncMainBadgeGradVisibility();
      renderMainBadgeImagePreview();
      renderAdminEmblemPicker();
    });
    el.mainEditBadgeImageFile?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        state.mainUserBadgeImageUrl = await compressImageFileToDataUrl(file, 64, 0.85);
        renderMainBadgeImagePreview();
        renderAdminEmblemPicker();
        showToast('Đã tải ảnh cho danh hiệu!');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Không thể xử lý ảnh.', true);
      } finally {
        e.target.value = '';
      }
    });
    el.btnClearMainBadgeImg?.addEventListener('click', () => {
      state.mainUserBadgeImageUrl = '';
      renderMainBadgeImagePreview();
      renderAdminEmblemPicker();
    });
    el.btnCancelMainBadgeEdit?.addEventListener('click', resetMainBadgeChipEditor);
    el.btnAddBadgeToUser?.addEventListener('click', handleAddBadgeToUser);
    el.formAdminEditUser?.addEventListener('submit', handleAdminSaveUser);

    // Stepper buttons (-5, -1, +1, +5) for Leaderboard points
    el.formAdminEditUser?.querySelectorAll('.btn-score-step').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const delta = parseInt(btn.getAttribute('data-delta'), 10) || 0;
        const input = targetId ? document.getElementById(targetId) : null;
        if (!input) return;
        const current = Math.max(0, parseInt(input.value, 10) || 0);
        input.value = String(Math.max(0, current + delta));
      });
    });

    // Global click delegation for [data-user-id] and [data-badge-title]
    document.addEventListener('click', (e) => {
      const badgeEl = e.target.closest('.badge-symbol-only[data-badge-title], .badge-overflow-pill[data-badge-title]');
      if (badgeEl) {
        const title = badgeEl.getAttribute('data-badge-title');
        if (title) {
          e.stopPropagation();
          showToast(`Danh hiệu: ${title}`);
          return;
        }
      }

      const trigger = e.target.closest('[data-user-id]');
      if (trigger) {
        if (e.target.closest('button:not([data-user-id]), a')) return;
        const uId = trigger.getAttribute('data-user-id');
        if (uId) {
          openUserProfileModal(uId);
        }
      }
    });
  }

  // ==========================================================================
  // ADMIN SYSTEM TOOLS (User Management, Backup & Restore JSON)
  // ==========================================================================
  function initAdminTools() {
    // Open user manager
    el.btnOpenUserManager?.addEventListener('click', openUserManagerModal);
    el.btnCloseUserModal?.addEventListener('click', () => {
      animateHideOverlay(el.adminUserModal, null, 165);
    });
    el.adminUserModal?.addEventListener('click', (e) => {
      if (e.target === el.adminUserModal) animateHideOverlay(el.adminUserModal, null, 165);
    });

    // Reset monthly leaderboard points
    el.btnAdminResetMonth?.addEventListener('click', async () => {
      if (!state.currentUser || state.currentUser.role !== 'admin') return;
      if (confirm('Đặt lại điểm tháng của toàn bộ thành viên về 0? (Điểm vĩnh viễn được giữ nguyên)')) {
        try {
          await adminResetMonthlyPointsInCloud(state.users);
          if (el.adminUserModal && !el.adminUserModal.classList.contains('hidden')) {
            openUserManagerModal();
          }
          showToast('Đã đặt lại điểm tháng của toàn bộ bảng xếp hạng về 0.');
        } catch (err) {
          console.error(err);
          showToast('Không thể đặt lại điểm tháng.', true);
        }
      }
    });

    // Export JSON Backup
    el.btnExportBackupJson?.addEventListener('click', exportBackupJSON);

    // Import JSON Backup
    el.inputImportBackupFile?.addEventListener('change', handleImportBackupJSON);

    // Quick Bulk Badge Actions in Main User Manager Modal
    el.mainBulkSelectAllCb?.addEventListener('change', (e) => {
      const checked = e.target.checked;
      state.users.forEach(u => {
        if (checked) state.mainSelectedUserIds.add(u.id);
        else state.mainSelectedUserIds.delete(u.id);
      });
      openUserManagerModal();
    });

    el.btnMainBulkApply?.addEventListener('click', async () => {
      if (!state.currentUser || state.currentUser.role !== 'admin') return;
      const targets = state.users.filter(u => state.mainSelectedUserIds.has(u.id));
      if (targets.length === 0) {
        showToast('Vui lòng chọn ít nhất 1 thành viên.', true);
        return;
      }
      const label = (el.mainBulkBadgeInput?.value || '').trim().slice(0, 40);
      if (!label) {
        showToast('Vui lòng nhập tên danh hiệu muốn tặng chung.', true);
        el.mainBulkBadgeInput?.focus();
        return;
      }
      const color = sanitizeBadgeColor(el.mainBulkBadgeColor?.value, 'gray');
      const btn = el.btnMainBulkApply;
      if (btn) btn.disabled = true;
      try {
        const res = await adminBulkUpdateUsersInCloud(
          targets,
          {
            addBadge: {
              icon: 'star',
              label,
              color
            }
          },
          state.currentUser.id
        );
        if (el.mainBulkBadgeInput) el.mainBulkBadgeInput.value = '';
        state.mainSelectedUserIds.clear();
        openUserManagerModal();
        showToast(`Đã tặng danh hiệu "${label}" cho ${res.updatedCount} thành viên!`);
      } catch (err) {
        console.error(err);
        showToast('Không thể tặng danh hiệu hàng loạt.', true);
      } finally {
        syncMainBulkToolbarState();
      }
    });
  }

  function syncMainBulkToolbarState(listUsers = state.users) {
    const count = state.mainSelectedUserIds.size;
    if (el.mainBulkSelectedCount) el.mainBulkSelectedCount.textContent = `Đã chọn: ${count}`;
    if (el.btnMainBulkApply) el.btnMainBulkApply.disabled = count === 0;
    if (el.mainBulkSelectAllCb) {
      const allSel = listUsers.length > 0 && listUsers.every(u => state.mainSelectedUserIds.has(u.id));
      const someSel = listUsers.some(u => state.mainSelectedUserIds.has(u.id));
      el.mainBulkSelectAllCb.checked = allSel;
      el.mainBulkSelectAllCb.indeterminate = !allSel && someSel;
    }
  }

  function openUserManagerModal() {
    if (!state.currentUser || state.currentUser.role !== 'admin') {
      showToast('Chỉ Quản trị viên mới được mở tính năng này!', true);
      return;
    }

    if (!el.adminUserListContainer) return;
    el.adminUserListContainer.innerHTML = '';

    const validIds = new Set(state.users.map(u => u.id));
    state.mainSelectedUserIds.forEach(id => {
      if (!validIds.has(id)) state.mainSelectedUserIds.delete(id);
    });

    const isMonthly = state.activeLbPeriod === 'month';
    const scoreKey = isMonthly ? 'pointsMonth' : 'pointsAll';
    const sortedUsers = [...state.users].sort((a, b) => (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0));
    syncMainBulkToolbarState(sortedUsers);

    sortedUsers.forEach((user, idx) => {
      const row = document.createElement('div');
      row.className = 'user-item-row';
      const isSelf = user.id === state.currentUser.id;
      const isChecked = state.mainSelectedUserIds.has(user.id);
      const crown = user.role === 'admin'
        ? renderBadgeSymbolHtml({ icon: 'crown', label: 'Quản trị viên (Admin)', color: 'gold' }, 'sm')
        : '<span class="role-tag">Thành viên</span>';

      const rowNameAttrs = getStyledNameAttrs(user);
      row.innerHTML = `
        <div class="user-row-check-wrap">
          <input type="checkbox" class="main-user-select-cb" ${isChecked ? 'checked' : ''} aria-label="Chọn ${escapeHTML(user.name)}" />
          <div class="user-meta-left" data-user-id="${user.id}" title="Xem hồ sơ" style="cursor: pointer;">
            <div class="user-row-name">#${idx + 1} <span class="${rowNameAttrs.className}"${rowNameAttrs.styleAttr}>${renderStyledNameHtml(user.name, user)}</span> ${crown}</div>
            <span class="user-row-stats">Điểm tháng: ${user.pointsMonth || 0} · Vĩnh viễn: ${user.pointsAll || 0} · ${user.wordsAdded || 0} từ</span>
          </div>
        </div>
        <div class="user-row-actions">
          <button class="btn-user-action-sm edit" data-action="edit-user" title="Sửa điểm, danh hiệu & từ">
            ${getPencilSvg(12)}
            <span>Sửa BXH</span>
          </button>
          ${!isSelf ? `
            <button class="btn-user-action-sm ${user.role === 'admin' ? '' : 'promote'}" data-action="toggle-admin">
              ${user.role === 'admin' ? 'Gỡ Admin' : 'Làm Admin'}
            </button>
            <button class="btn-user-action-sm danger" data-action="delete-user">
              Xóa
            </button>
          ` : '<span style="font-size: 0.72rem; color: var(--text-muted);">(Tài khoản của bạn)</span>'}
        </div>
      `;

      const cb = row.querySelector('.main-user-select-cb');
      cb?.addEventListener('change', () => {
        if (cb.checked) state.mainSelectedUserIds.add(user.id);
        else state.mainSelectedUserIds.delete(user.id);
        syncMainBulkToolbarState(sortedUsers);
      });

      row.querySelector('[data-action="edit-user"]')?.addEventListener('click', () => {
        animateHideOverlay(el.adminUserModal, null, 165);
        openAdminEditUserModal(user.id);
      });

      if (!isSelf) {
        row.querySelector('[data-action="toggle-admin"]')?.addEventListener('click', async () => {
          const nextRole = user.role === 'admin' ? 'user' : 'admin';
          try {
            await adminUpdateUserInCloud(user.id, {
              pointsMonth: user.pointsMonth || 0,
              pointsAll: user.pointsAll || 0,
              role: nextRole,
              badges: (user.badges || []).filter(b => !b.isAuto),
              suppressedAutoBadges: user.suppressedAutoBadges || []
            });
            showToast(`Đã cập nhật quyền của ${user.name}`);
            openUserManagerModal();
          } catch (err) {
            console.error(err);
            showToast('Không thể cập nhật quyền.', true);
          }
        });

        row.querySelector('[data-action="delete-user"]')?.addEventListener('click', async () => {
          if (confirm(`Xác nhận xóa tài khoản "${user.name}"?`)) {
            try {
              await adminDeleteUserInCloud(user.id);
              state.mainSelectedUserIds.delete(user.id);
              showToast(`Đã xóa tài khoản "${user.name}".`);
              openUserManagerModal();
            } catch (err) {
              console.error(err);
              showToast('Không thể xóa tài khoản.', true);
            }
          }
        });
      }

      el.adminUserListContainer.appendChild(row);
    });

    showOverlay(el.adminUserModal);
  }

  // Sao lưu toàn bộ dữ liệu Cloud ra file JSON
  function exportBackupJSON() {
    const backupData = {
      appName: 'JraiFast',
      version: '3.0.0',
      exportDate: new Date().toISOString(),
      users: state.users,
      threads: state.threads,
      customWords: state.customWords
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', url);
    dlAnchorElem.setAttribute('download', `jraifast_backup_${Date.now()}.json`);
    dlAnchorElem.click();
    URL.revokeObjectURL(url);
    showToast('Đã tải xuống file sao lưu JSON từ Firebase!');
  }

  // Khôi phục dữ liệu từ file JSON lên Firebase
  function handleImportBackupJSON(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async function (event) {
      try {
        const imported = JSON.parse(event.target.result);
        const res = await migrateLegacyDataToCloud({
          users: Array.isArray(imported.users) ? imported.users : [],
          threads: Array.isArray(imported.threads) ? imported.threads : [],
          customWords: Array.isArray(imported.customWords) ? imported.customWords : []
        });
        showToast(`Đã nạp lên Firebase: ${res.usersCount} thành viên, ${res.wordsCount} từ, ${res.threadsCount} bài!`);
      } catch (err) {
        console.error('Lỗi nhập backup:', err);
        showToast('File JSON không hợp lệ hoặc bị lỗi khi đồng bộ!', true);
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  }

  // ==========================================================================
  // DATA LOADING & FIREBASE CUSTOM WORDS SUBSCRIPTION
  // ==========================================================================
  function loadCustomWords() {
    subscribeCustomWords(words => {
      state.customWords = words;
      mergeDictionaries();
    });
  }

  function mergeDictionaries() {
    const approvedWords = state.customWords.filter(w => w.status !== 'pending' && w.status !== 'rejected');
    state.dictionary = [...state.baseDictionary, ...approvedWords];
    if (el.statBadge) {
      el.statBadge.textContent = `${state.dictionary.length} từ vựng`;
    }
    renderUserWordsList();
    renderBrowseList();
    updateAdminPendingNavDot();
  }

  function prewarmBackgroundTabs() {
    const runPrewarm = () => {
      try {
        if (el.threadsFeedList && !el.threadsFeedList.children.length) {
          renderThreadsFeed();
        }
        if (el.lbPodiumRoot && !el.lbPodiumRoot.children.length) {
          renderLeaderboard();
        }
        if (el.browseDictionaryList && !el.browseDictionaryList.children.length) {
          renderBrowseList();
        }
      } catch {}
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(runPrewarm, { timeout: 900 });
    } else {
      setTimeout(runPrewarm, 260);
    }
  }

  async function loadDictionaryData() {
    try {
      if (el.statBadge) el.statBadge.textContent = 'Đang tải...';
      let response = await fetch('./dictionary.json');
      if (!response.ok) {
        response = await fetch('/dictionary.json');
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rawData = await response.json();

      state.baseDictionary = rawData.map(item => ({
        id: item.id,
        tiengViet: cleanString(item.tiengViet),
        tiengJrai: cleanString(item.tiengJrai),
        loaiTu: cleanString(item.loaiTu) || 'Từ vựng',
        viDuViet: cleanString(item.viDuViet),
        viDuJrai: cleanString(item.viDuJrai),
        amThanhViet: cleanString(item.amThanhViet),
        amThanhJrai: cleanString(item.amThanhJrai)
      }));

      loadCustomWords();
      mergeDictionaries();
      prewarmBackgroundTabs();
    } catch (err) {
      console.error('Lỗi nạp dictionary.json:', err);
      if (el.statBadge) el.statBadge.textContent = 'Không tải được file';
      showToast('Không thể tải dictionary.json.');
    }
  }

  // ==========================================================================
  // AUDIO PRONUNCIATION & FIRST-TIME JRAI AI VOICE NOTICE (5s LOCK)
  // ==========================================================================
  let jraiAudioNoticeRemaining = 0;
  let jraiAudioNoticeInterval = 0;

  function updateJraiAudioNoticeCountdownUI() {
    const sec = Math.max(0, jraiAudioNoticeRemaining);
    const unlocked = sec <= 0;
    const progressPct = Math.min(100, Math.max(0, ((5 - sec) / 5) * 100));

    if (el.jraiAudioNoticeCountdownBadge) {
      el.jraiAudioNoticeCountdownBadge.textContent = unlocked ? 'Sẵn sàng' : `${sec}s`;
    }
    if (el.jraiAudioNoticeStatus) {
      el.jraiAudioNoticeStatus.textContent = unlocked
        ? 'Bạn có thể đóng thông báo hoặc đóng góp ngay bây giờ'
        : 'Vui lòng đọc kỹ thông báo trước khi đóng';
    }
    if (el.jraiAudioNoticeProgressFill) {
      el.jraiAudioNoticeProgressFill.style.width = `${progressPct}%`;
    }
    if (el.btnJraiAudioNoticeClose) {
      el.btnJraiAudioNoticeClose.disabled = !unlocked;
      el.btnJraiAudioNoticeClose.setAttribute('aria-disabled', String(!unlocked));
      el.btnJraiAudioNoticeClose.textContent = unlocked ? 'Đã hiểu' : `Đã hiểu (${sec}s)`;
    }
    if (el.btnJraiAudioNoticeContribute) {
      el.btnJraiAudioNoticeContribute.disabled = !unlocked;
      el.btnJraiAudioNoticeContribute.setAttribute('aria-disabled', String(!unlocked));
    }
    if (unlocked) {
      try {
        localStorage.setItem(JRAI_AUDIO_NOTICE_SEEN_KEY, '1');
      } catch {}
    }
  }

  function maybeShowFirstJraiAudioNotice() {
    if (!el.jraiAudioNoticeModal) return;
    try {
      if (localStorage.getItem(JRAI_AUDIO_NOTICE_SEEN_KEY) === '1') return;
    } catch {}
    if (isOverlayVisible(el.jraiAudioNoticeModal)) return;

    if (jraiAudioNoticeInterval) {
      clearInterval(jraiAudioNoticeInterval);
      jraiAudioNoticeInterval = 0;
    }
    jraiAudioNoticeRemaining = 5;
    updateJraiAudioNoticeCountdownUI();
    showOverlay(el.jraiAudioNoticeModal);

    jraiAudioNoticeInterval = setInterval(() => {
      jraiAudioNoticeRemaining = Math.max(0, jraiAudioNoticeRemaining - 1);
      updateJraiAudioNoticeCountdownUI();
      if (jraiAudioNoticeRemaining <= 0) {
        clearInterval(jraiAudioNoticeInterval);
        jraiAudioNoticeInterval = 0;
      }
    }, 1000);
  }

  function closeJraiAudioNoticeModal(goToContribute = false) {
    if (jraiAudioNoticeRemaining > 0) return false;
    if (jraiAudioNoticeInterval) {
      clearInterval(jraiAudioNoticeInterval);
      jraiAudioNoticeInterval = 0;
    }
    try {
      localStorage.setItem(JRAI_AUDIO_NOTICE_SEEN_KEY, '1');
    } catch {}
    animateHideOverlay(el.jraiAudioNoticeModal, () => {
      if (goToContribute) {
        switchTab('tab-account');
        if (state.currentUser) {
          switchAccountSubView('contribute');
        } else {
          showToast('Đăng nhập tài khoản để đóng góp từ vựng & âm thanh Jrai nhé!');
        }
      }
    });
    return true;
  }

  function pronounce(text, audioUrl, lang = 'vi-VN', buttonEl = null, options = {}) {
    if (!text && !audioUrl) return;

    if (options && options.isJrai && options.userInitiated) {
      maybeShowFirstJraiAudioNotice();
    }

    if (buttonEl) {
      buttonEl.classList.add('speaking');
      setTimeout(() => buttonEl.classList.remove('speaking'), 1200);
    }

    if (audioUrl && typeof audioUrl === 'string' && audioUrl.trim().length > 0) {
      const cleanAudioUrl = audioUrl.trim();
      if (/^https?:\/\//i.test(cleanAudioUrl) || cleanAudioUrl.startsWith('/')) {
        try {
          const audio = new Audio(cleanAudioUrl);
          audio.play().catch(() => {
            speakWithWebSpeech(text, lang);
          });
          return;
        } catch (e) {
          // fallback
        }
      }
    }

    speakWithWebSpeech(text, lang);
  }

  function speakWithWebSpeech(text, lang) {
    if (!('speechSynthesis' in window)) {
      showToast('Trình duyệt chưa hỗ trợ bộ tổng hợp giọng nói.');
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = sanitizeTtsRate(state.appSettings?.ttsRate || 0.95);
      utterance.pitch = 1.0;
      utterance.lang = lang === 'vi-VN' ? 'vi-VN' : 'vi-VN';
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error('Speech error:', err);
    }
  }

  // ==========================================================================
  // SEARCH & TRANSLATION ENGINE (Debounced & Anti-Lag)
  // ==========================================================================
  function normalizeSearchText(str) {
    if (!str) return '';
    return String(str)
      .replace(/[đĐ]/g, 'd')
      .replace(/[ƀɃᵬⱣ]/g, 'b')
      .replace(/[ӑӐ]/g, 'a')
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function performSearch(query) {
    const rawQuery = cleanString(query);
    if (!rawQuery) {
      el.resultPlaceholder?.classList.remove('hidden');
      el.detailedResultCard?.classList.add('hidden');
      el.suggestionsBox?.classList.add('hidden');
      el.btnClearSearch?.classList.add('hidden');
      el.btnSpeakSource?.classList.add('hidden');
      state.currentMatchedWord = null;
      state.lastAutoSpokenKey = '';
      return;
    }

    el.btnClearSearch?.classList.remove('hidden');
    el.btnSpeakSource?.classList.remove('hidden');

    const cleanQ = rawQuery.toLowerCase();
    const normalizedQ = normalizeSearchText(cleanQ);

    const isViToJrai = state.direction === 'vi-jrai';
    const sourceKey = isViToJrai ? 'tiengViet' : 'tiengJrai';
    const targetKey = isViToJrai ? 'tiengJrai' : 'tiengViet';

    const exactMatches = [];
    const startsWithMatches = [];
    const containsMatches = [];

    state.dictionary.forEach(item => {
      const sourceVal = (item[sourceKey] || '').toLowerCase();
      const normSourceVal = normalizeSearchText(sourceVal);
      const targetVal = (item[targetKey] || '').toLowerCase();
      const normTargetVal = normalizeSearchText(targetVal);

      if (sourceVal === cleanQ || normSourceVal === normalizedQ) {
        exactMatches.push(item);
      } else if (sourceVal.startsWith(cleanQ) || normSourceVal.startsWith(normalizedQ)) {
        startsWithMatches.push(item);
      } else if (
        sourceVal.includes(cleanQ) ||
        normSourceVal.includes(normalizedQ) ||
        targetVal.includes(cleanQ) ||
        normTargetVal.includes(normalizedQ)
      ) {
        containsMatches.push(item);
      }
    });

    const allMatches = [...exactMatches, ...startsWithMatches, ...containsMatches];

    if (allMatches.length > 0) {
      const topWord = allMatches[0];
      displayDetailedResult(topWord);
      displaySuggestions(allMatches.slice(1, 7));

      if (state.appSettings?.autoSpeak) {
        const autoKey = `${state.direction}:${topWord.id || topWord.tiengViet}:${cleanQ}`;
        if (state.lastAutoSpokenKey !== autoKey) {
          state.lastAutoSpokenKey = autoKey;
          const spokenText = isViToJrai ? topWord.tiengJrai : topWord.tiengViet;
          const spokenAudio = isViToJrai ? topWord.amThanhJrai : topWord.amThanhViet;
          pronounce(spokenText, spokenAudio, 'vi-VN', el.btnSpeakTarget);
        }
      }
    } else {
      displayNotFound(rawQuery);
    }
  }

  const debouncedSearch = debounce(performSearch, 180);

  function updateFavButtonState() {
    if (!el.btnFavTarget) return;
    const word = state.currentMatchedWord;
    if (!word || !state.currentUser) {
      el.btnFavTarget.classList.remove('fav-active');
      el.btnFavTarget.setAttribute('aria-pressed', 'false');
      return;
    }
    const cleanId = sanitizeId(String(word.id || word.tiengViet), 'fav');
    const isFav = state.favoriteWordIds.includes(cleanId);
    el.btnFavTarget.classList.toggle('fav-active', isFav);
    el.btnFavTarget.setAttribute('aria-pressed', isFav ? 'true' : 'false');
  }

  function displayDetailedResult(wordObj) {
    state.currentMatchedWord = wordObj;
    el.resultPlaceholder?.classList.add('hidden');
    el.detailedResultCard?.classList.remove('hidden');

    const isViToJrai = state.direction === 'vi-jrai';
    const targetText = isViToJrai ? wordObj.tiengJrai : wordObj.tiengViet;
    const sourceText = isViToJrai ? wordObj.tiengViet : wordObj.tiengJrai;
    const targetExample = isViToJrai ? wordObj.viDuJrai : wordObj.viDuViet;
    const sourceExample = isViToJrai ? wordObj.viDuViet : wordObj.viDuJrai;

    if (el.resultPartOfSpeech) el.resultPartOfSpeech.textContent = wordObj.loaiTu || 'Từ vựng';
    if (el.resultTargetWord) el.resultTargetWord.textContent = targetText;
    if (el.resultSourceWord) el.resultSourceWord.textContent = `Nghĩa gốc: ${sourceText}`;

    if (targetExample || sourceExample) {
      el.resultExampleBox?.classList.remove('hidden');
      if (el.resultExampleTarget) el.resultExampleTarget.textContent = targetExample || '';
      if (el.resultExampleSource) el.resultExampleSource.textContent = sourceExample || '';
    } else {
      el.resultExampleBox?.classList.add('hidden');
    }

    updateFavButtonState();
  }

  function displayNotFound(query) {
    state.currentMatchedWord = null;
    updateFavButtonState();
    el.resultPlaceholder?.classList.add('hidden');
    el.detailedResultCard?.classList.remove('hidden');

    if (el.resultPartOfSpeech) el.resultPartOfSpeech.textContent = 'Chưa có trong từ điển';
    if (el.resultTargetWord) el.resultTargetWord.textContent = '—';
    if (el.resultSourceWord) {
      el.resultSourceWord.textContent = `Chưa có dữ liệu cho "${query}". Bạn có thể thêm từ này tại mục "Tài khoản / Đóng góp".`;
    }
    el.resultExampleBox?.classList.add('hidden');
    el.suggestionsBox?.classList.add('hidden');
  }

  function displaySuggestions(items) {
    if (!items || items.length === 0) {
      el.suggestionsBox?.classList.add('hidden');
      return;
    }

    el.suggestionsBox?.classList.remove('hidden');
    if (el.suggestionsCount) el.suggestionsCount.textContent = items.length;
    if (el.suggestionsList) {
      el.suggestionsList.innerHTML = '';
      const isViToJrai = state.direction === 'vi-jrai';

      items.forEach(item => {
        const itemEl = document.createElement('div');
        itemEl.className = 'suggestion-item';
        const term = isViToJrai ? item.tiengViet : item.tiengJrai;
        const meaning = isViToJrai ? item.tiengJrai : item.tiengViet;

        itemEl.innerHTML = `
          <div>
            <span class="sugg-term">${escapeHTML(term)}</span>
            <span class="sugg-meaning">${escapeHTML(meaning)}</span>
          </div>
          <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        `;

        itemEl.addEventListener('click', () => {
          if (el.searchInput) {
            el.searchInput.value = term;
            performSearch(term);
          }
        });

        el.suggestionsList.appendChild(itemEl);
      });
    }
  }

  function toggleDirection() {
    state.direction = state.direction === 'vi-jrai' ? 'jrai-vi' : 'vi-jrai';
    const isViToJrai = state.direction === 'vi-jrai';

    if (el.sourceLangLabel) {
      el.sourceLangLabel.textContent = isViToJrai ? 'Tiếng Việt' : 'Tiếng Jrai';
      el.sourceLangLabel.classList.add('active');
    }
    if (el.targetLangLabel) {
      el.targetLangLabel.textContent = isViToJrai ? 'Tiếng Jrai' : 'Tiếng Việt';
      el.targetLangLabel.classList.remove('active');
    }
    if (el.searchInput) {
      el.searchInput.placeholder = isViToJrai ? 'Nhập tiếng Việt cần tra...' : 'Nhập tiếng Jrai cần tra...';
    }

    if (el.searchInput && el.searchInput.value.trim()) {
      performSearch(el.searchInput.value);
    }
  }

  // ==========================================================================
  // TAB 4: LEARN HUB (BROWSE DICTIONARY & 10-WORD QUIZ)
  // ==========================================================================
  function initLearnHub() {
    el.btnSubBrowse?.addEventListener('click', () => switchLearnSub('browse'));
    el.btnSubQuiz?.addEventListener('click', () => switchLearnSub('quiz'));
  }

  function switchLearnSub(sub, options = {}) {
    const recordHistory = options.recordHistory !== false;
    const prevSub = state.activeLearnSub || 'browse';
    if (recordHistory && prevSub !== sub) {
      pushNavHistory({ type: 'learnSub', prevSub });
    }
    state.activeLearnSub = sub;
    const isBrowse = sub === 'browse';

    el.btnSubBrowse?.classList.toggle('active', isBrowse);
    el.btnSubQuiz?.classList.toggle('active', !isBrowse);

    if (el.subviewBrowse) {
      el.subviewBrowse.classList.toggle('active', isBrowse);
      el.subviewBrowse.classList.toggle('hidden', !isBrowse);
    }
    if (el.subviewQuiz) {
      el.subviewQuiz.classList.toggle('active', !isBrowse);
      el.subviewQuiz.classList.toggle('hidden', isBrowse);
    }

    if (prevSub !== sub) {
      triggerDirectionalEnter(isBrowse ? el.subviewBrowse : el.subviewQuiz, isBrowse ? -1 : 1);
    }

    if (isBrowse) renderBrowseList();
  }

  function syncBrowseFavButtons() {
    if (!el.browseDictionaryList) return;
    el.browseDictionaryList.querySelectorAll('[data-browse-fav-id]').forEach(btn => {
      const cid = btn.getAttribute('data-browse-fav-id') || '';
      const isFav = Boolean(state.currentUser && cid && state.favoriteWordIds.includes(cid));
      btn.classList.toggle('fav-active', isFav);
      btn.classList.toggle('is-animating-save', state.recentlyAnimatedFavWordId === cid);
      btn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
    });
  }

  const browseRenderState = {
    filtered: [],
    renderedCount: 0,
    batchSize: 48,
    observer: null,
    delegatedBound: false
  };

  function bindBrowseListDelegation() {
    if (browseRenderState.delegatedBound || !el.browseDictionaryList) return;
    browseRenderState.delegatedBound = true;

    el.browseDictionaryList.addEventListener('click', async (e) => {
      const moreBtn = e.target.closest('.browse-load-more-btn');
      if (moreBtn) {
        appendBrowseBatch(64);
        return;
      }

      const row = e.target.closest('.word-row[data-browse-idx]');
      if (!row) return;
      const idx = Number(row.getAttribute('data-browse-idx'));
      const item = browseRenderState.filtered[idx];
      if (!item) return;

      const favBtn = e.target.closest('.btn-browse-fav');
      if (favBtn) {
        e.stopPropagation();
        if (!state.currentUser) {
          showToast('Vui lòng đăng nhập tài khoản để lưu từ yêu thích!');
          switchTab('tab-account');
          return;
        }
        const cleanId = sanitizeId(String(item.id || item.tiengViet), 'fav');
        const currentlyFav = state.favoriteWordIds.includes(cleanId);
        triggerFavWordAnimation(cleanId);
        try {
          const added = await toggleFavoriteInCloud(state.currentUser.id, item, currentlyFav);
          showToast(added ? 'Đã lưu từ vào mục yêu thích trên tài khoản.' : 'Đã bỏ lưu khỏi mục yêu thích.');
        } catch (err) {
          console.error(err);
          showToast('Không thể cập nhật mục yêu thích.', true);
        }
        return;
      }

      const speakBtn = e.target.closest('.btn-browse-speak');
      if (speakBtn) {
        e.stopPropagation();
        pronounce(item.tiengJrai, item.amThanhJrai, 'vi-VN', speakBtn, { isJrai: true, userInitiated: true });
        return;
      }

      switchTab('tab-translate');
      if (el.searchInput) {
        state.direction = 'vi-jrai';
        if (el.sourceLangLabel) el.sourceLangLabel.textContent = 'Tiếng Việt';
        if (el.targetLangLabel) el.targetLangLabel.textContent = 'Tiếng Jrai';
        el.searchInput.value = item.tiengViet;
        performSearch(item.tiengViet);
      }
    });
  }

  function appendBrowseBatch(count = browseRenderState.batchSize) {
    if (!el.browseDictionaryList) return;
    const total = browseRenderState.filtered.length;
    const start = browseRenderState.renderedCount;
    if (start >= total) return;

    const existingWrap = el.browseDictionaryList.querySelector('.browse-load-more-wrap');
    if (existingWrap) existingWrap.remove();
    if (browseRenderState.observer) {
      browseRenderState.observer.disconnect();
      browseRenderState.observer = null;
    }

    const end = Math.min(total, start + count);
    const frag = document.createDocumentFragment();

    for (let i = start; i < end; i++) {
      const item = browseRenderState.filtered[i];
      const cleanId = sanitizeId(String(item.id || item.tiengViet), 'fav');
      const isFav = Boolean(state.currentUser && state.favoriteWordIds.includes(cleanId));
      const row = document.createElement('div');
      row.className = 'word-row';
      row.setAttribute('data-browse-idx', String(i));
      row.innerHTML = `
        <div class="word-pair">
          <span class="word-vi">${escapeHTML(item.tiengViet)}</span>
          <span class="word-jrai">${escapeHTML(item.tiengJrai)}</span>
        </div>
        <div class="word-meta">
          <span class="word-type-text">${escapeHTML(item.loaiTu || 'Từ')}</span>
          <button type="button" class="btn-browse-fav ${isFav ? 'fav-active' : ''}" data-browse-fav-id="${escapeHTML(cleanId)}" aria-label="${isFav ? 'Bỏ lưu từ' : 'Lưu từ'}" aria-pressed="${isFav ? 'true' : 'false'}" title="${isFav ? 'Bỏ lưu từ' : 'Lưu từ'}">
            ${getBookmarkSvg(isFav, 14)}
          </button>
          <button type="button" class="inline-audio-btn btn-browse-speak" aria-label="Phát âm" title="Phát âm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
        </div>
      `;
      frag.appendChild(row);
    }

    browseRenderState.renderedCount = end;

    if (end < total) {
      const remaining = total - end;
      const wrap = document.createElement('div');
      wrap.className = 'browse-load-more-wrap';
      wrap.innerHTML = `<button type="button" class="browse-load-more-btn">Tải thêm từ vựng (còn ${remaining} từ)</button>`;
      frag.appendChild(wrap);
      el.browseDictionaryList.appendChild(frag);

      if (typeof IntersectionObserver === 'function') {
        browseRenderState.observer = new IntersectionObserver(
          (entries) => {
            if (entries.some(entry => entry.isIntersecting)) {
              appendBrowseBatch(64);
            }
          },
          { root: el.browseDictionaryList, rootMargin: '180px' }
        );
        browseRenderState.observer.observe(wrap);
      }
    } else {
      el.browseDictionaryList.appendChild(frag);
    }
  }

  function renderBrowseList() {
    if (!el.browseDictionaryList) return;
    bindBrowseListDelegation();

    if (browseRenderState.observer) {
      browseRenderState.observer.disconnect();
      browseRenderState.observer = null;
    }

    const filterVal = (el.browseFilterInput?.value || '').toLowerCase();
    const catVal = el.browseCategorySelect?.value || 'all';

    const filtered = state.dictionary.filter(item => {
      const matchCat = catVal === 'all' || item.loaiTu === catVal;
      const matchSearch = !filterVal ||
        item.tiengViet.toLowerCase().includes(filterVal) ||
        item.tiengJrai.toLowerCase().includes(filterVal) ||
        (item.viDuViet && item.viDuViet.toLowerCase().includes(filterVal)) ||
        (item.viDuJrai && item.viDuJrai.toLowerCase().includes(filterVal));
      return matchCat && matchSearch;
    });

    browseRenderState.filtered = filtered;
    browseRenderState.renderedCount = 0;

    if (el.browseTotalCount) {
      el.browseTotalCount.textContent = `Hiển thị: ${filtered.length} / ${state.dictionary.length} từ`;
    }

    el.browseDictionaryList.innerHTML = '';

    if (filtered.length === 0) {
      el.browseDictionaryList.innerHTML = `
        <p class="empty-list-notice">Không tìm thấy từ vựng phù hợp với bộ lọc.</p>
      `;
      return;
    }

    appendBrowseBatch(browseRenderState.batchSize);
  }

  const debouncedBrowse = debounce(renderBrowseList, 200);

  // 2-Phase 10-word recall practice logic
  function shuffleArray(arr) {
    const array = [...arr];
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function showQuizScreen(screenName) {
    el.quizIntroScreen?.classList.toggle('active', screenName === 'intro');
    el.quizStudyScreen?.classList.toggle('active', screenName === 'study');
    el.quizTestScreen?.classList.toggle('active', screenName === 'test');
    el.quizResultScreen?.classList.toggle('active', screenName === 'result');
  }

  function startStudyQuiz() {
    if (state.dictionary.length === 0) {
      showToast('Kho từ vựng đang được tải, vui lòng thử lại sau giây lát.');
      return;
    }

    const picked = shuffleArray(state.dictionary).slice(0, Math.min(10, state.dictionary.length));
    state.quiz.studyWords = picked;
    state.quiz.testItems = [];
    state.quiz.userAnswers = {};

    renderStudyWordList();
    showQuizScreen('study');
  }

  function renderStudyWordList() {
    if (!el.quizStudyList) return;
    el.quizStudyList.innerHTML = '';

    state.quiz.studyWords.forEach((word, index) => {
      const card = document.createElement('div');
      card.className = 'quiz-study-card';
      const numStr = String(index + 1).padStart(2, '0');

      card.innerHTML = `
        <div class="quiz-card-head">
          <div class="quiz-card-num-group">
            <span class="quiz-num-badge">#${numStr}</span>
            <span class="quiz-pos-label">${escapeHTML(word.loaiTu || 'Từ vựng')}</span>
          </div>
          <button type="button" class="inline-audio-btn btn-study-speak" aria-label="Phát âm" title="Nghe phát âm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
        </div>
        <div class="quiz-study-pair">
          <div class="quiz-pair-box">
            <span class="quiz-pair-lang">Tiếng Việt</span>
            <span class="quiz-pair-word">${escapeHTML(word.tiengViet)}</span>
          </div>
          <div class="quiz-pair-box">
            <span class="quiz-pair-lang">Tiếng Jrai</span>
            <span class="quiz-pair-word is-jrai">${escapeHTML(word.tiengJrai)}</span>
          </div>
        </div>
      `;

      const speakBtn = card.querySelector('.btn-study-speak');
      speakBtn?.addEventListener('click', () => {
        pronounce(word.tiengJrai, word.amThanhJrai, 'vi-VN', speakBtn, { isJrai: true, userInitiated: true });
      });

      el.quizStudyList.appendChild(card);
    });
  }

  function startRecallTest() {
    if (!state.quiz.studyWords || state.quiz.studyWords.length === 0) {
      startStudyQuiz();
      return;
    }

    // Xáo trộn thứ tự khi kiểm tra & ẩn ngẫu nhiên nghĩa Tiếng Việt hoặc Tiếng Jrai cho từng từ
    const shuffledForTest = shuffleArray(state.quiz.studyWords);
    state.quiz.testItems = shuffledForTest.map((word, idx) => {
      const hideSide = Math.random() < 0.5 ? 'vi' : 'jrai';
      return {
        index: idx,
        word,
        hideSide,
        givenLangLabel: hideSide === 'vi' ? 'Tiếng Jrai' : 'Tiếng Việt',
        givenWord: hideSide === 'vi' ? word.tiengJrai : word.tiengViet,
        expectedLangLabel: hideSide === 'vi' ? 'Nghĩa Tiếng Việt' : 'Từ Tiếng Jrai',
        expectedWord: hideSide === 'vi' ? word.tiengViet : word.tiengJrai
      };
    });
    state.quiz.userAnswers = {};

    renderRecallTestList();
    updateRecallFilledCounter();
    showQuizScreen('test');
  }

  function updateRecallFilledCounter() {
    if (!el.quizFilledCounter) return;
    const total = state.quiz.testItems.length;
    const filled = state.quiz.testItems.filter(item => {
      const val = state.quiz.userAnswers[item.index] || '';
      return val.trim().length > 0;
    }).length;
    el.quizFilledCounter.textContent = `${filled} / ${total} đã điền`;
  }

  function renderRecallTestList() {
    if (!el.quizTestList) return;
    el.quizTestList.innerHTML = '';

    state.quiz.testItems.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'quiz-test-card';
      const numStr = String(idx + 1).padStart(2, '0');

      card.innerHTML = `
        <div class="quiz-card-head">
          <div class="quiz-card-num-group">
            <span class="quiz-num-badge">#${numStr}</span>
            <span class="quiz-pos-label">${escapeHTML(item.word.loaiTu || 'Từ vựng')}</span>
          </div>
          <button type="button" class="inline-audio-btn btn-test-speak" aria-label="Phát âm từ gợi ý" title="Nghe phát âm">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
            </svg>
          </button>
        </div>

        <div class="quiz-test-prompt-row">
          <div class="quiz-test-given">
            <span class="quiz-pair-lang">${item.givenLangLabel}</span>
            <span class="quiz-pair-word ${item.hideSide === 'vi' ? 'is-jrai' : ''}">${escapeHTML(item.givenWord)}</span>
          </div>
        </div>

        <div class="quiz-input-wrap">
          <label class="quiz-input-label" for="quiz-recall-input-${idx}">Điền ${item.expectedLangLabel} còn thiếu:</label>
          <input
            type="text"
            id="quiz-recall-input-${idx}"
            class="quiz-answer-input"
            placeholder="Nhập ${item.expectedLangLabel.toLowerCase()}..."
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
          />
        </div>
      `;

      const speakBtn = card.querySelector('.btn-test-speak');
      speakBtn?.addEventListener('click', () => {
        const isJrai = item.hideSide === 'vi';
        pronounce(item.givenWord, isJrai ? item.word.amThanhJrai : '', 'vi-VN', speakBtn, { isJrai, userInitiated: true });
      });

      const inputEl = card.querySelector('.quiz-answer-input');
      inputEl?.addEventListener('input', (e) => {
        state.quiz.userAnswers[item.index] = e.target.value;
        updateRecallFilledCounter();
      });

      el.quizTestList.appendChild(card);
    });
  }

  function normalizeQuizAnswer(str) {
    if (!str) return '';
    return str
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase()
      .normalize('NFC');
  }

  function submitRecallTest() {
    const items = state.quiz.testItems;
    if (!items || items.length === 0) return;

    let score = 0;
    if (el.quizResultBreakdown) el.quizResultBreakdown.innerHTML = '';

    items.forEach((item, idx) => {
      const rawUserAnswer = (state.quiz.userAnswers[item.index] || '').trim();
      const normUser = normalizeQuizAnswer(rawUserAnswer);
      const normExpected = normalizeQuizAnswer(item.expectedWord);
      const isCorrect = normUser.length > 0 && normUser === normExpected;
      if (isCorrect) score += 1;

      if (el.quizResultBreakdown) {
        const resCard = document.createElement('div');
        resCard.className = `quiz-result-item ${isCorrect ? 'is-correct' : 'is-wrong'}`;
        const numStr = String(idx + 1).padStart(2, '0');
        resCard.innerHTML = `
          <div class="quiz-res-top">
            <span class="quiz-res-prompt">#${numStr} · ${escapeHTML(item.givenWord)} (${item.givenLangLabel})</span>
            <span class="quiz-res-status">${isCorrect ? 'Đúng' : 'Sai'}</span>
          </div>
          <div class="quiz-res-detail">
            <span>Bạn điền: <strong>${rawUserAnswer ? escapeHTML(rawUserAnswer) : '(Bỏ trống)'}</strong></span>
            ${!isCorrect ? `<span>Đáp án đúng (${item.expectedLangLabel}): <strong>${escapeHTML(item.expectedWord)}</strong></span>` : ''}
          </div>
        `;
        el.quizResultBreakdown.appendChild(resCard);
      }
    });

    const total = items.length;
    if (el.quizFinalScore) el.quizFinalScore.textContent = `${score} / ${total}`;

    let rating = 'Hoàn thành';
    let message = 'Bạn đã hoàn tất bài kiểm tra 10 từ.';
    if (score === total) {
      rating = 'Xuất Sắc';
      message = 'Bạn đã ghi nhớ chính xác tuyệt đối toàn bộ 10 từ!';
    } else if (score >= Math.ceil(total * 0.8)) {
      rating = 'Rất Tốt';
      message = 'Khả năng ghi nhớ nghĩa Việt — Jrai của bạn rất vững.';
    } else if (score >= Math.ceil(total * 0.5)) {
      rating = 'Đạt Yêu Cầu';
      message = 'Bạn đã nhớ được phần lớn bộ từ, hãy làm lại để đạt điểm tối đa.';
    } else {
      rating = 'Cần Luyện Thêm';
      message = 'Hãy ôn lại 10 từ này rồi kiểm tra lại một lần nữa nhé.';
    }

    if (el.quizFinalRating) el.quizFinalRating.textContent = rating;
    if (el.quizFinalMessage) el.quizFinalMessage.textContent = message;

    if (state.currentUser) {
      if (state.badgeBaselineReadyForUid !== state.currentUser.id) {
        syncBadgeUnlockTracking(false);
      }
      const nextQuizCount = (Number(state.currentUser.quizCount) || 0) + 1;
      const nextBestScore = Math.max(Number(state.currentUser.bestQuizScore) || 0, score);
      state.currentUser.quizCount = nextQuizCount;
      state.currentUser.bestQuizScore = nextBestScore;
      const userIdx = state.users.findIndex(u => u.id === state.currentUser.id);
      if (userIdx !== -1) {
        state.users[userIdx] = {
          ...state.users[userIdx],
          quizCount: nextQuizCount,
          bestQuizScore: nextBestScore
        };
      }
      updateAuthUI();
      renderLeaderboard();
      syncBadgeUnlockTracking(true);

      recordQuizAttemptInCloud(state.currentUser.id, score, total)
        .then(res => {
          if (state.currentUser && res) {
            state.currentUser.quizCount = res.quizCount;
            state.currentUser.bestQuizScore = res.bestQuizScore;
            const idx2 = state.users.findIndex(u => u.id === state.currentUser.id);
            if (idx2 !== -1) {
              state.users[idx2] = {
                ...state.users[idx2],
                quizCount: res.quizCount,
                bestQuizScore: res.bestQuizScore
              };
            }
            updateAuthUI();
            renderLeaderboard();
            syncBadgeUnlockTracking(true);
          }
        })
        .catch(err => {
          console.warn('Không thể lưu lịch sử luyện tập:', err);
        });
    }

    showQuizScreen('result');
  }

  // ==========================================================================
  // ADD WORD (EARN +1 POINT FOR LEADERBOARD ON FIREBASE)
  // ==========================================================================
  async function handleAddWord(e) {
    e.preventDefault();

    if (!state.currentUser) {
      showToast('Vui lòng đăng nhập tài khoản để đóng góp từ mới & nhận +1 điểm!');
      switchTab('tab-account');
      return;
    }

    const vi = cleanString(el.inputNewVi?.value);
    const jrai = cleanString(el.inputNewJrai?.value);
    const type = el.selectNewType?.value || 'Từ vựng';
    const exVi = cleanString(el.inputNewExVi?.value);
    const exJrai = cleanString(el.inputNewExJrai?.value);
    const audioJrai = cleanString(el.inputNewAudioJrai?.value);

    const spamCheck = validateWordContribution({
      tiengViet: vi,
      tiengJrai: jrai,
      viDuViet: exVi,
      viDuJrai: exJrai,
      amThanhJrai: audioJrai
    });
    if (!spamCheck.valid) {
      showToast(spamCheck.error || 'Từ đóng góp chứa nội dung spam hoặc liên kết không hợp lệ.', true);
      return;
    }

    try {
      const res = await contributeWordToCloud(state.currentUser, {
        tiengViet: vi,
        tiengJrai: jrai,
        loaiTu: type,
        viDuViet: exVi,
        viDuJrai: exJrai,
        amThanhJrai: audioJrai
      });

      el.formAddWord?.reset();
      if (res.status === 'approved') {
        showToast(`+1 Điểm Bảng Vàng! Đã đồng bộ từ "${vi}".`);
        setTimeout(() => {
          switchTab('tab-translate');
          if (el.searchInput) {
            state.direction = 'vi-jrai';
            if (el.sourceLangLabel) el.sourceLangLabel.textContent = 'Tiếng Việt';
            if (el.targetLangLabel) el.targetLangLabel.textContent = 'Tiếng Jrai';
            el.searchInput.value = vi;
            performSearch(vi);
          }
        }, 450);
      } else {
        showToast(`Đã gửi từ "${vi}"! Vui lòng chờ Quản trị viên duyệt để vào từ điển và cộng +1 điểm.`);
      }
    } catch (err) {
      console.error(err);
      showToast(formatActionError(err, 'Không thể gửi từ mới lên Firebase.'), true);
    }
  }

  function renderUserWordsList() {
    if (!el.userWordsList) return;
    const myWords = state.currentUser
      ? state.customWords.filter(w => w.contributedByUserId === state.currentUser.id)
      : state.customWords;

    if (el.userWordsCount) el.userWordsCount.textContent = myWords.length;
    el.userWordsList.innerHTML = '';

    if (myWords.length === 0) {
      el.userWordsList.innerHTML = `
        <p class="empty-list-notice">Bạn chưa đóng góp từ nào.</p>
      `;
      return;
    }

    myWords.forEach(word => {
      const status = word.status || 'approved';
      const statusLabel = status === 'pending' ? 'Chờ duyệt' : status === 'rejected' ? 'Từ chối' : 'Đã duyệt';
      const statusClass = status === 'pending' ? 'is-pending' : status === 'rejected' ? 'is-rejected' : 'is-approved';
      const item = document.createElement('div');
      item.className = 'custom-word-row';
      item.innerHTML = `
        <div>
          <span style="font-weight: 600;">${escapeHTML(word.tiengViet)}</span> ➔ <span style="color: var(--accent); font-weight: 600;">${escapeHTML(word.tiengJrai)}</span>
          <span style="font-size: 0.75rem; color: var(--text-muted); margin-left: 6px;">(${escapeHTML(word.loaiTu)})</span>
          <span class="word-status-pill ${statusClass}" style="margin-left: 6px;">${statusLabel}</span>
          ${status === 'rejected' && word.rejectReason ? `<div class="word-reject-reason">Lý do: ${escapeHTML(word.rejectReason)}</div>` : ''}
        </div>
        <button class="delete-item-btn" title="Xóa từ này" aria-label="Xóa">
          ${getTrashSvg(15)}
        </button>
      `;

      item.querySelector('.delete-item-btn')?.addEventListener('click', () => {
        deleteUserWord(word.id);
      });

      el.userWordsList.appendChild(item);
    });
  }

  async function deleteUserWord(wordId) {
    if (!state.currentUser) return;
    const isAdmin = state.currentUser.role === 'admin';
    const targetWord = state.customWords.find(w => w.id === wordId);
    const shouldDeduct = Boolean(isAdmin && targetWord && (targetWord.status || 'approved') === 'approved');
    try {
      await deleteWordInCloud(wordId, shouldDeduct ? state.currentUser : null);
      showToast('Đã xóa từ khỏi danh sách.');
    } catch (err) {
      console.error(err);
      showToast('Không thể xóa từ này.', true);
    }
  }

  async function clearAllUserWords() {
    if (!state.currentUser) return;
    const myWords = state.customWords.filter(w => w.contributedByUserId === state.currentUser.id);
    if (myWords.length === 0) return;
    if (confirm('Xác nhận xóa toàn bộ từ bạn đã đóng góp?')) {
      try {
        for (const w of myWords) {
          await deleteWordInCloud(w.id, null);
        }
        showToast('Đã xóa các từ bạn đã đóng góp.');
      } catch (err) {
        console.error(err);
        showToast('Có lỗi khi xóa từ.', true);
      }
    }
  }

  // ==========================================================================
  // NAVIGATION (5 TABS: Translate, Community, Leaderboard, Learn, Account)
  // ==========================================================================
  const MAX_NAV_HISTORY = 5;
  let historyPopFlushScheduled = false;

  function scheduleHistoryPopFlush() {
    if (historyPopFlushScheduled) return;
    historyPopFlushScheduled = true;
    queueMicrotask(() => {
      historyPopFlushScheduled = false;
      const toPop = state.pendingHistoryPop;
      state.pendingHistoryPop = 0;
      if (toPop <= 0) return;
      try {
        if (window.history && typeof window.history.go === 'function') {
          state.ignorePopCount += 1;
          window.history.go(-toPop);
        }
      } catch {}
    });
  }

  function popOverlayFromHistoryIfTop(overlayId) {
    if (!overlayId || state.actionHistory.length === 0) return;
    const top = state.actionHistory[state.actionHistory.length - 1];
    if (top && top.type === 'overlay' && top.id === overlayId) {
      state.actionHistory.pop();
      state.pendingHistoryPop += 1;
      scheduleHistoryPopFlush();
    }
  }

  function pushNavHistory(entry) {
    if (!entry) return;
    const last = state.actionHistory[state.actionHistory.length - 1];
    if (
      last &&
      last.type === entry.type &&
      last.id === entry.id &&
      last.prevTab === entry.prevTab &&
      last.prevView === entry.prevView &&
      last.prevSub === entry.prevSub
    ) {
      return;
    }

    try {
      const canUseHistory = Boolean(window.history && typeof window.history.pushState === 'function');
      if (state.pendingHistoryPop > 0) {
        state.pendingHistoryPop -= 1;
        state.actionHistory.push(entry);
        if (state.actionHistory.length > MAX_NAV_HISTORY) {
          state.actionHistory.shift();
        }
        if (canUseHistory) {
          window.history.replaceState({ jf: 'step', depth: state.actionHistory.length }, '');
        }
        return;
      }

      if (state.actionHistory.length < MAX_NAV_HISTORY) {
        state.actionHistory.push(entry);
        if (canUseHistory) {
          window.history.pushState({ jf: 'step', depth: state.actionHistory.length }, '');
        }
      } else {
        state.actionHistory.shift();
        state.actionHistory.push(entry);
        if (canUseHistory) {
          window.history.replaceState({ jf: 'step', depth: MAX_NAV_HISTORY }, '');
        }
      }
    } catch {}
  }

  function closeOverlayById(id, fromPopState = false) {
    const opts = { fromPopState };
    switch (id) {
      case 'media-lightbox-modal':
        animateHideOverlay(el.mediaLightboxModal, () => {
          if (el.mediaLightboxImg && el.mediaLightboxModal?.classList.contains('hidden')) {
            el.mediaLightboxImg.src = '';
          }
        }, 145, opts);
        return true;
      case 'sticker-picker-modal':
        animateHideOverlay(el.stickerPickerModal, null, 155, opts);
        return true;
      case 'jrai-audio-notice-modal':
        if (jraiAudioNoticeRemaining > 0) {
          return true;
        }
        closeJraiAudioNoticeModal(false);
        return true;
      case 'welcome-noel-modal':
        closeWelcomePopup(false);
        return true;
      case 'admin-user-edit-modal':
        animateHideOverlay(el.adminUserEditModal, null, 150, opts);
        state.activeEditingUserId = null;
        state.tempEditBadges = [];
        state.tempSuppressedAuto = [];
        resetMainBadgeChipEditor();
        return true;
      case 'profile-customize-modal':
        animateHideOverlay(el.profileCustomizeModal, null, 150, opts);
        return true;
      case 'admin-user-modal':
        animateHideOverlay(el.adminUserModal, null, 150, opts);
        return true;
      case 'user-profile-modal':
        animateHideOverlay(el.userProfileModal, null, 150, opts);
        state.activeViewingUserId = null;
        return true;
      case 'thread-likes-modal':
        state.activeLikesModalThreadId = null;
        animateHideOverlay(el.threadLikesModal, null, 155, opts);
        return true;
      case 'saved-words-modal':
        animateHideOverlay(el.savedWordsModal, null, 155, opts);
        return true;
      case 'following-accounts-modal':
        animateHideOverlay(el.followingAccountsModal, null, 155, opts);
        return true;
      case 'friends-modal':
        animateHideOverlay(el.friendsModal, null, 155, opts);
        return true;
      case 'notifications-modal':
        animateHideOverlay(el.notificationsModal, null, 155, opts);
        return true;
      case 'settings-modal':
        animateHideOverlay(el.settingsModal, null, 155, opts);
        return true;
      case 'messages-page':
        cancelChatVoiceRecording();
        clearPendingChatAttachments();
        if (typeof state.activeChatMessagesUnsub === 'function') {
          state.activeChatMessagesUnsub();
          state.activeChatMessagesUnsub = null;
        }
        state.activeChatFriendUid = null;
        state.activeChatConvId = null;
        state.activeChatMessages = [];
        animateHideOverlay(el.messagesPage, () => {
          syncDetailPageBodyLock();
        }, 165, opts);
        return true;
      case 'feed-drawer-modal':
        animateHideOverlay(el.feedDrawerModal, null, 150, opts);
        return true;
      case 'thread-detail-page':
        state.activeDetailThreadId = null;
        state.editingReplyId = null;
        state.editingThreadId = null;
        clearPendingReplyAttachments();
        animateHideOverlay(el.threadDetailPage, () => {
          syncDetailPageBodyLock();
        }, 165, opts);
        return true;
      case 'community-search-page':
        el.commSearchSortPopover?.classList.add('hidden');
        animateHideOverlay(el.communitySearchPage, () => {
          syncDetailPageBodyLock();
        }, 165, opts);
        return true;
      default:
        return false;
    }
  }

  function closeTopmostOverlay(fromPopState = false) {
    if (state.jraiKbOpen) {
      closeJraiKeyboard();
      return true;
    }
    const order = [
      el.mediaLightboxModal,
      el.stickerPickerModal,
      el.jraiAudioNoticeModal,
      el.welcomeNoelModal,
      el.settingsModal,
      el.adminUserEditModal,
      el.profileCustomizeModal,
      el.adminUserModal,
      el.userProfileModal,
      el.notificationsModal,
      el.threadLikesModal,
      el.savedWordsModal,
      el.followingAccountsModal,
      el.friendsModal,
      el.feedDrawerModal,
      el.messagesPage,
      el.threadDetailPage,
      el.communitySearchPage
    ];
    for (const node of order) {
      if (isOverlayVisible(node) && node.id) {
        return closeOverlayById(node.id, fromPopState);
      }
    }
    return false;
  }

  function applyHistoryBackEntry(entry) {
    if (!entry) return false;
    if (entry.type === 'overlay' && entry.id) {
      const node = document.getElementById(entry.id);
      if (isOverlayVisible(node)) {
        return closeOverlayById(entry.id, true);
      }
      return closeTopmostOverlay(true);
    }
    if (entry.type === 'feedView' && entry.prevView) {
      state.activeFeedView = entry.prevView;
      updateFeedDrawerCounts();
      if (state.activeTab !== 'tab-community') {
        switchTab('tab-community', { recordHistory: false });
      } else {
        renderThreadsFeed();
      }
      return true;
    }
    if (entry.type === 'learnSub' && entry.prevSub) {
      switchLearnSub(entry.prevSub, { recordHistory: false });
      if (state.activeTab !== 'tab-learn') {
        switchTab('tab-learn', { recordHistory: false });
      }
      return true;
    }
    if (entry.type === 'accountSub' && entry.prevSub) {
      switchAccountSubView(entry.prevSub, { recordHistory: false });
      if (state.activeTab !== 'tab-account') {
        switchTab('tab-account', { recordHistory: false });
      }
      return true;
    }
    if (entry.type === 'guestSub' && entry.prevSub) {
      switchGuestSubView(entry.prevSub, { recordHistory: false });
      if (state.activeTab !== 'tab-account') {
        switchTab('tab-account', { recordHistory: false });
      }
      return true;
    }
    if (entry.type === 'tab' && entry.prevTab) {
      switchTab(entry.prevTab, { recordHistory: false });
      return true;
    }
    return false;
  }

  function initBackNavigation() {
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        window.history.replaceState({ jf: 'root', depth: 0 }, '');
      }
    } catch {}

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (closeTopmostOverlay(false)) {
          e.preventDefault();
        }
      }
    });

    window.addEventListener('popstate', () => {
      if (state.ignorePopCount > 0) {
        state.ignorePopCount -= 1;
        return;
      }

      if (state.actionHistory.length > 0) {
        const entry = state.actionHistory.pop();
        if (applyHistoryBackEntry(entry)) return;
      }

      if (closeTopmostOverlay(true)) return;
    });
  }

  let pendingTabRenderRaf = 0;

  const glassNavPhysics = {
    x: 0,
    w: 72,
    vx: 0,
    targetX: 0,
    targetW: 72,
    activeIdx: 0,
    hoverIdx: 0,
    dragging: false,
    dragMoved: false,
    startX: 0,
    pointerId: null,
    suppressClickUntil: 0,
    rafId: 0,
    lastTs: 0
  };

  const notchNavPhysics = {
    cx: 0,
    vx: 0,
    targetCx: 0,
    w: 0,
    h: 0,
    lastViewW: 0,
    lastViewH: 0,
    circleSize: 46,
    initialized: false,
    rafId: 0,
    lastTs: 0
  };

  function getBottomNavItemCenter(index) {
    const navEl = el.bottomNav || document.getElementById('bottom-nav');
    const items = Array.from(el.navItems || []);
    const item = items[index];
    const w = navEl ? (navEl.clientWidth || navEl.offsetWidth) : 340;
    const h = navEl ? (navEl.clientHeight || navEl.offsetHeight) : 64;
    if (!navEl || !item || w <= 0 || item.offsetWidth <= 0) {
      return { cx: 52, w: 340, h: 64 };
    }
    return {
      cx: item.offsetLeft + item.offsetWidth * 0.5,
      w,
      h
    };
  }

  function buildNotchNavPath(W, H, cx) {
    const rTopBase = 8;
    const rBottom = Math.min(16, Math.max(10, H * 0.25));
    const safeCx = Math.max(36, Math.min(W - 36, cx));
    const maxShoulder = 64;
    const peakY = -25;

    const s = Math.max(30, Math.min(maxShoulder, safeCx - rTopBase, W - rTopBase - safeCx));
    const xL = safeCx - s;
    const xR = safeCx + s;

    const f = (n) => n.toFixed(2);
    return [
      `M 0 ${f(rTopBase)}`,
      `Q 0 0 ${f(rTopBase)} 0`,
      `L ${f(xL)} 0`,
      `C ${f(xL + s * 0.45)} 0 ${f(safeCx - 29)} ${peakY} ${f(safeCx)} ${peakY}`,
      `C ${f(safeCx + 29)} ${peakY} ${f(xR - s * 0.45)} 0 ${f(xR)} 0`,
      `L ${f(W - rTopBase)} 0`,
      `Q ${f(W)} 0 ${f(W)} ${f(rTopBase)}`,
      `L ${f(W)} ${f(H - rBottom)}`,
      `Q ${f(W)} ${f(H)} ${f(W - rBottom)} ${f(H)}`,
      `L ${f(rBottom)} ${f(H)}`,
      `Q 0 ${f(H)} 0 ${f(H - rBottom)}`,
      'Z'
    ].join(' ');
  }

  function applyNotchNavVisual(cx) {
    const svgEl = el.navNotchSvg || document.getElementById('nav-notch-svg');
    const pathEl = el.navNotchPath || document.getElementById('nav-notch-path');
    const circleEl = el.navNotchCircle || document.getElementById('nav-notch-circle');
    const navEl = el.bottomNav || document.getElementById('bottom-nav');
    if (!navEl || !pathEl) return;
    const W = notchNavPhysics.w || navEl.clientWidth || navEl.offsetWidth;
    const H = notchNavPhysics.h || navEl.clientHeight || navEl.offsetHeight;
    if (W <= 0 || H <= 0) return;

    if (svgEl && (notchNavPhysics.lastViewW !== W || notchNavPhysics.lastViewH !== H)) {
      notchNavPhysics.lastViewW = W;
      notchNavPhysics.lastViewH = H;
      svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    }
    pathEl.setAttribute('d', buildNotchNavPath(W, H, cx));
    if (circleEl) {
      const circleSize = notchNavPhysics.circleSize || 46;
      circleEl.style.transform = `translate3d(${(cx - circleSize * 0.5).toFixed(2)}px, 0, 0)`;
    }
  }

  function tickNotchNavSpring(now = performance.now()) {
    notchNavPhysics.rafId = 0;
    const navEl = el.bottomNav || document.getElementById('bottom-nav');
    if (!navEl || navEl.getAttribute('data-nav-style') === 'glass') return;

    if (isMotionReduced()) {
      notchNavPhysics.lastTs = 0;
      notchNavPhysics.cx = notchNavPhysics.targetCx;
      notchNavPhysics.vx = 0;
      applyNotchNavVisual(notchNavPhysics.cx);
      return;
    }

    const dt = notchNavPhysics.lastTs
      ? Math.min(2.2, Math.max(0.25, (now - notchNavPhysics.lastTs) / 16.667))
      : 1;
    notchNavPhysics.lastTs = now;

    const stiffness = 0.125;
    const damping = 0.79;
    const force = (notchNavPhysics.targetCx - notchNavPhysics.cx) * stiffness * dt;
    notchNavPhysics.vx = (notchNavPhysics.vx + force) * Math.pow(damping, dt);
    notchNavPhysics.cx += notchNavPhysics.vx * dt;
    applyNotchNavVisual(notchNavPhysics.cx);

    const settled =
      Math.abs(notchNavPhysics.targetCx - notchNavPhysics.cx) < 0.12 &&
      Math.abs(notchNavPhysics.vx) < 0.08;

    if (!settled) {
      notchNavPhysics.rafId = requestAnimationFrame(tickNotchNavSpring);
    } else {
      notchNavPhysics.lastTs = 0;
      notchNavPhysics.cx = notchNavPhysics.targetCx;
      notchNavPhysics.vx = 0;
      applyNotchNavVisual(notchNavPhysics.cx);
    }
  }

  function getBottomNavSlotRect(index) {
    const navEl = el.bottomNav || document.getElementById('bottom-nav');
    const items = Array.from(el.navItems || []);
    const item = items[index];
    if (!navEl || !item || navEl.offsetWidth <= 0 || item.offsetWidth <= 0) {
      return { x: 10, w: 68 };
    }
    const inset = 3;
    return {
      x: item.offsetLeft + inset,
      w: Math.max(46, item.offsetWidth - inset * 2)
    };
  }

  function applyGlassOrbVisual(drawX, drawW) {
    const orb = el.navGlassOrb || document.getElementById('nav-glass-orb');
    if (!orb) return;
    orb.style.width = `${drawW.toFixed(2)}px`;
    orb.style.transform = `translate3d(${drawX.toFixed(2)}px, 0, 0)`;
  }

  function setGlassHoverHighlight(idx) {
    glassNavPhysics.hoverIdx = idx;
    el.navItems.forEach((btn, i) => {
      btn.classList.toggle('is-spotlight-hover', glassNavPhysics.dragging && i === idx);
    });
  }

  function tickGlassNavSpring(now = performance.now()) {
    glassNavPhysics.rafId = 0;
    const navEl = el.bottomNav || document.getElementById('bottom-nav');
    if (!navEl || navEl.getAttribute('data-nav-style') !== 'glass') return;

    if (isMotionReduced()) {
      glassNavPhysics.lastTs = 0;
      glassNavPhysics.x = glassNavPhysics.targetX;
      glassNavPhysics.w = glassNavPhysics.targetW;
      glassNavPhysics.vx = 0;
      applyGlassOrbVisual(glassNavPhysics.x, glassNavPhysics.w);
      return;
    }

    const dt = glassNavPhysics.lastTs
      ? Math.min(2.2, Math.max(0.25, (now - glassNavPhysics.lastTs) / 16.667))
      : 1;
    glassNavPhysics.lastTs = now;

    const stiffness = glassNavPhysics.dragging ? 0.34 : 0.125;
    const damping = glassNavPhysics.dragging ? 0.68 : 0.79;
    const force = (glassNavPhysics.targetX - glassNavPhysics.x) * stiffness * dt;
    glassNavPhysics.vx = (glassNavPhysics.vx + force) * Math.pow(damping, dt);
    glassNavPhysics.x += glassNavPhysics.vx * dt;
    glassNavPhysics.w += (glassNavPhysics.targetW - glassNavPhysics.w) * Math.min(1, (glassNavPhysics.dragging ? 0.28 : 0.16) * dt);

    const stretch = Math.min(22, Math.abs(glassNavPhysics.vx) * 0.75);
    const drawW = Math.max(46, glassNavPhysics.w + stretch);
    const drawX = glassNavPhysics.x - stretch * 0.5;
    applyGlassOrbVisual(drawX, drawW);

    const settled =
      !glassNavPhysics.dragging &&
      Math.abs(glassNavPhysics.targetX - glassNavPhysics.x) < 0.14 &&
      Math.abs(glassNavPhysics.vx) < 0.09 &&
      Math.abs(glassNavPhysics.targetW - glassNavPhysics.w) < 0.14;

    if (!settled) {
      glassNavPhysics.rafId = requestAnimationFrame(tickGlassNavSpring);
    } else {
      glassNavPhysics.lastTs = 0;
      glassNavPhysics.x = glassNavPhysics.targetX;
      glassNavPhysics.w = glassNavPhysics.targetW;
      glassNavPhysics.vx = 0;
      applyGlassOrbVisual(glassNavPhysics.x, glassNavPhysics.w);
    }
  }

  function syncBottomNavGeometry(instant = false) {
    const navEl = el.bottomNav || document.getElementById('bottom-nav');
    if (!navEl) return;
    const items = Array.from(el.navItems || []);
    let activeIdx = items.findIndex(btn => btn.classList.contains('active'));
    if (activeIdx < 0) activeIdx = 0;
    glassNavPhysics.activeIdx = activeIdx;
    navEl.style.setProperty('--nav-idx', String(activeIdx));
    navEl.setAttribute('data-active-idx', String(activeIdx));

    if (navEl.getAttribute('data-nav-style') !== 'glass') {
      if (glassNavPhysics.rafId) {
        cancelAnimationFrame(glassNavPhysics.rafId);
        glassNavPhysics.rafId = 0;
      }
      glassNavPhysics.lastTs = 0;
      const metrics = getBottomNavItemCenter(activeIdx);
      const circleEl = el.navNotchCircle || document.getElementById('nav-notch-circle');
      notchNavPhysics.w = metrics.w;
      notchNavPhysics.h = metrics.h;
      notchNavPhysics.circleSize = (circleEl && circleEl.offsetWidth) ? circleEl.offsetWidth : 46;
      notchNavPhysics.targetCx = metrics.cx;

      if (instant || !notchNavPhysics.initialized) {
        if (notchNavPhysics.rafId) {
          cancelAnimationFrame(notchNavPhysics.rafId);
          notchNavPhysics.rafId = 0;
        }
        notchNavPhysics.lastTs = 0;
        notchNavPhysics.cx = metrics.cx;
        notchNavPhysics.vx = 0;
        notchNavPhysics.initialized = true;
        applyNotchNavVisual(metrics.cx);
      } else if (!notchNavPhysics.rafId) {
        notchNavPhysics.lastTs = 0;
        notchNavPhysics.rafId = requestAnimationFrame(tickNotchNavSpring);
      }
      return;
    }

    if (notchNavPhysics.rafId) {
      cancelAnimationFrame(notchNavPhysics.rafId);
      notchNavPhysics.rafId = 0;
    }
    notchNavPhysics.lastTs = 0;

    const slot = getBottomNavSlotRect(activeIdx);
    glassNavPhysics.targetX = slot.x;
    glassNavPhysics.targetW = slot.w;

    if (instant) {
      if (glassNavPhysics.rafId) {
        cancelAnimationFrame(glassNavPhysics.rafId);
        glassNavPhysics.rafId = 0;
      }
      glassNavPhysics.lastTs = 0;
      glassNavPhysics.x = slot.x;
      glassNavPhysics.w = slot.w;
      glassNavPhysics.vx = 0;
      applyGlassOrbVisual(slot.x, slot.w);
      return;
    }

    if (!glassNavPhysics.rafId) {
      glassNavPhysics.lastTs = 0;
      glassNavPhysics.rafId = requestAnimationFrame(tickGlassNavSpring);
    }
  }

  function initBottomNavController() {
    const navEl = el.bottomNav || document.getElementById('bottom-nav');
    if (!navEl) return;

    syncBottomNavGeometry(true);

    const findClosestNavIndex = (clientX) => {
      const navRect = navEl.getBoundingClientRect();
      const items = Array.from(el.navItems || []);
      let bestIdx = glassNavPhysics.activeIdx || 0;
      let bestDist = Infinity;
      items.forEach((btn, idx) => {
        const r = btn.getBoundingClientRect();
        const center = r.left + r.width * 0.5;
        const d = Math.abs(clientX - center);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      return { bestIdx, navRect };
    };

    navEl.addEventListener('pointerdown', (e) => {
      if (navEl.getAttribute('data-nav-style') !== 'glass') return;
      if (e.button && e.button !== 0) return;
      glassNavPhysics.pointerId = e.pointerId;
      glassNavPhysics.startX = e.clientX;
      glassNavPhysics.dragging = true;
      glassNavPhysics.dragMoved = false;
    });

    const handlePointerMove = (e) => {
      if (!glassNavPhysics.dragging || e.pointerId !== glassNavPhysics.pointerId) return;
      const dx = e.clientX - glassNavPhysics.startX;
      if (!glassNavPhysics.dragMoved && Math.abs(dx) > 6) {
        glassNavPhysics.dragMoved = true;
        navEl.classList.add('is-dragging-glass');
        try { navEl.setPointerCapture?.(e.pointerId); } catch {}
      }
      if (!glassNavPhysics.dragMoved) return;

      const { bestIdx, navRect } = findClosestNavIndex(e.clientX);
      const minSlot = getBottomNavSlotRect(0);
      const maxIdx = Math.max(0, (el.navItems?.length || 1) - 1);
      const maxSlot = getBottomNavSlotRect(maxIdx);
      const targetSlot = getBottomNavSlotRect(bestIdx);
      const pointerLocalX = e.clientX - navRect.left - targetSlot.w * 0.5;
      glassNavPhysics.targetX = Math.max(minSlot.x, Math.min(maxSlot.x, pointerLocalX));
      glassNavPhysics.targetW = targetSlot.w;
      setGlassHoverHighlight(bestIdx);
      if (!glassNavPhysics.rafId) {
        glassNavPhysics.rafId = requestAnimationFrame(tickGlassNavSpring);
      }
    };

    const finishDrag = (e) => {
      if (!glassNavPhysics.dragging || e.pointerId !== glassNavPhysics.pointerId) return;
      const wasDragged = glassNavPhysics.dragMoved;
      const chosenIdx = glassNavPhysics.hoverIdx;
      glassNavPhysics.dragging = false;
      glassNavPhysics.dragMoved = false;
      glassNavPhysics.pointerId = null;
      navEl.classList.remove('is-dragging-glass');
      setGlassHoverHighlight(-1);
      try { navEl.releasePointerCapture?.(e.pointerId); } catch {}

      if (wasDragged) {
        glassNavPhysics.suppressClickUntil = Date.now() + 260;
        const targetBtn = el.navItems?.[chosenIdx];
        const targetTab = targetBtn?.getAttribute('data-tab');
        if (targetTab && targetTab !== state.activeTab) {
          switchTab(targetTab);
        } else {
          syncBottomNavGeometry(false);
        }
      }
    };

    navEl.addEventListener('pointermove', handlePointerMove);
    navEl.addEventListener('pointerup', finishDrag);
    navEl.addEventListener('pointercancel', finishDrag);

    window.addEventListener('resize', () => {
      syncBottomNavGeometry(true);
    }, { passive: true });

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => {
        if (!glassNavPhysics.dragging) {
          syncBottomNavGeometry(true);
        }
      });
      ro.observe(navEl);
    }
  }

  function ensureTabPanelRendered(targetTabId) {
    if (targetTabId === 'tab-community' && !el.threadsFeedList?.children.length) {
      renderThreadsFeed();
    } else if (
      targetTabId === 'tab-leaderboard' &&
      !el.lbPodiumRoot?.children.length &&
      !el.lbRankListItems?.children.length
    ) {
      renderLeaderboard();
    } else if (targetTabId === 'tab-learn' && !el.browseDictionaryList?.children.length) {
      renderBrowseList();
    }
  }

  function cleanupTabPanelTransitionState(panel) {
    if (!panel) return;
    panel.classList.remove(
      'is-leaving',
      'is-tab-animating',
      'is-swiping',
      'tab-leave-forward',
      'tab-leave-backward',
      'tab-enter-forward',
      'tab-enter-backward',
      'tab-enter-fade'
    );
    panel.style.opacity = '';
    panel.style.transform = '';
    panel.style.removeProperty('--tab-leave-scroll');
  }

  function releaseMainContentMinHeight() {
    if (el.mainContent) {
      el.mainContent.style.minHeight = '';
    }
  }

  function switchTab(targetTabId, options = {}) {
    const recordHistory = options.recordHistory !== false;
    const swipeStartX = Number.isFinite(options.swipeStartX) ? options.swipeStartX : 0;
    const prevTabId = state.activeTab;
    const changed = prevTabId !== targetTabId;
    if (recordHistory && prevTabId && changed) {
      pushNavHistory({ type: 'tab', prevTab: prevTabId });
    }

    const prevScrollY = window.scrollY || 0;
    const prevIdx = TAB_ORDER.indexOf(prevTabId);
    const nextIdx = TAB_ORDER.indexOf(targetTabId);
    const direction = (prevIdx >= 0 && nextIdx >= 0 && prevIdx !== nextIdx)
      ? (nextIdx > prevIdx ? 1 : -1)
      : 0;

    if (tabTransitionRaf) {
      cancelAnimationFrame(tabTransitionRaf);
      tabTransitionRaf = 0;
    }
    if (tabLeaveTimer) {
      clearTimeout(tabLeaveTimer);
      tabLeaveTimer = 0;
    }
    if (tabEnterTimer) {
      clearTimeout(tabEnterTimer);
      tabEnterTimer = 0;
    }
    if (pendingTabRenderRaf) {
      cancelAnimationFrame(pendingTabRenderRaf);
      pendingTabRenderRaf = 0;
    }
    if (activeTabAnims.length) {
      activeTabAnims.forEach(anim => {
        try { anim.cancel(); } catch {}
      });
      activeTabAnims = [];
    }

    let prevPanel = null;
    let nextPanel = null;
    el.tabPanels.forEach(panel => {
      cleanupTabPanelTransitionState(panel);
      if (panel.id === prevTabId) prevPanel = panel;
      if (panel.id === targetTabId) nextPanel = panel;
    });

    const prevVisibleHeight = prevPanel ? prevPanel.offsetHeight : 0;
    if (el.mainContent && changed && prevVisibleHeight > 0) {
      el.mainContent.style.minHeight = `${prevVisibleHeight}px`;
    } else {
      releaseMainContentMinHeight();
    }

    state.activeTab = targetTabId;

    el.tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === targetTabId);
    });

    el.navItems.forEach((btn) => {
      const isActive = btn.getAttribute('data-tab') === targetTabId;
      btn.classList.toggle('active', isActive);
    });

    if (changed && state.jraiKbOpen) {
      closeJraiKeyboard();
    }

    syncBottomNavGeometry(false);

    if (prevScrollY > 0) {
      window.scrollTo(0, 0);
    }

    if (changed && nextPanel && !isMotionReduced() && typeof nextPanel.animate === 'function') {
      const hasDirectionalPrev = Boolean(prevPanel && direction !== 0);
      nextPanel.classList.add('is-tab-animating');
      nextPanel.style.opacity = '0';

      if (hasDirectionalPrev) {
        prevPanel.classList.add('is-leaving', 'is-tab-animating');
        const initOpacity = swipeStartX ? Math.max(0.72, 1 - Math.abs(swipeStartX) / 360) : 1;
        prevPanel.style.opacity = String(initOpacity);
        prevPanel.style.transform = `translate3d(${swipeStartX.toFixed(1)}px, ${prevScrollY > 0 ? -prevScrollY : 0}px, 0)`;
      }

      // Render lazy content while nextPanel is opacity:0 so browser promotes GPU layers cleanly before frame 0
      ensureTabPanelRendered(targetTabId);

      tabTransitionRaf = requestAnimationFrame(() => {
        tabTransitionRaf = requestAnimationFrame(() => {
          tabTransitionRaf = 0;
          const enterX = hasDirectionalPrev ? (direction > 0 ? 38 : -38) : 0;
          const enterY = hasDirectionalPrev ? 0 : 10;
          const enterAnim = nextPanel.animate(
            [
              { opacity: 0, transform: `translate3d(${enterX}px, ${enterY}px, 0)` },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' }
            ],
            {
              duration: hasDirectionalPrev ? 340 : 250,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'both'
            }
          );
          nextPanel.style.opacity = '';
          activeTabAnims.push(enterAnim);
          enterAnim.finished.catch(() => {}).finally(() => {
            try { enterAnim.cancel(); } catch {}
            nextPanel.classList.remove('is-tab-animating');
            releaseMainContentMinHeight();
          });

          if (hasDirectionalPrev) {
            const leaveX = direction > 0 ? -28 : 28;
            const leaveY = prevScrollY > 0 ? -prevScrollY : 0;
            const leaveStartOpacity = swipeStartX ? Math.max(0.72, 1 - Math.abs(swipeStartX) / 360) : 1;
            const leaveAnim = prevPanel.animate(
              [
                { opacity: leaveStartOpacity, transform: `translate3d(${swipeStartX.toFixed(1)}px, ${leaveY}px, 0)` },
                { opacity: 0, transform: `translate3d(${leaveX}px, ${leaveY}px, 0)` }
              ],
              {
                duration: 260,
                easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
                fill: 'both'
              }
            );
            prevPanel.style.opacity = '';
            activeTabAnims.push(leaveAnim);
            leaveAnim.finished.catch(() => {}).finally(() => {
              try { leaveAnim.cancel(); } catch {}
              cleanupTabPanelTransitionState(prevPanel);
            });
          }
        });
      });
    } else {
      releaseMainContentMinHeight();
      ensureTabPanelRendered(targetTabId);
    }
  }

  function hasBlockingOverlayForSwipe() {
    if (state.jraiKbOpen) return true;
    const modals = [
      el.mediaLightboxModal,
      el.stickerPickerModal,
      el.jraiAudioNoticeModal,
      el.welcomeNoelModal,
      el.settingsModal,
      el.adminUserEditModal,
      el.profileCustomizeModal,
      el.adminUserModal,
      el.userProfileModal,
      el.notificationsModal,
      el.threadLikesModal,
      el.savedWordsModal,
      el.followingAccountsModal,
      el.friendsModal,
      el.feedDrawerModal,
      el.messagesPage,
      el.threadDetailPage,
      el.communitySearchPage
    ];
    return modals.some(node => isOverlayVisible(node));
  }

  function isTargetSwipeBlocked(target, stopEl) {
    if (!target || !(target instanceof Element)) return false;
    if (target.closest('input, textarea, select, option, [contenteditable="true"], .thread-media-carousel, .comm-tag-filter-row, .quick-tags, .app-font-strip, .jrai-keyboard-dock, .bottom-nav')) {
      return true;
    }
    let cur = target;
    while (cur && cur !== stopEl && cur !== document.body) {
      const style = window.getComputedStyle(cur);
      if ((style.overflowX === 'auto' || style.overflowX === 'scroll') && cur.scrollWidth > cur.clientWidth + 6) {
        return true;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function initTabSwipeNavigation() {
    const mainEl = el.mainContent || document.querySelector('.main-content');
    if (!mainEl) return;

    const swipe = {
      active: false,
      locked: null,
      startX: 0,
      startY: 0,
      startTime: 0,
      lastDx: 0,
      panel: null,
      canPrev: false,
      canNext: false
    };

    mainEl.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || isMotionReduced() || hasBlockingOverlayForSwipe()) return;
      if (isTargetSwipeBlocked(e.target, mainEl)) return;
      const idx = TAB_ORDER.indexOf(state.activeTab);
      const panel = document.getElementById(state.activeTab);
      if (idx < 0 || !panel) return;
      swipe.active = true;
      swipe.locked = null;
      swipe.startX = e.touches[0].clientX;
      swipe.startY = e.touches[0].clientY;
      swipe.startTime = performance.now();
      swipe.lastDx = 0;
      swipe.panel = panel;
      swipe.canPrev = idx > 0;
      swipe.canNext = idx < TAB_ORDER.length - 1;
    }, { passive: true });

    mainEl.addEventListener('touchmove', (e) => {
      if (!swipe.active || e.touches.length !== 1 || !swipe.panel) return;
      const dx = e.touches[0].clientX - swipe.startX;
      const dy = e.touches[0].clientY - swipe.startY;
      if (swipe.locked === null) {
        if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
          swipe.locked = 'vertical';
          swipe.active = false;
          return;
        }
        if (Math.abs(dx) > 18 && Math.abs(dx) > Math.abs(dy) * 1.45) {
          swipe.locked = 'horizontal';
          swipe.panel.classList.add('is-swiping');
        } else {
          return;
        }
      }
      if (swipe.locked !== 'horizontal') return;
      const atEdge = (dx > 0 && !swipe.canPrev) || (dx < 0 && !swipe.canNext);
      const factor = atEdge ? 0.18 : 0.52;
      const clampedDx = Math.max(-135, Math.min(135, dx * factor));
      swipe.lastDx = clampedDx;
      swipe.panel.style.transform = `translate3d(${clampedDx.toFixed(1)}px, 0, 0)`;
      swipe.panel.style.opacity = String(Math.max(0.72, 1 - Math.abs(clampedDx) / 360));
    }, { passive: true });

    const finishSwipe = () => {
      if (!swipe.active) return;
      const panel = swipe.panel;
      const wasHoriz = swipe.locked === 'horizontal';
      const dx = swipe.lastDx;
      const dt = Math.max(1, performance.now() - swipe.startTime);
      const velocity = Math.abs(dx) / dt;
      swipe.active = false;
      swipe.locked = null;
      swipe.lastDx = 0;
      swipe.panel = null;
      if (!wasHoriz || !panel) return;

      const curIdx = TAB_ORDER.indexOf(state.activeTab);
      const shouldCommit = Math.abs(dx) > 46 || (Math.abs(dx) > 22 && velocity > 0.30);
      if (shouldCommit && dx < 0 && curIdx >= 0 && curIdx < TAB_ORDER.length - 1) {
        panel.classList.remove('is-swiping');
        switchTab(TAB_ORDER[curIdx + 1], { swipeStartX: dx });
        return;
      }
      if (shouldCommit && dx > 0 && curIdx > 0) {
        panel.classList.remove('is-swiping');
        switchTab(TAB_ORDER[curIdx - 1], { swipeStartX: dx });
        return;
      }

      if (typeof panel.animate === 'function') {
        const startOp = Number(panel.style.opacity || 1);
        const snapAnim = panel.animate(
          [
            { transform: `translate3d(${dx.toFixed(1)}px, 0, 0)`, opacity: startOp },
            { transform: 'translate3d(0, 0, 0)', opacity: 1 }
          ],
          { duration: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
        );
        panel.style.transform = '';
        panel.style.opacity = '';
        snapAnim.finished.catch(() => {}).finally(() => {
          panel.classList.remove('is-swiping');
        });
      } else {
        panel.style.transform = '';
        panel.style.opacity = '';
        panel.classList.remove('is-swiping');
      }
    };

    mainEl.addEventListener('touchend', finishSwipe, { passive: true });
    mainEl.addEventListener('touchcancel', finishSwipe, { passive: true });
  }

  // ==========================================================================
  // VIRTUAL JRAI KEYBOARD DOCK (FULL JRAI + QWERTY + NUMBERS/DIACRITICS)
  // ==========================================================================
  const JRAI_KB_TARGET_LABELS = {
    'search-input': 'Đang nhập: Ô tra từ',
    'threads-input-text': 'Đang nhập: Bài viết Cộng đồng',
    'reply-input-text': 'Đang nhập: Bình luận bài viết',
    'comm-search-input': 'Đang nhập: Tìm kiếm Cộng đồng',
    'browse-filter-input': 'Đang nhập: Lọc từ điển',
    'input-new-jrai': 'Đang nhập: Từ Tiếng Jrai mới',
    'input-new-ex-jrai': 'Đang nhập: Ví dụ Tiếng Jrai',
    'chat-message-input': 'Đang nhập: Tin nhắn'
  };

  function isJraiTextTarget(node) {
    if (!node) return false;
    if (node.tagName === 'TEXTAREA') return !node.readOnly && !node.disabled;
    if (node.tagName === 'INPUT') {
      const t = (node.type || 'text').toLowerCase();
      return ['text', 'search'].includes(t) && !node.readOnly && !node.disabled;
    }
    return false;
  }

  function getActiveJraiKbTarget() {
    if (state.jraiKbTargetEl && document.body.contains(state.jraiKbTargetEl) && isJraiTextTarget(state.jraiKbTargetEl)) {
      return state.jraiKbTargetEl;
    }
    if (isJraiTextTarget(document.activeElement)) {
      return document.activeElement;
    }
    if (state.activeTab === 'tab-community' && el.threadsInputText) return el.threadsInputText;
    if (state.activeTab === 'tab-account' && el.inputNewJrai) return el.inputNewJrai;
    return el.searchInput || null;
  }

  function updateJraiKbHint(targetEl) {
    if (!el.jraiKbTargetHint) return;
    if (!targetEl) {
      el.jraiKbTargetHint.textContent = 'Chạm phím để chèn nhanh';
      return;
    }
    const label = JRAI_KB_TARGET_LABELS[targetEl.id];
    el.jraiKbTargetHint.textContent = label || 'Đang nhập tiếng Jrai';
  }

  function renderJraiKeyButton(ch, extraClass = '') {
    return `<button type="button" class="jrai-key-btn ${extraClass}" data-jrai-insert="${escapeHTML(ch)}">${escapeHTML(ch)}</button>`;
  }

  function syncJraiKbModeTabs() {
    const mode = state.jraiKbMode || 'abc';
    el.jraiKeyboardDock?.querySelectorAll('[data-jrai-kb-tab]').forEach(tab => {
      const isAct = tab.getAttribute('data-jrai-kb-tab') === mode;
      tab.classList.toggle('active', isAct);
      tab.setAttribute('aria-selected', String(isAct));
    });
  }

  function syncJraiKbTriggerStates() {
    const activeTargetId = state.jraiKbOpen ? state.jraiKbTargetEl?.id : '';
    document.querySelectorAll('[data-open-jrai-kb]').forEach(btn => {
      const targetId = btn.getAttribute('data-open-jrai-kb');
      btn.classList.toggle('active', Boolean(state.jraiKbOpen && targetId === activeTargetId));
    });
    if (el.btnJraiKbSys) {
      const sysOn = Boolean(state.jraiKbAllowSysKb);
      el.btnJraiKbSys.classList.toggle('active', sysOn);
      el.btnJraiKbSys.setAttribute('aria-pressed', String(sysOn));
    }
  }

  function applyJraiTargetInputMode(targetEl, suppressNativeKb) {
    if (!targetEl) return;
    if (suppressNativeKb) {
      if (!targetEl.hasAttribute('data-prev-inputmode')) {
        targetEl.setAttribute('data-prev-inputmode', targetEl.getAttribute('inputmode') ?? '__NONE__');
      }
      targetEl.setAttribute('inputmode', 'none');
    } else if (targetEl.hasAttribute('data-prev-inputmode')) {
      const prev = targetEl.getAttribute('data-prev-inputmode');
      targetEl.removeAttribute('data-prev-inputmode');
      if (prev === '__NONE__' || !prev) {
        targetEl.removeAttribute('inputmode');
      } else {
        targetEl.setAttribute('inputmode', prev);
      }
    }
  }

  function restoreAllJraiTargetInputModes() {
    document.querySelectorAll('[data-prev-inputmode]').forEach(node => {
      applyJraiTargetInputMode(node, false);
    });
  }

  function renderJraiKeyboardKeys() {
    if (!el.jraiKbRows) return;
    const upper = Boolean(state.jraiKbShift);
    const mode = ['sym', 'full'].includes(state.jraiKbMode) ? state.jraiKbMode : 'abc';
    syncJraiKbModeTabs();

    if (mode === 'full') {
      const vowels = upper
        ? ['A', 'Ă', 'Â', 'Â\u0306', 'E', 'Ĕ', 'Ê', 'Ê\u0306', 'I', 'Ĭ', 'O', 'Ŏ', 'Ô', 'Ô\u0306', 'Ô\u030C', 'Ơ', 'Ơ\u0306', 'U', 'Ŭ', 'Ư', 'Ư\u0306', 'Ě', 'Ö', 'Y']
        : ['a', 'ă', 'â', 'â\u0306', 'e', 'ĕ', 'ê', 'ê\u0306', 'i', 'ĭ', 'o', 'ŏ', 'ô', 'ô\u0306', 'ô\u030C', 'ơ', 'ơ\u0306', 'u', 'ŭ', 'ư', 'ư\u0306', 'ě', 'ö', 'y'];
      const consonants = upper
        ? ['B', 'Ƀ', 'C', 'Č', 'C\u0306', 'D', 'Đ', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'Ñ', 'P', 'R', 'S', 'T', 'W', 'ʼ', 'ᵬ']
        : ['b', 'ƀ', 'c', 'č', 'c\u0306', 'd', 'đ', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'ñ', 'p', 'r', 's', 't', 'w', 'ʼ', 'ᵬ'];
      const digraphs = upper
        ? ['Dj', 'Dr', 'Gl', 'Gr', 'Hl', 'Hm', 'Hn', 'Hñ', 'Hr', 'Jr', 'Kh', 'Kl', 'Kr', 'Ml', 'Ng', 'Nh', 'Ph', 'Pl', 'Pr', 'Th', 'Tr']
        : ['dj', 'dr', 'gl', 'gr', 'hl', 'hm', 'hn', 'hñ', 'hr', 'jr', 'kh', 'kl', 'kr', 'ml', 'ng', 'nh', 'ph', 'pl', 'pr', 'th', 'tr'];
      const isSpecialJrai = (ch) => /[^\x00-\x7F]/.test(ch) || ch === 'ʼ';

      el.jraiKbRows.innerHTML = `
        <div class="jrai-kb-full-scroll">
          <div class="jrai-kb-full-group">
            <span class="jrai-kb-group-label">Nguyên âm dài &amp; ngắn Jrai</span>
            <div class="jrai-kb-full-grid">${vowels.map(ch => renderJraiKeyButton(ch, isSpecialJrai(ch) ? 'is-jrai-special' : '')).join('')}</div>
          </div>
          <div class="jrai-kb-full-group">
            <span class="jrai-kb-group-label">Phụ âm &amp; âm đặc trưng Jrai</span>
            <div class="jrai-kb-full-grid">${consonants.map(ch => renderJraiKeyButton(ch, isSpecialJrai(ch) ? 'is-jrai-special' : '')).join('')}</div>
          </div>
          <div class="jrai-kb-full-group">
            <span class="jrai-kb-group-label">Tổ hợp phụ âm ghép Jrai</span>
            <div class="jrai-kb-full-grid is-digraphs">${digraphs.map(ch => renderJraiKeyButton(ch, 'is-jrai-digraph')).join('')}</div>
          </div>
        </div>
        <div class="jrai-kb-row is-sym-controls">
          <button type="button" class="jrai-key-btn is-action ${upper ? 'active' : ''}" data-jrai-action="shift" aria-pressed="${upper}">${upper ? '⇧ HOA' : '⇧ Hoa'}</button>
          <button type="button" class="jrai-key-btn is-action" data-jrai-insert=" ">Khoảng trắng</button>
          <button type="button" class="jrai-key-btn is-action" data-jrai-action="backspace" aria-label="Xóa ký tự">⌫ Xóa</button>
          <button type="button" class="jrai-key-btn is-action" data-jrai-action="close">Xong</button>
        </div>
      `;
      return;
    }

    if (mode === 'sym') {
      const digitsRow = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
      const combiningKeys = [
        { label: '◌\u0306', val: '\u0306', title: 'Dấu trăng ngắn (ă, ĕ, ĭ, ŏ, ŭ, c̆, â̆, ê̆, ô̆, ơ̆, ư̆)' },
        { label: '◌\u030C', val: '\u030C', title: 'Dấu mũ ngược (č, ô̌)' },
        { label: '◌\u0302', val: '\u0302', title: 'Dấu mũ (â, ê, ô)' },
        { label: '◌\u0300', val: '\u0300', title: 'Dấu huyền' },
        { label: '◌\u0301', val: '\u0301', title: 'Dấu sắc' },
        { label: '◌\u0309', val: '\u0309', title: 'Dấu hỏi' },
        { label: '◌\u0303', val: '\u0303', title: 'Dấu ngã' },
        { label: '◌\u0323', val: '\u0323', title: 'Dấu nặng' }
      ];
      const extraCharsRow2 = ['ě', 'ö'];
      const extraRow3 = ['é', 'ồ', 'ỗ', 'ữ', 'ᵬ', 'ʼ', '-', '/', ':', '#'];
      const punctRow4 = ['.', ',', '?', '!', '(', ')', '"', "'", '@', '_'];

      el.jraiKbRows.innerHTML = `
        <div class="jrai-kb-row">${digitsRow.map(ch => renderJraiKeyButton(ch)).join('')}</div>
        <div class="jrai-kb-row">
          ${combiningKeys.map(k => `<button type="button" class="jrai-key-btn is-combining" data-jrai-insert="${escapeHTML(k.val)}" title="${escapeHTML(k.title)}">${escapeHTML(k.label)}</button>`).join('')}
          ${extraCharsRow2.map(ch => renderJraiKeyButton(ch, 'is-jrai-special')).join('')}
        </div>
        <div class="jrai-kb-row">${extraRow3.map(ch => renderJraiKeyButton(ch)).join('')}</div>
        <div class="jrai-kb-row">${punctRow4.map(ch => renderJraiKeyButton(ch)).join('')}</div>
        <div class="jrai-kb-row is-sym-controls">
          <button type="button" class="jrai-key-btn is-action active" data-jrai-action="toggle-mode">ABC</button>
          <button type="button" class="jrai-key-btn is-action" data-jrai-insert=" ">Khoảng trắng</button>
          <button type="button" class="jrai-key-btn is-action" data-jrai-action="backspace" aria-label="Xóa ký tự">⌫ Xóa</button>
          <button type="button" class="jrai-key-btn is-action" data-jrai-action="close">Xong</button>
        </div>
      `;
      return;
    }

    const jraiRow1 = upper
      ? ['Ƀ', 'Č', 'Đ', 'Ñ', 'C\u0306', 'Ă', 'Ĕ', 'Ĭ', 'Ŏ', 'Ŭ']
      : ['ƀ', 'č', 'đ', 'ñ', 'c\u0306', 'ă', 'ĕ', 'ĭ', 'ŏ', 'ŭ'];
    const jraiRow2 = upper
      ? ['Â', 'Â\u0306', 'Ê', 'Ê\u0306', 'Ô', 'Ô\u0306', 'Ô\u030C', 'Ơ', 'Ơ\u0306', 'Ư', 'Ư\u0306']
      : ['â', 'â\u0306', 'ê', 'ê\u0306', 'ô', 'ô\u0306', 'ô\u030C', 'ơ', 'ơ\u0306', 'ư', 'ư\u0306'];
    const qwertyRow3 = (upper ? 'QWERTYUIOP' : 'qwertyuiop').split('');
    const qwertyRow4 = upper
      ? ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'ʼ']
      : ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ʼ'];
    const qwertyRow5 = upper
      ? ['Z', 'X', 'C', 'V', 'B', 'N', 'M', 'Ě']
      : ['z', 'x', 'c', 'v', 'b', 'n', 'm', 'ě'];

    el.jraiKbRows.innerHTML = `
      <div class="jrai-kb-row">${jraiRow1.map(ch => renderJraiKeyButton(ch, 'is-jrai-special')).join('')}</div>
      <div class="jrai-kb-row is-cols-11">${jraiRow2.map(ch => renderJraiKeyButton(ch, 'is-jrai-special')).join('')}</div>
      <div class="jrai-kb-row">${qwertyRow3.map(ch => renderJraiKeyButton(ch)).join('')}</div>
      <div class="jrai-kb-row">${qwertyRow4.map((ch, idx) => renderJraiKeyButton(ch, idx === 9 ? 'is-jrai-special' : '')).join('')}</div>
      <div class="jrai-kb-row is-row-shift">
        <button type="button" class="jrai-key-btn is-action ${upper ? 'active' : ''}" data-jrai-action="shift" aria-pressed="${upper}" aria-label="Chuyển chữ hoa/thường">${upper ? '⇧ HOA' : '⇧'}</button>
        ${qwertyRow5.map((ch, idx) => renderJraiKeyButton(ch, idx === 7 ? 'is-jrai-special' : '')).join('')}
        <button type="button" class="jrai-key-btn is-action" data-jrai-action="backspace" aria-label="Xóa ký tự">⌫</button>
      </div>
      <div class="jrai-kb-row is-controls">
        <button type="button" class="jrai-key-btn is-action" data-jrai-action="toggle-mode">123 / Dấu</button>
        <button type="button" class="jrai-key-btn is-combining" data-jrai-insert="&#x0306;" title="Dấu trăng ngắn (c̆, ă, ĕ)">◌&#x0306;</button>
        <button type="button" class="jrai-key-btn is-combining" data-jrai-insert="&#x030C;" title="Dấu mũ ngược (č, ô̌)">◌&#x030C;</button>
        <button type="button" class="jrai-key-btn is-action" data-jrai-insert=" ">Khoảng trắng</button>
        <button type="button" class="jrai-key-btn is-action" data-jrai-action="close">Xong</button>
      </div>
    `;
  }

  function insertIntoJraiTarget(textToInsert) {
    const target = getActiveJraiKbTarget();
    if (!target) return;
    state.jraiKbTargetEl = target;
    applyJraiTargetInputMode(target, !state.jraiKbAllowSysKb);
    updateJraiKbHint(target);

    if (document.activeElement !== target) {
      try {
        target.focus({ preventScroll: true });
      } catch {
        target.focus();
      }
    }

    const val = String(target.value || '');
    const start = typeof target.selectionStart === 'number' ? target.selectionStart : val.length;
    const end = typeof target.selectionEnd === 'number' ? target.selectionEnd : val.length;
    const nextVal = val.slice(0, start) + textToInsert + val.slice(end);
    target.value = nextVal;
    const nextPos = start + textToInsert.length;
    if (typeof target.setSelectionRange === 'function') {
      target.setSelectionRange(nextPos, nextPos);
    }
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function backspaceFromJraiTarget() {
    const target = getActiveJraiKbTarget();
    if (!target) return;
    state.jraiKbTargetEl = target;
    applyJraiTargetInputMode(target, !state.jraiKbAllowSysKb);
    if (document.activeElement !== target) {
      try {
        target.focus({ preventScroll: true });
      } catch {
        target.focus();
      }
    }

    const val = String(target.value || '');
    const start = typeof target.selectionStart === 'number' ? target.selectionStart : val.length;
    const end = typeof target.selectionEnd === 'number' ? target.selectionEnd : val.length;

    let nextVal = val;
    let nextPos = start;
    if (end > start) {
      nextVal = val.slice(0, start) + val.slice(end);
    } else if (start > 0) {
      let delStart = start - 1;
      // Step back over trailing combining diacritics so compound glyphs delete cleanly
      while (delStart > 0) {
        const code = val.charCodeAt(delStart);
        if (code >= 0x0300 && code <= 0x036F) {
          delStart -= 1;
        } else {
          break;
        }
      }
      const charCode = val.charCodeAt(delStart);
      if (charCode >= 0xDC00 && charCode <= 0xDFFF && delStart > 0) {
        delStart -= 1;
      }
      nextVal = val.slice(0, delStart) + val.slice(end);
      nextPos = delStart;
    } else {
      return;
    }

    target.value = nextVal;
    if (typeof target.setSelectionRange === 'function') {
      target.setSelectionRange(nextPos, nextPos);
    }
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function openJraiKeyboard(targetEl = null) {
    if (!el.jraiKeyboardDock) return;
    const nextTarget = (targetEl && isJraiTextTarget(targetEl)) ? targetEl : getActiveJraiKbTarget();
    if (state.jraiKbTargetEl && state.jraiKbTargetEl !== nextTarget) {
      applyJraiTargetInputMode(state.jraiKbTargetEl, false);
    }
    state.jraiKbTargetEl = nextTarget;
    state.jraiKbOpen = true;
    document.body.classList.add('jrai-kb-open');

    if (state.jraiKbTargetEl) {
      applyJraiTargetInputMode(state.jraiKbTargetEl, !state.jraiKbAllowSysKb);
    }

    renderJraiKeyboardKeys();
    updateJraiKbHint(state.jraiKbTargetEl);
    syncJraiKbTriggerStates();
    el.jraiKeyboardDock.classList.remove('hidden');

    if (state.jraiKbTargetEl) {
      try {
        state.jraiKbTargetEl.focus({ preventScroll: true });
      } catch {
        state.jraiKbTargetEl.focus();
      }
      requestAnimationFrame(() => {
        if (!state.jraiKbTargetEl || !el.jraiKeyboardDock) return;
        const rect = state.jraiKbTargetEl.getBoundingClientRect();
        const dockRect = el.jraiKeyboardDock.getBoundingClientRect();
        if (rect.bottom > dockRect.top - 12) {
          try {
            state.jraiKbTargetEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
          } catch {}
        }
      });
    }
  }

  function closeJraiKeyboard() {
    state.jraiKbOpen = false;
    document.body.classList.remove('jrai-kb-open');
    restoreAllJraiTargetInputModes();
    syncJraiKbTriggerStates();
    el.jraiKeyboardDock?.classList.add('hidden');
  }

  function initJraiKeyboard() {
    if (!el.jraiKeyboardDock) return;
    renderJraiKeyboardKeys();

    document.querySelectorAll('[data-open-jrai-kb]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute('data-open-jrai-kb');
        const targetEl = targetId ? document.getElementById(targetId) : null;
        if (state.jraiKbOpen && (!targetEl || state.jraiKbTargetEl === targetEl)) {
          closeJraiKeyboard();
        } else {
          openJraiKeyboard(targetEl);
        }
      });
    });

    el.btnCloseJraiKb?.addEventListener('click', closeJraiKeyboard);

    el.btnJraiKbSys?.addEventListener('click', () => {
      state.jraiKbAllowSysKb = !state.jraiKbAllowSysKb;
      const target = getActiveJraiKbTarget();
      if (target) {
        applyJraiTargetInputMode(target, !state.jraiKbAllowSysKb);
        try {
          if (state.jraiKbAllowSysKb) {
            target.focus({ preventScroll: true });
          } else {
            target.blur();
            setTimeout(() => {
              if (state.jraiKbOpen) {
                try { target.focus({ preventScroll: true }); } catch {}
              }
            }, 30);
          }
        } catch {}
      }
      syncJraiKbTriggerStates();
    });

    el.jraiKeyboardDock.querySelectorAll('[data-jrai-kb-tab]').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const nextMode = tabBtn.getAttribute('data-jrai-kb-tab');
        if (!nextMode) return;
        state.jraiKbMode = nextMode;
        renderJraiKeyboardKeys();
      });
    });

    document.addEventListener('focusin', (e) => {
      if (isJraiTextTarget(e.target)) {
        if (state.jraiKbTargetEl && state.jraiKbTargetEl !== e.target) {
          applyJraiTargetInputMode(state.jraiKbTargetEl, false);
        }
        state.jraiKbTargetEl = e.target;
        if (state.jraiKbOpen) {
          applyJraiTargetInputMode(e.target, !state.jraiKbAllowSysKb);
          updateJraiKbHint(e.target);
          syncJraiKbTriggerStates();
        }
      }
    });

    el.jraiKbRows?.addEventListener('mousedown', (e) => {
      if (e.target.closest('.jrai-key-btn')) {
        e.preventDefault();
      }
    });

    el.jraiKbRows?.addEventListener('click', (e) => {
      const keyBtn = e.target.closest('.jrai-key-btn');
      if (!keyBtn) return;
      const action = keyBtn.getAttribute('data-jrai-action');
      if (action === 'shift') {
        state.jraiKbShift = !state.jraiKbShift;
        renderJraiKeyboardKeys();
        return;
      }
      if (action === 'toggle-mode') {
        state.jraiKbMode = state.jraiKbMode === 'sym' ? 'abc' : 'sym';
        renderJraiKeyboardKeys();
        return;
      }
      if (action === 'close') {
        closeJraiKeyboard();
        return;
      }
      if (action === 'backspace') {
        backspaceFromJraiTarget();
        return;
      }
      const insertText = keyBtn.getAttribute('data-jrai-insert');
      if (insertText !== null) {
        insertIntoJraiTarget(insertText);
      }
    });
  }

  // ==========================================================================
  // EVENT LISTENERS INITIALIZATION
  // ==========================================================================
  function initEventListeners() {
    // 1. Header Notifications & Messages
    el.btnHeaderNotifications?.addEventListener('click', openNotificationsModal);
    el.btnHeaderMessages?.addEventListener('click', () => openMessagesPage());

    // 2. Search & Translate Tab
    el.searchInput?.addEventListener('input', (e) => {
      debouncedSearch(e.target.value);
    });

    el.btnClearSearch?.addEventListener('click', () => {
      if (el.searchInput) {
        el.searchInput.value = '';
        el.searchInput.focus();
        performSearch('');
      }
    });

    el.btnSwapDirection?.addEventListener('click', toggleDirection);

    el.btnSpeakSource?.addEventListener('click', () => {
      const q = el.searchInput?.value.trim();
      if (!q) return;
      const isJrai = state.direction === 'jrai-vi';
      pronounce(q, '', 'vi-VN', el.btnSpeakSource, { isJrai, userInitiated: true });
    });

    el.btnSpeakTarget?.addEventListener('click', () => {
      if (!state.currentMatchedWord) return;
      const isViToJrai = state.direction === 'vi-jrai';
      const text = isViToJrai ? state.currentMatchedWord.tiengJrai : state.currentMatchedWord.tiengViet;
      const audioUrl = isViToJrai ? state.currentMatchedWord.amThanhJrai : state.currentMatchedWord.amThanhViet;
      pronounce(text, audioUrl, 'vi-VN', el.btnSpeakTarget, { isJrai: isViToJrai, userInitiated: true });
    });

    el.btnSpeakExample?.addEventListener('click', () => {
      if (!state.currentMatchedWord) return;
      const isViToJrai = state.direction === 'vi-jrai';
      const example = isViToJrai ? state.currentMatchedWord.viDuJrai : state.currentMatchedWord.viDuViet;
      pronounce(example, '', 'vi-VN', el.btnSpeakExample, { isJrai: isViToJrai, userInitiated: true });
    });

    el.btnCopyTarget?.addEventListener('click', () => {
      if (!state.currentMatchedWord) return;
      const isViToJrai = state.direction === 'vi-jrai';
      const text = isViToJrai ? state.currentMatchedWord.tiengJrai : state.currentMatchedWord.tiengViet;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(`Đã sao chép: "${text}"`);
        });
      } else {
        showToast(`Đã sao chép: "${text}"`);
      }
    });

    el.btnFavTarget?.addEventListener('click', async () => {
      if (!state.currentMatchedWord) return;
      if (!state.currentUser) {
        showToast('Vui lòng đăng nhập tài khoản để lưu từ yêu thích!');
        switchTab('tab-account');
        return;
      }
      const cleanId = sanitizeId(String(state.currentMatchedWord.id || state.currentMatchedWord.tiengViet), 'fav');
      const isFav = state.favoriteWordIds.includes(cleanId);
      triggerFavWordAnimation(cleanId);
      try {
        const added = await toggleFavoriteInCloud(state.currentUser.id, state.currentMatchedWord, isFav);
        showToast(added ? 'Đã lưu từ vào mục yêu thích trên tài khoản.' : 'Đã bỏ lưu khỏi mục yêu thích.');
      } catch (err) {
        console.error(err);
        showToast('Không thể cập nhật mục yêu thích.', true);
      }
    });

    el.quickTagsContainer?.addEventListener('click', (e) => {
      const tag = e.target.closest('.term-btn');
      if (!tag) return;
      const word = tag.getAttribute('data-word');
      if (word && el.searchInput) {
        el.searchInput.value = word;
        performSearch(word);
      }
    });

    // 3. Community Tab, Media Composer, Thread Detail Page & Feed Drawer
    el.btnFeedDrawerOpen?.addEventListener('click', openFeedDrawer);
    el.btnCloseFeedDrawer?.addEventListener('click', closeFeedDrawer);
    el.feedDrawerModal?.addEventListener('click', (e) => {
      if (e.target === el.feedDrawerModal) closeFeedDrawer();
    });
    el.commFeedTabs?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-feed-view]');
      if (!btn) return;
      const view = btn.getAttribute('data-feed-view') || 'all';
      setActiveFeedView(view);
    });
    el.btnDrawerLiked?.addEventListener('click', () => setActiveFeedView('liked'));
    el.btnDrawerSaved?.addEventListener('click', () => setActiveFeedView('saved'));
    el.btnDrawerSavedWords?.addEventListener('click', openSavedWordsModal);
    el.btnDrawerFollowingAccounts?.addEventListener('click', openFollowingAccountsModal);
    el.btnDrawerFriends?.addEventListener('click', openFriendsModal);
    el.btnDrawerNotifications?.addEventListener('click', openNotificationsModal);
    el.btnDrawerMessages?.addEventListener('click', () => openMessagesPage());
    el.btnResetFeedView?.addEventListener('click', () => setActiveFeedView('all'));

    document.querySelectorAll('.js-open-settings').forEach(btn => {
      btn.addEventListener('click', openSettingsModal);
    });
    el.btnCloseSettingsModal?.addEventListener('click', closeSettingsModal);
    el.settingsModal?.addEventListener('click', (e) => {
      if (e.target === el.settingsModal) closeSettingsModal();
    });

    el.btnCloseNotificationsModal?.addEventListener('click', closeNotificationsModal);
    el.notificationsModal?.addEventListener('click', (e) => {
      if (e.target === el.notificationsModal) closeNotificationsModal();
    });
    el.btnMarkAllNotifsRead?.addEventListener('click', async () => {
      await markAllNotificationsReadInCloud(state.notifications);
      showToast('Đã đánh dấu tất cả thông báo là đã đọc.');
    });
    document.querySelectorAll('.notif-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeNotifFilter = btn.getAttribute('data-notif-filter') || 'all';
        renderNotificationsList();
      });
    });

    el.btnOpenCommunitySearch?.addEventListener('click', () => openCommunitySearchPage());
    el.btnCloseCommunitySearch?.addEventListener('click', closeCommunitySearchPage);

    el.commSearchInput?.addEventListener('input', (e) => {
      const val = String(e.target.value || '');
      el.btnClearCommSearch?.classList.toggle('hidden', !val.trim());
      if (!val.trim()) {
        state.commSearchQuery = '';
        syncCommSearchTriggerBar();
        switchCommSearchView('discovery');
      } else {
        switchCommSearchView('autocomplete');
      }
    });

    el.commSearchInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitCommunitySearch(el.commSearchInput?.value || '');
      }
    });

    el.btnClearCommSearch?.addEventListener('click', () => {
      state.commSearchQuery = '';
      if (el.commSearchInput) {
        el.commSearchInput.value = '';
        el.commSearchInput.focus();
      }
      el.btnClearCommSearch?.classList.add('hidden');
      syncCommSearchTriggerBar();
      switchCommSearchView('discovery');
    });

    el.btnSubmitCommSearch?.addEventListener('click', () => {
      submitCommunitySearch(el.commSearchInput?.value || '');
    });

    el.btnCommSearchMore?.addEventListener('click', (e) => {
      e.stopPropagation();
      el.commSearchSortPopover?.classList.toggle('hidden');
    });

    el.commSearchSortPopover?.addEventListener('click', (e) => {
      const opt = e.target.closest('[data-comm-sort]');
      if (!opt) return;
      state.commSearchSort = opt.getAttribute('data-comm-sort') || 'relevance';
      el.commSearchSortPopover.classList.add('hidden');
      renderCommSearchResults();
    });

    el.btnRefreshCommSuggestions?.addEventListener('click', () => {
      state.commSuggestShuffleSeed = (Number(state.commSuggestShuffleSeed) || 0) + 1;
      renderCommSearchDiscovery();
    });

    el.commSpTrendingTabs?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-trending-tab]');
      if (!btn) return;
      state.commSearchTrendingTab = btn.getAttribute('data-trending-tab') || 'topics';
      renderCommSearchDiscovery();
    });

    el.commSearchResultTabs?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-search-tab]');
      if (!btn) return;
      state.commSearchResultTab = btn.getAttribute('data-search-tab') || 'top';
      renderCommSearchResults();
    });

    document.addEventListener('click', (e) => {
      if (
        el.commSearchSortPopover &&
        !el.commSearchSortPopover.classList.contains('hidden') &&
        !e.target.closest('#comm-sp-more-wrap')
      ) {
        el.commSearchSortPopover.classList.add('hidden');
      }
    });

    el.commTagFilterList?.addEventListener('click', (e) => {
      const pill = e.target.closest('.comm-filter-pill');
      if (!pill) return;
      el.commTagFilterList.querySelectorAll('.comm-filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      state.activeTagFilter = pill.getAttribute('data-tag') || 'all';
      renderThreadsFeed();
    });

    el.threadsInputText?.addEventListener('input', (e) => {
      const len = e.target.value.length;
      if (el.threadsCharCount) el.threadsCharCount.textContent = `${len}/500`;
    });

    el.btnAttachThreadImages?.addEventListener('click', () => el.threadsImageInput?.click());
    el.btnAttachThreadVideo?.addEventListener('click', () => el.threadsVideoInput?.click());
    el.btnAttachThreadSticker?.addEventListener('click', () => openStickerPicker('thread'));
    el.threadsImageInput?.addEventListener('change', (e) => {
      handleSelectThreadImages(e.target.files);
      e.target.value = '';
    });
    el.threadsVideoInput?.addEventListener('change', (e) => {
      handleSelectThreadVideo(e.target.files);
      e.target.value = '';
    });

    el.btnPostThread?.addEventListener('click', throttle(handleCreateThread, 400));

    // Full-Page Thread Detail View, Reply Media/Stickers & Activity/Collection Modals
    el.btnCloseThreadDetail?.addEventListener('click', closeThreadDetailPage);
    el.btnSortRepliesTop?.addEventListener('click', () => {
      state.detailReplySort = 'top';
      renderThreadDetailPage();
    });
    el.btnSortRepliesNewest?.addEventListener('click', () => {
      state.detailReplySort = 'newest';
      renderThreadDetailPage();
    });
    el.btnAttachReplyImage?.addEventListener('click', () => el.replyImageInput?.click());
    el.btnAttachReplyVideo?.addEventListener('click', () => el.replyVideoInput?.click());
    el.btnAttachReplySticker?.addEventListener('click', () => openStickerPicker('reply'));
    el.replyImageInput?.addEventListener('change', (e) => {
      handleSelectReplyImage(e.target.files);
      e.target.value = '';
    });
    el.replyVideoInput?.addEventListener('change', (e) => {
      handleSelectReplyVideo(e.target.files);
      e.target.value = '';
    });
    el.formSubmitReply?.addEventListener('submit', throttle(handleAddReply, 400));

    // Sticker Picker Modal
    el.btnCloseStickerModal?.addEventListener('click', closeStickerPicker);
    el.stickerPickerModal?.addEventListener('click', (e) => {
      if (e.target === el.stickerPickerModal) closeStickerPicker();
    });
    el.stickerPackTabs?.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('.sticker-pack-tab');
      if (!tabBtn) return;
      const nextTab = tabBtn.getAttribute('data-sticker-tab') || 'bun';
      const prevTab = state.stickerPickerTab;
      state.stickerPickerTab = nextTab;
      if (nextTab === 'upload') {
        renderStickerPickerBody();
        return;
      }
      if (prevTab === 'upload' || !el.stickerGridContainer?.children.length) {
        renderStickerPickerBody();
      } else {
        setActiveStickerTabUI(nextTab);
      }
      if (nextTab === 'community' && !el.stickerGridContainer?.querySelector('[data-sticker-section="community"]')) {
        showToast('Chưa có nhãn dán cộng đồng nào được duyệt — bấm dấu + để tải nhãn dán!');
        return;
      }
      scrollToStickerPackSection(nextTab);
    });
    el.inputStickerSearch?.addEventListener('input', (e) => {
      state.stickerSearchQuery = e.target.value || '';
      el.btnClearStickerSearch?.classList.toggle('hidden', !state.stickerSearchQuery);
      if (state.stickerPickerTab === 'upload') {
        state.stickerPickerTab = 'bun';
      }
      renderStickerPickerBody();
    });
    el.btnClearStickerSearch?.addEventListener('click', () => {
      state.stickerSearchQuery = '';
      if (el.inputStickerSearch) el.inputStickerSearch.value = '';
      el.btnClearStickerSearch?.classList.add('hidden');
      renderStickerPickerBody();
    });
    el.stickerGridContainer?.addEventListener('scroll', () => {
      if (state.stickerPickerTab === 'upload' || !el.stickerGridContainer) return;
      const containerTop = el.stickerGridContainer.scrollTop + 36;
      const groups = el.stickerGridContainer.querySelectorAll('.sticker-section-group');
      let currentKey = 'bun';
      groups.forEach(grp => {
        if (grp.offsetTop <= containerTop) {
          currentKey = grp.getAttribute('data-sticker-section') || currentKey;
        }
      });
      state.stickerPickerTab = currentKey;
      setActiveStickerTabUI(currentKey);
    });
    el.btnPickUserStickerFile?.addEventListener('click', () => el.inputUserStickerFile?.click());
    el.inputUserStickerFile?.addEventListener('change', async (e) => {
      const inp = e.target;
      const file = inp.files?.[0];
      if (!file) return;
      try {
        state.pendingUploadStickerUrl = await compressStickerFileToDataUrl(file);
        renderStickerPickerBody();
        showToast('Đã tải ảnh nhãn dán!');
      } catch (err) {
        console.error(err);
        showToast(err instanceof Error ? err.message : 'Không thể xử lý file nhãn dán.', true);
      } finally {
        inp.value = '';
      }
    });
    el.btnSubmitUserSticker?.addEventListener('click', throttle(handleSubmitUserSticker, 400));

    // Welcome Popup & Audio Close Mode
    el.btnWelcomeAudioStopClose?.addEventListener('click', (e) => {
      e.stopPropagation();
      setWelcomeCloseAudioMode(false);
    });
    el.btnWelcomeAudioKeepClose?.addEventListener('click', (e) => {
      e.stopPropagation();
      setWelcomeCloseAudioMode(true);
    });
    el.btnWelcomeClose?.addEventListener('click', () => closeWelcomePopup(false));
    el.btnWelcomeCloseX?.addEventListener('click', () => closeWelcomePopup(false));
    el.btnWelcomeSnooze24h?.addEventListener('click', () => closeWelcomePopup(true));
    el.welcomeNoelModal?.addEventListener('click', (e) => {
      if (e.target === el.welcomeNoelModal) closeWelcomePopup(false);
    });

    el.btnCloseLikesModal?.addEventListener('click', closeThreadLikesModal);
    el.threadLikesModal?.addEventListener('click', (e) => {
      if (e.target === el.threadLikesModal) closeThreadLikesModal();
    });

    el.btnCloseSavedWordsModal?.addEventListener('click', closeSavedWordsModal);
    el.savedWordsModal?.addEventListener('click', (e) => {
      if (e.target === el.savedWordsModal) closeSavedWordsModal();
    });

    el.btnCloseFollowingModal?.addEventListener('click', closeFollowingAccountsModal);
    el.followingAccountsModal?.addEventListener('click', (e) => {
      if (e.target === el.followingAccountsModal) closeFollowingAccountsModal();
    });

    el.btnCloseFriendsModal?.addEventListener('click', closeFriendsModal);
    el.friendsModal?.addEventListener('click', (e) => {
      if (e.target === el.friendsModal) closeFriendsModal();
    });

    el.btnCloseMessagesPage?.addEventListener('click', closeMessagesPage);
    el.btnOpenFriendsFromInbox?.addEventListener('click', openFriendsModal);
    el.btnInboxTabPrimary?.addEventListener('click', () => setActiveInboxTab('primary'));
    el.btnInboxTabRequests?.addEventListener('click', () => setActiveInboxTab('requests'));
    el.btnChatBackInbox?.addEventListener('click', backToMessagesInbox);
    el.chatPeerHeader?.addEventListener('click', () => {
      if (state.activeChatFriendUid) {
        openUserProfileModal(state.activeChatFriendUid);
      }
    });
    el.btnChatAcceptRequest?.addEventListener('click', async () => {
      if (!state.activeChatConvId) return;
      try {
        await acceptMessageRequestInCloud(state.activeChatConvId);
        showToast('Đã chấp nhận cuộc trò chuyện.');
      } catch (err) {
        console.error(err);
        showToast('Không thể chấp nhận tin nhắn chờ.', true);
      }
    });
    el.btnChatDeclineRequest?.addEventListener('click', async () => {
      if (!state.activeChatConvId) return;
      try {
        await declineMessageRequestInCloud(state.activeChatConvId);
        showToast('Đã từ chối tin nhắn chờ.');
        backToMessagesInbox();
      } catch (err) {
        console.error(err);
        showToast('Không thể từ chối tin nhắn chờ.', true);
      }
    });
    el.btnAttachChatImage?.addEventListener('click', () => el.chatImageInput?.click());
    el.btnAttachChatVideo?.addEventListener('click', () => el.chatVideoInput?.click());
    el.chatImageInput?.addEventListener('change', (e) => {
      handleSelectChatImage(e.target.files);
      e.target.value = '';
    });
    el.chatVideoInput?.addEventListener('change', (e) => {
      handleSelectChatVideo(e.target.files);
      e.target.value = '';
    });
    el.btnAttachChatVoice?.addEventListener('click', toggleChatVoiceRecording);
    el.btnChatCancelRecord?.addEventListener('click', cancelChatVoiceRecording);
    el.btnChatFinishRecord?.addEventListener('click', finishChatVoiceRecording);
    el.btnAttachChatSticker?.addEventListener('click', () => openStickerPicker('chat'));
    el.formSendChatMessage?.addEventListener('submit', throttle(handleSendChatMessage, 250));

    el.btnCloseMediaLightbox?.addEventListener('click', closeMediaLightbox);
    el.mediaLightboxModal?.addEventListener('click', (e) => {
      if (e.target === el.mediaLightboxModal || e.target.classList.contains('media-lightbox-stage')) {
        closeMediaLightbox();
      }
    });

    el.btnJraiAudioNoticeClose?.addEventListener('click', () => closeJraiAudioNoticeModal(false));
    el.btnJraiAudioNoticeContribute?.addEventListener('click', () => closeJraiAudioNoticeModal(true));
    el.jraiAudioNoticeModal?.addEventListener('click', (e) => {
      if (e.target === el.jraiAudioNoticeModal && jraiAudioNoticeRemaining <= 0) {
        closeJraiAudioNoticeModal(false);
      }
    });

    // 4. Learn Tab (Browse & Quiz)
    el.browseFilterInput?.addEventListener('input', debouncedBrowse);
    el.browseCategorySelect?.addEventListener('change', renderBrowseList);

    el.btnStartQuiz?.addEventListener('click', startStudyQuiz);
    el.btnShuffleStudy?.addEventListener('click', startStudyQuiz);
    el.btnStartRecallTest?.addEventListener('click', startRecallTest);
    el.btnSubmitRecallTest?.addEventListener('click', submitRecallTest);
    el.btnQuizRetrySame?.addEventListener('click', startRecallTest);
    el.btnQuizRestart?.addEventListener('click', startStudyQuiz);

    // 5. Account, Sub-Navigation, Username Auth, Google Link & Contact Info
    el.accountSubnav?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-account-sub]');
      if (!btn) return;
      const sub = btn.getAttribute('data-account-sub');
      if (sub) switchAccountSubView(sub);
    });
    el.guestSubnav?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-guest-sub]');
      if (!btn) return;
      const sub = btn.getAttribute('data-guest-sub');
      if (sub) switchGuestSubView(sub);
    });

    document.querySelectorAll('[data-logo-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        setBrandLogoVariant();
      });
    });

    el.btnUserModeLogin?.addEventListener('click', () => {
      const wasRegister = !el.btnUserModeLogin?.classList.contains('active');
      el.btnUserModeLogin?.classList.add('active');
      el.btnUserModeRegister?.classList.remove('active');
      el.formUsernameLogin?.classList.remove('hidden');
      el.formUsernameRegister?.classList.add('hidden');
      if (wasRegister) triggerDirectionalEnter(el.formUsernameLogin, -1);
      showUsernameAuthNotice('');
    });
    el.btnUserModeRegister?.addEventListener('click', () => {
      const wasLogin = !el.btnUserModeRegister?.classList.contains('active');
      el.btnUserModeRegister?.classList.add('active');
      el.btnUserModeLogin?.classList.remove('active');
      el.formUsernameRegister?.classList.remove('hidden');
      el.formUsernameLogin?.classList.add('hidden');
      if (wasLogin) triggerDirectionalEnter(el.formUsernameRegister, 1);
      showUsernameAuthNotice('');
    });

    el.regPassword?.addEventListener('input', (e) => {
      updatePasswordChecklistUI(e.target.value);
    });
    el.formUsernameLogin?.addEventListener('submit', handleUsernameLogin);
    el.formUsernameRegister?.addEventListener('submit', handleUsernameRegister);
    el.formLinkContact?.addEventListener('submit', handleSaveContactLink);
    el.btnLinkGoogleAccount?.addEventListener('click', handleLinkGoogleAccount);

    el.btnGoogleSignin?.addEventListener('click', handleGoogleSignIn);
    el.btnExportLocalLegacy?.addEventListener('click', exportLegacyLocalOnly);
    el.btnLogout?.addEventListener('click', handleLogout);

    // Add Word Form
    el.formAddWord?.addEventListener('submit', handleAddWord);
    el.btnClearUserWords?.addEventListener('click', clearAllUserWords);

    // Bottom Navigation Switch
    el.navItems.forEach(btn => {
      btn.addEventListener('click', () => {
        if (Date.now() < glassNavPhysics.suppressClickUntil) return;
        const targetTab = btn.getAttribute('data-tab');
        if (targetTab) switchTab(targetTab);
      });
    });
  }

  // ==========================================================================
  // BOOTSTRAP APP
  // ==========================================================================
  function bootstrap() {
    try {
      applyGlobalAppFont(localStorage.getItem(GLOBAL_FONT_STORAGE_KEY) || 'be_vietnam_pro', false);
    } catch {}
    state.appSettings = loadAppSettings();
    state.commRecentSearches = loadCommRecentSearches();
    applyAppSettings();
    initTheme();
    renderBrandLogoSystem(false);
    initAppSettings();
    initBottomNavController();
    initTabSwipeNavigation();
    initViewportKeyboardLock();
    initJraiKeyboard();
    initWelcomePopup();
    initUsersAndAuth();
    initThreadsCommunity();
    initLeaderboard();
    initLearnHub();
    initAdminTools();
    initUserProfileAndAdminEdit();
    initEventListeners();
    initBackNavigation();
    loadDictionaryData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

})();
