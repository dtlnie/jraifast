import {
  type AppUser,
  type BadgeObj,
  type CustomBadgeDef,
  type CustomWord,
  type ThreadPost,
  type SystemBadgeDef,
  type SystemBadgeOverride,
  type StickerDef,
  CUSTOM_BADGE_CATALOG,
  PRESET_BADGE_TEMPLATES,
  SYSTEM_DEFAULT_BADGES,
  DEFAULT_GRADIENT_FROM,
  DEFAULT_GRADIENT_TO,
  getBadgeEmblemSvg,
  getBadgeVisualHtml,
  renderBadgeSymbolHtml,
  renderUserAvatarHtml,
  getStyledNameAttrs,
  renderStyledNameHtml,
  compressImageFileToDataUrl,
  compressStickerFileToDataUrl,
  sanitizeDataImageUrl,
  sanitizeStickerUrl,
  sanitizeHexColor,
  sanitizeBadgeColor,
  getUserBadges,
  escapeHtml,
  formatGoogleAuthError,
  signInWithGoogle,
  signOutFirebase,
  subscribeAuth,
  checkIsFirebaseAdmin,
  ensureUserProfile,
  subscribeUsers,
  subscribeCustomBadges,
  subscribeSystemBadges,
  subscribeCustomWords,
  subscribeThreads,
  subscribeStickers,
  createCustomBadgeInCloud,
  updateCustomBadgeInCloud,
  deleteCustomBadgeInCloud,
  saveSystemBadgeOverrideInCloud,
  resetSystemBadgeOverrideInCloud,
  adminUpdateUserInCloud,
  adminBulkUpdateUsersInCloud,
  adminResetMonthlyPointsInCloud,
  adminDeleteUserInCloud,
  approveWordInCloud,
  rejectWordInCloud,
  deleteWordInCloud,
  adminUpdateWordInCloud,
  togglePinThreadInCloud,
  moderateThreadInCloud,
  deleteThreadInCloud,
  updateReplyInCloud,
  deleteReplyInCloud,
  submitStickerInCloud,
  approveStickerInCloud,
  rejectStickerInCloud,
  deleteStickerInCloud,
  migrateLegacyDataToCloud,
  tryAutoMigrateLegacyOnAdminLogin,
  type GlobalAppFontKey,
  GLOBAL_APP_FONTS,
  sanitizeGlobalAppFont,
  getGlobalAppFontConfig,
  subscribeGlobalAppAppearance,
  saveGlobalAppFontInCloud
} from './firebase-client';
import type { Unsubscribe } from 'firebase/firestore';

interface AdminState {
  currentAdminUid: string | null;
  currentAdminEmail: string | null;
  users: AppUser[];
  customBadges: CustomBadgeDef[];
  systemOverrides: Record<string, SystemBadgeOverride>;
  customWords: CustomWord[];
  threads: ThreadPost[];
  stickers: StickerDef[];
  lbPeriod: 'month' | 'all';
  wordStatusFilter: 'pending' | 'approved' | 'rejected' | 'all';
  threadStatusFilter: 'pending_review' | 'approved' | 'rejected' | 'all';
  stickerStatusFilter: 'pending' | 'approved' | 'rejected' | 'all';
  editingUserId: string | null;
  tempBadges: BadgeObj[];
  tempSuppressedAuto: string[];
  selectedEmblemKey: string;
  userBadgeImageUrl: string;
  editingBadgeChipIdx: number | null;
  studioEditingBadgeId: string | null;
  studioEditingSystemKey: string | null;
  studioSelectedEmblem: string;
  studioImageUrl: string;
  adminStickerImageUrl: string;
  editingWordId: string | null;
  selectedUserUids: Set<string>;
  bulkSelectedEmblem: string;
  bulkImageUrl: string;
  liveGlobalFont: GlobalAppFontKey;
  draftGlobalFont: GlobalAppFontKey;
  fontCatFilter: 'all' | 'sans' | 'rounded' | 'serif' | 'special';
  unsubs: Unsubscribe[];
}

const state: AdminState = {
  currentAdminUid: null,
  currentAdminEmail: null,
  users: [],
  customBadges: [],
  systemOverrides: {},
  customWords: [],
  threads: [],
  stickers: [],
  lbPeriod: 'month',
  wordStatusFilter: 'pending',
  threadStatusFilter: 'all',
  stickerStatusFilter: 'pending',
  editingUserId: null,
  tempBadges: [],
  tempSuppressedAuto: [],
  selectedEmblemKey: 'star',
  userBadgeImageUrl: '',
  editingBadgeChipIdx: null,
  studioEditingBadgeId: null,
  studioEditingSystemKey: null,
  studioSelectedEmblem: 'star',
  studioImageUrl: '',
  adminStickerImageUrl: '',
  editingWordId: null,
  selectedUserUids: new Set<string>(),
  bulkSelectedEmblem: 'star',
  bulkImageUrl: '',
  liveGlobalFont: 'be_vietnam_pro',
  draftGlobalFont: 'be_vietnam_pro',
  fontCatFilter: 'all',
  unsubs: []
};

function getEl<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function showToast(msg: string, isError = false): void {
  const box = getEl<HTMLDivElement>('toast-container');
  if (!box) return;
  const div = document.createElement('div');
  div.className = `toast ${isError ? 'toast-error' : ''}`;
  div.textContent = msg;
  box.appendChild(div);
  setTimeout(() => div.remove(), 3200);
}

function formatDate(ts: number): string {
  if (!ts) return '--';
  const d = new Date(ts);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

// ============================================================================
// THEME
// ============================================================================
function initTheme(): void {
  const saved = localStorage.getItem('app_theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.setAttribute('data-theme', saved);
  const btn = getEl<HTMLButtonElement>('btn-admin-theme');
  let animTimer: ReturnType<typeof setTimeout> | null = null;
  btn?.addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme') || 'light';
    const next = cur === 'dark' ? 'light' : 'dark';
    btn.classList.remove('is-switching');
    void btn.offsetWidth;
    btn.classList.add('is-switching');
    if (animTimer) clearTimeout(animTimer);
    animTimer = setTimeout(() => btn.classList.remove('is-switching'), 560);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('app_theme', next);
  });
}

// ============================================================================
// LOCALSTORAGE SCAN & MIGRATION
// ============================================================================
function readLegacyLocalData(): {
  users: Array<Record<string, unknown>>;
  customWords: Array<Record<string, unknown>>;
  threads: Array<Record<string, unknown>>;
} {
  let users: Array<Record<string, unknown>> = [];
  let customWords: Array<Record<string, unknown>> = [];
  let threads: Array<Record<string, unknown>> = [];
  try {
    const rawU = localStorage.getItem('jraifast_users');
    if (rawU) users = JSON.parse(rawU);
  } catch { /* ignore */ }
  try {
    const rawW = localStorage.getItem('user_custom_words');
    if (rawW) customWords = JSON.parse(rawW);
  } catch { /* ignore */ }
  try {
    const rawT = localStorage.getItem('jraifast_threads');
    if (rawT) threads = JSON.parse(rawT);
  } catch { /* ignore */ }
  return {
    users: Array.isArray(users) ? users : [],
    customWords: Array.isArray(customWords) ? customWords : [],
    threads: Array.isArray(threads) ? threads : []
  };
}

function scanLocalStorageCounts(): void {
  const data = readLegacyLocalData();
  const uEl = getEl('local-users-count');
  const wEl = getEl('local-words-count');
  const tEl = getEl('local-threads-count');
  if (uEl) uEl.textContent = String(data.users.length);
  if (wEl) wEl.textContent = String(data.customWords.length);
  if (tEl) tEl.textContent = String(data.threads.length);
}

function showMigrationStatus(boxId: string, msg: string, isError = false): void {
  const box = getEl<HTMLDivElement>(boxId);
  if (!box) return;
  box.textContent = msg;
  box.classList.remove('hidden', 'is-error');
  if (isError) box.classList.add('is-error');
}

async function handleMigrateLocalNow(): Promise<void> {
  const btn = getEl<HTMLButtonElement>('btn-migrate-local-now');
  const data = readLegacyLocalData();
  if (data.users.length === 0 && data.customWords.length === 0 && data.threads.length === 0) {
    showMigrationStatus('local-migrate-result', 'Không tìm thấy dữ liệu cũ nào trong trình duyệt này.', true);
    return;
  }
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Đang đồng bộ lên Firebase...';
  }
  try {
    const res = await migrateLegacyDataToCloud(data);
    localStorage.setItem('jraifast_legacy_migrated_v1', '1');
    showMigrationStatus(
      'local-migrate-result',
      `Đã đồng bộ thành công: ${res.usersCount} thành viên, ${res.wordsCount} từ đóng góp, ${res.threadsCount} bài thảo luận!`
    );
    showToast('Chuyển dữ liệu lên Firebase thành công!');
  } catch (err) {
    console.error(err);
    showMigrationStatus('local-migrate-result', 'Đồng bộ thất bại. Vui lòng kiểm tra kết nối mạng hoặc quyền Admin.', true);
    showToast('Có lỗi khi đồng bộ dữ liệu.', true);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Chuyển ngay dữ liệu từ trình duyệt lên Firebase';
    }
  }
}

function handleImportJsonFile(e: Event): void {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async ev => {
    try {
      const parsed = JSON.parse(String(ev.target?.result || '{}'));
      const res = await migrateLegacyDataToCloud({
        users: Array.isArray(parsed.users) ? parsed.users : [],
        customWords: Array.isArray(parsed.customWords) ? parsed.customWords : [],
        threads: Array.isArray(parsed.threads) ? parsed.threads : []
      });
      showMigrationStatus(
        'json-migrate-result',
        `Đã nạp từ file JSON lên Firebase: ${res.usersCount} thành viên, ${res.wordsCount} từ, ${res.threadsCount} bài viết!`
      );
      showToast('Nhập dữ liệu từ file JSON thành công!');
    } catch (err) {
      console.error(err);
      showMigrationStatus('json-migrate-result', 'File JSON không hợp lệ hoặc xảy ra lỗi khi đẩy lên Firebase.', true);
      showToast('File JSON không hợp lệ!', true);
    } finally {
      input.value = '';
    }
  };
  reader.readAsText(file);
}

function handleExportCloudJson(): void {
  const payload = {
    appName: 'JraiFast',
    source: 'firebase-cloud',
    exportDate: new Date().toISOString(),
    users: state.users,
    customWords: state.customWords,
    threads: state.threads
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `jraifast_firebase_backup_${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Đã tải xuống bản sao lưu toàn bộ Firebase!');
}

// ============================================================================
// RENDER KPI & LISTS
// ============================================================================
function renderKpis(): void {
  const uCount = getEl('kpi-users-count');
  const wCount = getEl('kpi-words-count');
  const tCount = getEl('kpi-threads-count');
  const topScore = getEl('kpi-top-score');
  const topName = getEl('kpi-top-name');

  if (uCount) uCount.textContent = String(state.users.length);
  if (wCount) wCount.textContent = String(state.customWords.length);
  if (tCount) tCount.textContent = String(state.threads.length);

  const sorted = [...state.users].sort((a, b) => (Number(b.pointsMonth) || 0) - (Number(a.pointsMonth) || 0));
  if (sorted.length > 0) {
    if (topScore) topScore.textContent = `${sorted[0].pointsMonth || 0} pts`;
    if (topName) topName.textContent = sorted[0].name;
  } else {
    if (topScore) topScore.textContent = '0 pts';
    if (topName) topName.textContent = 'Chưa có dữ liệu';
  }
}

function getSortedAndFilteredUsers(): { sorted: AppUser[]; filtered: AppUser[] } {
  const q = (getEl<HTMLInputElement>('admin-user-search')?.value || '').trim().toLowerCase();
  const scoreKey = state.lbPeriod === 'month' ? 'pointsMonth' : 'pointsAll';

  const sorted = [...state.users].sort((a, b) => {
    const diff = (Number(b[scoreKey]) || 0) - (Number(a[scoreKey]) || 0);
    if (diff !== 0) return diff;
    const wDiff = (Number(b.wordsAdded) || 0) - (Number(a.wordsAdded) || 0);
    if (wDiff !== 0) return wDiff;
    return (Number(a.joinedAt) || 0) - (Number(b.joinedAt) || 0);
  });

  const filtered = sorted.filter(
    u => !q || u.name.toLowerCase().includes(q) || u.uid.toLowerCase().includes(q) || (u.username || '').toLowerCase().includes(q)
  );
  return { sorted, filtered };
}

function syncBulkSelectionBar(filteredUsers?: AppUser[]): void {
  const filtered = filteredUsers ?? getSortedAndFilteredUsers().filtered;
  const count = state.selectedUserUids.size;
  const countEl = getEl('admin-selected-users-count');
  const clearBtn = getEl('btn-admin-clear-selection');
  const openBtn = getEl<HTMLButtonElement>('btn-open-bulk-edit');
  const selectAllCb = getEl<HTMLInputElement>('admin-select-all-users');

  if (countEl) countEl.textContent = `Đã chọn: ${count}`;
  if (clearBtn) clearBtn.classList.toggle('hidden', count === 0);
  if (openBtn) {
    openBtn.disabled = count === 0;
    openBtn.textContent = `Chỉnh sửa hàng loạt (${count})`;
  }
  if (selectAllCb) {
    const allFilteredSelected = filtered.length > 0 && filtered.every(u => state.selectedUserUids.has(u.uid));
    const someFilteredSelected = filtered.some(u => state.selectedUserUids.has(u.uid));
    selectAllCb.checked = allFilteredSelected;
    selectAllCb.indeterminate = !allFilteredSelected && someFilteredSelected;
  }
}

function renderAdminUsersList(): void {
  const listEl = getEl('admin-users-list');
  if (!listEl) return;

  const { sorted, filtered } = getSortedAndFilteredUsers();
  const top1Id = sorted[0]?.id;

  syncBulkSelectionBar(filtered);
  listEl.innerHTML = '';
  if (filtered.length === 0) {
    listEl.innerHTML = '<p class="empty-notice">Không tìm thấy thành viên nào.</p>';
    return;
  }

  function getUserPostsCount(uid: string): number {
    if (!uid) return 0;
    return state.threads.filter(t => t.authorUid === uid || t.authorId === uid).length;
  }

  filtered.forEach(user => {
    const rankPos = sorted.findIndex(x => x.id === user.id) + 1;
    const rankStr = String(rankPos).padStart(2, '0');
    const badgesHtml = getUserBadges(user, user.id === top1Id, { postsCount: getUserPostsCount(user.uid), favoritesCount: 0 }, state.systemOverrides)
      .map(b => renderBadgeSymbolHtml(b, 'sm'))
      .join('');
    const isSelf = state.currentAdminUid === user.uid;
    const isSelected = state.selectedUserUids.has(user.uid);
    const nameAttrs = getStyledNameAttrs(user);

    const row = document.createElement('div');
    row.className = `admin-list-row ${isSelected ? 'is-selected' : ''}`;
    row.innerHTML = `
      <div class="row-main-info">
        <input type="checkbox" class="admin-user-select-cb" data-bulk-uid="${escapeHtml(user.uid)}" ${isSelected ? 'checked' : ''} aria-label="Chọn ${escapeHtml(user.name)}" />
        <span class="rank-num-box">#${rankStr}</span>
        <div class="avatar-circle-sm">${renderUserAvatarHtml(user, 34)}</div>
        <div class="row-text-stack">
          <div class="row-title-line">
            <span class="${nameAttrs.className}"${nameAttrs.styleAttr}>${renderStyledNameHtml(user.name, user)}</span>
            ${badgesHtml}
            <span class="role-pill ${user.role === 'admin' ? 'is-admin' : ''}">${user.role === 'admin' ? 'Admin' : 'Thành viên'}</span>
            ${user.username ? `<span class="role-pill">@${escapeHtml(user.username)}</span>` : ''}
          </div>
          <span class="row-sub-line">
            Tháng: <strong>${user.pointsMonth}</strong> pts · Vĩnh viễn: <strong>${user.pointsAll}</strong> pts · Đóng góp: <strong>${user.wordsAdded}</strong> từ · Gia nhập ${formatDate(user.joinedAt)}
          </span>
        </div>
      </div>
      <div class="row-actions-group">
        <button type="button" class="btn-sm-action accent" data-act="edit">Sửa BXH &amp; Danh hiệu</button>
        ${!isSelf ? `<button type="button" class="btn-sm-action danger" data-act="delete">Xóa</button>` : '<span class="role-pill">Bạn</span>'}
      </div>
    `;

    const cb = row.querySelector<HTMLInputElement>('[data-bulk-uid]');
    cb?.addEventListener('change', () => {
      if (cb.checked) {
        state.selectedUserUids.add(user.uid);
      } else {
        state.selectedUserUids.delete(user.uid);
      }
      row.classList.toggle('is-selected', cb.checked);
      syncBulkSelectionBar();
    });

    row.querySelector('[data-act="edit"]')?.addEventListener('click', () => openEditUserModal(user.uid));
    row.querySelector('[data-act="delete"]')?.addEventListener('click', async () => {
      if (!confirm(`Xóa tài khoản "${user.name}" khỏi Firebase?`)) return;
      try {
        await adminDeleteUserInCloud(user.uid);
        state.selectedUserUids.delete(user.uid);
        showToast(`Đã xóa "${user.name}".`);
      } catch (err) {
        console.error(err);
        showToast('Không thể xóa tài khoản.', true);
      }
    });

    listEl.appendChild(row);
  });
}

function renderAdminWordsList(): void {
  const listEl = getEl('admin-words-list');
  const countEl = getEl('admin-words-filtered-count');
  const pendingBadge = getEl('admin-pending-words-badge');
  if (!listEl) return;

  const pendingCount = state.customWords.filter(w => w.status === 'pending').length;
  if (pendingBadge) pendingBadge.textContent = String(pendingCount);

  const q = (getEl<HTMLInputElement>('admin-word-search')?.value || '').trim().toLowerCase();
  const filtered = state.customWords.filter(w => {
    const status = w.status || 'approved';
    const matchStatus = state.wordStatusFilter === 'all' || status === state.wordStatusFilter;
    const matchQ = !q ||
      w.tiengViet.toLowerCase().includes(q) ||
      w.tiengJrai.toLowerCase().includes(q) ||
      w.contributedBy.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  if (countEl) countEl.textContent = `${filtered.length} từ`;
  listEl.innerHTML = '';

  if (filtered.length === 0) {
    listEl.innerHTML = '<p class="empty-notice">Không có từ vựng nào trong mục này.</p>';
    return;
  }

  filtered.forEach(w => {
    const status = w.status || 'approved';
    const statusLabel = status === 'pending' ? 'Chờ duyệt' : status === 'rejected' ? 'Từ chối' : 'Đã duyệt';
    const statusClass = status === 'pending' ? 'is-pending' : status === 'rejected' ? 'is-rejected' : 'is-approved';

    const row = document.createElement('div');
    row.className = 'admin-list-row';
    row.innerHTML = `
      <div class="row-main-info">
        <div class="row-text-stack">
          <div class="row-title-line">
            <span>${escapeHtml(w.tiengViet)}</span>
            <span style="color: var(--accent);">→ ${escapeHtml(w.tiengJrai)}</span>
            <span class="role-pill">${escapeHtml(w.loaiTu)}</span>
            <span class="word-status-pill ${statusClass}">${statusLabel}</span>
          </div>
          <span class="row-sub-line">
            Đóng góp bởi: <strong>${escapeHtml(w.contributedBy)}</strong>
            ${w.viDuViet ? ` · VD: "${escapeHtml(w.viDuViet)}"` : ''}
            ${status === 'rejected' && w.rejectReason ? ` · Lý do: ${escapeHtml(w.rejectReason)}` : ''}
          </span>
        </div>
      </div>
      <div class="row-actions-group">
        ${status !== 'approved' ? `<button type="button" class="btn-sm-action success" data-act="approve-word">Duyệt (+1đ)</button>` : ''}
        ${status !== 'rejected' ? `<button type="button" class="btn-sm-action danger" data-act="reject-word">Từ chối</button>` : ''}
        <button type="button" class="btn-sm-action accent" data-act="edit-word">Sửa</button>
        <button type="button" class="btn-sm-action danger" data-act="delete-word">Xóa từ</button>
      </div>
    `;

    row.querySelector('[data-act="approve-word"]')?.addEventListener('click', async () => {
      try {
        await approveWordInCloud(w, state.currentAdminUid || 'admin');
        showToast(`Đã duyệt từ "${w.tiengViet}" và cộng +1 điểm cho ${w.contributedBy}!`);
      } catch (err) {
        console.error(err);
        showToast('Không thể duyệt từ vựng.', true);
      }
    });

    row.querySelector('[data-act="reject-word"]')?.addEventListener('click', async () => {
      const reason = prompt(`Nhập lý do từ chối từ "${w.tiengViet}":`, 'Spam hoặc chưa đạt chuẩn từ vựng');
      if (reason === null) return;
      try {
        await rejectWordInCloud(w.id, state.currentAdminUid || 'admin', reason.trim() || 'Spam hoặc chưa đạt chuẩn');
        showToast(`Đã từ chối từ "${w.tiengViet}".`);
      } catch (err) {
        console.error(err);
        showToast('Không thể từ chối từ vựng.', true);
      }
    });

    row.querySelector('[data-act="edit-word"]')?.addEventListener('click', () => openEditWordModal(w));
    row.querySelector('[data-act="delete-word"]')?.addEventListener('click', async () => {
      const contributor = status === 'approved'
        ? (state.users.find(u => u.uid === w.contributedByUserId || u.name === w.contributedBy) || null)
        : null;
      const msg = contributor
        ? `Xóa từ "${w.tiengViet}" và trừ 1 điểm đóng góp của ${contributor.name}?`
        : `Xác nhận xóa từ "${w.tiengViet}" khỏi danh sách?`;
      if (!confirm(msg)) return;
      try {
        await deleteWordInCloud(w.id, contributor);
        showToast(`Đã xóa từ "${w.tiengViet}".`);
      } catch (err) {
        console.error(err);
        showToast('Không thể xóa từ vựng.', true);
      }
    });

    listEl.appendChild(row);
  });
}

function renderAdminThreadsList(): void {
  const listEl = getEl('admin-threads-list');
  const pendingBadge = getEl('admin-pending-threads-badge');
  const pendingCount = state.threads.filter(t => t.moderationStatus === 'pending_review').length;
  if (pendingBadge) pendingBadge.textContent = String(pendingCount);
  if (!listEl) return;

  const q = (getEl<HTMLInputElement>('admin-thread-search')?.value || '').trim().toLowerCase();
  const tagFilter = getEl<HTMLSelectElement>('admin-thread-tag-filter')?.value || 'all';

  const sorted = [...state.threads].sort((a, b) => {
    const aPend = a.moderationStatus === 'pending_review' ? 1 : 0;
    const bPend = b.moderationStatus === 'pending_review' ? 1 : 0;
    if (aPend !== bPend) return bPend - aPend;
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
  });

  const filtered = sorted.filter(t => {
    const modStatus = t.moderationStatus || 'approved';
    const matchStatus = state.threadStatusFilter === 'all' || modStatus === state.threadStatusFilter;
    const matchTag = tagFilter === 'all' || t.tag === tagFilter;
    const matchQ = !q || t.content.toLowerCase().includes(q) || t.authorName.toLowerCase().includes(q);
    return matchStatus && matchTag && matchQ;
  });

  listEl.innerHTML = '';
  if (filtered.length === 0) {
    listEl.innerHTML = '<p class="empty-notice">Không có bài viết nào trong mục này.</p>';
    return;
  }

  filtered.forEach(thread => {
    const card = document.createElement('div');
    card.className = `mod-thread-card ${thread.isPinned ? 'is-pinned' : ''}`;
    const replies = Array.isArray(thread.replies) ? thread.replies : [];

    const threadAuthor = state.users.find(u => u.uid === thread.authorUid);
    const authorNameAttrs = getStyledNameAttrs(threadAuthor);
    const modStatus = thread.moderationStatus || 'approved';
    const statusLabel = modStatus === 'pending_review' ? 'Chờ duyệt (AI)' : modStatus === 'rejected' ? 'Đã ẩn / Từ chối' : 'Đã duyệt';
    const statusClass = modStatus === 'pending_review' ? 'is-pending' : modStatus === 'rejected' ? 'is-rejected' : 'is-approved';
    const mediaHtml = Array.isArray(thread.media) && thread.media.length > 0
      ? `<div class="mod-thread-media-row">
          ${thread.media.map(m => m.type === 'video'
            ? `<video class="mod-thread-media-video" src="${escapeHtml(m.url)}" controls playsinline preload="metadata"></video>`
            : `<img class="mod-thread-media-thumb" src="${escapeHtml(m.url)}" alt="Ảnh đính kèm" loading="lazy" />`
          ).join('')}
        </div>`
      : '';
    const threadStickerUrl = sanitizeStickerUrl(thread.sticker?.url);
    const threadStickerHtml = threadStickerUrl
      ? `<div class="mod-thread-media-row"><img class="mod-thread-sticker-img" src="${escapeHtml(threadStickerUrl)}" alt="${escapeHtml(thread.sticker?.name || 'Nhãn dán')}" loading="lazy" /></div>`
      : '';

    card.innerHTML = `
      <div class="mod-thread-head">
        <div class="row-text-stack">
          <div class="row-title-line">
            <span class="${authorNameAttrs.className}"${authorNameAttrs.styleAttr}>${renderStyledNameHtml(threadAuthor?.name || thread.authorName, threadAuthor)}</span>
            <span class="role-pill">#${escapeHtml(thread.tag)}</span>
            <span class="word-status-pill ${statusClass}">${statusLabel}</span>
            ${thread.isPinned ? '<span class="role-pill is-admin">Đã ghim</span>' : ''}
          </div>
          <span class="row-sub-line">${formatDate(thread.createdAt)} · ${thread.likesCount} thích · ${replies.length} trả lời</span>
        </div>
        <div class="row-actions-group">
          ${modStatus !== 'approved' ? `<button type="button" class="btn-sm-action success" data-act="approve-thread">Duyệt hiện</button>` : ''}
          ${modStatus !== 'rejected' ? `<button type="button" class="btn-sm-action danger" data-act="reject-thread">Ẩn / Từ chối</button>` : ''}
          <button type="button" class="btn-sm-action accent" data-act="pin">${thread.isPinned ? 'Bỏ ghim' : 'Ghim bài'}</button>
          <button type="button" class="btn-sm-action danger" data-act="delete">Xóa bài</button>
        </div>
      </div>
      ${thread.moderationReason && modStatus !== 'approved' ? `<div class="mod-reason-alert">Lý do kiểm duyệt: ${escapeHtml(thread.moderationReason)}</div>` : ''}
      ${thread.content ? `<div class="mod-thread-body">${escapeHtml(thread.content)}</div>` : ''}
      ${mediaHtml}
      ${threadStickerHtml}
      ${replies.length > 0 ? '<div class="mod-replies-box"></div>' : ''}
    `;

    card.querySelector('[data-act="approve-thread"]')?.addEventListener('click', async () => {
      try {
        await moderateThreadInCloud(thread.id, 'approved', state.currentAdminUid || 'admin');
        showToast('Đã duyệt hiển thị bài viết lên cộng đồng!');
      } catch (err) {
        console.error(err);
        showToast('Không thể duyệt bài viết.', true);
      }
    });

    card.querySelector('[data-act="reject-thread"]')?.addEventListener('click', async () => {
      const reason = prompt('Nhập lý do ẩn / từ chối bài viết:', thread.moderationReason || 'Nội dung chưa phù hợp tiêu chuẩn cộng đồng');
      if (reason === null) return;
      try {
        await moderateThreadInCloud(
          thread.id,
          'rejected',
          state.currentAdminUid || 'admin',
          reason.trim() || 'Vi phạm tiêu chuẩn cộng đồng'
        );
        showToast('Đã ẩn bài viết.');
      } catch (err) {
        console.error(err);
        showToast('Không thể ẩn bài viết.', true);
      }
    });

    card.querySelector('[data-act="pin"]')?.addEventListener('click', async () => {
      try {
        await togglePinThreadInCloud(thread.id, !thread.isPinned);
        showToast(thread.isPinned ? 'Đã bỏ ghim bài viết.' : 'Đã ghim bài viết lên đầu.');
      } catch (err) {
        console.error(err);
        showToast('Không thể cập nhật trạng thái ghim.', true);
      }
    });

    card.querySelector('[data-act="delete"]')?.addEventListener('click', async () => {
      if (!confirm('Xác nhận xóa bài viết này và toàn bộ bình luận?')) return;
      try {
        await deleteThreadInCloud(thread.id);
        showToast('Đã xóa bài thảo luận.');
      } catch (err) {
        console.error(err);
        showToast('Không thể xóa bài viết.', true);
      }
    });

    const repliesBox = card.querySelector('.mod-replies-box');
    if (repliesBox) {
      replies.forEach(rep => {
        const repRow = document.createElement('div');
        repRow.className = 'mod-reply-row';
        const repMediaHtml = Array.isArray(rep.media) && rep.media.length > 0
          ? rep.media.map(m => m.type === 'video'
              ? `<video class="mod-reply-media-video" src="${escapeHtml(m.url)}" controls playsinline preload="metadata"></video>`
              : `<img class="mod-reply-media-img" src="${escapeHtml(m.url)}" alt="Ảnh bình luận" loading="lazy" />`
            ).join('')
          : '';
        const repStickerUrl = sanitizeStickerUrl(rep.sticker?.url);
        const repStickerHtml = repStickerUrl
          ? `<img class="mod-reply-sticker-img" src="${escapeHtml(repStickerUrl)}" alt="${escapeHtml(rep.sticker?.name || 'Nhãn dán')}" loading="lazy" />`
          : '';

        repRow.innerHTML = `
          <div>
            <span><strong>${escapeHtml(rep.authorName)}:</strong> ${escapeHtml(rep.text)}${rep.editedAt ? ' <em style="color:var(--text-muted);font-size:0.7rem;">(đã sửa)</em>' : ''}</span>
            ${repMediaHtml}
            ${repStickerHtml}
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <button type="button" class="btn-sm-action accent" data-rep-act="edit" style="height: 26px; padding: 0 8px;">Sửa</button>
            <button type="button" class="btn-sm-action danger" data-rep-act="delete" style="height: 26px; padding: 0 8px;">Xóa</button>
          </div>
        `;
        repRow.querySelector('[data-rep-act="edit"]')?.addEventListener('click', async () => {
          const nextText = prompt(`Sửa bình luận của ${rep.authorName}:`, rep.text);
          if (nextText === null) return;
          const clean = nextText.trim();
          if (!clean) {
            showToast('Nội dung bình luận không được để trống.', true);
            return;
          }
          try {
            await updateReplyInCloud(thread.id, rep.id, clean);
            showToast('Đã cập nhật bình luận.');
          } catch (err) {
            console.error(err);
            showToast('Không thể sửa bình luận.', true);
          }
        });
        repRow.querySelector('[data-rep-act="delete"]')?.addEventListener('click', async () => {
          try {
            await deleteReplyInCloud(thread, rep.id);
            showToast('Đã xóa bình luận.');
          } catch (err) {
            console.error(err);
            showToast('Không thể xóa bình luận.', true);
          }
        });
        repliesBox.appendChild(repRow);
      });
    }

    listEl.appendChild(card);
  });
}

// ============================================================================
// STICKERS MANAGEMENT & MODERATION
// ============================================================================
function renderAdminStickerPreview(): void {
  const prev = getEl('admin-sticker-preview');
  const name = getEl<HTMLInputElement>('admin-sticker-name')?.value.trim() || 'Xem trước';
  if (!prev) return;
  if (!state.adminStickerImageUrl) {
    prev.innerHTML = '<span>Chưa chọn ảnh</span>';
    return;
  }
  prev.innerHTML = `
    <img src="${escapeHtml(state.adminStickerImageUrl)}" alt="Preview" style="width:22px;height:22px;object-fit:contain;border-radius:4px;" />
    <span>${escapeHtml(name)}</span>
  `;
}

function renderAdminStickersList(): void {
  const listEl = getEl('admin-stickers-list');
  const tabBadge = getEl('admin-pending-stickers-badge');
  const filterCountBadge = getEl('admin-pending-stickers-count');
  const totalPill = getEl('admin-stickers-total-pill');

  const pendingCount = state.stickers.filter(s => s.status === 'pending').length;
  if (tabBadge) tabBadge.textContent = String(pendingCount);
  if (filterCountBadge) filterCountBadge.textContent = String(pendingCount);
  if (totalPill) totalPill.textContent = `${state.stickers.length} nhãn dán`;
  if (!listEl) return;

  const q = (getEl<HTMLInputElement>('admin-sticker-search')?.value || '').trim().toLowerCase();
  const filtered = state.stickers.filter(s => {
    const matchStatus = state.stickerStatusFilter === 'all' || s.status === state.stickerStatusFilter;
    const matchQ = !q || s.name.toLowerCase().includes(q) || s.creatorName.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  listEl.innerHTML = '';
  if (filtered.length === 0) {
    listEl.innerHTML = '<p class="empty-notice" style="grid-column:1/-1;">Không có nhãn dán nào trong mục này.</p>';
    return;
  }

  filtered.forEach(s => {
    const statusLabel = s.status === 'pending' ? 'Chờ duyệt' : s.status === 'rejected' ? 'Từ chối' : 'Đã duyệt';
    const statusClass = s.status === 'pending' ? 'is-pending' : s.status === 'rejected' ? 'is-rejected' : 'is-approved';

    const card = document.createElement('div');
    card.className = 'admin-sticker-card';
    card.innerHTML = `
      <img class="admin-sticker-thumb" src="${escapeHtml(s.imageUrl)}" alt="${escapeHtml(s.name)}" loading="lazy" />
      <div class="admin-sticker-meta">
        <span class="admin-sticker-name">${escapeHtml(s.name)}</span>
        <span class="admin-sticker-sub">Bộ: ${escapeHtml(s.category || 'community')} · Gửi bởi: ${escapeHtml(s.creatorName)}</span>
        <div><span class="word-status-pill ${statusClass}">${statusLabel}</span></div>
        ${s.status === 'rejected' && s.rejectReason ? `<span class="admin-sticker-sub" style="color:var(--danger);">${escapeHtml(s.rejectReason)}</span>` : ''}
      </div>
      <div class="admin-sticker-actions">
        ${s.status !== 'approved' ? '<button type="button" class="btn-sm-action success" data-stk-act="approve">Duyệt</button>' : ''}
        ${s.status !== 'rejected' ? '<button type="button" class="btn-sm-action danger" data-stk-act="reject">Từ chối</button>' : ''}
        <button type="button" class="btn-sm-action danger" data-stk-act="delete">Xóa</button>
      </div>
    `;

    card.querySelector('[data-stk-act="approve"]')?.addEventListener('click', async () => {
      try {
        await approveStickerInCloud(s.id, state.currentAdminUid || 'admin');
        showToast(`Đã duyệt nhãn dán "${s.name}"!`);
      } catch (err) {
        console.error(err);
        showToast('Không thể duyệt nhãn dán.', true);
      }
    });

    card.querySelector('[data-stk-act="reject"]')?.addEventListener('click', async () => {
      const reason = prompt(`Nhập lý do từ chối nhãn dán "${s.name}":`, 'Nội dung chưa phù hợp cộng đồng');
      if (reason === null) return;
      try {
        await rejectStickerInCloud(s.id, state.currentAdminUid || 'admin', reason.trim() || 'Chưa phù hợp cộng đồng');
        showToast(`Đã từ chối nhãn dán "${s.name}".`);
      } catch (err) {
        console.error(err);
        showToast('Không thể từ chối nhãn dán.', true);
      }
    });

    card.querySelector('[data-stk-act="delete"]')?.addEventListener('click', async () => {
      if (!confirm(`Xóa vĩnh viễn nhãn dán "${s.name}"?`)) return;
      try {
        await deleteStickerInCloud(s.id);
        showToast(`Đã xóa nhãn dán "${s.name}".`);
      } catch (err) {
        console.error(err);
        showToast('Không thể xóa nhãn dán.', true);
      }
    });

    listEl.appendChild(card);
  });
}

// ============================================================================
// BADGE STUDIO (GLOBAL PRESETS & CLOUD CUSTOM BADGES)
// ============================================================================
function syncStudioGradRow(): void {
  const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('badge-lib-color')?.value, 'gray');
  getEl('badge-lib-grad-row')?.classList.toggle('hidden', color !== 'gradient');
}

function renderBadgeStudioPreview(): void {
  const previewEl = getEl('badge-lib-preview');
  const label = getEl<HTMLInputElement>('badge-lib-label')?.value.trim() || 'Tên huy hiệu';
  const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('badge-lib-color')?.value, 'gray');
  const gradientFrom = sanitizeHexColor(getEl<HTMLInputElement>('badge-lib-grad-from')?.value, DEFAULT_GRADIENT_FROM);
  const gradientTo = sanitizeHexColor(getEl<HTMLInputElement>('badge-lib-grad-to')?.value, DEFAULT_GRADIENT_TO);
  const clearBtn = getEl('btn-badge-lib-clear-img');
  if (clearBtn) clearBtn.classList.toggle('hidden', !state.studioImageUrl);
  if (!previewEl) return;

  previewEl.innerHTML = `
    ${getBadgeVisualHtml({ icon: state.studioSelectedEmblem, color, gradientFrom, gradientTo, imageUrl: state.studioImageUrl, label }, 20)}
    <span>${escapeHtml(label)}</span>
  `;
}

function renderBadgeStudioEmblemPicker(): void {
  const picker = getEl('badge-lib-emblem-picker');
  const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('badge-lib-color')?.value, 'gray');
  const gradientFrom = sanitizeHexColor(getEl<HTMLInputElement>('badge-lib-grad-from')?.value, DEFAULT_GRADIENT_FROM);
  const gradientTo = sanitizeHexColor(getEl<HTMLInputElement>('badge-lib-grad-to')?.value, DEFAULT_GRADIENT_TO);
  if (!picker) return;
  picker.innerHTML = '';

  CUSTOM_BADGE_CATALOG.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `emblem-pick-btn ${state.studioSelectedEmblem === item.key && !state.studioImageUrl ? 'active' : ''}`;
    btn.title = item.name;
    btn.innerHTML = getBadgeEmblemSvg(item.key, color, 22, gradientFrom, gradientTo);
    btn.addEventListener('click', () => {
      state.studioSelectedEmblem = item.key;
      state.studioImageUrl = '';
      renderBadgeStudioEmblemPicker();
      renderBadgeStudioPreview();
    });
    picker.appendChild(btn);
  });
}

function resetBadgeStudioForm(): void {
  state.studioEditingBadgeId = null;
  state.studioEditingSystemKey = null;
  state.studioSelectedEmblem = 'star';
  state.studioImageUrl = '';
  const idInp = getEl<HTMLInputElement>('badge-lib-editing-id');
  const sysInp = getEl<HTMLInputElement>('badge-lib-system-key');
  const lblInp = getEl<HTMLInputElement>('badge-lib-label');
  const colSel = getEl<HTMLSelectElement>('badge-lib-color');
  const gFromInp = getEl<HTMLInputElement>('badge-lib-grad-from');
  const gToInp = getEl<HTMLInputElement>('badge-lib-grad-to');
  const heading = getEl('badge-studio-heading');
  const saveBtn = getEl('btn-badge-lib-save');
  const cancelBtn = getEl('btn-badge-lib-cancel');
  if (idInp) idInp.value = '';
  if (sysInp) sysInp.value = '';
  if (lblInp) lblInp.value = '';
  if (colSel) colSel.value = 'gray';
  if (gFromInp) gFromInp.value = DEFAULT_GRADIENT_FROM;
  if (gToInp) gToInp.value = DEFAULT_GRADIENT_TO;
  if (heading) heading.textContent = 'Tạo & Sửa Huy Hiệu Mới';
  if (saveBtn) saveBtn.textContent = '+ Tạo huy hiệu lên Cloud';
  cancelBtn?.classList.add('hidden');
  syncStudioGradRow();
  renderBadgeStudioEmblemPicker();
  renderBadgeStudioPreview();
}

function loadBadgeIntoStudio(
  b: { id?: string; label: string; icon: string; color: string; gradientFrom?: string; gradientTo?: string; imageUrl?: string },
  isEdit = true
): void {
  state.studioEditingBadgeId = isEdit && b.id ? b.id : null;
  state.studioEditingSystemKey = null;
  state.studioSelectedEmblem = b.icon || 'star';
  state.studioImageUrl = sanitizeDataImageUrl(b.imageUrl, 120000);
  const idInp = getEl<HTMLInputElement>('badge-lib-editing-id');
  const sysInp = getEl<HTMLInputElement>('badge-lib-system-key');
  const lblInp = getEl<HTMLInputElement>('badge-lib-label');
  const colSel = getEl<HTMLSelectElement>('badge-lib-color');
  const gFromInp = getEl<HTMLInputElement>('badge-lib-grad-from');
  const gToInp = getEl<HTMLInputElement>('badge-lib-grad-to');
  const heading = getEl('badge-studio-heading');
  const saveBtn = getEl('btn-badge-lib-save');
  const cancelBtn = getEl('btn-badge-lib-cancel');

  if (idInp) idInp.value = state.studioEditingBadgeId || '';
  if (sysInp) sysInp.value = '';
  if (lblInp) lblInp.value = b.label;
  if (colSel) colSel.value = sanitizeBadgeColor(b.color, 'gray');
  if (gFromInp) gFromInp.value = sanitizeHexColor(b.gradientFrom, DEFAULT_GRADIENT_FROM);
  if (gToInp) gToInp.value = sanitizeHexColor(b.gradientTo, DEFAULT_GRADIENT_TO);
  if (heading) heading.textContent = isEdit ? `Đang sửa: ${b.label}` : 'Nhân bản & Sửa Huy Hiệu';
  if (saveBtn) saveBtn.textContent = isEdit ? 'Lưu cập nhật huy hiệu' : '+ Lưu thành huy hiệu mới';
  if (isEdit) cancelBtn?.classList.remove('hidden');
  else cancelBtn?.classList.add('hidden');

  syncStudioGradRow();
  renderBadgeStudioEmblemPicker();
  renderBadgeStudioPreview();
  lblInp?.focus();
}

function loadSystemBadgeIntoStudio(def: SystemBadgeDef, ov?: SystemBadgeOverride): void {
  state.studioEditingBadgeId = null;
  state.studioEditingSystemKey = def.autoKey;
  state.studioSelectedEmblem = ov?.icon || def.icon || 'star';
  state.studioImageUrl = sanitizeDataImageUrl(ov?.imageUrl, 120000);
  const idInp = getEl<HTMLInputElement>('badge-lib-editing-id');
  const sysInp = getEl<HTMLInputElement>('badge-lib-system-key');
  const lblInp = getEl<HTMLInputElement>('badge-lib-label');
  const colSel = getEl<HTMLSelectElement>('badge-lib-color');
  const gFromInp = getEl<HTMLInputElement>('badge-lib-grad-from');
  const gToInp = getEl<HTMLInputElement>('badge-lib-grad-to');
  const heading = getEl('badge-studio-heading');
  const saveBtn = getEl('btn-badge-lib-save');
  const cancelBtn = getEl('btn-badge-lib-cancel');

  const color = sanitizeBadgeColor(ov?.color || def.color, 'gray');
  if (idInp) idInp.value = '';
  if (sysInp) sysInp.value = def.autoKey;
  if (lblInp) lblInp.value = ov?.label || def.label;
  if (colSel) colSel.value = color;
  if (gFromInp) gFromInp.value = sanitizeHexColor(ov?.gradientFrom || def.gradientFrom, DEFAULT_GRADIENT_FROM);
  if (gToInp) gToInp.value = sanitizeHexColor(ov?.gradientTo || def.gradientTo, DEFAULT_GRADIENT_TO);
  if (heading) heading.textContent = `Sửa danh hiệu hệ thống: ${def.label}`;
  if (saveBtn) saveBtn.textContent = 'Lưu danh hiệu hệ thống';
  cancelBtn?.classList.remove('hidden');

  syncStudioGradRow();
  renderBadgeStudioEmblemPicker();
  renderBadgeStudioPreview();
  lblInp?.focus();
}

function renderPresetBadgesGrid(): void {
  const grid = getEl('admin-preset-badges-grid');
  const countEl = getEl('admin-system-badges-count');
  if (countEl) countEl.textContent = `${SYSTEM_DEFAULT_BADGES.length} danh hiệu`;
  if (!grid) return;
  grid.innerHTML = '';

  SYSTEM_DEFAULT_BADGES.forEach(def => {
    const ov = state.systemOverrides[def.autoKey];
    const resolved = {
      icon: ov?.icon || def.icon,
      label: ov?.label || def.label,
      color: sanitizeBadgeColor(ov?.color || def.color, 'gray'),
      gradientFrom: ov?.gradientFrom || def.gradientFrom,
      gradientTo: ov?.gradientTo || def.gradientTo,
      imageUrl: ov?.imageUrl || ''
    };
    const isOverridden = Boolean(ov);

    const card = document.createElement('div');
    card.className = 'preset-badge-card system-badge-card';
    card.innerHTML = `
      <div class="preset-badge-left">
        ${getBadgeVisualHtml(resolved, 22)}
        <span class="preset-badge-label" title="${escapeHtml(resolved.label)}">${escapeHtml(resolved.label)}</span>
        ${isOverridden ? '<span class="role-pill is-admin" style="font-size:0.64rem;">Đã sửa</span>' : ''}
      </div>
      <div class="system-badge-rule">${escapeHtml(def.ruleDesc)}</div>
      <div class="system-badge-actions">
        <button type="button" class="btn-sm-action accent" data-sys-act="edit">Sửa mặc định</button>
        ${isOverridden ? '<button type="button" class="btn-sm-action danger" data-sys-act="reset">Khôi phục</button>' : ''}
      </div>
    `;
    card.querySelector('[data-sys-act="edit"]')?.addEventListener('click', () => {
      loadSystemBadgeIntoStudio(def, ov);
      showToast(`Đang chỉnh sửa danh hiệu hệ thống "${resolved.label}"`);
    });
    card.querySelector('[data-sys-act="reset"]')?.addEventListener('click', async () => {
      if (!confirm(`Khôi phục danh hiệu "${def.label}" về mặc định ban đầu?`)) return;
      try {
        await resetSystemBadgeOverrideInCloud(def.autoKey);
        if (state.studioEditingSystemKey === def.autoKey) resetBadgeStudioForm();
        showToast(`Đã khôi phục "${def.label}" về mặc định.`);
      } catch (err) {
        console.error(err);
        showToast('Không thể khôi phục danh hiệu mặc định.', true);
      }
    });
    grid.appendChild(card);
  });
}

function renderCustomBadgesLibrary(): void {
  const listEl = getEl('admin-custom-badges-list');
  const countEl = getEl('admin-custom-badges-count');
  if (countEl) countEl.textContent = `${state.customBadges.length} huy hiệu`;
  if (!listEl) return;

  listEl.innerHTML = '';
  if (state.customBadges.length === 0) {
    listEl.innerHTML = '<p class="empty-notice">Chưa có huy hiệu tùy chỉnh nào trên Cloud. Hãy tạo ở khung phía trên!</p>';
    return;
  }

  state.customBadges.forEach(b => {
    const row = document.createElement('div');
    row.className = 'admin-list-row';
    row.innerHTML = `
      <div class="row-main-info">
        ${getBadgeVisualHtml(b, 28)}
        <div class="row-text-stack">
          <div class="row-title-line">
            <span>${escapeHtml(b.label)}</span>
            <span class="role-pill">${b.imageUrl ? 'Ảnh tải lên' : escapeHtml(b.icon)}</span>
          </div>
          <span class="row-sub-line">Ngày tạo: ${formatDate(b.createdAt || 0)}</span>
        </div>
      </div>
      <div class="row-actions-group">
        <button type="button" class="btn-sm-action accent" data-act="edit-lib-badge">Đổi tên / Ảnh</button>
        <button type="button" class="btn-sm-action danger" data-act="del-lib-badge">Xóa</button>
      </div>
    `;
    row.querySelector('[data-act="edit-lib-badge"]')?.addEventListener('click', () => {
      loadBadgeIntoStudio(b, true);
    });
    row.querySelector('[data-act="del-lib-badge"]')?.addEventListener('click', async () => {
      if (!confirm(`Xóa huy hiệu "${b.label}" khỏi kho Cloud?`)) return;
      try {
        await deleteCustomBadgeInCloud(b.id);
        if (state.studioEditingBadgeId === b.id) resetBadgeStudioForm();
        showToast(`Đã xóa huy hiệu "${b.label}".`);
      } catch (err) {
        console.error(err);
        showToast('Không thể xóa huy hiệu.', true);
      }
    });
    listEl.appendChild(row);
  });
}

// ============================================================================
// EDIT USER MODAL
// ============================================================================
function renderPresetBadgeSelectOptions(): void {
  const sel = getEl<HTMLSelectElement>('edit-preset-badge');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = '<option value="">-- Chọn danh hiệu có sẵn --</option>';

  const seen = new Set<string>();
  state.customBadges.forEach(b => {
    const key = b.label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      const opt = document.createElement('option');
      opt.value = b.label;
      opt.textContent = `[Cloud] ${b.label}`;
      opt.dataset.icon = b.icon;
      opt.dataset.color = b.color;
      if (b.gradientFrom) opt.dataset.gradientFrom = b.gradientFrom;
      if (b.gradientTo) opt.dataset.gradientTo = b.gradientTo;
      if (b.imageUrl) opt.dataset.imageUrl = b.imageUrl;
      sel.appendChild(opt);
    }
  });

  PRESET_BADGE_TEMPLATES.forEach(tpl => {
    const key = tpl.label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      const opt = document.createElement('option');
      opt.value = tpl.label;
      opt.textContent = tpl.label;
      opt.dataset.icon = tpl.icon;
      opt.dataset.color = tpl.color;
      if (tpl.gradientFrom) opt.dataset.gradientFrom = tpl.gradientFrom;
      if (tpl.gradientTo) opt.dataset.gradientTo = tpl.gradientTo;
      sel.appendChild(opt);
    }
  });
  sel.value = prev;
}

function renderQuickCloudBadgesForUser(): void {
  const wrap = getEl('edit-cloud-badges-quick');
  if (!wrap) return;
  wrap.innerHTML = '';

  const items: Array<{ label: string; icon: string; color: string; gradientFrom?: string; gradientTo?: string; imageUrl?: string }> = [
    ...state.customBadges,
    ...PRESET_BADGE_TEMPLATES.filter(t => !state.customBadges.some(c => c.label.toLowerCase() === t.label.toLowerCase())).slice(0, 6)
  ];

  items.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-cloud-badge-btn';
    btn.innerHTML = `${getBadgeVisualHtml(item, 16)}<span>+ ${escapeHtml(item.label)}</span>`;
    btn.addEventListener('click', () => {
      if (!state.tempBadges.some(b => b.label.toLowerCase() === item.label.toLowerCase())) {
        state.tempBadges.push({
          icon: item.icon,
          label: item.label,
          color: item.color,
          ...(item.color === 'gradient' ? {
            gradientFrom: sanitizeHexColor(item.gradientFrom, DEFAULT_GRADIENT_FROM),
            gradientTo: sanitizeHexColor(item.gradientTo, DEFAULT_GRADIENT_TO)
          } : {}),
          ...(item.imageUrl ? { imageUrl: item.imageUrl } : {})
        });
        renderEditBadgeChips();
        showToast(`Đã gắn "${item.label}"!`);
      } else {
        showToast('Thành viên đã có danh hiệu này.');
      }
    });
    wrap.appendChild(btn);
  });
}

function syncEditUserBadgeGradRow(): void {
  const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('edit-badge-color')?.value, 'gray');
  getEl('edit-badge-grad-row')?.classList.toggle('hidden', color !== 'gradient');
}

function renderEditUserBadgeImagePreview(): void {
  const prev = getEl('edit-badge-img-preview');
  const clearBtn = getEl('btn-clear-edit-badge-img');
  const hasImg = Boolean(state.userBadgeImageUrl);
  clearBtn?.classList.toggle('hidden', !hasImg);
  if (!prev) return;
  if (!hasImg) {
    prev.classList.add('hidden');
    prev.innerHTML = '';
  } else {
    prev.classList.remove('hidden');
    prev.innerHTML = `${getBadgeVisualHtml({ icon: 'star', color: 'gray', imageUrl: state.userBadgeImageUrl, label: 'Ảnh' }, 20)}<span>Ảnh đã tải</span>`;
  }
}

function resetUserBadgeChipEditor(): void {
  state.editingBadgeChipIdx = null;
  state.userBadgeImageUrl = '';
  state.selectedEmblemKey = 'star';
  const titleEl = getEl('edit-badge-editor-title');
  const customInp = getEl<HTMLInputElement>('edit-custom-badge');
  const presetSel = getEl<HTMLSelectElement>('edit-preset-badge');
  const colSel = getEl<HTMLSelectElement>('edit-badge-color');
  const gFromInp = getEl<HTMLInputElement>('edit-badge-grad-from');
  const gToInp = getEl<HTMLInputElement>('edit-badge-grad-to');
  const addBtn = getEl('btn-add-badge');
  const cancelBtn = getEl('btn-cancel-badge-chip-edit');
  if (titleEl) titleEl.textContent = 'Thêm hoặc chỉnh sửa danh hiệu';
  if (customInp) customInp.value = '';
  if (presetSel) presetSel.value = '';
  if (colSel) colSel.value = 'gray';
  if (gFromInp) gFromInp.value = DEFAULT_GRADIENT_FROM;
  if (gToInp) gToInp.value = DEFAULT_GRADIENT_TO;
  if (addBtn) addBtn.textContent = '+ Thêm';
  cancelBtn?.classList.add('hidden');
  syncEditUserBadgeGradRow();
  renderEditUserBadgeImagePreview();
  renderEmblemPicker();
}

function renderEmblemPicker(): void {
  const picker = getEl('edit-emblem-picker');
  const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('edit-badge-color')?.value, 'gray');
  const gradientFrom = sanitizeHexColor(getEl<HTMLInputElement>('edit-badge-grad-from')?.value, DEFAULT_GRADIENT_FROM);
  const gradientTo = sanitizeHexColor(getEl<HTMLInputElement>('edit-badge-grad-to')?.value, DEFAULT_GRADIENT_TO);
  if (!picker) return;
  picker.innerHTML = '';

  CUSTOM_BADGE_CATALOG.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `emblem-pick-btn ${state.selectedEmblemKey === item.key && !state.userBadgeImageUrl ? 'active' : ''}`;
    btn.title = item.name;
    btn.innerHTML = getBadgeEmblemSvg(item.key, color, 24, gradientFrom, gradientTo);
    btn.addEventListener('click', () => {
      state.selectedEmblemKey = item.key;
      state.userBadgeImageUrl = '';
      renderEditUserBadgeImagePreview();
      renderEmblemPicker();
    });
    picker.appendChild(btn);
  });
}

function renderEditBadgeChips(): void {
  const wrap = getEl('edit-badges-chips');
  if (!wrap) return;
  wrap.innerHTML = '';

  if (state.tempBadges.length === 0) {
    wrap.innerHTML = '<span style="font-size: 0.76rem; color: var(--text-muted);">(Chưa có danh hiệu)</span>';
    return;
  }

  state.tempBadges.forEach((b, idx) => {
    const chip = document.createElement('span');
    chip.className = 'admin-badge-chip';
    chip.innerHTML = `
      ${getBadgeVisualHtml(b, 18)}
      <span>${escapeHtml(b.label)}</span>
      <button type="button" class="btn-edit-chip" data-chip-act="edit" title="Đổi tên / ảnh danh hiệu">✎</button>
      <button type="button" class="btn-remove-chip" data-chip-act="remove" title="Gỡ danh hiệu">×</button>
    `;
    chip.querySelector('[data-chip-act="edit"]')?.addEventListener('click', () => {
      state.editingBadgeChipIdx = idx;
      state.selectedEmblemKey = b.icon || 'star';
      state.userBadgeImageUrl = sanitizeDataImageUrl(b.imageUrl, 120000);
      const titleEl = getEl('edit-badge-editor-title');
      const customInp = getEl<HTMLInputElement>('edit-custom-badge');
      const colSel = getEl<HTMLSelectElement>('edit-badge-color');
      const gFromInp = getEl<HTMLInputElement>('edit-badge-grad-from');
      const gToInp = getEl<HTMLInputElement>('edit-badge-grad-to');
      const addBtn = getEl('btn-add-badge');
      const cancelBtn = getEl('btn-cancel-badge-chip-edit');
      if (titleEl) titleEl.textContent = `Đang sửa danh hiệu: ${b.label}`;
      if (customInp) customInp.value = b.label;
      if (colSel) colSel.value = sanitizeBadgeColor(b.color, 'gray');
      if (gFromInp) gFromInp.value = sanitizeHexColor(b.gradientFrom, DEFAULT_GRADIENT_FROM);
      if (gToInp) gToInp.value = sanitizeHexColor(b.gradientTo, DEFAULT_GRADIENT_TO);
      if (addBtn) addBtn.textContent = 'Cập nhật';
      cancelBtn?.classList.remove('hidden');
      syncEditUserBadgeGradRow();
      renderEditUserBadgeImagePreview();
      renderEmblemPicker();
      customInp?.focus();
    });
    chip.querySelector('[data-chip-act="remove"]')?.addEventListener('click', () => {
      const removed = state.tempBadges.splice(idx, 1)[0];
      if (removed?.autoKey && !state.tempSuppressedAuto.includes(removed.autoKey)) {
        state.tempSuppressedAuto.push(removed.autoKey);
      }
      if (state.editingBadgeChipIdx === idx) resetUserBadgeChipEditor();
      renderEditBadgeChips();
    });
    wrap.appendChild(chip);
  });
}

function openEditUserModal(uid: string): void {
  const user = state.users.find(u => u.uid === uid);
  if (!user) return;

  const sorted = [...state.users].sort((a, b) => (Number(b.pointsMonth) || 0) - (Number(a.pointsMonth) || 0));
  const isTop1 = sorted[0]?.uid === user.uid;
  const postsCount = state.threads.filter(t => t.authorUid === user.uid || t.authorId === user.uid).length;

  state.editingUserId = uid;
  state.tempSuppressedAuto = [...(user.suppressedAutoBadges || [])];
  state.tempBadges = getUserBadges(user, isTop1, { postsCount, favoritesCount: 0 }, state.systemOverrides).map(b => ({ ...b }));

  const nameInput = getEl<HTMLInputElement>('edit-user-name');
  const mInput = getEl<HTMLInputElement>('edit-points-month');
  const aInput = getEl<HTMLInputElement>('edit-points-all');
  const wInput = getEl<HTMLInputElement>('edit-words-added');
  const roleSelect = getEl<HTMLSelectElement>('edit-user-role');

  if (nameInput) nameInput.value = user.name;
  if (mInput) mInput.value = String(user.pointsMonth || 0);
  if (aInput) aInput.value = String(user.pointsAll || 0);
  if (wInput) wInput.value = String(user.wordsAdded || 0);
  if (roleSelect) roleSelect.value = user.role;

  resetUserBadgeChipEditor();
  renderPresetBadgeSelectOptions();
  renderQuickCloudBadgesForUser();
  renderEditBadgeChips();
  getEl('admin-edit-user-modal')?.classList.remove('hidden');
}

function closeEditUserModal(): void {
  state.editingUserId = null;
  resetUserBadgeChipEditor();
  getEl('admin-edit-user-modal')?.classList.add('hidden');
}

function openEditWordModal(word: CustomWord): void {
  state.editingWordId = word.id;
  const vi = getEl<HTMLInputElement>('edit-word-vi');
  const jrai = getEl<HTMLInputElement>('edit-word-jrai');
  const type = getEl<HTMLInputElement>('edit-word-type');
  const exVi = getEl<HTMLInputElement>('edit-word-ex-vi');
  const exJrai = getEl<HTMLInputElement>('edit-word-ex-jrai');

  if (vi) vi.value = word.tiengViet;
  if (jrai) jrai.value = word.tiengJrai;
  if (type) type.value = word.loaiTu;
  if (exVi) exVi.value = word.viDuViet || '';
  if (exJrai) exJrai.value = word.viDuJrai || '';
  getEl('admin-edit-word-modal')?.classList.remove('hidden');
}

function closeEditWordModal(): void {
  state.editingWordId = null;
  getEl('admin-edit-word-modal')?.classList.add('hidden');
}

// ============================================================================
// REALTIME SUBSCRIPTIONS & AUTH LIFECYCLE
// ============================================================================
function syncBulkGradRow(): void {
  const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('bulk-badge-color')?.value, 'gray');
  getEl('bulk-badge-grad-row')?.classList.toggle('hidden', color !== 'gradient');
}

function renderBulkImgPreview(): void {
  const prev = getEl('bulk-badge-img-preview');
  const clearBtn = getEl('btn-clear-bulk-badge-img');
  const hasImg = Boolean(state.bulkImageUrl);
  clearBtn?.classList.toggle('hidden', !hasImg);
  if (!prev) return;
  if (!hasImg) {
    prev.classList.add('hidden');
    prev.innerHTML = '';
  } else {
    prev.classList.remove('hidden');
    prev.innerHTML = `${getBadgeVisualHtml({ icon: 'star', color: 'gray', imageUrl: state.bulkImageUrl, label: 'Ảnh' }, 20)}<span>Ảnh đã tải</span>`;
  }
}

function renderBulkEmblemPicker(): void {
  const picker = getEl('bulk-emblem-picker');
  const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('bulk-badge-color')?.value, 'gray');
  const gradientFrom = sanitizeHexColor(getEl<HTMLInputElement>('bulk-badge-grad-from')?.value, DEFAULT_GRADIENT_FROM);
  const gradientTo = sanitizeHexColor(getEl<HTMLInputElement>('bulk-badge-grad-to')?.value, DEFAULT_GRADIENT_TO);
  if (!picker) return;
  picker.innerHTML = '';

  CUSTOM_BADGE_CATALOG.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `emblem-pick-btn ${state.bulkSelectedEmblem === item.key && !state.bulkImageUrl ? 'active' : ''}`;
    btn.title = item.name;
    btn.innerHTML = getBadgeEmblemSvg(item.key, color, 22, gradientFrom, gradientTo);
    btn.addEventListener('click', () => {
      state.bulkSelectedEmblem = item.key;
      state.bulkImageUrl = '';
      renderBulkImgPreview();
      renderBulkEmblemPicker();
    });
    picker.appendChild(btn);
  });
}

function renderBulkQuickCloudBadges(): void {
  const wrap = getEl('bulk-cloud-badges-quick');
  if (!wrap) return;
  wrap.innerHTML = '';

  const items: Array<{ label: string; icon: string; color: string; gradientFrom?: string; gradientTo?: string; imageUrl?: string }> = [
    ...state.customBadges,
    ...PRESET_BADGE_TEMPLATES.filter(t => !state.customBadges.some(c => c.label.toLowerCase() === t.label.toLowerCase())).slice(0, 6)
  ];

  items.forEach(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-cloud-badge-btn';
    btn.innerHTML = `${getBadgeVisualHtml(item, 16)}<span>${escapeHtml(item.label)}</span>`;
    btn.addEventListener('click', () => {
      const inp = getEl<HTMLInputElement>('bulk-custom-badge');
      const colSel = getEl<HTMLSelectElement>('bulk-badge-color');
      const gFromInp = getEl<HTMLInputElement>('bulk-badge-grad-from');
      const gToInp = getEl<HTMLInputElement>('bulk-badge-grad-to');
      if (inp) inp.value = item.label;
      if (colSel) colSel.value = sanitizeBadgeColor(item.color, 'gray');
      if (gFromInp) gFromInp.value = sanitizeHexColor(item.gradientFrom, DEFAULT_GRADIENT_FROM);
      if (gToInp) gToInp.value = sanitizeHexColor(item.gradientTo, DEFAULT_GRADIENT_TO);
      state.bulkSelectedEmblem = item.icon || 'star';
      state.bulkImageUrl = sanitizeDataImageUrl(item.imageUrl, 120000);
      syncBulkGradRow();
      renderBulkImgPreview();
      renderBulkEmblemPicker();
    });
    wrap.appendChild(btn);
  });
}

function renderBulkPresetOptions(): void {
  const sel = getEl<HTMLSelectElement>('bulk-preset-badge');
  if (!sel) return;
  const prev = sel.value;
  sel.innerHTML = '<option value="">-- Chọn danh hiệu có sẵn --</option>';

  const seen = new Set<string>();
  state.customBadges.forEach(b => {
    const key = b.label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      const opt = document.createElement('option');
      opt.value = b.label;
      opt.textContent = `[Cloud] ${b.label}`;
      opt.dataset.icon = b.icon;
      opt.dataset.color = b.color;
      if (b.gradientFrom) opt.dataset.gradientFrom = b.gradientFrom;
      if (b.gradientTo) opt.dataset.gradientTo = b.gradientTo;
      if (b.imageUrl) opt.dataset.imageUrl = b.imageUrl;
      sel.appendChild(opt);
    }
  });

  PRESET_BADGE_TEMPLATES.forEach(tpl => {
    const key = tpl.label.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      const opt = document.createElement('option');
      opt.value = tpl.label;
      opt.textContent = tpl.label;
      opt.dataset.icon = tpl.icon;
      opt.dataset.color = tpl.color;
      if (tpl.gradientFrom) opt.dataset.gradientFrom = tpl.gradientFrom;
      if (tpl.gradientTo) opt.dataset.gradientTo = tpl.gradientTo;
      sel.appendChild(opt);
    }
  });
  sel.value = prev;
}

function renderBulkRemoveBadgeOptions(selectedUsers: AppUser[]): void {
  const sel = getEl<HTMLSelectElement>('bulk-remove-badge-select');
  if (!sel) return;
  sel.innerHTML = '<option value="">-- Chọn danh hiệu hiện có --</option>';

  const labelsMap = new Map<string, string>();
  selectedUsers.forEach(u => {
    const sorted = [...state.users].sort((a, b) => (Number(b.pointsMonth) || 0) - (Number(a.pointsMonth) || 0));
    const isTop1 = sorted[0]?.uid === u.uid;
    const postsCount = state.threads.filter(t => t.authorUid === u.uid || t.authorId === u.uid).length;
    getUserBadges(u, isTop1, { postsCount, favoritesCount: 0 }, state.systemOverrides).forEach(b => {
      const k = b.label.toLowerCase();
      if (!labelsMap.has(k)) labelsMap.set(k, b.label);
    });
  });

  labelsMap.forEach(lbl => {
    const opt = document.createElement('option');
    opt.value = lbl;
    opt.textContent = lbl;
    sel.appendChild(opt);
  });
}

function openBulkEditModal(): void {
  const selectedUsers = state.users.filter(u => state.selectedUserUids.has(u.uid));
  if (selectedUsers.length === 0) {
    showToast('Vui lòng chọn ít nhất 1 thành viên để chỉnh sửa hàng loạt.', true);
    return;
  }

  state.bulkSelectedEmblem = 'star';
  state.bulkImageUrl = '';

  const summary = getEl('bulk-edit-target-summary');
  if (summary) {
    const previewNames = selectedUsers.slice(0, 4).map(u => u.name).join(', ');
    const more = selectedUsers.length > 4 ? ` và +${selectedUsers.length - 4} người khác` : '';
    summary.textContent = `Đang áp dụng cho ${selectedUsers.length} thành viên: ${previewNames}${more}.`;
  }

  const addCb = getEl<HTMLInputElement>('bulk-enable-add-badge');
  const remCb = getEl<HTMLInputElement>('bulk-enable-remove-badge');
  const ptsCb = getEl<HTMLInputElement>('bulk-enable-points');
  const roleCb = getEl<HTMLInputElement>('bulk-enable-role');
  if (addCb) addCb.checked = true;
  if (remCb) remCb.checked = false;
  if (ptsCb) ptsCb.checked = false;
  if (roleCb) roleCb.checked = false;
  getEl('bulk-add-badge-fields')?.classList.remove('hidden');
  getEl('bulk-remove-badge-fields')?.classList.add('hidden');
  getEl('bulk-points-fields')?.classList.add('hidden');
  getEl('bulk-role-fields')?.classList.add('hidden');

  const customInp = getEl<HTMLInputElement>('bulk-custom-badge');
  const presetSel = getEl<HTMLSelectElement>('bulk-preset-badge');
  const colSel = getEl<HTMLSelectElement>('bulk-badge-color');
  const gFromInp = getEl<HTMLInputElement>('bulk-badge-grad-from');
  const gToInp = getEl<HTMLInputElement>('bulk-badge-grad-to');
  const remInp = getEl<HTMLInputElement>('bulk-remove-badge-input');
  const dMonth = getEl<HTMLInputElement>('bulk-delta-month');
  const dAll = getEl<HTMLInputElement>('bulk-delta-all');

  if (customInp) customInp.value = '';
  if (presetSel) presetSel.value = '';
  if (colSel) colSel.value = 'gray';
  if (gFromInp) gFromInp.value = DEFAULT_GRADIENT_FROM;
  if (gToInp) gToInp.value = DEFAULT_GRADIENT_TO;
  if (remInp) remInp.value = '';
  if (dMonth) dMonth.value = '0';
  if (dAll) dAll.value = '0';

  syncBulkGradRow();
  renderBulkImgPreview();
  renderBulkQuickCloudBadges();
  renderBulkPresetOptions();
  renderBulkEmblemPicker();
  renderBulkRemoveBadgeOptions(selectedUsers);

  getEl('admin-bulk-edit-modal')?.classList.remove('hidden');
}

function closeBulkEditModal(): void {
  getEl('admin-bulk-edit-modal')?.classList.add('hidden');
}

function clearSubscriptions(): void {
  state.unsubs.forEach(u => u());
  state.unsubs = [];
}

function startAdminSubscriptions(): void {
  clearSubscriptions();
  state.unsubs.push(
    subscribeUsers(users => {
      state.users = users;
      const validSet = new Set(users.map(u => u.uid));
      state.selectedUserUids.forEach(uid => {
        if (!validSet.has(uid)) state.selectedUserUids.delete(uid);
      });
      renderKpis();
      renderAdminUsersList();
      renderAdminThreadsList();
    }),
    subscribeCustomBadges(badges => {
      state.customBadges = badges;
      renderCustomBadgesLibrary();
      renderPresetBadgeSelectOptions();
      renderQuickCloudBadgesForUser();
      renderBulkPresetOptions();
      renderBulkQuickCloudBadges();
    }),
    subscribeSystemBadges(overrides => {
      state.systemOverrides = overrides;
      renderAdminUsersList();
      renderPresetBadgesGrid();
    }),
    subscribeCustomWords(words => {
      state.customWords = words;
      renderKpis();
      renderAdminWordsList();
    }),
    subscribeThreads(threads => {
      state.threads = threads;
      renderKpis();
      renderAdminThreadsList();
    }),
    subscribeStickers(stickers => {
      state.stickers = stickers;
      renderAdminStickersList();
    }),
    subscribeGlobalAppAppearance(config => {
      const nextFont = sanitizeGlobalAppFont(config.globalFont);
      const changed = state.liveGlobalFont !== nextFont;
      state.liveGlobalFont = nextFont;
      if (changed || state.draftGlobalFont === 'be_vietnam_pro') {
        state.draftGlobalFont = nextFont;
      }
      renderGlobalFontManager();
    })
  );
}

function renderGlobalFontManager(): void {
  const liveCfg = getGlobalAppFontConfig(state.liveGlobalFont);
  const draftCfg = getGlobalAppFontConfig(state.draftGlobalFont);

  const pill = getEl('admin-active-font-pill');
  if (pill) pill.textContent = `Đang áp dụng: ${liveCfg.label}`;

  const previewBox = getEl('admin-font-live-preview');
  if (previewBox) {
    previewBox.style.fontFamily = draftCfg.fontFamily;
    const titleEl = previewBox.querySelector<HTMLElement>('.afp-sample-title');
    if (titleEl) titleEl.style.fontFamily = draftCfg.headingFamily;
  }
  const pName = getEl('admin-font-preview-name');
  if (pName) pName.textContent = draftCfg.label;
  const pNote = getEl('admin-font-preview-note');
  if (pNote) pNote.textContent = draftCfg.note;

  const grid = getEl('admin-global-fonts-grid');
  if (!grid) return;

  const q = (getEl<HTMLInputElement>('admin-font-search')?.value || '').trim().toLowerCase();
  const filtered = GLOBAL_APP_FONTS.filter(f => {
    const matchCat = state.fontCatFilter === 'all' || f.category === state.fontCatFilter;
    const matchQ = !q || f.label.toLowerCase().includes(q) || f.note.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  grid.innerHTML = '';
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-inline">Không tìm thấy font chữ phù hợp.</div>';
    return;
  }

  filtered.forEach(fontOpt => {
    const card = document.createElement('button');
    card.type = 'button';
    const isSelected = state.draftGlobalFont === fontOpt.key;
    const isLive = state.liveGlobalFont === fontOpt.key;
    card.className = `admin-font-card ${isSelected ? 'is-selected' : ''}`;
    card.innerHTML = `
      <div class="admin-font-card-head">
        <span class="admin-font-card-name">${escapeHtml(fontOpt.label)}</span>
        ${isLive ? '<span class="admin-font-live-tag">Đang dùng</span>' : ''}
      </div>
      <div class="admin-font-card-sample" style="font-family: ${fontOpt.fontFamily};">Kơdơ̆ · Xin chào JraiFast</div>
      <div class="admin-font-card-note">${escapeHtml(fontOpt.note)}</div>
    `;
    card.addEventListener('click', () => {
      state.draftGlobalFont = fontOpt.key;
      renderGlobalFontManager();
    });
    grid.appendChild(card);
  });
}

function initTabs(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-admin-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-admin-tab');
      if (!target) return;
      document.querySelectorAll('[data-admin-tab]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.admin-tab-panel').forEach(p => {
        p.classList.toggle('active', p.id === target);
      });
    });
  });
}

function bindEvents(): void {
  getEl('btn-admin-google-login')?.addEventListener('click', async () => {
    const deniedBox = getEl('gate-denied-box');
    deniedBox?.classList.add('hidden');
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      const msg = formatGoogleAuthError(err);
      if (deniedBox) {
        deniedBox.textContent = msg;
        deniedBox.classList.remove('hidden');
      }
      showToast(msg, true);
    }
  });

  const handleSignOut = async () => {
    await signOutFirebase();
    clearSubscriptions();
    showToast('Đã đăng xuất khỏi Cổng Quản Trị.');
  };
  getEl('btn-admin-logout')?.addEventListener('click', handleSignOut);
  getEl('btn-gate-switch-account')?.addEventListener('click', async () => {
    const deniedBox = getEl('gate-denied-box');
    await signOutFirebase();
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = formatGoogleAuthError(err);
      if (deniedBox) {
        deniedBox.textContent = msg;
        deniedBox.classList.remove('hidden');
      }
      showToast(msg, true);
    }
  });

  // Migration & Backup
  getEl('btn-rescan-local')?.addEventListener('click', () => {
    scanLocalStorageCounts();
    showToast('Đã quét lại dữ liệu cục bộ.');
  });
  getEl('btn-migrate-local-now')?.addEventListener('click', handleMigrateLocalNow);
  getEl('admin-import-json-file')?.addEventListener('change', handleImportJsonFile);
  getEl('btn-export-cloud-json')?.addEventListener('click', handleExportCloudJson);

  // Leaderboard & Users
  getEl('admin-lb-month')?.addEventListener('click', () => {
    state.lbPeriod = 'month';
    getEl('admin-lb-month')?.classList.add('active');
    getEl('admin-lb-all')?.classList.remove('active');
    renderAdminUsersList();
  });
  getEl('admin-lb-all')?.addEventListener('click', () => {
    state.lbPeriod = 'all';
    getEl('admin-lb-all')?.classList.add('active');
    getEl('admin-lb-month')?.classList.remove('active');
    renderAdminUsersList();
  });
  getEl('admin-user-search')?.addEventListener('input', renderAdminUsersList);
  getEl<HTMLInputElement>('admin-select-all-users')?.addEventListener('change', e => {
    const checked = (e.target as HTMLInputElement).checked;
    const { filtered } = getSortedAndFilteredUsers();
    filtered.forEach(u => {
      if (checked) state.selectedUserUids.add(u.uid);
      else state.selectedUserUids.delete(u.uid);
    });
    renderAdminUsersList();
  });
  getEl('btn-admin-clear-selection')?.addEventListener('click', () => {
    state.selectedUserUids.clear();
    renderAdminUsersList();
  });
  getEl('btn-open-bulk-edit')?.addEventListener('click', openBulkEditModal);
  getEl('btn-close-bulk-edit')?.addEventListener('click', closeBulkEditModal);
  getEl('btn-cancel-bulk-edit')?.addEventListener('click', closeBulkEditModal);
  getEl('admin-bulk-edit-modal')?.addEventListener('click', e => {
    if (e.target === getEl('admin-bulk-edit-modal')) closeBulkEditModal();
  });

  getEl<HTMLInputElement>('bulk-enable-add-badge')?.addEventListener('change', e => {
    getEl('bulk-add-badge-fields')?.classList.toggle('hidden', !(e.target as HTMLInputElement).checked);
  });
  getEl<HTMLInputElement>('bulk-enable-remove-badge')?.addEventListener('change', e => {
    getEl('bulk-remove-badge-fields')?.classList.toggle('hidden', !(e.target as HTMLInputElement).checked);
  });
  getEl<HTMLInputElement>('bulk-enable-points')?.addEventListener('change', e => {
    getEl('bulk-points-fields')?.classList.toggle('hidden', !(e.target as HTMLInputElement).checked);
  });
  getEl<HTMLInputElement>('bulk-enable-role')?.addEventListener('change', e => {
    getEl('bulk-role-fields')?.classList.toggle('hidden', !(e.target as HTMLInputElement).checked);
  });
  getEl('bulk-badge-color')?.addEventListener('change', () => {
    syncBulkGradRow();
    renderBulkEmblemPicker();
  });
  getEl('bulk-badge-grad-from')?.addEventListener('input', renderBulkEmblemPicker);
  getEl('bulk-badge-grad-to')?.addEventListener('input', renderBulkEmblemPicker);
  getEl<HTMLSelectElement>('bulk-preset-badge')?.addEventListener('change', e => {
    const sel = e.target as HTMLSelectElement;
    const opt = sel.selectedOptions?.[0];
    if (!opt || !opt.value) return;
    const customInp = getEl<HTMLInputElement>('bulk-custom-badge');
    if (customInp && !customInp.value.trim()) customInp.value = opt.value;
    if (opt.dataset.icon) state.bulkSelectedEmblem = opt.dataset.icon;
    if (opt.dataset.color) {
      const colSel = getEl<HTMLSelectElement>('bulk-badge-color');
      if (colSel) colSel.value = sanitizeBadgeColor(opt.dataset.color, 'gray');
    }
    if (opt.dataset.gradientFrom) {
      const gFromInp = getEl<HTMLInputElement>('bulk-badge-grad-from');
      if (gFromInp) gFromInp.value = sanitizeHexColor(opt.dataset.gradientFrom, DEFAULT_GRADIENT_FROM);
    }
    if (opt.dataset.gradientTo) {
      const gToInp = getEl<HTMLInputElement>('bulk-badge-grad-to');
      if (gToInp) gToInp.value = sanitizeHexColor(opt.dataset.gradientTo, DEFAULT_GRADIENT_TO);
    }
    state.bulkImageUrl = opt.dataset.imageUrl || '';
    syncBulkGradRow();
    renderBulkImgPreview();
    renderBulkEmblemPicker();
  });
  getEl<HTMLInputElement>('bulk-badge-image-file')?.addEventListener('change', async e => {
    const inp = e.target as HTMLInputElement;
    const file = inp.files?.[0];
    if (!file) return;
    try {
      state.bulkImageUrl = await compressImageFileToDataUrl(file, 64, 0.85);
      renderBulkImgPreview();
      renderBulkEmblemPicker();
      showToast('Đã tải ảnh huy hiệu!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xử lý ảnh.', true);
    } finally {
      inp.value = '';
    }
  });
  getEl('btn-clear-bulk-badge-img')?.addEventListener('click', () => {
    state.bulkImageUrl = '';
    renderBulkImgPreview();
    renderBulkEmblemPicker();
  });
  getEl<HTMLSelectElement>('bulk-remove-badge-select')?.addEventListener('change', e => {
    const val = (e.target as HTMLSelectElement).value;
    const inp = getEl<HTMLInputElement>('bulk-remove-badge-input');
    if (inp && val) inp.value = val;
  });
  getEl<HTMLFormElement>('form-bulk-edit')?.addEventListener('submit', async e => {
    e.preventDefault();
    const selectedUsers = state.users.filter(u => state.selectedUserUids.has(u.uid));
    if (selectedUsers.length === 0) {
      showToast('Không có thành viên nào được chọn.', true);
      return;
    }

    const enableAdd = Boolean(getEl<HTMLInputElement>('bulk-enable-add-badge')?.checked);
    const enableRemove = Boolean(getEl<HTMLInputElement>('bulk-enable-remove-badge')?.checked);
    const enablePoints = Boolean(getEl<HTMLInputElement>('bulk-enable-points')?.checked);
    const enableRole = Boolean(getEl<HTMLInputElement>('bulk-enable-role')?.checked);

    let addBadge: BadgeObj | null = null;
    if (enableAdd) {
      const customLabel = getEl<HTMLInputElement>('bulk-custom-badge')?.value.trim() || '';
      const presetLabel = getEl<HTMLSelectElement>('bulk-preset-badge')?.value.trim() || '';
      const label = (customLabel || presetLabel).slice(0, 40);
      if (!label) {
        showToast('Vui lòng nhập hoặc chọn tên huy hiệu muốn thêm.', true);
        return;
      }
      const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('bulk-badge-color')?.value, 'gray');
      const gradientFrom = sanitizeHexColor(getEl<HTMLInputElement>('bulk-badge-grad-from')?.value, DEFAULT_GRADIENT_FROM);
      const gradientTo = sanitizeHexColor(getEl<HTMLInputElement>('bulk-badge-grad-to')?.value, DEFAULT_GRADIENT_TO);
      addBadge = {
        icon: state.bulkSelectedEmblem,
        label,
        color,
        ...(color === 'gradient' ? { gradientFrom, gradientTo } : {}),
        ...(state.bulkImageUrl ? { imageUrl: state.bulkImageUrl } : {})
      };
    }

    const removeBadgeLabel = enableRemove
      ? (getEl<HTMLInputElement>('bulk-remove-badge-input')?.value.trim() ||
         getEl<HTMLSelectElement>('bulk-remove-badge-select')?.value.trim() ||
         '')
      : '';
    if (enableRemove && !removeBadgeLabel) {
      showToast('Vui lòng chọn hoặc nhập tên huy hiệu cần gỡ.', true);
      return;
    }

    const deltaPointsMonth = enablePoints ? (parseInt(getEl<HTMLInputElement>('bulk-delta-month')?.value || '0', 10) || 0) : 0;
    const deltaPointsAll = enablePoints ? (parseInt(getEl<HTMLInputElement>('bulk-delta-all')?.value || '0', 10) || 0) : 0;
    const roleVal = enableRole
      ? (getEl<HTMLSelectElement>('bulk-user-role')?.value === 'admin' ? 'admin' : 'user')
      : null;

    if (!addBadge && !removeBadgeLabel && deltaPointsMonth === 0 && deltaPointsAll === 0 && !roleVal) {
      showToast('Vui lòng bật và điền ít nhất một thao tác cần áp dụng.', true);
      return;
    }

    const submitBtn = getEl<HTMLButtonElement>('btn-submit-bulk-edit');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang cập nhật...';
    }
    try {
      const res = await adminBulkUpdateUsersInCloud(
        selectedUsers,
        {
          addBadge,
          removeBadgeLabel,
          deltaPointsMonth,
          deltaPointsAll,
          role: roleVal
        },
        state.currentAdminUid
      );
      closeBulkEditModal();
      state.selectedUserUids.clear();
      renderAdminUsersList();
      showToast(`Đã cập nhật hàng loạt cho ${res.updatedCount} thành viên!`);
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật hàng loạt. Vui lòng thử lại.', true);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Áp dụng hàng loạt';
      }
    }
  });

  getEl('btn-admin-reset-month')?.addEventListener('click', async () => {
    if (!confirm('Đặt lại điểm tháng của toàn bộ thành viên về 0? (Điểm vĩnh viễn được giữ nguyên)')) return;
    try {
      await adminResetMonthlyPointsInCloud(state.users);
      showToast('Đã đặt lại điểm tháng về 0.');
    } catch (err) {
      console.error(err);
      showToast('Không thể đặt lại điểm tháng.', true);
    }
  });

  // Words & Threads filters
  getEl('admin-word-search')?.addEventListener('input', renderAdminWordsList);
  document.querySelectorAll<HTMLButtonElement>('#admin-words-filter-bar [data-word-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextStatus = btn.getAttribute('data-word-status') as AdminState['wordStatusFilter'] | null;
      if (!nextStatus) return;
      state.wordStatusFilter = nextStatus;
      document.querySelectorAll('#admin-words-filter-bar [data-word-status]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAdminWordsList();
    });
  });
  getEl('btn-admin-delete-rejected')?.addEventListener('click', async () => {
    const rejected = state.customWords.filter(w => w.status === 'rejected');
    if (rejected.length === 0) {
      showToast('Không có từ nào đang bị từ chối.');
      return;
    }
    if (!confirm(`Xóa vĩnh viễn toàn bộ ${rejected.length} từ bị từ chối/spam?`)) return;
    try {
      for (const w of rejected) {
        await deleteWordInCloud(w.id, null);
      }
      showToast(`Đã xóa ${rejected.length} từ bị từ chối.`);
    } catch (err) {
      console.error(err);
      showToast('Có lỗi khi xóa danh sách từ bị từ chối.', true);
    }
  });
  getEl('admin-thread-search')?.addEventListener('input', renderAdminThreadsList);
  getEl('admin-thread-tag-filter')?.addEventListener('change', renderAdminThreadsList);
  document.querySelectorAll<HTMLButtonElement>('#admin-thread-status-filter [data-thread-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextStatus = btn.getAttribute('data-thread-status') as AdminState['threadStatusFilter'] | null;
      if (!nextStatus) return;
      state.threadStatusFilter = nextStatus;
      document.querySelectorAll('#admin-thread-status-filter [data-thread-status]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAdminThreadsList();
    });
  });

  // Stickers Tab Events
  renderAdminStickerPreview();
  getEl('admin-sticker-name')?.addEventListener('input', renderAdminStickerPreview);
  getEl<HTMLInputElement>('admin-sticker-file')?.addEventListener('change', async e => {
    const inp = e.target as HTMLInputElement;
    const file = inp.files?.[0];
    if (!file) return;
    try {
      state.adminStickerImageUrl = await compressStickerFileToDataUrl(file);
      renderAdminStickerPreview();
      showToast('Đã tải ảnh nhãn dán!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xử lý file nhãn dán.', true);
    } finally {
      inp.value = '';
    }
  });
  getEl<HTMLFormElement>('form-admin-sticker')?.addEventListener('submit', async e => {
    e.preventDefault();
    const name = getEl<HTMLInputElement>('admin-sticker-name')?.value.trim() || '';
    const category = getEl<HTMLSelectElement>('admin-sticker-category')?.value || 'noel';
    if (!name) {
      showToast('Vui lòng nhập tên nhãn dán.', true);
      return;
    }
    if (!state.adminStickerImageUrl) {
      showToast('Vui lòng chọn ảnh hoặc GIF cho nhãn dán.', true);
      return;
    }
    const adminUser = state.users.find(u => u.uid === state.currentAdminUid) || {
      uid: state.currentAdminUid || 'admin',
      name: state.currentAdminEmail || 'Admin',
      role: 'admin'
    } as AppUser;
    try {
      await submitStickerInCloud(adminUser, {
        name,
        category,
        imageUrl: state.adminStickerImageUrl
      });
      state.adminStickerImageUrl = '';
      getEl<HTMLFormElement>('form-admin-sticker')?.reset();
      renderAdminStickerPreview();
      showToast(`Đã tạo & xuất bản nhãn dán "${name}"!`);
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Không thể tạo nhãn dán.', true);
    }
  });
  getEl('admin-sticker-search')?.addEventListener('input', renderAdminStickersList);
  document.querySelectorAll<HTMLButtonElement>('#admin-stickers-filter-bar [data-sticker-status]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nextStatus = btn.getAttribute('data-sticker-status') as AdminState['stickerStatusFilter'] | null;
      if (!nextStatus) return;
      state.stickerStatusFilter = nextStatus;
      document.querySelectorAll('#admin-stickers-filter-bar [data-sticker-status]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAdminStickersList();
    });
  });

  // Global Web Font Tab Events
  renderGlobalFontManager();
  getEl('admin-font-search')?.addEventListener('input', renderGlobalFontManager);
  document.querySelectorAll<HTMLButtonElement>('#admin-font-category-bar [data-font-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-font-cat') as AdminState['fontCatFilter'] | null;
      if (!cat) return;
      state.fontCatFilter = cat;
      document.querySelectorAll('#admin-font-category-bar [data-font-cat]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGlobalFontManager();
    });
  });

  getEl('btn-admin-apply-global-font')?.addEventListener('click', async () => {
    if (!state.currentAdminUid) return;
    const applyBtn = getEl<HTMLButtonElement>('btn-admin-apply-global-font');
    if (applyBtn) {
      applyBtn.disabled = true;
      applyBtn.textContent = 'Đang đồng bộ...';
    }
    try {
      await saveGlobalAppFontInCloud(state.draftGlobalFont, state.currentAdminUid);
      state.liveGlobalFont = state.draftGlobalFont;
      renderGlobalFontManager();
      const cfg = getGlobalAppFontConfig(state.liveGlobalFont);
      showToast(`Đã đổi font toàn bộ ứng dụng sang "${cfg.label}" cho tất cả người dùng!`);
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật font toàn web lên Firebase.', true);
    } finally {
      if (applyBtn) {
        applyBtn.disabled = false;
        applyBtn.textContent = 'Áp dụng cho toàn bộ người dùng';
      }
    }
  });

  getEl('btn-admin-reset-global-font')?.addEventListener('click', async () => {
    if (!state.currentAdminUid) return;
    try {
      state.draftGlobalFont = 'be_vietnam_pro';
      await saveGlobalAppFontInCloud('be_vietnam_pro', state.currentAdminUid);
      state.liveGlobalFont = 'be_vietnam_pro';
      renderGlobalFontManager();
      showToast('Đã khôi phục font mặc định cho toàn bộ người dùng.');
    } catch (err) {
      console.error(err);
      showToast('Không thể khôi phục font mặc định.', true);
    }
  });

  // Badge Studio Events
  renderPresetBadgesGrid();
  getEl('btn-admin-reset-all-system-badges')?.addEventListener('click', async () => {
    const keys = Object.keys(state.systemOverrides);
    if (keys.length === 0) {
      showToast('Tất cả danh hiệu hệ thống đang ở trạng thái mặc định.');
      return;
    }
    if (!confirm(`Khôi phục toàn bộ ${keys.length} danh hiệu hệ thống đã chỉnh sửa về mặc định?`)) return;
    try {
      for (const k of keys) {
        await resetSystemBadgeOverrideInCloud(k);
      }
      if (state.studioEditingSystemKey) resetBadgeStudioForm();
      showToast('Đã khôi phục toàn bộ danh hiệu hệ thống về mặc định.');
    } catch (err) {
      console.error(err);
      showToast('Không thể khôi phục toàn bộ danh hiệu.', true);
    }
  });
  resetBadgeStudioForm();
  getEl('badge-lib-label')?.addEventListener('input', renderBadgeStudioPreview);
  getEl('badge-lib-color')?.addEventListener('change', () => {
    syncStudioGradRow();
    renderBadgeStudioEmblemPicker();
    renderBadgeStudioPreview();
  });
  getEl('badge-lib-grad-from')?.addEventListener('input', () => {
    renderBadgeStudioEmblemPicker();
    renderBadgeStudioPreview();
  });
  getEl('badge-lib-grad-to')?.addEventListener('input', () => {
    renderBadgeStudioEmblemPicker();
    renderBadgeStudioPreview();
  });
  getEl<HTMLInputElement>('badge-lib-image-file')?.addEventListener('change', async e => {
    const inp = e.target as HTMLInputElement;
    const file = inp.files?.[0];
    if (!file) return;
    try {
      state.studioImageUrl = await compressImageFileToDataUrl(file, 64, 0.85);
      renderBadgeStudioEmblemPicker();
      renderBadgeStudioPreview();
      showToast('Đã tải ảnh huy hiệu!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xử lý ảnh.', true);
    } finally {
      inp.value = '';
    }
  });
  getEl('btn-badge-lib-clear-img')?.addEventListener('click', () => {
    state.studioImageUrl = '';
    renderBadgeStudioEmblemPicker();
    renderBadgeStudioPreview();
  });
  getEl('btn-badge-lib-cancel')?.addEventListener('click', resetBadgeStudioForm);
  getEl<HTMLFormElement>('form-badge-studio')?.addEventListener('submit', async e => {
    e.preventDefault();
    const label = getEl<HTMLInputElement>('badge-lib-label')?.value.trim() || '';
    const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('badge-lib-color')?.value, 'gray');
    const gradientFrom = sanitizeHexColor(getEl<HTMLInputElement>('badge-lib-grad-from')?.value, DEFAULT_GRADIENT_FROM);
    const gradientTo = sanitizeHexColor(getEl<HTMLInputElement>('badge-lib-grad-to')?.value, DEFAULT_GRADIENT_TO);
    if (!label) {
      showToast('Vui lòng nhập tên huy hiệu.', true);
      return;
    }
    try {
      if (state.studioEditingSystemKey) {
        await saveSystemBadgeOverrideInCloud(
          state.studioEditingSystemKey,
          state.currentAdminUid || 'admin',
          {
            label,
            icon: state.studioSelectedEmblem,
            color,
            ...(color === 'gradient' ? { gradientFrom, gradientTo } : {}),
            imageUrl: state.studioImageUrl
          }
        );
        showToast(`Đã cập nhật danh hiệu hệ thống "${label}"!`);
      } else if (state.studioEditingBadgeId) {
        await updateCustomBadgeInCloud(state.studioEditingBadgeId, {
          label,
          icon: state.studioSelectedEmblem,
          color,
          ...(color === 'gradient' ? { gradientFrom, gradientTo } : {}),
          imageUrl: state.studioImageUrl
        });
        showToast(`Đã cập nhật huy hiệu "${label}"!`);
      } else {
        await createCustomBadgeInCloud(state.currentAdminUid || 'admin', {
          label,
          icon: state.studioSelectedEmblem,
          color,
          ...(color === 'gradient' ? { gradientFrom, gradientTo } : {}),
          imageUrl: state.studioImageUrl
        });
        showToast(`Đã tạo huy hiệu "${label}" lên Cloud!`);
      }
      resetBadgeStudioForm();
    } catch (err) {
      console.error(err);
      showToast('Không thể lưu huy hiệu lên Firebase.', true);
    }
  });

  // Edit User Modal
  getEl('btn-close-edit-user')?.addEventListener('click', closeEditUserModal);
  getEl('btn-cancel-edit-user')?.addEventListener('click', closeEditUserModal);
  getEl('edit-badge-color')?.addEventListener('change', () => {
    syncEditUserBadgeGradRow();
    renderEmblemPicker();
  });
  getEl('edit-badge-grad-from')?.addEventListener('input', renderEmblemPicker);
  getEl('edit-badge-grad-to')?.addEventListener('input', renderEmblemPicker);
  getEl<HTMLSelectElement>('edit-preset-badge')?.addEventListener('change', e => {
    const sel = e.target as HTMLSelectElement;
    const opt = sel.selectedOptions?.[0];
    if (!opt || !opt.value) return;
    if (opt.dataset.icon) state.selectedEmblemKey = opt.dataset.icon;
    if (opt.dataset.color) {
      const colSel = getEl<HTMLSelectElement>('edit-badge-color');
      if (colSel) colSel.value = sanitizeBadgeColor(opt.dataset.color, 'gray');
    }
    if (opt.dataset.gradientFrom) {
      const gFromInp = getEl<HTMLInputElement>('edit-badge-grad-from');
      if (gFromInp) gFromInp.value = sanitizeHexColor(opt.dataset.gradientFrom, DEFAULT_GRADIENT_FROM);
    }
    if (opt.dataset.gradientTo) {
      const gToInp = getEl<HTMLInputElement>('edit-badge-grad-to');
      if (gToInp) gToInp.value = sanitizeHexColor(opt.dataset.gradientTo, DEFAULT_GRADIENT_TO);
    }
    state.userBadgeImageUrl = opt.dataset.imageUrl || '';
    syncEditUserBadgeGradRow();
    renderEditUserBadgeImagePreview();
    renderEmblemPicker();
  });
  getEl<HTMLInputElement>('edit-badge-image-file')?.addEventListener('change', async e => {
    const inp = e.target as HTMLInputElement;
    const file = inp.files?.[0];
    if (!file) return;
    try {
      state.userBadgeImageUrl = await compressImageFileToDataUrl(file, 64, 0.85);
      renderEditUserBadgeImagePreview();
      renderEmblemPicker();
      showToast('Đã tải ảnh cho danh hiệu!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Không thể xử lý ảnh.', true);
    } finally {
      inp.value = '';
    }
  });
  getEl('btn-clear-edit-badge-img')?.addEventListener('click', () => {
    state.userBadgeImageUrl = '';
    renderEditUserBadgeImagePreview();
    renderEmblemPicker();
  });
  getEl('btn-cancel-badge-chip-edit')?.addEventListener('click', resetUserBadgeChipEditor);
  getEl('btn-add-badge')?.addEventListener('click', () => {
    const custom = getEl<HTMLInputElement>('edit-custom-badge')?.value.trim() || '';
    const preset = getEl<HTMLSelectElement>('edit-preset-badge')?.value.trim() || '';
    const label = (custom || preset).slice(0, 40);
    const color = sanitizeBadgeColor(getEl<HTMLSelectElement>('edit-badge-color')?.value, 'gray');
    const gradientFrom = sanitizeHexColor(getEl<HTMLInputElement>('edit-badge-grad-from')?.value, DEFAULT_GRADIENT_FROM);
    const gradientTo = sanitizeHexColor(getEl<HTMLInputElement>('edit-badge-grad-to')?.value, DEFAULT_GRADIENT_TO);
    if (!label) {
      showToast('Vui lòng chọn hoặc nhập tên danh hiệu.');
      return;
    }

    const nextBadge: BadgeObj = {
      icon: state.selectedEmblemKey,
      label,
      color,
      ...(color === 'gradient' ? { gradientFrom, gradientTo } : {}),
      ...(state.userBadgeImageUrl ? { imageUrl: state.userBadgeImageUrl } : {})
    };

    if (state.editingBadgeChipIdx !== null && state.tempBadges[state.editingBadgeChipIdx]) {
      const targetOld = state.tempBadges[state.editingBadgeChipIdx];
      if (targetOld.autoKey && !state.tempSuppressedAuto.includes(targetOld.autoKey)) {
        state.tempSuppressedAuto.push(targetOld.autoKey);
      }
      state.tempBadges[state.editingBadgeChipIdx] = nextBadge;
      renderEditBadgeChips();
      resetUserBadgeChipEditor();
      showToast(`Đã cập nhật danh hiệu "${label}".`);
      return;
    }

    if (!state.tempBadges.some(b => b.label.toLowerCase() === label.toLowerCase())) {
      state.tempBadges.push(nextBadge);
      const lower = label.toLowerCase();
      SYSTEM_DEFAULT_BADGES.forEach(def => {
        if (lower.includes(def.label.toLowerCase())) {
          state.tempSuppressedAuto = state.tempSuppressedAuto.filter(k => k !== def.autoKey);
        }
      });
      renderEditBadgeChips();
    } else {
      showToast('Thành viên đã có danh hiệu này rồi.');
    }
    resetUserBadgeChipEditor();
  });

  document.querySelectorAll<HTMLButtonElement>('.btn-step').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const delta = parseInt(btn.getAttribute('data-delta') || '0', 10);
      const inp = targetId ? getEl<HTMLInputElement>(targetId) : null;
      if (!inp) return;
      inp.value = String(Math.max(0, (parseInt(inp.value || '0', 10) || 0) + delta));
    });
  });

  getEl<HTMLFormElement>('form-edit-user')?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!state.editingUserId) return;
    const name = (getEl<HTMLInputElement>('edit-user-name')?.value || '').trim();
    const pointsMonth = Math.max(0, parseInt(getEl<HTMLInputElement>('edit-points-month')?.value || '0', 10) || 0);
    const pointsAll = Math.max(0, parseInt(getEl<HTMLInputElement>('edit-points-all')?.value || '0', 10) || 0);
    const wordsAdded = Math.max(0, parseInt(getEl<HTMLInputElement>('edit-words-added')?.value || '0', 10) || 0);
    const role = getEl<HTMLSelectElement>('edit-user-role')?.value === 'admin' ? 'admin' : 'user';
    const customBadges = state.tempBadges.filter(b => !b.isAuto);

    try {
      await adminUpdateUserInCloud(state.editingUserId, {
        name,
        pointsMonth,
        pointsAll,
        wordsAdded,
        role,
        badges: customBadges,
        suppressedAutoBadges: state.tempSuppressedAuto
      });
      closeEditUserModal();
      showToast('Đã lưu cập nhật thành viên lên Firebase!');
    } catch (err) {
      console.error(err);
      showToast('Không thể lưu cập nhật thành viên.', true);
    }
  });

  // Edit Word Modal
  getEl('btn-close-edit-word')?.addEventListener('click', closeEditWordModal);
  getEl('btn-cancel-edit-word')?.addEventListener('click', closeEditWordModal);
  getEl<HTMLFormElement>('form-edit-word')?.addEventListener('submit', async e => {
    e.preventDefault();
    if (!state.editingWordId) return;
    try {
      await adminUpdateWordInCloud(state.editingWordId, {
        tiengViet: getEl<HTMLInputElement>('edit-word-vi')?.value.trim() || '',
        tiengJrai: getEl<HTMLInputElement>('edit-word-jrai')?.value.trim() || '',
        loaiTu: getEl<HTMLInputElement>('edit-word-type')?.value.trim() || 'Từ vựng',
        viDuViet: getEl<HTMLInputElement>('edit-word-ex-vi')?.value.trim() || '',
        viDuJrai: getEl<HTMLInputElement>('edit-word-ex-jrai')?.value.trim() || ''
      });
      closeEditWordModal();
      showToast('Đã cập nhật từ vựng trên Firebase!');
    } catch (err) {
      console.error(err);
      showToast('Không thể cập nhật từ vựng.', true);
    }
  });
}

function bootstrap(): void {
  initTheme();
  initTabs();
  bindEvents();
  scanLocalStorageCounts();

  subscribeAuth(async fbUser => {
    const authGate = getEl('admin-auth-gate');
    const dashboard = getEl('admin-dashboard');
    const userPill = getEl('admin-user-pill');
    const logoutBtn = getEl('btn-admin-logout');
    const deniedBox = getEl('gate-denied-box');
    const deniedActions = getEl('gate-denied-actions');
    const loginBtn = getEl('btn-admin-google-login');

    if (!fbUser) {
      state.currentAdminUid = null;
      state.currentAdminEmail = null;
      clearSubscriptions();
      authGate?.classList.remove('hidden');
      dashboard?.classList.add('hidden');
      userPill?.classList.add('hidden');
      logoutBtn?.classList.add('hidden');
      deniedBox?.classList.add('hidden');
      deniedActions?.classList.add('hidden');
      loginBtn?.classList.remove('hidden');
      return;
    }

    const isAdmin = await checkIsFirebaseAdmin(fbUser);
    if (!isAdmin) {
      state.currentAdminUid = null;
      clearSubscriptions();
      authGate?.classList.remove('hidden');
      dashboard?.classList.add('hidden');
      userPill?.classList.remove('hidden');
      if (userPill) userPill.textContent = fbUser.email || 'Chưa cấp quyền';
      logoutBtn?.classList.remove('hidden');
      loginBtn?.classList.add('hidden');
      deniedActions?.classList.remove('hidden');
      if (deniedBox) {
        deniedBox.textContent = `Tài khoản ${fbUser.email || ''} hiện chưa có quyền Quản trị viên. Vui lòng đăng nhập bằng tài khoản Google quản trị (dtlamm630@gmail.com).`;
        deniedBox.classList.remove('hidden');
      }
      return;
    }

    await ensureUserProfile(fbUser);
    state.currentAdminUid = fbUser.uid;
    state.currentAdminEmail = fbUser.email || '';

    authGate?.classList.add('hidden');
    dashboard?.classList.remove('hidden');
    userPill?.classList.remove('hidden');
    if (userPill) userPill.textContent = fbUser.email || fbUser.displayName || 'Admin';
    logoutBtn?.classList.remove('hidden');

    try {
      const autoRes = await tryAutoMigrateLegacyOnAdminLogin();
      if (autoRes.migrated) {
        showMigrationStatus(
          'local-migrate-result',
          `Đã tự động đồng bộ dữ liệu cũ từ trình duyệt lên Firebase: ${autoRes.usersCount} thành viên, ${autoRes.wordsCount} từ, ${autoRes.threadsCount} bài!`
        );
      }
    } catch (err) {
      console.warn('Auto migration check failed:', err);
    }

    scanLocalStorageCounts();
    startAdminSubscriptions();
  });
}

bootstrap();
