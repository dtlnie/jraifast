import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  linkWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  increment,
  type Unsubscribe,
  type QueryDocumentSnapshot
} from 'firebase/firestore';
import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL
} from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';
import logoJLightningUrl from './assets/images/logo_j_lightning_1796906847959.jpg';

export const BRAND_LOGO_URLS = {
  'j-lightning': logoJLightningUrl
} as const;

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ROOT_ADMIN_EMAIL = 'dtlamm630@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

void testConnection();

// ============================================================================
// SHARED DATA TYPES & SANITIZERS (12 FONTS, 7 COLOR EFFECTS, 2-COLOR GRADIENTS)
// ============================================================================
export type NameFontKey =
  | 'default'
  | 'modern'
  | 'bubble'
  | 'condensed'
  | 'soft'
  | 'pixel_serif'
  | 'arcade'
  | 'serif'
  | 'bold_sans'
  | 'tech'
  | 'gothic'
  | 'script'
  | 'editor'
  | 'poster'
  | 'deco'
  | 'squeeze'
  | 'ginto'
  | 'sakura'
  | 'mint'
  | 'pixel'
  | 'neo'
  | 'handwritten'
  | 'mono'
  | 'display';

export type NameColorKey =
  | 'solid'
  | 'gradient'
  | 'neon'
  | 'cartoon'
  | 'pop'
  | 'gummy'
  | 'prism'
  | 'default'
  | 'sky'
  | 'emerald'
  | 'gold'
  | 'rose'
  | 'violet'
  | 'gradient-sunset'
  | 'gradient-ocean'
  | 'custom-gradient';

export const NAME_FONTS: { key: NameFontKey; label: string; sample: string; note: string }[] = [
  { key: 'default', label: 'Mặc định', sample: 'Gg', note: 'Chuẩn hệ thống' },
  { key: 'editor', label: 'Editor', sample: 'Gg', note: 'Máy đánh chữ' },
  { key: 'poster', label: 'Poster', sample: 'Gg', note: 'Serif đậm bo mềm' },
  { key: 'bubble', label: 'Bubble', sample: 'Gg', note: 'Bong bóng tròn mũm' },
  { key: 'deco', label: 'Deco', sample: 'Gg', note: 'Nét thanh hình học' },
  { key: 'squeeze', label: 'SQUEEZE', sample: 'GG', note: 'Nén cao siêu đậm' },
  { key: 'modern', label: 'Hiện đại', sample: 'Gg', note: 'Nét gọn thanh lịch' },
  { key: 'condensed', label: 'Mạnh mẽ', sample: 'Gg', note: 'Nét cao nổi bật' },
  { key: 'soft', label: 'Mềm mại', sample: 'Gg', note: 'Tròn dịu thân thiện' },
  { key: 'pixel_serif', label: 'Pixel Cổ', sample: 'Gg', note: 'Retro cổ điển' },
  { key: 'arcade', label: 'Arcade', sample: 'Gg', note: 'Game 8-bit' },
  { key: 'serif', label: 'Thanh lịch', sample: 'Gg', note: 'Chữ có chân' },
  { key: 'bold_sans', label: 'Đậm nét', sample: 'Gg', note: 'Cá tính hiện đại' },
  { key: 'tech', label: 'Công nghệ', sample: 'Gg', note: 'Góc cạnh tương lai' },
  { key: 'gothic', label: 'Hoàng gia', sample: 'Gg', note: 'Cổ điển uy nghi' },
  { key: 'script', label: 'Viết tay', sample: 'Gg', note: 'Nét bút uyển chuyển' }
];

export const NAME_COLORS: {
  key: NameColorKey;
  label: string;
  needsCustomColor: boolean;
  isRainbowDot?: boolean;
  defaultFrom: string;
  defaultTo: string;
}[] = [
  { key: 'solid', label: 'Đơn sắc', needsCustomColor: false, defaultFrom: '#2563eb', defaultTo: '#2563eb' },
  { key: 'gradient', label: 'Chuyển Màu', needsCustomColor: true, defaultFrom: '#2dd4bf', defaultTo: '#a16207' },
  { key: 'neon', label: 'Neon', needsCustomColor: true, defaultFrom: '#7c3aed', defaultTo: '#a855f7' },
  { key: 'cartoon', label: 'Hoạt Hình', needsCustomColor: true, defaultFrom: '#ec4899', defaultTo: '#4c0519' },
  { key: 'pop', label: 'Pop', needsCustomColor: true, defaultFrom: '#10b981', defaultTo: '#0f172a' },
  { key: 'gummy', label: 'Gummy', needsCustomColor: false, isRainbowDot: true, defaultFrom: '#ec4899', defaultTo: '#60a5fa' },
  { key: 'prism', label: 'Prism', needsCustomColor: false, isRainbowDot: true, defaultFrom: '#ca8a04', defaultTo: '#8b5cf6' }
];

export const NAME_GRADIENT_PRESETS: { label: string; from: string; to: string }[] = [
  { label: 'Ngọc - Nâu Vàng', from: '#2dd4bf', to: '#a16207' },
  { label: 'Hồng - Xanh', from: '#f472b6', to: '#60a5fa' },
  { label: 'Tím Neon - Lam', from: '#7c3aed', to: '#38bdf8' },
  { label: 'Lửa - Vàng', from: '#ef4444', to: '#facc15' },
  { label: 'Ngọc - Tím', from: '#10b981', to: '#a855f7' }
];

export const DEFAULT_GRADIENT_FROM = '#2dd4bf';
export const DEFAULT_GRADIENT_TO = '#a16207';

export function sanitizeHexColor(val: unknown, fallback = '#60a5fa'): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  return fallback;
}

export function sanitizeHexColorOrEmpty(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  return '';
}

export function isSpecialNameColor(
  colorKey: NameColorKey | string | undefined,
  customSolidHex?: string
): boolean {
  const c = sanitizeNameColor(colorKey);
  if (c === 'solid' || c === 'default') {
    return Boolean(sanitizeHexColorOrEmpty(customSolidHex));
  }
  return true;
}

export interface BadgeObj {
  icon: string;
  label: string;
  color: string;
  gradientFrom?: string;
  gradientTo?: string;
  imageUrl?: string;
  isAuto?: boolean;
  autoKey?: string;
}

export interface CustomBadgeDef {
  id: string;
  label: string;
  icon: string;
  color: string;
  gradientFrom?: string;
  gradientTo?: string;
  imageUrl?: string;
  createdBy: string;
  createdAt?: number;
}

export interface SystemBadgeDef {
  autoKey: string;
  label: string;
  icon: string;
  color: string;
  gradientFrom?: string;
  gradientTo?: string;
  ruleDesc: string;
}

export interface SystemBadgeOverride {
  id: string;
  label: string;
  icon: string;
  color: string;
  gradientFrom?: string;
  gradientTo?: string;
  imageUrl?: string;
  updatedBy: string;
  updatedAt?: number;
}

export interface AppUser {
  id: string;
  uid: string;
  username?: string;
  name: string;
  avatarUrl?: string;
  nameFont?: NameFontKey;
  nameColor?: NameColorKey;
  nameGradientFrom?: string;
  nameGradientTo?: string;
  badgeGradientFrom?: string;
  badgeGradientTo?: string;
  role: 'user' | 'admin';
  pointsMonth: number;
  pointsAll: number;
  wordsAdded: number;
  quizCount?: number;
  bestQuizScore?: number;
  lastQuizId?: string;
  joinedAt: number;
  badges: BadgeObj[];
  suppressedAutoBadges: string[];
  followers?: string[];
  following?: string[];
  account?: string;
  phone?: string;
}

export type WordModerationStatus = 'pending' | 'approved' | 'rejected';

export interface CustomWord {
  id: string;
  tiengViet: string;
  tiengJrai: string;
  loaiTu: string;
  viDuViet: string;
  viDuJrai: string;
  amThanhViet?: string;
  amThanhJrai: string;
  status?: WordModerationStatus;
  rejectReason?: string;
  reviewedBy?: string;
  reviewedAt?: number;
  isUserAdded?: boolean;
  contributedBy: string;
  contributedByUserId: string;
  createdAt?: number;
}

export interface ThreadMediaItem {
  type: 'image' | 'video';
  url: string;
}

export type StickerCategory = 'noel' | 'bun' | 'capoo' | 'tonton' | 'pusheen' | 'community' | 'custom';
export type StickerStatus = 'pending' | 'approved' | 'rejected';

export interface StickerRef {
  id: string;
  name: string;
  url: string;
}

export interface StickerDef {
  id: string;
  name: string;
  category: string;
  imageUrl: string;
  status: StickerStatus;
  rejectReason?: string;
  creatorUid: string;
  creatorName: string;
  creatorRole: 'user' | 'admin';
  reviewedBy?: string;
  reviewedAt?: number;
  createdAt: number;
  updatedAt?: number;
}

export interface ThreadReply {
  id: string;
  authorId: string;
  authorUid: string;
  authorName: string;
  authorRole: 'user' | 'admin';
  text: string;
  media?: ThreadMediaItem[];
  sticker?: StickerRef;
  createdAt: number;
  editedAt?: number;
}

export type ThreadModerationStatus = 'approved' | 'pending_review' | 'rejected';

export interface ThreadPost {
  id: string;
  authorId: string;
  authorUid: string;
  authorName: string;
  authorRole: 'user' | 'admin';
  tag: string;
  content: string;
  media?: ThreadMediaItem[];
  sticker?: StickerRef;
  isPinned: boolean;
  moderationStatus?: ThreadModerationStatus;
  moderationReason?: string;
  moderatedBy?: string;
  moderatedAt?: number;
  likesCount: number;
  repliesCount: number;
  likes: string[];
  replies: ThreadReply[];
  createdAt: number;
}

export interface SavedFavoriteWord {
  id: string;
  wordId: string;
  tiengViet: string;
  tiengJrai: string;
  createdAt: number;
}

export function sanitizeId(raw: string, fallbackPrefix = 'id'): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 120);
  return cleaned || `${fallbackPrefix}_${Date.now()}`;
}

export function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function timestampToMillis(val: unknown): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val && typeof val === 'object' && 'toMillis' in val && typeof (val as { toMillis: () => number }).toMillis === 'function') {
    return (val as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

// ============================================================================
// CUSTOM HAND-DRAWN SVG BADGE CATALOG & 8-TIER PROGRESSION
// Bậc 1: Xám -> Bậc 2: Bạc -> Xanh lá -> Xanh dương -> Tím -> Đỏ -> Vàng -> Chuyển màu 2 màu
// ============================================================================
export const BADGE_COLOR_TIERS: Array<{ key: string; label: string; rank: number }> = [
  { key: 'gray', label: 'Bậc 1: Xám (Mặc định · Dễ lấy)', rank: 1 },
  { key: 'silver', label: 'Bậc 2: Bạc (Đóng góp khởi đầu)', rank: 2 },
  { key: 'green', label: 'Bậc 3: Xanh lá', rank: 3 },
  { key: 'blue', label: 'Bậc 4: Xanh dương', rank: 4 },
  { key: 'purple', label: 'Bậc 5: Tím', rank: 5 },
  { key: 'rose', label: 'Bậc 6: Đỏ', rank: 6 },
  { key: 'gold', label: 'Bậc 7: Vàng kim', rank: 7 },
  { key: 'gradient', label: 'Bậc 8: Chuyển màu (2 màu tự chọn)', rank: 8 }
];

export const BADGE_COLOR_THEMES: Record<
  string,
  { bg: string; stroke: string; fill: string; accent: string; text: string }
> = {
  gray: { bg: '#f1f5f9', stroke: '#64748b', fill: '#94a3b8', accent: '#e2e8f0', text: '#334155' },
  silver: { bg: '#f8fafc', stroke: '#475569', fill: '#cbd5e1', accent: '#94a3b8', text: '#1e293b' },
  green: { bg: '#dcfce7', stroke: '#15803d', fill: '#22c55e', accent: '#86efac', text: '#14532d' },
  blue: { bg: '#dbeafe', stroke: '#1d4ed8', fill: '#3b82f6', accent: '#93c5fd', text: '#1e3a8a' },
  purple: { bg: '#f3e8ff', stroke: '#7e22ce', fill: '#a855f7', accent: '#d8b4fe', text: '#581c87' },
  rose: { bg: '#ffe4e6', stroke: '#be123c', fill: '#f43f5e', accent: '#fda4af', text: '#881337' },
  gold: { bg: '#fef3c7', stroke: '#b45309', fill: '#facc15', accent: '#dc2626', text: '#78350f' },
  gradient: { bg: '#fdf4ff', stroke: '#7c3aed', fill: '#f472b6', accent: '#60a5fa', text: '#4c1d95' }
};

export function sanitizeBadgeColor(val: unknown, fallback = 'gray'): string {
  const s = String(val || '').trim();
  return BADGE_COLOR_THEMES[s] ? s : fallback;
}

export function sanitizeDataImageUrl(url: unknown, maxLen = 200000): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > maxLen) return '';
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function sanitizeNameFont(val: unknown): NameFontKey {
  const legacyMap: Record<string, NameFontKey> = {
    display: 'bold_sans',
    serif: 'serif',
    mono: 'tech',
    script: 'script',
    ginto: 'modern',
    sakura: 'serif',
    mint: 'soft',
    pixel: 'arcade',
    neo: 'tech',
    handwritten: 'script'
  };
  if (typeof val === 'string' && legacyMap[val]) return legacyMap[val];
  const valid: NameFontKey[] = [
    'default',
    'modern',
    'bubble',
    'condensed',
    'soft',
    'pixel_serif',
    'arcade',
    'serif',
    'bold_sans',
    'tech',
    'gothic',
    'script',
    'editor',
    'poster',
    'deco',
    'squeeze'
  ];
  return valid.includes(val as NameFontKey) ? (val as NameFontKey) : 'default';
}

export function sanitizeNameColor(val: unknown): NameColorKey {
  if (val === 'default') return 'solid';
  const valid: NameColorKey[] = [
    'solid',
    'gradient',
    'neon',
    'cartoon',
    'pop',
    'gummy',
    'prism',
    'sky',
    'emerald',
    'gold',
    'rose',
    'violet',
    'gradient-sunset',
    'gradient-ocean',
    'custom-gradient'
  ];
  return valid.includes(val as NameColorKey) ? (val as NameColorKey) : 'solid';
}

export async function compressImageFileToDataUrl(
  file: File,
  maxDim = 160,
  quality = 0.8
): Promise<string> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP).');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc hình ảnh.'));
      el.src = objectUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = maxDim;
    canvas.height = maxDim;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');

    // Center crop square for crisp avatar & badge emblem
    const side = Math.min(img.width, img.height);
    const sx = Math.max(0, (img.width - side) / 2);
    const sy = Math.max(0, (img.height - side) / 2);
    ctx.clearRect(0, 0, maxDim, maxDim);
    ctx.drawImage(img, sx, sy, side, side, 0, 0, maxDim, maxDim);

    let out = canvas.toDataURL('image/webp', quality);
    if (!out.startsWith('data:image/webp')) {
      out = canvas.toDataURL('image/png');
    }
    if (out.length > 180000) {
      out = canvas.toDataURL('image/jpeg', 0.72);
    }
    const safe = sanitizeDataImageUrl(out, 195000);
    if (!safe) throw new Error('Ảnh quá lớn sau khi nén, vui lòng chọn ảnh nhẹ hơn.');
    return safe;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export type SystemStickerPackKey = 'bun' | 'capoo' | 'tonton' | 'pusheen' | 'noel';

export const SYSTEM_STICKER_PACKS: Array<{ key: SystemStickerPackKey; label: string; iconUrl: string }> = [
  { key: 'bun', label: 'Thỏ Bun', iconUrl: '/stickers/bun-cheer.gif' },
  { key: 'capoo', label: 'BugCat Capoo', iconUrl: '/stickers/capoo-heart.gif' },
  { key: 'tonton', label: 'Tonton Friends', iconUrl: '/stickers/tonton-dance.gif' },
  { key: 'pusheen', label: 'Mèo Cute', iconUrl: '/stickers/cat-peach-happy.gif' },
  { key: 'noel', label: 'Giáng Sinh', iconUrl: '/stickers/noel-santa.gif' }
];

export const SYSTEM_BUILTIN_STICKERS: Array<{
  id: string;
  name: string;
  category: SystemStickerPackKey;
  url: string;
}> = [
  // Thỏ Bun & Molang (9)
  { id: 'sys_bun_cheer', name: 'Thỏ Bun Cổ Vũ', category: 'bun', url: '/stickers/bun-cheer.gif' },
  { id: 'sys_bun_happy', name: 'Thỏ Bun Hớn Hở', category: 'bun', url: '/stickers/bun-happy.gif' },
  { id: 'sys_bun_dance', name: 'Thỏ Bun Nhảy Múa', category: 'bun', url: '/stickers/bun-dance.gif' },
  { id: 'sys_bun_hug', name: 'Thỏ Bun Dễ Thương', category: 'bun', url: '/stickers/bun-hug.gif' },
  { id: 'sys_bun_love', name: 'Thỏ Xám Thả Tim', category: 'bun', url: '/stickers/bun-love.gif' },
  { id: 'sys_bun_party', name: 'Thỏ Bun Tiệc Tùng', category: 'bun', url: '/stickers/bun-party.gif' },
  { id: 'sys_bun_coffee', name: 'Thỏ Xám Làm Việc', category: 'bun', url: '/stickers/bun-coffee.gif' },
  { id: 'sys_bun_tea', name: 'Thỏ Dâu Đáng Yêu', category: 'bun', url: '/stickers/bun-tea.gif' },
  { id: 'sys_bun_cry', name: 'Thỏ Xám Ngơ Ngác', category: 'bun', url: '/stickers/bun-cry.gif' },

  // BugCat Capoo (15)
  { id: 'sys_capoo_xmas', name: 'Capoo Giáng Sinh', category: 'capoo', url: '/stickers/capoo-xmas.gif' },
  { id: 'sys_capoo_heart', name: 'Capoo Thả Tim', category: 'capoo', url: '/stickers/capoo-heart.gif' },
  { id: 'sys_capoo_cheer', name: 'Capoo Cổ Vũ', category: 'capoo', url: '/stickers/capoo-cheer.gif' },
  { id: 'sys_capoo_laugh', name: 'Capoo Cười Tít', category: 'capoo', url: '/stickers/capoo-laugh.gif' },
  { id: 'sys_capoo_happy', name: 'Capoo Vui Vẻ', category: 'capoo', url: '/stickers/capoo-happy.gif' },
  { id: 'sys_capoo_smile', name: 'Capoo Dễ Thương', category: 'capoo', url: '/stickers/capoo-smile.gif' },
  { id: 'sys_capoo_shy', name: 'Capoo Ngượng Ngùng', category: 'capoo', url: '/stickers/capoo-shy.gif' },
  { id: 'sys_capoo_coffee', name: 'Capoo Uống Cà Phê', category: 'capoo', url: '/stickers/capoo-coffee.gif' },
  { id: 'sys_capoo_eat', name: 'Capoo Măm Măm', category: 'capoo', url: '/stickers/capoo-eat.gif' },
  { id: 'sys_capoo_eat2', name: 'Capoo Ngồi Ngoan', category: 'capoo', url: '/stickers/capoo-eat2.gif' },
  { id: 'sys_capoo_wow', name: 'Capoo Bối Rối', category: 'capoo', url: '/stickers/capoo-wow.gif' },
  { id: 'sys_capoo_shock', name: 'Capoo Hết Hồn', category: 'capoo', url: '/stickers/capoo-shock.gif' },
  { id: 'sys_capoo_angry', name: 'Capoo Giận Dỗi', category: 'capoo', url: '/stickers/capoo-angry.gif' },
  { id: 'sys_capoo_cry', name: 'Capoo Mít Ướt', category: 'capoo', url: '/stickers/capoo-cry.gif' },
  { id: 'sys_capoo_sleep', name: 'Capoo Ngủ Ngon', category: 'capoo', url: '/stickers/capoo-sleep.gif' },

  // Tonton Friends (9)
  { id: 'sys_tonton_dance', name: 'Tonton Nhảy Vui', category: 'tonton', url: '/stickers/tonton-dance.gif' },
  { id: 'sys_tonton_love', name: 'Tonton Ôm Yêu', category: 'tonton', url: '/stickers/tonton-love.gif' },
  { id: 'sys_tonton_chubby', name: 'Tonton Lấp Ló', category: 'tonton', url: '/stickers/tonton-chubby.gif' },
  { id: 'sys_tonton_bella', name: 'Mèo Bella Tỏa Nắng', category: 'tonton', url: '/stickers/tonton-bella.gif' },
  { id: 'sys_tonton_cat', name: 'Tonton Đàn Hát', category: 'tonton', url: '/stickers/tonton-cat.gif' },
  { id: 'sys_tonton_duck', name: 'Vịt Tonton Uống Trà', category: 'tonton', url: '/stickers/tonton-duck.gif' },
  { id: 'sys_tonton_nari', name: 'Gà Nari Dễ Thương', category: 'tonton', url: '/stickers/tonton-nari.gif' },
  { id: 'sys_tonton_cute', name: 'Romy Cười Tủm Tỉm', category: 'tonton', url: '/stickers/tonton-cute.gif' },
  { id: 'sys_tonton_tobi', name: 'Tonton Tobi Chờ Đợi', category: 'tonton', url: '/stickers/tonton-tobi.gif' },

  // Mèo Cute (12)
  { id: 'sys_cat_peach_happy', name: 'Mèo Đào Hớn Hở', category: 'pusheen', url: '/stickers/cat-peach-happy.gif' },
  { id: 'sys_cat_peach_dance', name: 'Mèo Goma Hôn Gió', category: 'pusheen', url: '/stickers/cat-peach-dance.gif' },
  { id: 'sys_cat_peach_hug', name: 'Mèo Đôi Ôm Ấp', category: 'pusheen', url: '/stickers/cat-peach-hug.gif' },
  { id: 'sys_cat_peach_love', name: 'Mèo Đào Tung Tăng', category: 'pusheen', url: '/stickers/cat-peach-love.gif' },
  { id: 'sys_cat_peach_sad', name: 'Mèo Đào Tan Vỡ', category: 'pusheen', url: '/stickers/cat-peach-kiss.gif' },
  { id: 'sys_cat_pusheen_xmas', name: 'Mèo Mũm Mĩm Noel', category: 'pusheen', url: '/stickers/cat-pusheen-xmas.gif' },
  { id: 'sys_pusheen_dance', name: 'Mèo Nhảy Múa', category: 'pusheen', url: '/stickers/pusheen-dance.gif' },
  { id: 'sys_pusheen_dj', name: 'Mèo DJ', category: 'pusheen', url: '/stickers/pusheen-dj.gif' },
  { id: 'sys_pusheen_cool', name: 'Mèo Ngầu', category: 'pusheen', url: '/stickers/pusheen-cool.gif' },
  { id: 'sys_pusheen_cookie', name: 'Mèo Ăn Bánh', category: 'pusheen', url: '/stickers/pusheen-cookie.gif' },
  { id: 'sys_pusheen_cupcake', name: 'Mèo Bánh Kem', category: 'pusheen', url: '/stickers/pusheen-cupcake.gif' },
  { id: 'sys_pusheen_pizza', name: 'Mèo Ăn Pizza', category: 'pusheen', url: '/stickers/pusheen-pizza.gif' },

  // Giáng Sinh (6)
  { id: 'sys_noel_santa', name: 'Người Tuyết Noel', category: 'noel', url: '/stickers/noel-santa.gif' },
  { id: 'sys_noel_angel', name: 'Chúc Mừng Giáng Sinh', category: 'noel', url: '/stickers/noel-angel.gif' },
  { id: 'sys_noel_deer', name: 'Tuần Lộc Mũi Đỏ', category: 'noel', url: '/stickers/noel-deer.gif' },
  { id: 'sys_noel_cookie', name: 'Bánh Gừng Noel', category: 'noel', url: '/stickers/noel-koala.gif' },
  { id: 'sys_noel_tree', name: 'Tất Quà Giáng Sinh', category: 'noel', url: '/stickers/noel-tree.gif' },
  { id: 'sys_noel_pudding', name: 'Bánh Pudding Noel', category: 'noel', url: '/stickers/noel-pudding.gif' }
];

export function sanitizeStickerUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.length < 6 || trimmed.length > 450000) return '';
  if (/^\/stickers\/[a-zA-Z0-9_.-]+\.(gif|png|webp|jpg)$/.test(trimmed)) return trimmed;
  if (/^https:\/\/firebasestorage\.googleapis\.com\/.+/.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return trimmed;
  return '';
}

export function sanitizeStickerRef(raw: unknown): StickerRef | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const id = sanitizeId(String(obj.id || ''), 'stk');
  const name = String(obj.name || '').trim().slice(0, 40);
  const url = sanitizeStickerUrl(obj.url);
  if (!id || !name || !url) return undefined;
  return { id, name, url };
}

export async function compressStickerFileToDataUrl(file: File): Promise<string> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp ảnh nhãn dán (PNG, JPG, WEBP hoặc GIF).');
  }
  if (file.type === 'image/gif') {
    if (file.size <= 325 * 1024) {
      const rawUrl = await readFileAsDataUrl(file);
      const safeGif = sanitizeStickerUrl(rawUrl);
      if (safeGif) return safeGif;
    }
    throw new Error('Nhãn dán GIF động cần dung lượng dưới 320KB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc ảnh nhãn dán.'));
      el.src = objectUrl;
    });

    for (const dim of [240, 192, 160]) {
      const ratio = Math.min(1, dim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round((img.width || 1) * ratio));
      const h = Math.max(1, Math.round((img.height || 1) * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);

      for (const q of [0.9, 0.82, 0.72]) {
        const webp = canvas.toDataURL('image/webp', q);
        if (webp.startsWith('data:image/webp') && webp.length <= 420000) {
          const safe = sanitizeStickerUrl(webp);
          if (safe) return safe;
        }
      }
      const png = canvas.toDataURL('image/png');
      if (png.length <= 420000) {
        const safe = sanitizeStickerUrl(png);
        if (safe) return safe;
      }
    }
    throw new Error('Ảnh nhãn dán quá nặng sau khi nén, vui lòng chọn ảnh nhẹ hơn.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function sanitizeThreadMediaUrl(type: 'image' | 'video', url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.length < 10 || trimmed.length > 720000) return '';
  if (/^https:\/\/firebasestorage\.googleapis\.com\/.+/.test(trimmed)) {
    return trimmed;
  }
  if (type === 'image' && /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  if (type === 'video' && /^data:video\/(mp4|webm|quicktime);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function sanitizeThreadMediaList(raw: unknown): ThreadMediaItem[] {
  if (!Array.isArray(raw)) return [];
  const clean: ThreadMediaItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const type = obj.type === 'video' ? 'video' : obj.type === 'image' ? 'image' : null;
    if (!type) continue;
    const url = sanitizeThreadMediaUrl(type, obj.url);
    if (!url) continue;
    clean.push({ type, url });
    if (clean.length >= 4) break;
  }
  return clean;
}

export async function compressThreadImageToDataUrl(
  file: File,
  maxEdge = 1600,
  maxChars = 460000
): Promise<string> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP, GIF).');
  }
  if (
    /^image\/(png|jpeg|webp|gif)$/.test(file.type) &&
    file.size <= Math.floor(maxChars * 0.72)
  ) {
    const rawDirect = await readFileAsDataUrl(file);
    if (rawDirect.length <= maxChars) {
      const safeDirect = sanitizeThreadMediaUrl('image', rawDirect);
      if (safeDirect) return safeDirect;
    }
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'));
      el.src = objectUrl;
    });

    const natMax = Math.max(img.width || 1, img.height || 1);
    const tierCandidates: Array<[number, number]> = [
      [maxEdge, 0.92],
      [Math.min(maxEdge, 1920), 0.9],
      [Math.min(maxEdge, 1600), 0.9],
      [Math.min(maxEdge, 1440), 0.88],
      [Math.min(maxEdge, 1280), 0.88],
      [Math.min(maxEdge, 1600), 0.82],
      [Math.min(maxEdge, 1280), 0.82],
      [Math.min(maxEdge, 1080), 0.8],
      [Math.min(maxEdge, 960), 0.76],
      [Math.min(maxEdge, 800), 0.72],
      [Math.min(maxEdge, 640), 0.65],
      [Math.min(maxEdge, 512), 0.56]
    ];

    const seenTiers = new Set<string>();
    const canvasCache = new Map<number, HTMLCanvasElement>();
    const getCanvasForEdge = (edgeLimit: number) => {
      const clampedEdge = Math.min(natMax, edgeLimit);
      const cached = canvasCache.get(clampedEdge);
      if (cached) return cached;
      const ratio = Math.min(1, clampedEdge / natMax);
      const targetW = Math.max(1, Math.round((img.width || 1) * ratio));
      const targetH = Math.max(1, Math.round((img.height || 1) * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, targetW, targetH);
      canvasCache.set(clampedEdge, canvas);
      return canvas;
    };

    if (file.type === 'image/png') {
      const pngCanvas = getCanvasForEdge(Math.min(maxEdge, 1440));
      const pngOut = pngCanvas.toDataURL('image/png');
      if (pngOut.length <= maxChars) {
        const safePng = sanitizeThreadMediaUrl('image', pngOut);
        if (safePng) return safePng;
      }
    }

    for (const [edgeLimit, q] of tierCandidates) {
      const clampedEdge = Math.min(natMax, edgeLimit);
      const tierKey = `${clampedEdge}_${q}`;
      if (seenTiers.has(tierKey)) continue;
      seenTiers.add(tierKey);

      const canvas = getCanvasForEdge(clampedEdge);
      const webpOut = canvas.toDataURL('image/webp', q);
      if (webpOut.startsWith('data:image/webp') && webpOut.length <= maxChars) {
        const safe = sanitizeThreadMediaUrl('image', webpOut);
        if (safe) return safe;
      }
      const jpgOut = canvas.toDataURL('image/jpeg', q);
      if (jpgOut.length <= maxChars) {
        const safeJpg = sanitizeThreadMediaUrl('image', jpgOut);
        if (safeJpg) return safeJpg;
      }
    }
    throw new Error('Ảnh quá lớn sau khi nén, vui lòng chọn ảnh nhẹ hơn.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function tryUploadBlobToFirebaseStorage(
  path: string,
  blob: Blob,
  timeoutMs = 7000
): Promise<string | null> {
  try {
    const ref = storageRef(storage, path);
    const uploadPromise = uploadBytes(ref, blob).then(snap => getDownloadURL(snap.ref));
    const timeoutPromise = new Promise<null>(resolve => setTimeout(() => resolve(null), timeoutMs));
    const url = await Promise.race([uploadPromise, timeoutPromise]);
    return typeof url === 'string' && url.startsWith('https://') ? url : null;
  } catch {
    return null;
  }
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc tệp từ thiết bị.'));
    reader.readAsDataURL(file);
  });
}

function normalizeVideoDataUrl(rawUrl: string, fallbackMime: 'video/mp4' | 'video/webm' | 'video/quicktime' = 'video/webm'): string {
  const commaIdx = rawUrl.indexOf(',');
  if (commaIdx < 0) return '';
  const header = rawUrl.slice(0, commaIdx).toLowerCase();
  const payload = rawUrl.slice(commaIdx + 1).replace(/\s+/g, '');
  let baseMime = fallbackMime;
  if (header.includes('video/mp4')) baseMime = 'video/mp4';
  else if (header.includes('video/quicktime')) baseMime = 'video/quicktime';
  else if (header.includes('video/webm')) baseMime = 'video/webm';
  return `data:${baseMime};base64,${payload}`;
}

export async function getVideoMetadata(
  file: File
): Promise<{ duration: number; width: number; height: number }> {
  if (!file || !file.type.startsWith('video/')) {
    throw new Error('Vui lòng chọn tệp video hợp lệ (MP4, WebM, MOV).');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Không thể đọc thông tin video.')), 7000);
      video.onloadedmetadata = () => {
        clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timer);
        reject(new Error('Không thể đọc định dạng video này.'));
      };
    });
    return {
      duration: Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0,
      width: video.videoWidth || 640,
      height: video.videoHeight || 360
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function runSingleVideoTranscodePass(
  objectUrl: string,
  durationSec: number,
  videoWidth: number,
  videoHeight: number,
  maxEdge: number,
  fps: number,
  videoBitsPerSecond: number
): Promise<string> {
  const ratio = Math.min(1, maxEdge / Math.max(videoWidth || 1, videoHeight || 1));
  const w = Math.max(2, Math.round(((videoWidth || 640) * ratio) / 2) * 2);
  const h = Math.max(2, Math.round(((videoHeight || 360) * ratio) / 2) * 2);

  const video = document.createElement('video');
  video.src = objectUrl;
  video.playsInline = true;
  video.preload = 'auto';
  video.muted = true;
  video.volume = 0;

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Video tải quá lâu.')), 10000);
    video.onloadeddata = () => {
      clearTimeout(timer);
      resolve();
    };
    video.onerror = () => {
      clearTimeout(timer);
      reject(new Error('Trình duyệt không giải mã được video này.'));
    };
  });

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    throw new Error('Trình duyệt không hỗ trợ nén video trực tiếp.');
  }

  const canvasStream = canvas.captureStream(fps);
  const mimeCandidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4'
  ];
  const chosenMime = mimeCandidates.find(m => MediaRecorder.isTypeSupported(m)) || '';
  const recorder = new MediaRecorder(
    canvasStream,
    chosenMime ? { mimeType: chosenMime, videoBitsPerSecond } : { videoBitsPerSecond }
  );

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = ev => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  let rafId = 0;
  let stopped = false;

  const drawFrame = () => {
    if (stopped) return;
    ctx.drawImage(video, 0, 0, w, h);
    if (!video.paused && !video.ended) {
      rafId = requestAnimationFrame(drawFrame);
    }
  };

  const recordedBlob = await new Promise<Blob>((resolve, reject) => {
    const maxWaitMs = Math.min(75000, Math.round(durationSec * 1000) + 6000);
    const hardTimer = setTimeout(() => {
      stopped = true;
      cancelAnimationFrame(rafId);
      try {
        if (recorder.state !== 'inactive') recorder.stop();
      } catch { /* ignore */ }
    }, maxWaitMs);

    recorder.onerror = () => {
      clearTimeout(hardTimer);
      stopped = true;
      cancelAnimationFrame(rafId);
      reject(new Error('Lỗi khi nén video.'));
    };

    recorder.onstop = () => {
      clearTimeout(hardTimer);
      stopped = true;
      cancelAnimationFrame(rafId);
      const baseType = chosenMime.includes('mp4') ? 'video/mp4' : 'video/webm';
      resolve(new Blob(chunks, { type: baseType }));
    };

    video.onended = () => {
      ctx.drawImage(video, 0, 0, w, h);
      setTimeout(() => {
        try {
          if (recorder.state !== 'inactive') recorder.stop();
        } catch { /* ignore */ }
      }, 120);
    };

    recorder.start(250);
    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          drawFrame();
        })
        .catch(() => {
          clearTimeout(hardTimer);
          stopped = true;
          try {
            if (recorder.state !== 'inactive') recorder.stop();
          } catch { /* ignore */ }
          reject(new Error('Không thể phát video để nén tự động.'));
        });
    } else {
      drawFrame();
    }
  });

  const rawDataUrl = await readFileAsDataUrl(recordedBlob);
  return normalizeVideoDataUrl(rawDataUrl, chosenMime.includes('mp4') ? 'video/mp4' : 'video/webm');
}

export async function transcodeVideoFileToDataUrl(
  file: File,
  options?: { maxEdge?: number; maxDurationSec?: number; targetMaxDataChars?: number }
): Promise<string> {
  const maxDurationSec = options?.maxDurationSec ?? 45;
  const targetMaxDataChars = options?.targetMaxDataChars ?? 700000;
  const meta = await getVideoMetadata(file);
  if (meta.duration <= 0) {
    throw new Error('Không xác định được thời lượng video.');
  }
  if (meta.duration > maxDurationSec) {
    throw new Error(`Video dài ${Math.ceil(meta.duration)}s vượt giới hạn ${maxDurationSec}s. Vui lòng chọn video ngắn hơn.`);
  }

  const dur = meta.duration;
  const defaultEdge =
    options?.maxEdge ||
    (dur <= 6 ? 640 : dur <= 12 ? 480 : dur <= 24 ? 384 : dur <= 36 ? 320 : 288);
  const defaultFps = dur <= 12 ? 24 : dur <= 26 ? 18 : 14;
  // Target ~480KB raw binary (= ~640k base64 chars) safely under 720k Firestore rule cap
  const baseBps = Math.max(60000, Math.min(900000, Math.floor((475000 * 8) / Math.max(1.2, dur))));

  const objectUrl = URL.createObjectURL(file);
  try {
    const pass1 = await runSingleVideoTranscodePass(
      objectUrl,
      dur,
      meta.width,
      meta.height,
      defaultEdge,
      defaultFps,
      baseBps
    );
    if (pass1.length <= targetMaxDataChars) {
      const safe1 = sanitizeThreadMediaUrl('video', pass1);
      if (safe1) return safe1;
    }

    const pass2Edge = Math.max(240, Math.round(defaultEdge * 0.72));
    const pass2Fps = Math.max(10, Math.round(defaultFps * 0.75));
    const pass2Bps = Math.max(48000, Math.round(baseBps * 0.58));
    const pass2 = await runSingleVideoTranscodePass(
      objectUrl,
      dur,
      meta.width,
      meta.height,
      pass2Edge,
      pass2Fps,
      pass2Bps
    );
    const safe2 = sanitizeThreadMediaUrl('video', pass2);
    if (safe2 && safe2.length <= targetMaxDataChars) return safe2;

    throw new Error('Video sau khi tối ưu vẫn vượt dung lượng cho phép. Vui lòng chọn video ngắn hơn.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function compressThreadImageToBlob(
  file: File,
  maxEdge = 2048,
  quality = 0.92
): Promise<Blob> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP, GIF).');
  }
  if (file.type === 'image/gif' && file.size <= 5 * 1024 * 1024) {
    return file;
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp hình ảnh.'));
      el.src = objectUrl;
    });
    const ratio = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));
    const targetW = Math.max(1, Math.round((img.width || 1) * ratio));
    const targetH = Math.max(1, Math.round((img.height || 1) * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(b => resolve(b), 'image/webp', quality)
    );
    if (blob && blob.size > 0) return blob;

    const jpgBlob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(b => resolve(b), 'image/jpeg', quality)
    );
    return jpgBlob || file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function extractVideoPreviewFrames(
  file: File,
  frameCount = 2
): Promise<string[]> {
  if (!file || !file.type.startsWith('video/')) return [];
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = objectUrl;

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Video load timeout')), 6000);
      video.onloadeddata = () => {
        clearTimeout(timer);
        resolve();
      };
      video.onerror = () => {
        clearTimeout(timer);
        reject(new Error('Video read error'));
      };
    });

    const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 1;
    const times = frameCount <= 1 ? [Math.min(0.4, duration * 0.3)] : [Math.min(0.4, duration * 0.2), Math.min(duration * 0.65, Math.max(0.8, duration - 0.3))];
    const frames: string[] = [];

    for (const t of times) {
      await new Promise<void>(resolve => {
        const timer = setTimeout(() => resolve(), 2000);
        const onSeeked = () => {
          clearTimeout(timer);
          video.removeEventListener('seeked', onSeeked);
          resolve();
        };
        video.addEventListener('seeked', onSeeked);
        try {
          video.currentTime = Math.max(0, Math.min(duration - 0.05, t));
        } catch {
          clearTimeout(timer);
          resolve();
        }
      });

      const w = Math.max(1, video.videoWidth || 480);
      const h = Math.max(1, video.videoHeight || 270);
      const ratio = Math.min(1, 512 / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(w * ratio));
      canvas.height = Math.max(1, Math.round(h * ratio));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        if (/^data:image\/jpeg;base64,/.test(dataUrl)) {
          frames.push(dataUrl);
        }
      }
    }
    return frames;
  } catch {
    return [];
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function moderatePostContent(payload: {
  text: string;
  images?: string[];
  videoFrames?: string[];
}): Promise<{ flagged: boolean; reason: string; category: string }> {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      return { flagged: false, reason: '', category: 'ok' };
    }
    const idToken = await currentUser.getIdToken();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14000);
    const res = await fetch('/api/moderate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`
      },
      body: JSON.stringify({
        text: (payload.text || '').slice(0, 1000),
        images: (payload.images || []).slice(0, 4),
        videoFrames: (payload.videoFrames || []).slice(0, 4)
      }),
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) return { flagged: false, reason: '', category: 'ok' };
    const data = (await res.json()) as { flagged?: boolean; reason?: string; category?: string };
    return {
      flagged: Boolean(data.flagged),
      reason: typeof data.reason === 'string' ? data.reason.trim().slice(0, 180) : '',
      category: typeof data.category === 'string' ? data.category : 'ok'
    };
  } catch {
    return { flagged: false, reason: '', category: 'ok' };
  }
}

export async function uploadThreadMediaFiles(
  userUid: string,
  items: Array<{ type: 'image' | 'video'; file: File }>
): Promise<ThreadMediaItem[]> {
  if (!Array.isArray(items) || items.length === 0) return [];
  const limited = items.slice(0, 4);
  const results: ThreadMediaItem[] = [];
  const cleanUid = sanitizeId(userUid, 'usr');

  const fallbackEdge = limited.length === 1 ? 1920 : limited.length === 2 ? 1600 : 1280;
  const fallbackBudget = limited.length === 1 ? 540000 : limited.length === 2 ? 310000 : 165000;

  for (let i = 0; i < limited.length; i += 1) {
    const entry = limited[i];
    if (entry.type === 'image') {
      const highResBlob = await compressThreadImageToBlob(entry.file, 2048, 0.92);
      const ext = entry.file.type === 'image/gif' ? 'gif' : 'webp';
      const storagePath = `threads/${cleanUid}/${Date.now()}_${i}.${ext}`;
      const cloudUrl = await tryUploadBlobToFirebaseStorage(storagePath, highResBlob, 10000);
      if (cloudUrl) {
        results.push({ type: 'image', url: cloudUrl });
      } else {
        const compressedDataUrl = await compressThreadImageToDataUrl(
          entry.file,
          fallbackEdge,
          fallbackBudget
        );
        results.push({ type: 'image', url: compressedDataUrl });
      }
    } else if (entry.type === 'video') {
      if (entry.file.size > 60 * 1024 * 1024) {
        throw new Error('Video tối đa 60MB. Vui lòng chọn video nhẹ hơn.');
      }
      const ext = entry.file.type === 'video/webm' ? 'webm' : entry.file.type === 'video/quicktime' ? 'mov' : 'mp4';
      const storagePath = `threads/${cleanUid}/${Date.now()}_${i}.${ext}`;
      const cloudUrl = await tryUploadBlobToFirebaseStorage(storagePath, entry.file, 25000);
      if (cloudUrl) {
        results.push({ type: 'video', url: cloudUrl });
      } else {
        if (entry.file.size <= 510 * 1024) {
          const rawDataUrl = await readFileAsDataUrl(entry.file);
          const normUrl = normalizeVideoDataUrl(
            rawDataUrl,
            ext === 'webm' ? 'video/webm' : ext === 'mov' ? 'video/quicktime' : 'video/mp4'
          );
          const safeDirect = sanitizeThreadMediaUrl('video', normUrl);
          if (safeDirect) {
            results.push({ type: 'video', url: safeDirect });
            continue;
          }
        }
        const optimizedVideoUrl = await transcodeVideoFileToDataUrl(entry.file, {
          maxDurationSec: 45,
          targetMaxDataChars: limited.length === 1 ? 700000 : 340000
        });
        results.push({ type: 'video', url: optimizedVideoUrl });
      }
    }
  }

  return results;
}

export async function uploadReplyMediaFile(
  userUid: string,
  entry: { type: 'image' | 'video'; file: File }
): Promise<ThreadMediaItem> {
  const cleanUid = sanitizeId(userUid, 'usr');
  if (entry.type === 'image') {
    const highResBlob = await compressThreadImageToBlob(entry.file, 1600, 0.9);
    const ext = entry.file.type === 'image/gif' ? 'gif' : 'webp';
    const storagePath = `replies/${cleanUid}/${Date.now()}.${ext}`;
    const cloudUrl = await tryUploadBlobToFirebaseStorage(storagePath, highResBlob, 8000);
    if (cloudUrl) return { type: 'image', url: cloudUrl };
    const compressedUrl = await compressThreadImageToDataUrl(entry.file, 1600, 480000);
    return { type: 'image', url: compressedUrl };
  }

  const meta = await getVideoMetadata(entry.file);
  if (meta.duration <= 0 || meta.duration >= 10) {
    throw new Error('Video bình luận phải ngắn hơn 10 giây.');
  }
  if (entry.file.size > 30 * 1024 * 1024) {
    throw new Error('Video bình luận tối đa 30MB.');
  }
  const ext = entry.file.type === 'video/webm' ? 'webm' : entry.file.type === 'video/quicktime' ? 'mov' : 'mp4';
  const storagePath = `replies/${cleanUid}/${Date.now()}.${ext}`;
  const cloudUrl = await tryUploadBlobToFirebaseStorage(storagePath, entry.file, 18000);
  if (cloudUrl) return { type: 'video', url: cloudUrl };

  if (entry.file.size <= 510 * 1024) {
    const rawDataUrl = await readFileAsDataUrl(entry.file);
    const normUrl = normalizeVideoDataUrl(
      rawDataUrl,
      ext === 'webm' ? 'video/webm' : ext === 'mov' ? 'video/quicktime' : 'video/mp4'
    );
    const safeDirect = sanitizeThreadMediaUrl('video', normUrl);
    if (safeDirect) return { type: 'video', url: safeDirect };
  }

  const transcoded = await transcodeVideoFileToDataUrl(entry.file, {
    maxEdge: 560,
    maxDurationSec: 10,
    targetMaxDataChars: 680000
  });
  return { type: 'video', url: transcoded };
}

export interface ChatMediaItem {
  type: 'image' | 'video' | 'audio';
  url: string;
  durationSec?: number;
}

export function sanitizeChatMediaUrl(type: 'image' | 'video' | 'audio', url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.length < 10 || trimmed.length > 720000) return '';
  if (/^https:\/\/firebasestorage\.googleapis\.com\/.+/.test(trimmed)) {
    return trimmed;
  }
  if (type === 'image' && /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  if (type === 'video' && /^data:video\/(mp4|webm|quicktime);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  if (type === 'audio' && /^data:audio\/(webm|mp4|ogg|mpeg|wav|aac);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  return '';
}

export function sanitizeChatMediaList(raw: unknown): ChatMediaItem[] {
  if (!Array.isArray(raw)) return [];
  const clean: ChatMediaItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const type =
      obj.type === 'video' ? 'video' : obj.type === 'audio' ? 'audio' : obj.type === 'image' ? 'image' : null;
    if (!type) continue;
    const url = sanitizeChatMediaUrl(type, obj.url);
    if (!url) continue;
    const rawDur = typeof obj.durationSec === 'number' && Number.isFinite(obj.durationSec)
      ? Math.max(0, Math.min(180, Math.round(obj.durationSec)))
      : undefined;
    clean.push({
      type,
      url,
      ...(rawDur !== undefined ? { durationSec: rawDur } : {})
    });
    if (clean.length >= 1) break;
  }
  return clean;
}

function normalizeAudioDataUrl(
  rawUrl: string,
  fallbackMime: 'audio/webm' | 'audio/mp4' | 'audio/ogg' | 'audio/mpeg' | 'audio/wav' | 'audio/aac' = 'audio/webm'
): string {
  const commaIdx = rawUrl.indexOf(',');
  if (commaIdx < 0) return '';
  const header = rawUrl.slice(0, commaIdx).toLowerCase();
  const payload = rawUrl.slice(commaIdx + 1).replace(/\s+/g, '');
  let baseMime = fallbackMime;
  if (header.includes('audio/mp4') || header.includes('audio/m4a')) baseMime = 'audio/mp4';
  else if (header.includes('audio/ogg')) baseMime = 'audio/ogg';
  else if (header.includes('audio/mpeg') || header.includes('audio/mp3')) baseMime = 'audio/mpeg';
  else if (header.includes('audio/wav')) baseMime = 'audio/wav';
  else if (header.includes('audio/aac')) baseMime = 'audio/aac';
  else if (header.includes('audio/webm')) baseMime = 'audio/webm';
  return `data:${baseMime};base64,${payload}`;
}

export async function uploadChatMediaAttachment(
  userUid: string,
  entry: { type: 'image' | 'video' | 'audio'; file: Blob; durationSec?: number }
): Promise<ChatMediaItem> {
  const cleanUid = sanitizeId(userUid, 'usr');
  if (entry.type === 'image') {
    const file = entry.file instanceof File
      ? entry.file
      : new File([entry.file], `chat_${Date.now()}.webp`, { type: entry.file.type || 'image/webp' });
    if (/^image\/(png|jpeg|webp|gif)$/.test(file.type) && file.size <= 515 * 1024) {
      const rawUrl = await readFileAsDataUrl(file);
      const safeDirect = sanitizeChatMediaUrl('image', rawUrl);
      if (safeDirect) return { type: 'image', url: safeDirect };
    }
    const highResBlob = await compressThreadImageToBlob(file, 2048, 0.94);
    const ext = file.type === 'image/gif' ? 'gif' : 'webp';
    const cloudUrl = await tryUploadBlobToFirebaseStorage(`chats/${cleanUid}/${Date.now()}.${ext}`, highResBlob, 4500);
    if (cloudUrl) return { type: 'image', url: cloudUrl };
    const dataUrl = await compressThreadImageToDataUrl(file, 2048, 705000);
    return { type: 'image', url: dataUrl };
  }

  if (entry.type === 'video') {
    const file = entry.file instanceof File
      ? entry.file
      : new File([entry.file], `chat_${Date.now()}.mp4`, { type: entry.file.type || 'video/mp4' });
    const meta = await getVideoMetadata(file);
    if (meta.duration <= 0 || meta.duration > 30) {
      throw new Error('Video gửi tin nhắn tối đa 30 giây.');
    }
    if (file.size > 45 * 1024 * 1024) {
      throw new Error('Video tối đa 45MB.');
    }
    const ext = file.type === 'video/webm' ? 'webm' : file.type === 'video/quicktime' ? 'mov' : 'mp4';
    const cloudUrl = await tryUploadBlobToFirebaseStorage(`chats/${cleanUid}/${Date.now()}.${ext}`, file, 22000);
    if (cloudUrl) return { type: 'video', url: cloudUrl, durationSec: Math.round(meta.duration) };

    if (file.size <= 510 * 1024) {
      const rawDataUrl = await readFileAsDataUrl(file);
      const normUrl = normalizeVideoDataUrl(
        rawDataUrl,
        ext === 'webm' ? 'video/webm' : ext === 'mov' ? 'video/quicktime' : 'video/mp4'
      );
      const safeDirect = sanitizeChatMediaUrl('video', normUrl);
      if (safeDirect) return { type: 'video', url: safeDirect, durationSec: Math.round(meta.duration) };
    }

    const transcoded = await transcodeVideoFileToDataUrl(file, {
      maxEdge: 480,
      maxDurationSec: 30,
      targetMaxDataChars: 690000
    });
    return { type: 'video', url: transcoded, durationSec: Math.round(meta.duration) };
  }

  // Voice / Audio attachment
  const cleanDur = typeof entry.durationSec === 'number' && Number.isFinite(entry.durationSec)
    ? Math.max(1, Math.min(180, Math.round(entry.durationSec)))
    : 1;
  const mime = (entry.file.type || '').toLowerCase();
  const ext = mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : mime.includes('mpeg') ? 'mp3' : 'webm';
  const cloudUrl = await tryUploadBlobToFirebaseStorage(`chats/${cleanUid}/${Date.now()}.${ext}`, entry.file, 10000);
  if (cloudUrl) {
    return { type: 'audio', url: cloudUrl, durationSec: cleanDur };
  }
  const rawAudioUrl = await readFileAsDataUrl(entry.file);
  const normalizedAudio = normalizeAudioDataUrl(rawAudioUrl);
  const safeAudio = sanitizeChatMediaUrl('audio', normalizedAudio);
  if (!safeAudio) {
    throw new Error('Đoạn ghi âm quá dài so với giới hạn lưu trữ. Vui lòng ghi âm ngắn hơn (dưới 45 giây).');
  }
  return { type: 'audio', url: safeAudio, durationSec: cleanDur };
}

export function getFacebookAvatarSvg(size = 38): string {
  return `
    <svg class="fb-default-avatar-svg" viewBox="0 0 36 36" width="${size}" height="${size}" aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill="var(--fb-avatar-bg, #e4e6eb)"/>
      <circle cx="18" cy="13.5" r="6" fill="var(--fb-avatar-figure, #8a8d91)"/>
      <path d="M7.5 30.5c0-5.8 4.7-10.5 10.5-10.5s10.5 4.7 10.5 10.5" fill="var(--fb-avatar-figure, #8a8d91)"/>
    </svg>
  `;
}

export function renderUserAvatarHtml(
  user: Pick<AppUser, 'name' | 'avatarUrl'> | null | undefined,
  size = 38
): string {
  const safeImg = sanitizeDataImageUrl(user?.avatarUrl, 200000);
  if (safeImg) {
    return `<img class="user-custom-avatar-img" src="${safeImg}" width="${size}" height="${size}" alt="${escapeHtml(user?.name || 'Avatar')}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block;" />`;
  }
  return getFacebookAvatarSvg(size);
}

export function getStyledNameClasses(
  user: Pick<AppUser, 'nameFont' | 'nameColor'> | null | undefined
): string {
  const font = sanitizeNameFont(user?.nameFont);
  const color = sanitizeNameColor(user?.nameColor);
  return `uname-font-${font} uname-color-${color}`;
}

function getEffectDefaultPair(color: NameColorKey): { from: string; to: string } {
  if (color === 'neon') return { from: '#7c3aed', to: '#a855f7' };
  if (color === 'cartoon') return { from: '#ec4899', to: '#4c0519' };
  if (color === 'pop') return { from: '#10b981', to: '#0f172a' };
  if (color === 'custom-gradient') return { from: '#f472b6', to: '#60a5fa' };
  return { from: DEFAULT_GRADIENT_FROM, to: DEFAULT_GRADIENT_TO };
}

export function getStyledNameAttrs(
  user: Pick<AppUser, 'nameFont' | 'nameColor' | 'nameGradientFrom' | 'nameGradientTo'> | null | undefined
): { className: string; styleAttr: string } {
  const className = getStyledNameClasses(user);
  const color = sanitizeNameColor(user?.nameColor);
  const customFrom = sanitizeHexColorOrEmpty(user?.nameGradientFrom);
  const customTo = sanitizeHexColorOrEmpty(user?.nameGradientTo);

  if (color === 'solid' || color === 'default') {
    if (customFrom) {
      return {
        className,
        styleAttr: ` style="--uname-solid-color:${customFrom};"`
      };
    }
    return { className, styleAttr: '' };
  }

  if (color === 'gradient' || color === 'neon' || color === 'cartoon' || color === 'pop' || color === 'custom-gradient') {
    const def = getEffectDefaultPair(color);
    const from = customFrom || def.from;
    const to = customTo || def.to;
    return {
      className,
      styleAttr: ` style="--uname-grad-from:${from};--uname-grad-to:${to};"`
    };
  }

  return { className, styleAttr: '' };
}

export function applyStyledNameToElement(
  el: HTMLElement | null | undefined,
  user: Pick<AppUser, 'nameFont' | 'nameColor' | 'nameGradientFrom' | 'nameGradientTo'> | null | undefined,
  baseClasses = ''
): void {
  if (!el) return;
  const { className } = getStyledNameAttrs(user);
  el.className = baseClasses ? `${baseClasses} ${className}` : className;
  const color = sanitizeNameColor(user?.nameColor);
  const customFrom = sanitizeHexColorOrEmpty(user?.nameGradientFrom);
  const customTo = sanitizeHexColorOrEmpty(user?.nameGradientTo);

  el.style.removeProperty('--uname-solid-color');
  el.style.removeProperty('--uname-grad-from');
  el.style.removeProperty('--uname-grad-to');

  if ((color === 'solid' || color === 'default') && customFrom) {
    el.style.setProperty('--uname-solid-color', customFrom);
  } else if (color === 'gradient' || color === 'neon' || color === 'cartoon' || color === 'pop' || color === 'custom-gradient') {
    const def = getEffectDefaultPair(color);
    el.style.setProperty('--uname-grad-from', customFrom || def.from);
    el.style.setProperty('--uname-grad-to', customTo || def.to);
  }
}

export function renderStyledNameHtml(
  name: string,
  user?: Pick<AppUser, 'nameColor'> | null
): string {
  const safeText = name || '';
  const color = sanitizeNameColor(user?.nameColor);
  if (color !== 'gummy' && color !== 'prism') {
    return escapeHtml(safeText);
  }
  const chars = Array.from(safeText);
  let colorIdx = 0;
  return chars
    .map(ch => {
      if (/\s/.test(ch)) return escapeHtml(ch);
      const cls = `uname-ch-${colorIdx % 6}`;
      colorIdx += 1;
      return `<span class="${cls}">${escapeHtml(ch)}</span>`;
    })
    .join('');
}

export const CUSTOM_BADGE_CATALOG = [
  { key: 'newcomer', name: 'Cư dân mới (NEW)' },
  { key: 'crown', name: 'Vương miện' },
  { key: 'trophy', name: 'Cúp quán quân' },
  { key: 'star', name: 'Ngôi sao đóng góp' },
  { key: 'year1', name: 'Huy chương 1 năm' },
  { key: 'year2', name: 'Khiên 2 năm' },
  { key: 'leaf', name: 'Lá rừng Tây Nguyên' },
  { key: 'shield', name: 'Khiên kiểm duyệt' },
  { key: 'quill', name: 'Bút lông dịch giả' },
  { key: 'flame', name: 'Ngọn lửa nhiệt huyết' },
  { key: 'diamond', name: 'Kim cương danh dự' },
  { key: 'medal', name: 'Huy chương danh dự' },
  { key: 'book', name: 'Sách từ điển' },
  { key: 'compass', name: 'La bàn khám phá' },
  { key: 'spark', name: 'Tia sáng ngôn ngữ' }
];

export const NEWCOMER_TTL_MS = 30 * 86400000;
export const PROFILE_STYLE_REQUIRED_BADGES = 3;
export const MILESTONE_CUSTOM_BADGE_WORDS = 100;

export const SYSTEM_DEFAULT_BADGES: SystemBadgeDef[] = [
  { autoKey: 'auto_newcomer', label: 'Cư dân mới đến', icon: 'newcomer', color: 'gray', ruleDesc: 'Tự cấp khi tạo tài khoản · Tự ẩn sau 30 ngày' },
  { autoKey: 'auto_contrib_1', label: 'Người đóng góp (1+ từ)', icon: 'book', color: 'silver', ruleDesc: 'Hạng Bạc · Khi có 1 từ được Admin duyệt' },
  { autoKey: 'auto_contrib_5', label: 'Người đóng góp II (5+ từ)', icon: 'book', color: 'green', ruleDesc: 'Thăng hạng Xanh lá · Đạt 5 từ được duyệt' },
  { autoKey: 'auto_contrib_10', label: 'Người đóng góp III (10+ từ)', icon: 'book', color: 'blue', ruleDesc: 'Thăng hạng Xanh dương · Đạt 10 từ được duyệt' },
  { autoKey: 'auto_contrib_20', label: 'Dịch giả Jrai (20+ từ)', icon: 'book', color: 'purple', ruleDesc: 'Thăng hạng Tím · Đạt 20 từ được duyệt' },
  { autoKey: 'auto_contrib_35', label: 'Học giả Tây Nguyên (35+ từ)', icon: 'book', color: 'rose', ruleDesc: 'Thăng hạng Đỏ · Đạt 35 từ được duyệt' },
  {
    autoKey: 'auto_contrib_100',
    label: 'Đại sứ Ngôn ngữ (100+ từ)',
    icon: 'book',
    color: 'gradient',
    gradientFrom: '#f472b6',
    gradientTo: '#60a5fa',
    ruleDesc: 'Đạt 100+ từ · Mở khóa tùy biến 2 màu huy hiệu'
  },
  { autoKey: 'auto_post_1', label: 'Đăng bài đầu tiên', icon: 'quill', color: 'gray', ruleDesc: 'Đăng bài thảo luận đầu tiên' },
  { autoKey: 'auto_post_5', label: 'Cây bút cộng đồng (5+ bài)', icon: 'quill', color: 'green', ruleDesc: 'Đăng 5 bài thảo luận' },
  { autoKey: 'auto_post_15', label: 'Ngòi bút năng nổ (15+ bài)', icon: 'quill', color: 'blue', ruleDesc: 'Đăng 15 bài thảo luận' },
  { autoKey: 'auto_post_30', label: 'Người truyền lửa (30+ bài)', icon: 'flame', color: 'purple', ruleDesc: 'Đăng 30 bài thảo luận' },
  { autoKey: 'auto_quiz_1', label: 'Tân binh luyện từ', icon: 'compass', color: 'gray', ruleDesc: 'Hoàn thành 1 lượt luyện tập 10 từ' },
  { autoKey: 'auto_quiz_5', label: 'Chăm chỉ luyện từ (5+ lượt)', icon: 'compass', color: 'green', ruleDesc: 'Hoàn thành 5 lượt luyện tập 10 từ' },
  { autoKey: 'auto_quiz_15', label: 'Bậc thầy trí nhớ (15+ lượt)', icon: 'diamond', color: 'blue', ruleDesc: 'Hoàn thành 15 lượt luyện tập 10 từ' },
  { autoKey: 'auto_quiz_perfect', label: 'Thủ khoa 10/10', icon: 'medal', color: 'gold', ruleDesc: 'Đạt điểm tuyệt đối 10/10 bài kiểm tra' },
  { autoKey: 'auto_fav_10', label: 'Người sưu tầm (10+ từ lưu)', icon: 'spark', color: 'green', ruleDesc: 'Lưu ít nhất 10 từ yêu thích' },
  { autoKey: 'auto_year1', label: '1 năm đồng hành', icon: 'year1', color: 'green', ruleDesc: 'Tài khoản gắn bó 1 năm' },
  { autoKey: 'auto_year2', label: '2 năm đồng hành', icon: 'year2', color: 'purple', ruleDesc: 'Tài khoản gắn bó 2 năm' },
  { autoKey: 'auto_admin', label: 'Quản trị viên (Admin)', icon: 'crown', color: 'gold', ruleDesc: 'Quản trị viên hệ thống' },
  { autoKey: 'auto_top1', label: 'Top 1 Bảng Vàng', icon: 'trophy', color: 'gold', ruleDesc: 'Đứng hạng 1 Bảng Vàng' }
];

export const PRESET_BADGE_TEMPLATES: Array<{
  label: string;
  icon: string;
  color: string;
  gradientFrom?: string;
  gradientTo?: string;
}> = [
  { label: 'Cư dân mới đến', icon: 'newcomer', color: 'gray' },
  { label: 'Đăng bài đầu tiên', icon: 'quill', color: 'gray' },
  { label: 'Người đóng góp (1+ từ)', icon: 'book', color: 'silver' },
  { label: '1 năm đồng hành', icon: 'year1', color: 'green' },
  { label: 'Người đóng góp II (5+ từ)', icon: 'book', color: 'green' },
  { label: 'Người đóng góp III (10+ từ)', icon: 'book', color: 'blue' },
  { label: 'Dịch giả Jrai (20+ từ)', icon: 'book', color: 'purple' },
  { label: '2 năm đồng hành', icon: 'year2', color: 'purple' },
  { label: 'Kiểm duyệt viên', icon: 'shield', color: 'purple' },
  { label: 'Học giả Tây Nguyên (35+ từ)', icon: 'book', color: 'rose' },
  { label: 'Top 1 Bảng Vàng', icon: 'trophy', color: 'gold' },
  { label: 'Đại sứ Ngôn ngữ (100+ từ)', icon: 'book', color: 'gradient', gradientFrom: '#f472b6', gradientTo: '#60a5fa' }
];

let badgeSvgUidCounter = 0;

export function getBadgeEmblemSvg(
  iconKey = 'star',
  colorKey = 'gray',
  size = 20,
  gradientFrom?: string,
  gradientTo?: string
): string {
  const isGradient = colorKey === 'gradient';
  const fromHex = sanitizeHexColor(gradientFrom, DEFAULT_GRADIENT_FROM);
  const toHex = sanitizeHexColor(gradientTo, DEFAULT_GRADIENT_TO);
  badgeSvgUidCounter = (badgeSvgUidCounter + 1) % 1000000;
  const gradId = `jfBdgGrad_${badgeSvgUidCounter}`;
  const ringId = `jfBdgRing_${badgeSvgUidCounter}`;

  const baseTheme = BADGE_COLOR_THEMES[colorKey] || BADGE_COLOR_THEMES.gray;
  const t = isGradient
    ? {
        bg: `url(#${ringId})`,
        stroke: fromHex,
        fill: `url(#${gradId})`,
        accent: toHex,
        text: '#3b0764'
      }
    : baseTheme;

  const defs = isGradient
    ? `<defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${fromHex}"/>
          <stop offset="100%" stop-color="${toHex}"/>
        </linearGradient>
        <linearGradient id="${ringId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${fromHex}" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="${toHex}" stop-opacity="0.2"/>
        </linearGradient>
      </defs>`
    : '';

  let artwork = '';

  switch (iconKey) {
    case 'crown':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M7.5 21.5L6.5 12L11.8 15.5L16 8.5L20.2 15.5L25.5 12L24.5 21.5H7.5Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="8" y="22.5" width="16" height="2.4" rx="1.2" fill="${t.stroke}"/>
        <circle cx="16" cy="16.8" r="1.7" fill="${t.accent}"/>
      `;
      break;
    case 'trophy':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M10.5 9H21.5V14.5C21.5 17.5 19 20 16 20C13 20 10.5 17.5 10.5 14.5V9Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4"/>
        <path d="M10.5 10.5H7.8C7.8 13.5 9 15.2 10.7 15.6" fill="none" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M21.5 10.5H24.2C24.2 13.5 23 15.2 21.3 15.6" fill="none" stroke="${t.stroke}" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M16 20V23.2M12 24.2H20" stroke="${t.stroke}" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="16" cy="14" r="1.6" fill="${t.accent}"/>
      `;
      break;
    case 'year1':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M9 19.5C7 16.5 7.5 11.5 11 9.5M23 19.5C25 16.5 24.5 11.5 21 9.5" fill="none" stroke="${t.fill}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="16" cy="15.5" r="6.5" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.3"/>
        <path d="M14.3 13.2L16.3 11.8V19.2M14.2 19.2H18.2" fill="none" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
    case 'year2':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M9 9.5L16 7L23 9.5V16.5C23 20.8 19.8 23.7 16 25C12.2 23.7 9 20.8 9 16.5V9.5Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M13.5 13.5C13.5 12.1 14.6 11.2 16 11.2C17.4 11.2 18.4 12.1 18.4 13.3C18.4 14.8 16.6 15.8 13.8 18.8H18.6" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
    case 'leaf':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M8.5 23.5C8.5 14 14.5 8 24 8C24 17.5 18 23.5 8.5 23.5Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M8.5 23.5L19.5 12.5M14 18H18.5M16 16V12" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>
      `;
      break;
    case 'shield':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M9.5 9L16 6.8L22.5 9V16.2C22.5 20.4 19.6 23.5 16 25C12.4 23.5 9.5 20.4 9.5 16.2V9Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4"/>
        <path d="M12.5 16L15 18.5L19.8 13.2" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      `;
      break;
    case 'quill':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M23.5 7.5C17.5 8 12.5 12 11 18.5L8.5 23.5L13.5 21C19.5 19.5 23 14.2 23.5 7.5Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M8.5 23.5L19.5 11.5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>
      `;
      break;
    case 'flame':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M16 6.5C16 6.5 22.5 12 22.5 17.5C22.5 21.4 19.6 24.5 16 24.5C12.4 24.5 9.5 21.4 9.5 17.5C9.5 14.5 11.2 12 12.6 10.6C12.8 12.6 14 13.6 14 13.6C14 10.5 16 6.5 16 6.5Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M16 15.2C17.8 17 18.5 18.6 18.5 20.2C18.5 21.7 17.4 22.8 16 22.8C14.6 22.8 13.5 21.7 13.5 20.2C13.5 18.6 14.3 17 16 15.2Z" fill="${t.accent}"/>
      `;
      break;
    case 'diamond':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <polygon points="11,9.5 21,9.5 25,14.5 16,24.5 7,14.5" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <polyline points="7,14.5 25,14.5" stroke="#ffffff" stroke-width="1.2"/>
        <polyline points="11,9.5 16,24.5 21,9.5" fill="none" stroke="${t.accent}" stroke-width="1.2"/>
      `;
      break;
    case 'medal':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M11.5 6.5L14.5 13H10.5L8 6.5H11.5Z" fill="${t.accent}"/>
        <path d="M20.5 6.5L17.5 13H21.5L24 6.5H20.5Z" fill="${t.stroke}"/>
        <circle cx="16" cy="18" r="6.2" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4"/>
        <circle cx="16" cy="18" r="2.6" fill="#ffffff"/>
      `;
      break;
    case 'book':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M8.5 9.5C11 9.5 14 10.2 16 11.8C18 10.2 21 9.5 23.5 9.5V21.5C21 21.5 18 22.2 16 23.5C14 22.2 11 21.5 8.5 21.5V9.5Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.4" stroke-linejoin="round"/>
        <line x1="16" y1="11.8" x2="16" y2="23.5" stroke="#ffffff" stroke-width="1.4"/>
      `;
      break;
    case 'compass':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <circle cx="16" cy="16" r="8.2" fill="none" stroke="${t.stroke}" stroke-width="1.5"/>
        <polygon points="16,9.2 18.6,16 16,22.8 13.4,16" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.2" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="1.6" fill="${t.accent}"/>
      `;
      break;
    case 'spark':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <path d="M16 6.5L18.4 13.6L25.5 16L18.4 18.4L16 25.5L13.6 18.4L6.5 16L13.6 13.6L16 6.5Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="16" cy="16" r="2" fill="#ffffff"/>
      `;
      break;
    case 'newcomer':
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <circle cx="10.8" cy="12.2" r="3" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.15"/>
        <path d="M5.4 22.6C5.6 18.8 7.8 16.9 10.8 16.9C13.8 16.9 16 18.8 16.2 22.6Z" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.15" stroke-linejoin="round"/>
        <rect x="14.2" y="11" width="14.4" height="8.4" rx="2.5" fill="${t.stroke}" stroke="#ffffff" stroke-width="0.9"/>
        <text x="21.4" y="17" text-anchor="middle" font-size="5.2" font-weight="800" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" letter-spacing="0.2">NEW</text>
      `;
      break;
    case 'star':
    default:
      artwork = `
        <circle cx="16" cy="16" r="14.5" fill="${t.bg}" stroke="${t.stroke}" stroke-width="1.5"/>
        <polygon points="16,6.8 18.7,12.4 24.8,13.2 20.4,17.5 21.4,23.6 16,20.7 10.6,23.6 11.6,17.5 7.2,13.2 13.3,12.4" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="16" cy="15.8" r="2.2" fill="${t.accent}"/>
      `;
      break;
  }

  return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">${defs}${artwork}</svg>`;
}

export function getBadgeVisualHtml(
  badge: Pick<BadgeObj, 'icon' | 'color' | 'gradientFrom' | 'gradientTo' | 'imageUrl' | 'label'>,
  size = 20
): string {
  const safeImg = sanitizeDataImageUrl(badge.imageUrl, 120000);
  if (safeImg) {
    return `<img class="badge-custom-img" src="${safeImg}" width="${size}" height="${size}" alt="" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;display:block;" />`;
  }
  return getBadgeEmblemSvg(badge.icon, badge.color, size, badge.gradientFrom, badge.gradientTo);
}

export const BADGE_TIER_RANK: Record<string, number> = {
  gradient: 8,
  gold: 7,
  rose: 6,
  purple: 5,
  blue: 4,
  green: 3,
  silver: 2,
  gray: 1
};

export function sortBadgesByTier(badges: BadgeObj[]): BadgeObj[] {
  return [...badges].sort((a, b) => {
    const rB = BADGE_TIER_RANK[b.color] || 1;
    const rA = BADGE_TIER_RANK[a.color] || 1;
    return rB - rA;
  });
}

export function renderBadgeSymbolHtml(badge: BadgeObj, sizeClass = ''): string {
  const size = sizeClass === 'sm' ? 17 : 20;
  const label = badge.label || 'Danh hiệu';
  return `<span class="badge-symbol-only ${sizeClass}" data-badge-title="${escapeHtml(label)}" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">${getBadgeVisualHtml(badge, size)}</span>`;
}

export function renderBadgesWithCapHtml(
  badges: BadgeObj[],
  maxVisible = 4,
  sizeClass = 'sm'
): string {
  if (!Array.isArray(badges) || badges.length === 0) return '';
  const sorted = sortBadgesByTier(badges);
  const visible = sorted.slice(0, maxVisible);
  const hidden = sorted.slice(maxVisible);
  const visibleHtml = visible.map(b => renderBadgeSymbolHtml(b, sizeClass)).join('');
  if (hidden.length === 0) return visibleHtml;
  const hiddenTitles = hidden.map(b => b.label || 'Danh hiệu').join(', ');
  const fullTooltip = `Còn ${hidden.length} danh hiệu: ${hiddenTitles}`;
  return `${visibleHtml}<span class="badge-overflow-pill ${sizeClass}" data-badge-title="${escapeHtml(fullTooltip)}" title="${escapeHtml(fullTooltip)}" aria-label="${escapeHtml(fullTooltip)}">+${hidden.length}</span>`;
}

export function inferBadgeVisual(cleanLabel: string): { icon: string; color: string } {
  const lower = (cleanLabel || '').toLowerCase();
  if (lower.includes('admin') || lower.includes('quản trị')) return { icon: 'crown', color: 'gold' };
  if (lower.includes('top 1') || lower.includes('bảng vàng') || lower.includes('quán quân')) return { icon: 'trophy', color: 'gold' };
  if (lower.includes('học giả') || lower.includes('nhiệt huyết') || lower.includes('lửa')) return { icon: 'flame', color: 'rose' };
  if (lower.includes('2 năm')) return { icon: 'year2', color: 'purple' };
  if (lower.includes('kiểm duyệt') || lower.includes('sáng tạo')) return { icon: 'shield', color: 'purple' };
  if (lower.includes('cây bút') || lower.includes('dịch giả') || lower.includes('tích cực') || lower.includes('tiên phong')) {
    return { icon: 'quill', color: 'blue' };
  }
  if (lower.includes('1 năm')) return { icon: 'year1', color: 'green' };
  if (lower.includes('chuyên gia') || lower.includes('đóng góp')) return { icon: 'star', color: 'green' };
  if (lower.includes('từ đầu tiên') || lower.includes('đăng bài đầu tiên') || lower.includes('thành viên mới')) {
    return { icon: lower.includes('từ') ? 'book' : lower.includes('bài') ? 'quill' : 'spark', color: 'gray' };
  }
  return { icon: 'star', color: 'gray' };
}

export function normalizeBadge(rawBadge: unknown): BadgeObj | null {
  if (!rawBadge) return null;
  if (typeof rawBadge === 'object' && 'label' in rawBadge) {
    const obj = rawBadge as Partial<BadgeObj>;
    const label = String(obj.label || '').trim().slice(0, 40);
    if (!label) return null;
    const inferred = inferBadgeVisual(label);
    const safeImg = sanitizeDataImageUrl(obj.imageUrl, 120000);
    const color = sanitizeBadgeColor(obj.color, inferred.color);
    const gFrom = color === 'gradient' ? sanitizeHexColor(obj.gradientFrom, DEFAULT_GRADIENT_FROM) : undefined;
    const gTo = color === 'gradient' ? sanitizeHexColor(obj.gradientTo, DEFAULT_GRADIENT_TO) : undefined;
    return {
      icon: obj.icon || inferred.icon,
      label,
      color,
      ...(gFrom && gTo ? { gradientFrom: gFrom, gradientTo: gTo } : {}),
      ...(safeImg ? { imageUrl: safeImg } : {})
    };
  }
  const rawStr = String(rawBadge).trim();
  if (!rawStr) return null;
  const stripped = rawStr
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
    .trim();
  const label = (stripped || rawStr).slice(0, 40);
  const inferred = inferBadgeVisual(label);
  return { icon: inferred.icon, label, color: inferred.color };
}

export function hasUnlockedProfileEffects(
  user: Pick<AppUser, 'role'> | null | undefined,
  badgeCount: number
): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return badgeCount >= PROFILE_STYLE_REQUIRED_BADGES;
}

export function canCustomizeMilestoneBadge(
  user: Pick<AppUser, 'role' | 'wordsAdded'> | null | undefined
): boolean {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return (Number(user.wordsAdded) || 0) >= MILESTONE_CUSTOM_BADGE_WORDS;
}

export function resolveSystemBadge(
  autoKey: string,
  systemOverrides?: Record<string, SystemBadgeOverride>
): BadgeObj {
  const def = SYSTEM_DEFAULT_BADGES.find(d => d.autoKey === autoKey);
  const ov = systemOverrides?.[autoKey];
  const color = sanitizeBadgeColor(ov?.color || def?.color, 'gray');
  const gFrom = color === 'gradient' ? sanitizeHexColor(ov?.gradientFrom || def?.gradientFrom, DEFAULT_GRADIENT_FROM) : undefined;
  const gTo = color === 'gradient' ? sanitizeHexColor(ov?.gradientTo || def?.gradientTo, DEFAULT_GRADIENT_TO) : undefined;
  const safeImg = sanitizeDataImageUrl(ov?.imageUrl, 120000);
  return {
    icon: ov?.icon || def?.icon || 'star',
    label: (ov?.label || def?.label || 'Danh hiệu').slice(0, 40),
    color,
    ...(gFrom && gTo ? { gradientFrom: gFrom, gradientTo: gTo } : {}),
    ...(safeImg ? { imageUrl: safeImg } : {}),
    isAuto: true,
    autoKey
  };
}

export function getUserBadges(
  user: AppUser | null | undefined,
  isTop1 = false,
  stats?: { postsCount?: number; favoritesCount?: number },
  systemOverrides?: Record<string, SystemBadgeOverride>
): BadgeObj[] {
  if (!user) return [];
  const badges: BadgeObj[] = [];
  const suppressed = Array.isArray(user.suppressedAutoBadges) ? user.suppressedAutoBadges : [];

  function pushUnique(badgeObj: BadgeObj | null) {
    if (!badgeObj || !badgeObj.label) return;
    const key = badgeObj.label.toLowerCase();
    if (!badges.some(existing => existing.label.toLowerCase() === key)) {
      badges.push(badgeObj);
    }
  }

  function pushSystem(autoKey: string, extra?: Partial<BadgeObj>) {
    if (suppressed.includes(autoKey)) return;
    const resolved = resolveSystemBadge(autoKey, systemOverrides);
    pushUnique(extra ? { ...resolved, ...extra } : resolved);
  }

  // Bậc 7 (Vàng): Admin & Top 1
  if (user.role === 'admin') {
    pushSystem('auto_admin');
  }
  if (isTop1) {
    pushSystem('auto_top1');
  }

  // Tiến trình đóng góp từ vựng (huy hiệu quyển sách thăng cấp dần):
  // 1 từ (Bạc) -> 5 từ (Xanh lá) -> 10 từ (Xanh dương) -> 20 từ (Tím) -> 35 từ (Đỏ) -> 100+ từ (Tùy biến 2 màu)
  const wordsCount = Number(user.wordsAdded) || 0;
  if (wordsCount >= 100) {
    const uFrom = user.badgeGradientFrom ? sanitizeHexColor(user.badgeGradientFrom, DEFAULT_GRADIENT_FROM) : undefined;
    const uTo = user.badgeGradientTo ? sanitizeHexColor(user.badgeGradientTo, DEFAULT_GRADIENT_TO) : undefined;
    pushSystem('auto_contrib_100', {
      color: 'gradient',
      gradientFrom: uFrom || DEFAULT_GRADIENT_FROM,
      gradientTo: uTo || DEFAULT_GRADIENT_TO
    });
  } else if (wordsCount >= 35) {
    pushSystem('auto_contrib_35');
  } else if (wordsCount >= 20) {
    pushSystem('auto_contrib_20');
  } else if (wordsCount >= 10) {
    pushSystem('auto_contrib_10');
  } else if (wordsCount >= 5) {
    pushSystem('auto_contrib_5');
  } else if (wordsCount >= 1) {
    pushSystem('auto_contrib_1');
  }

  // Tiến trình bài viết cộng đồng: 1 (Xám) -> 5 (Xanh lá) -> 15 (Xanh dương) -> 30 (Tím)
  const postsCount = Number(stats?.postsCount) || 0;
  if (postsCount >= 30) {
    pushSystem('auto_post_30');
  } else if (postsCount >= 15) {
    pushSystem('auto_post_15');
  } else if (postsCount >= 5) {
    pushSystem('auto_post_5');
  } else if (postsCount >= 1) {
    pushSystem('auto_post_1');
  }

  // Tiến trình luyện tập 10 từ: 1 (Xám) -> 5 (Xanh lá) -> 15 (Xanh dương) + Thủ khoa 10/10 (Vàng)
  const quizCount = Number(user.quizCount) || 0;
  const bestScore = Number(user.bestQuizScore) || 0;
  if (bestScore >= 10) {
    pushSystem('auto_quiz_perfect');
  }
  if (quizCount >= 15) {
    pushSystem('auto_quiz_15');
  } else if (quizCount >= 5) {
    pushSystem('auto_quiz_5');
  } else if (quizCount >= 1) {
    pushSystem('auto_quiz_1');
  }

  // Sưu tầm từ yêu thích
  const favCount = Number(stats?.favoritesCount) || 0;
  if (favCount >= 10) {
    pushSystem('auto_fav_10');
  }

  // Thâm niên: 1 năm (Xanh lá) -> 2 năm (Tím)
  if (user.joinedAt) {
    const years = (Date.now() - Number(user.joinedAt)) / (365 * 86400000);
    if (years >= 2) {
      pushSystem('auto_year2');
    } else if (years >= 1) {
      pushSystem('auto_year1');
    }
  }

  // Cư dân mới đến: Có sẵn khi tạo tài khoản và tự biến mất sau 30 ngày
  const accountAgeMs = user.joinedAt ? Date.now() - Number(user.joinedAt) : 0;
  if (accountAgeMs >= 0 && accountAgeMs <= NEWCOMER_TTL_MS && !suppressed.includes('auto_newbie')) {
    pushSystem('auto_newcomer');
  }

  if (Array.isArray(user.badges)) {
    user.badges.forEach(raw => {
      const norm = normalizeBadge(raw);
      if (!norm) return;
      const lower = norm.label.toLowerCase();
      if (lower === 'admin' && badges.some(b => b.autoKey === 'auto_admin')) return;
      if ((lower === '1 năm' || lower === '1 năm đồng hành') && badges.some(b => b.autoKey === 'auto_year1')) return;
      if ((lower === '2 năm' || lower === '2 năm đồng hành') && badges.some(b => b.autoKey === 'auto_year2')) return;
      if (lower === 'top 1 bxh' && badges.some(b => b.autoKey === 'auto_top1')) return;
      pushUnique(norm);
    });
  }

  return badges;
}

// ============================================================================
// AUTHENTICATION & ADMIN CHECK
// ============================================================================
export function formatGoogleAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  if (code === 'auth/unauthorized-domain') {
    return `Tên miền "${host}" chưa được cấp phép trong Firebase. Hãy vào Firebase Console → Authentication → Settings → Authorized domains → Add domain để thêm "${host}".`;
  }
  if (code === 'auth/popup-blocked') {
    return 'Trình duyệt đang chặn cửa sổ đăng nhập Google (Popup). Hãy cho phép mở cửa sổ bật lên rồi thử lại.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Bạn đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Lỗi kết nối mạng tới Google/Firebase. Vui lòng kiểm tra mạng rồi thử lại.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Phương thức đăng nhập Google chưa được bật trong Firebase Console (Authentication → Sign-in method).';
  }
  return `Đăng nhập Google thất bại${code ? ` (${code})` : ''}. Vui lòng thử lại.`;
}

export async function signInWithGoogle(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(callback: (fbUser: FirebaseUser | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

export async function checkIsFirebaseAdmin(fbUser: FirebaseUser | null): Promise<boolean> {
  if (!fbUser || !fbUser.emailVerified) return false;
  if (fbUser.email?.toLowerCase() === ROOT_ADMIN_EMAIL.toLowerCase()) return true;
  const path = `admins/${fbUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', fbUser.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export const USERNAME_MIN_LEN = 4;
export const USERNAME_MAX_LEN = 20;
export const DISPLAY_NAME_MIN_LEN = 2;
export const DISPLAY_NAME_MAX_LEN = 24;

let activeRegistrationPromise: Promise<void> | null = null;

export function normalizeUsername(raw: string): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
}

export function validateUsernameForRegister(raw: string): {
  valid: boolean;
  username: string;
  error?: string;
} {
  const trimmed = String(raw || '').trim();
  if (!trimmed) {
    return { valid: false, username: '', error: 'Vui lòng nhập tên đăng nhập.' };
  }
  if (/\s/.test(trimmed)) {
    return { valid: false, username: '', error: 'Tên đăng nhập không được chứa khoảng trắng.' };
  }
  if (
    /^(https?:\/\/|www\.)/i.test(trimmed) ||
    trimmed.includes('/') ||
    trimmed.includes('?') ||
    trimmed.includes('=') ||
    trimmed.includes('@') ||
    trimmed.includes('.')
  ) {
    return {
      valid: false,
      username: '',
      error: 'Tên đăng nhập không được chứa đường dẫn (URL), email hoặc dấu chấm.'
    };
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return {
      valid: false,
      username: '',
      error: 'Tên đăng nhập chỉ được dùng chữ cái không dấu (a-z), số (0-9), dấu _ hoặc -.'
    };
  }
  const lower = trimmed.toLowerCase();
  if (lower.length < USERNAME_MIN_LEN || lower.length > USERNAME_MAX_LEN) {
    return {
      valid: false,
      username: lower,
      error: `Tên đăng nhập phải dài từ ${USERNAME_MIN_LEN} đến ${USERNAME_MAX_LEN} ký tự.`
    };
  }
  if (!/^[a-z0-9]/.test(lower)) {
    return {
      valid: false,
      username: lower,
      error: 'Tên đăng nhập phải bắt đầu bằng chữ cái hoặc số.'
    };
  }
  return { valid: true, username: lower };
}

export function validateDisplayName(raw: string): {
  valid: boolean;
  name: string;
  error?: string;
} {
  const collapsed = String(raw || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!collapsed) {
    return { valid: false, name: '', error: 'Tên hiển thị không được để trống.' };
  }
  if (
    /https?:\/\//i.test(collapsed) ||
    /www\./i.test(collapsed) ||
    /%[0-9a-f]{2}/i.test(collapsed) ||
    /[a-z0-9-]+\.(com|net|org|vn|app|io|dev|xyz|info|me|co|edu|gov)(\/|\?|$)/i.test(collapsed)
  ) {
    return {
      valid: false,
      name: '',
      error: 'Tên hiển thị không được chứa đường dẫn website hoặc link.'
    };
  }
  if (collapsed.length < DISPLAY_NAME_MIN_LEN || collapsed.length > DISPLAY_NAME_MAX_LEN) {
    return {
      valid: false,
      name: collapsed,
      error: `Tên hiển thị phải từ ${DISPLAY_NAME_MIN_LEN} đến ${DISPLAY_NAME_MAX_LEN} ký tự.`
    };
  }
  return { valid: true, name: collapsed };
}

export interface PasswordValidationResult {
  valid: boolean;
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    asciiOnly: boolean;
  };
  error?: string;
}

export function validateStrongPassword(password: string): PasswordValidationResult {
  const pw = String(password || '');
  const checks = {
    minLength: pw.length > 8 && pw.length <= 64,
    hasUpper: /[A-Z]/.test(pw),
    hasLower: /[a-z]/.test(pw),
    hasNumber: /[0-9]/.test(pw),
    asciiOnly: pw.length > 0 && /^[\x21-\x7E]+$/.test(pw)
  };

  if (!checks.asciiOnly) {
    return {
      valid: false,
      checks,
      error: 'Mật khẩu chỉ gồm các ký tự chuẩn trên bàn phím (không khoảng trắng, không dấu tiếng Việt hoặc emoji).'
    };
  }
  if (!checks.minLength) {
    return {
      valid: false,
      checks,
      error: 'Mật khẩu phải dài trên 8 ký tự (tối thiểu 9 ký tự, tối đa 64 ký tự).'
    };
  }
  if (!checks.hasUpper) {
    return { valid: false, checks, error: 'Mật khẩu phải có ít nhất 1 chữ cái in hoa (A-Z).' };
  }
  if (!checks.hasLower) {
    return { valid: false, checks, error: 'Mật khẩu phải có ít nhất 1 chữ cái thường (a-z).' };
  }
  if (!checks.hasNumber) {
    return { valid: false, checks, error: 'Mật khẩu phải có ít nhất 1 chữ số (0-9).' };
  }
  return { valid: true, checks };
}

export function validateVietnamPhone(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[\s\-().]/g, '');
  if (!cleaned) {
    return { valid: true, normalized: '' };
  }
  if (cleaned.startsWith('+84') || /^84\d{9}$/.test(cleaned)) {
    return {
      valid: false,
      normalized: cleaned,
      error: 'Số điện thoại Việt Nam phải bắt đầu bằng số 0 (ví dụ: 0912345678), không dùng +84.'
    };
  }
  if (!cleaned.startsWith('0')) {
    return {
      valid: false,
      normalized: cleaned,
      error: 'Số điện thoại Việt Nam bắt buộc bắt đầu bằng số 0 (ví dụ: 0912345678).'
    };
  }
  if (!/^0\d{9}$/.test(cleaned)) {
    return {
      valid: false,
      normalized: cleaned,
      error: 'Số điện thoại Việt Nam phải gồm đúng 10 chữ số bắt đầu bằng số 0 (ví dụ: 0912345678).'
    };
  }
  // Authentic active Vietnam 10-digit mobile prefixes:
  // Viettel (032-039, 086, 096-098), Vinaphone (081-085, 088, 091, 094), MobiFone (070, 076-079, 089, 090, 093),
  // Vietnamobile (052, 056, 058, 092), Gmobile (059, 099), Wintel/iTelecom (055, 087). Excludes defunct 095.
  if (!/^0(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-46-9])\d{7}$/.test(cleaned)) {
    return {
      valid: false,
      normalized: cleaned,
      error: 'Đầu số nhà mạng Việt Nam không hợp lệ. Các đầu số đúng: 032–039, 052, 055, 056, 058, 059, 070, 076–079, 081–089, 090–094, 096–099.'
    };
  }
  const tail7 = cleaned.slice(3);
  if (/^(\d)\1{6}$/.test(tail7) || tail7 === '1234567' || tail7 === '0123456' || tail7 === '7654321') {
    return {
      valid: false,
      normalized: cleaned,
      error: 'Vui lòng nhập số điện thoại Việt Nam thật (không nhập dãy số giả như 0000000 hoặc 1234567).'
    };
  }
  return { valid: true, normalized: cleaned };
}

const DISPOSABLE_OR_FAKE_DOMAINS = new Set([
  'jraifast.local',
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'fake.com',
  'localhost',
  'mailinator.com',
  'yopmail.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'trashmail.com',
  'sharklasers.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc'
]);

const COMMON_EMAIL_DOMAIN_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gmail.vn': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'outlok.com': 'outlook.com',
  'hotmal.com': 'hotmail.com'
};

export async function verifyEmailAddressExists(raw: string): Promise<{
  valid: boolean;
  normalized: string;
  warning?: string;
  error?: string;
}> {
  const email = String(raw || '').trim().toLowerCase();
  if (!email) {
    return { valid: true, normalized: '' };
  }
  if (email.length > 200 || /\s/.test(email)) {
    return { valid: false, normalized: email, error: 'Định dạng Email không hợp lệ.' };
  }
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)) {
    return { valid: false, normalized: email, error: 'Định dạng Email không hợp lệ (ví dụ: tenban@gmail.com).' };
  }

  const [localPart, domain] = email.split('@');
  if (!localPart || !domain || domain.length > 120) {
    return { valid: false, normalized: email, error: 'Định dạng Email không hợp lệ.' };
  }

  if (COMMON_EMAIL_DOMAIN_TYPOS[domain]) {
    return {
      valid: false,
      normalized: email,
      error: `Tên miền "${domain}" có thể bị gõ nhầm. Ý bạn là "${COMMON_EMAIL_DOMAIN_TYPOS[domain]}"?`
    };
  }

  if (DISPOSABLE_OR_FAKE_DOMAINS.has(domain)) {
    return {
      valid: false,
      normalized: email,
      error: `Không chấp nhận email ảo hoặc tên miền thử nghiệm ("${domain}"). Vui lòng dùng Gmail/Email thật.`
    };
  }

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const baseLocal = localPart.split('+')[0];
    if (
      baseLocal.length < 6 ||
      baseLocal.length > 30 ||
      !/^[a-z0-9.]+$/.test(baseLocal) ||
      baseLocal.startsWith('.') ||
      baseLocal.endsWith('.') ||
      baseLocal.includes('..')
    ) {
      return {
        valid: false,
        normalized: email,
        error: 'Địa chỉ Gmail không đúng chuẩn Google (phần trước @gmail.com cần 6–30 ký tự gồm chữ, số hoặc dấu chấm).'
      };
    }
  }

  // Real DNS MX check via Google Public DNS-over-HTTPS
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const resp = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    if (resp.ok) {
      const dns = (await resp.json()) as { Status?: number; Answer?: Array<{ data?: string }> };
      if (dns.Status === 3 || (typeof dns.Status === 'number' && dns.Status !== 0)) {
        return {
          valid: false,
          normalized: email,
          error: `Tên miền email "${domain}" không tồn tại trên hệ thống DNS.`
        };
      }
      const answers = Array.isArray(dns.Answer) ? dns.Answer : [];
      const hasActiveMx = answers.some(a => typeof a.data === 'string' && a.data.trim() !== '0 .');
      if (!hasActiveMx) {
        return {
          valid: false,
          normalized: email,
          error: `Tên miền "${domain}" không có máy chủ nhận thư (MX) hợp lệ.`
        };
      }
    }
  } catch {
    return {
      valid: true,
      normalized: email,
      warning: 'Không kiểm tra được DNS lúc này, email đã được kiểm tra đúng định dạng.'
    };
  }

  return { valid: true, normalized: email };
}

export async function registerWithUsername(
  usernameRaw: string,
  password: string,
  displayNameRaw?: string
): Promise<FirebaseUser> {
  const userCheck = validateUsernameForRegister(usernameRaw);
  if (!userCheck.valid) {
    throw new Error(userCheck.error || 'Tên đăng nhập không hợp lệ.');
  }
  const username = userCheck.username;

  const nameSource = (displayNameRaw || '').trim() || username;
  const nameCheck = validateDisplayName(nameSource);
  if (!nameCheck.valid) {
    throw new Error(nameCheck.error || 'Tên hiển thị không hợp lệ.');
  }
  const displayName = nameCheck.name;

  const pwCheck = validateStrongPassword(password);
  if (!pwCheck.valid) {
    throw new Error(pwCheck.error || 'Mật khẩu chưa đạt yêu cầu bảo mật.');
  }

  const existing = await getDoc(doc(db, 'username_directory', username));
  if (existing.exists()) {
    throw new Error('Tên đăng nhập này đã có người sử dụng. Vui lòng chọn tên khác.');
  }

  const syntheticEmail = `${username}@jraifast.local`;

  let resolveReg: () => void = () => {};
  const regPromise = new Promise<void>(resolve => {
    resolveReg = resolve;
  });
  activeRegistrationPromise = regPromise;

  let createdFbUser: FirebaseUser | null = null;
  try {
    const cred = await createUserWithEmailAndPassword(auth, syntheticEmail, password);
    const fbUser = cred.user;
    createdFbUser = fbUser;
    await updateProfile(fbUser, { displayName });

    const uid = sanitizeId(fbUser.uid, 'usr');
    const joinedAt = Date.now();
    const batch = writeBatch(db);

    batch.set(doc(db, 'username_directory', username), {
      username,
      uid,
      authEmail: syntheticEmail,
      createdAt: serverTimestamp()
    });

    batch.set(doc(db, 'users', uid), {
      uid,
      username,
      name: displayName,
      avatarUrl: '',
      nameFont: 'default',
      nameColor: 'default',
      role: 'user',
      pointsMonth: 0,
      pointsAll: 0,
      wordsAdded: 0,
      joinedAt,
      updatedAt: serverTimestamp()
    });

    batch.set(doc(db, 'users', uid, 'private', 'info'), {
      uid,
      email: '',
      phone: '',
      authType: 'username',
      updatedAt: serverTimestamp()
    });

    await batch.commit();
    return fbUser;
  } catch (err: unknown) {
    if (createdFbUser) {
      await createdFbUser.delete().catch(() => {});
    }
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      throw new Error('ADMIN_NEED_ENABLE_EMAIL_PASS: Quản trị viên cần bật phương thức Email/Password trong Firebase Console (Authentication → Sign-in method) để kích hoạt đăng ký bằng Tên đăng nhập.');
    }
    if (code === 'auth/email-already-in-use') {
      throw new Error('Tên đăng nhập này đã tồn tại trên hệ thống.');
    }
    throw err;
  } finally {
    resolveReg();
    if (activeRegistrationPromise === regPromise) {
      activeRegistrationPromise = null;
    }
  }
}

export async function signInWithUsername(
  usernameRaw: string,
  password: string
): Promise<FirebaseUser> {
  const username = normalizeUsername(usernameRaw);
  if (username.length < 3 || username.length > 32) {
    throw new Error('Vui lòng nhập tên đăng nhập hợp lệ.');
  }
  if (!password) {
    throw new Error('Vui lòng nhập mật khẩu.');
  }

  let authEmail = `${username}@jraifast.local`;
  try {
    const dirSnap = await getDoc(doc(db, 'username_directory', username));
    if (dirSnap.exists() && typeof dirSnap.data().authEmail === 'string') {
      authEmail = dirSnap.data().authEmail;
    }
  } catch {
    // Fallback to synthetic email
  }

  try {
    const res = await signInWithEmailAndPassword(auth, authEmail, password);
    return res.user;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      throw new Error('ADMIN_NEED_ENABLE_EMAIL_PASS: Quản trị viên cần bật phương thức Email/Password trong Firebase Console để đăng nhập bằng Tên đăng nhập.');
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
    }
    throw err;
  }
}

export async function linkGoogleToCurrentUser(): Promise<string> {
  if (!auth.currentUser) throw new Error('Bạn chưa đăng nhập.');
  try {
    const res = await linkWithPopup(auth.currentUser, googleProvider);
    const linkedEmail = res.user.email || res.user.providerData.find(p => p.providerId === 'google.com')?.email || '';
    const uid = sanitizeId(res.user.uid, 'usr');
    if (linkedEmail && !linkedEmail.endsWith('@jraifast.local')) {
      await setDoc(
        doc(db, 'users', uid, 'private', 'info'),
        {
          uid,
          email: linkedEmail.slice(0, 200),
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    }
    return linkedEmail;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/credential-already-in-use' || code === 'auth/provider-already-linked') {
      throw new Error('Tài khoản Google này đã được liên kết với tài khoản khác hoặc đã liên kết rồi.');
    }
    throw err;
  }
}

export async function getMyPrivateInfo(uid: string): Promise<{ email: string; phone: string; authType: 'google' | 'username' }> {
  const path = `users/${uid}/private/info`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
    if (!snap.exists()) return { email: '', phone: '', authType: 'google' };
    const d = snap.data();
    return {
      email: typeof d.email === 'string' ? d.email : '',
      phone: typeof d.phone === 'string' ? d.phone : '',
      authType: d.authType === 'username' ? 'username' : 'google'
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateMyPrivateContactInCloud(
  uid: string,
  updates: { email?: string; phone?: string }
): Promise<void> {
  const path = `users/${uid}/private/info`;
  const phoneCheck = validateVietnamPhone(updates.phone || '');
  if (!phoneCheck.valid) {
    throw new Error(phoneCheck.error || 'Số điện thoại không hợp lệ.');
  }
  const cleanEmail = (updates.email || '').trim().toLowerCase().slice(0, 200);
  try {
    await setDoc(
      doc(db, 'users', uid, 'private', 'info'),
      {
        uid,
        email: cleanEmail,
        phone: phoneCheck.normalized,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

const SPAM_LINK_REGEX =
  /(https?:\/\/|www\.|t\.me\/|discord\.gg|bit\.ly|tinyurl|zalo\.me|\.(com|net|org|vn|xyz|io|app|info|me|ly)(\/|\?|$)|@[a-z0-9_]{3,})/i;

function hasSpamLink(text: string): boolean {
  return Boolean(text && SPAM_LINK_REGEX.test(text));
}

export function validateWordContribution(input: {
  tiengViet: string;
  tiengJrai: string;
  viDuViet?: string;
  viDuJrai?: string;
  amThanhJrai?: string;
}): { valid: boolean; error?: string } {
  const vi = String(input.tiengViet || '').trim();
  const jrai = String(input.tiengJrai || '').trim();
  const exVi = String(input.viDuViet || '').trim();
  const exJrai = String(input.viDuJrai || '').trim();
  const audio = String(input.amThanhJrai || '').trim();

  if (vi.length < 2 || jrai.length < 2) {
    return { valid: false, error: 'Từ Tiếng Việt và Tiếng Jrai phải dài ít nhất 2 ký tự.' };
  }

  const hasLetter = /\p{L}/u;
  if (!hasLetter.test(vi) || !hasLetter.test(jrai)) {
    return { valid: false, error: 'Từ đóng góp phải chứa chữ cái hợp lệ, không nhập toàn số hoặc ký hiệu.' };
  }

  for (const field of [vi, jrai, exVi, exJrai]) {
    if (hasSpamLink(field)) {
      return { valid: false, error: 'Từ chối tự động: Nội dung chứa đường dẫn (link/URL) hoặc quảng cáo spam.' };
    }
  }

  const repeatCharSpam = /(.)\1{4,}/i;
  const keyboardMash = /(qwerty|asdfgh|zxcvbn|123456|abcdef|hjkl)/i;
  for (const field of [vi, jrai]) {
    if (repeatCharSpam.test(field) || keyboardMash.test(field)) {
      return { valid: false, error: 'Từ chối tự động: Phát hiện ký tự lặp hoặc spam bàn phím.' };
    }
  }

  if (audio) {
    if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}\/.+/i.test(audio)) {
      return { valid: false, error: 'Đường dẫn âm thanh phải là link HTTPS hợp lệ (hoặc để trống).' };
    }
  }

  return { valid: true };
}

export async function updateOwnProfileInCloud(
  uid: string,
  updates: {
    name: string;
    avatarUrl?: string;
    nameFont?: NameFontKey;
    nameColor?: NameColorKey;
    nameGradientFrom?: string;
    nameGradientTo?: string;
    badgeGradientFrom?: string;
    badgeGradientTo?: string;
  },
  options?: { unlockedEffects?: boolean; unlockedMilestoneBadge?: boolean }
): Promise<void> {
  const path = `users/${uid}`;
  const nameCheck = validateDisplayName(updates.name);
  if (!nameCheck.valid) {
    throw new Error(nameCheck.error || 'Tên hiển thị không hợp lệ.');
  }
  const safeAvatar = typeof updates.avatarUrl === 'string' ? sanitizeDataImageUrl(updates.avatarUrl, 200000) : '';
  const requestedFont = sanitizeNameFont(updates.nameFont);
  const requestedColor = sanitizeNameColor(updates.nameColor);
  const customFrom = sanitizeHexColorOrEmpty(updates.nameGradientFrom);
  const customTo = sanitizeHexColorOrEmpty(updates.nameGradientTo);
  const unlockedEffects = options?.unlockedEffects ?? false;

  const isSpecialStyle = isSpecialNameColor(requestedColor, customFrom);

  if (!unlockedEffects && (requestedFont !== 'default' || isSpecialStyle)) {
    throw new Error(`Bạn cần đạt ít nhất ${PROFILE_STYLE_REQUIRED_BADGES} danh hiệu để đổi kiểu chữ hoặc hiệu ứng màu tên.`);
  }

  const safeFont: NameFontKey = unlockedEffects ? requestedFont : 'default';
  const safeColor: NameColorKey = unlockedEffects || !isSpecialStyle ? requestedColor : 'solid';

  const payload: Record<string, unknown> = {
    name: nameCheck.name,
    avatarUrl: safeAvatar,
    nameFont: safeFont,
    nameColor: safeColor,
    nameGradientFrom: unlockedEffects ? customFrom : '',
    nameGradientTo: unlockedEffects ? customTo : '',
    updatedAt: serverTimestamp()
  };
  if (options?.unlockedMilestoneBadge && updates.badgeGradientFrom && updates.badgeGradientTo) {
    payload.badgeGradientFrom = sanitizeHexColor(updates.badgeGradientFrom, DEFAULT_GRADIENT_FROM);
    payload.badgeGradientTo = sanitizeHexColor(updates.badgeGradientTo, DEFAULT_GRADIENT_TO);
  }

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function ensureUserProfile(fbUser: FirebaseUser): Promise<AppUser> {
  if (activeRegistrationPromise) {
    await activeRegistrationPromise;
  }
  const uid = sanitizeId(fbUser.uid, 'usr');
  const userPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    const isRootAdmin = fbUser.email?.toLowerCase() === ROOT_ADMIN_EMAIL.toLowerCase() && fbUser.emailVerified;
    const isSyntheticUser = Boolean(fbUser.email && fbUser.email.endsWith('@jraifast.local'));
    const realEmail = isSyntheticUser ? '' : (fbUser.email || '').slice(0, 200);

    if (snap.exists()) {
      const d = snap.data();
      if (isRootAdmin && d.role !== 'admin') {
        await updateDoc(doc(db, 'users', uid), {
          role: 'admin',
          updatedAt: serverTimestamp()
        });
      }
      if (isRootAdmin) {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        if (!adminSnap.exists()) {
          await setDoc(doc(db, 'admins', uid), {
            uid,
            email: (fbUser.email || ROOT_ADMIN_EMAIL).slice(0, 200),
            createdAt: serverTimestamp()
          });
        }
      }
      if (realEmail) {
        await setDoc(
          doc(db, 'users', uid, 'private', 'info'),
          {
            uid,
            email: realEmail,
            authType: isSyntheticUser ? 'username' : 'google',
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );
      }
      return {
        id: uid,
        uid,
        username: typeof d.username === 'string' ? d.username : undefined,
        name: String(d.name || fbUser.displayName || 'Thành viên JraiFast'),
        avatarUrl: sanitizeDataImageUrl(d.avatarUrl, 200000),
        nameFont: sanitizeNameFont(d.nameFont),
        nameColor: sanitizeNameColor(d.nameColor),
        nameGradientFrom: sanitizeHexColorOrEmpty(d.nameGradientFrom),
        nameGradientTo: sanitizeHexColorOrEmpty(d.nameGradientTo),
        badgeGradientFrom: typeof d.badgeGradientFrom === 'string' && d.badgeGradientFrom ? sanitizeHexColor(d.badgeGradientFrom, DEFAULT_GRADIENT_FROM) : undefined,
        badgeGradientTo: typeof d.badgeGradientTo === 'string' && d.badgeGradientTo ? sanitizeHexColor(d.badgeGradientTo, DEFAULT_GRADIENT_TO) : undefined,
        role: isRootAdmin ? 'admin' : d.role === 'admin' ? 'admin' : 'user',
        pointsMonth: Number(d.pointsMonth) || 0,
        pointsAll: Number(d.pointsAll) || 0,
        wordsAdded: Number(d.wordsAdded) || 0,
        quizCount: Number(d.quizCount) || 0,
        bestQuizScore: Number(d.bestQuizScore) || 0,
        lastQuizId: typeof d.lastQuizId === 'string' ? d.lastQuizId : undefined,
        joinedAt: Number(d.joinedAt) || Date.now(),
        badges: Array.isArray(d.badges) ? d.badges.map(normalizeBadge).filter((x): x is BadgeObj => Boolean(x)) : [],
        suppressedAutoBadges: Array.isArray(d.suppressedAutoBadges) ? d.suppressedAutoBadges.map(String) : []
      };
    }

    const rawFallbackName = (fbUser.displayName || fbUser.email?.split('@')[0] || 'Thành viên JraiFast')
      .replace(/\s+/g, ' ')
      .trim();
    const displayName = (rawFallbackName.slice(0, DISPLAY_NAME_MAX_LEN).trim() || 'Thành viên').padEnd(2, ' ');
    const joinedAt = Date.now();
    const role: 'user' | 'admin' = isRootAdmin ? 'admin' : 'user';
    const derivedUsername = isSyntheticUser ? fbUser.email?.split('@')[0] : undefined;

    const payload: Record<string, unknown> = {
      uid,
      ...(derivedUsername ? { username: derivedUsername } : {}),
      name: displayName,
      avatarUrl: '',
      nameFont: 'default',
      nameColor: 'solid',
      role,
      pointsMonth: 0,
      pointsAll: 0,
      wordsAdded: 0,
      joinedAt,
      updatedAt: serverTimestamp()
    };

    await setDoc(doc(db, 'users', uid), payload);
    await setDoc(doc(db, 'users', uid, 'private', 'info'), {
      uid,
      email: realEmail,
      phone: '',
      authType: isSyntheticUser ? 'username' : 'google',
      updatedAt: serverTimestamp()
    });

    if (isRootAdmin) {
      await setDoc(doc(db, 'admins', uid), {
        uid,
        email: (fbUser.email || ROOT_ADMIN_EMAIL).slice(0, 200),
        createdAt: serverTimestamp()
      });
    }

    return {
      id: uid,
      uid,
      username: derivedUsername,
      name: displayName,
      avatarUrl: '',
      nameFont: 'default',
      nameColor: 'solid',
      nameGradientFrom: '',
      nameGradientTo: '',
      role,
      pointsMonth: 0,
      pointsAll: 0,
      wordsAdded: 0,
      quizCount: 0,
      bestQuizScore: 0,
      joinedAt,
      badges: [],
      suppressedAutoBadges: []
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

function mapUserDoc(d: QueryDocumentSnapshot): AppUser | null {
  try {
    const data = d.data();
    return {
      id: d.id,
      uid: String(data.uid || d.id),
      username: typeof data.username === 'string' ? data.username : undefined,
      name: String(data.name || 'Thành viên'),
      avatarUrl: sanitizeDataImageUrl(data.avatarUrl, 200000),
      nameFont: sanitizeNameFont(data.nameFont),
      nameColor: sanitizeNameColor(data.nameColor),
      nameGradientFrom: sanitizeHexColorOrEmpty(data.nameGradientFrom),
      nameGradientTo: sanitizeHexColorOrEmpty(data.nameGradientTo),
      badgeGradientFrom: typeof data.badgeGradientFrom === 'string' && data.badgeGradientFrom ? sanitizeHexColor(data.badgeGradientFrom, DEFAULT_GRADIENT_FROM) : undefined,
      badgeGradientTo: typeof data.badgeGradientTo === 'string' && data.badgeGradientTo ? sanitizeHexColor(data.badgeGradientTo, DEFAULT_GRADIENT_TO) : undefined,
      role: data.role === 'admin' ? 'admin' : 'user',
      pointsMonth: Number(data.pointsMonth) || 0,
      pointsAll: Number(data.pointsAll) || 0,
      wordsAdded: Number(data.wordsAdded) || 0,
      quizCount: Number(data.quizCount) || 0,
      bestQuizScore: Number(data.bestQuizScore) || 0,
      lastQuizId: typeof data.lastQuizId === 'string' ? data.lastQuizId : undefined,
      joinedAt: Number(data.joinedAt) || Date.now(),
      badges: Array.isArray(data.badges)
        ? data.badges.map(normalizeBadge).filter((x): x is BadgeObj => Boolean(x))
        : [],
      suppressedAutoBadges: Array.isArray(data.suppressedAutoBadges)
        ? data.suppressedAutoBadges.map(String)
        : []
    };
  } catch {
    return null;
  }
}

export async function fetchUsersFromCloud(): Promise<AppUser[]> {
  const path = 'users';
  const ref = collection(db, path);
  const snap = await getDocsFromServer(ref).catch(() => getDocs(ref));
  return snap.docs.map(mapUserDoc).filter((u): u is AppUser => Boolean(u));
}

// ============================================================================
// REALTIME SUBSCRIPTIONS (USERS, CUSTOM WORDS, FOLLOWS, THREADS, BADGE LIBRARY)
// ============================================================================
export function subscribeUsers(
  onUpdate: (users: AppUser[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'users';
  let closed = false;
  let activeUnsub: Unsubscribe | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let retryAttempt = 0;

  // Immediate server fetch so page refresh never gets stuck on stale empty cache
  void fetchUsersFromCloud()
    .then(list => {
      if (!closed) onUpdate(list);
    })
    .catch(err => {
      console.warn('Initial fetchUsersFromCloud failed:', err);
    });

  const attach = () => {
    if (closed) return;
    if (activeUnsub) {
      activeUnsub();
      activeUnsub = null;
    }
    activeUnsub = onSnapshot(
      collection(db, path),
      snap => {
        if (snap.metadata.fromCache && snap.empty) return;
        retryAttempt = 0;
        const list = snap.docs.map(mapUserDoc).filter((u): u is AppUser => Boolean(u));
        onUpdate(list);
      },
      error => {
        console.warn('subscribeUsers listener error:', error);
        if (onError) onError(error);
        if (!closed && retryAttempt < 5) {
          const delay = 1500 * (retryAttempt + 1);
          retryAttempt += 1;
          retryTimer = setTimeout(() => {
            if (!closed) {
              void fetchUsersFromCloud()
                .then(list => {
                  if (!closed && list.length > 0) onUpdate(list);
                })
                .catch(() => {});
              attach();
            }
          }, delay);
        }
      }
    );
  };

  attach();

  return () => {
    closed = true;
    if (retryTimer) clearTimeout(retryTimer);
    if (activeUnsub) activeUnsub();
  };
}

export function subscribeCustomBadges(
  onUpdate: (badges: CustomBadgeDef[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'custom_badges';
  return onSnapshot(
    query(collection(db, path), orderBy('createdAt', 'desc')),
    snap => {
      const list: CustomBadgeDef[] = snap.docs.map(d => {
        const data = d.data();
        const color = sanitizeBadgeColor(data.color, 'gray');
        return {
          id: d.id,
          label: String(data.label || 'Danh hiệu'),
          icon: String(data.icon || 'star'),
          color,
          ...(color === 'gradient'
            ? {
                gradientFrom: sanitizeHexColor(data.gradientFrom, DEFAULT_GRADIENT_FROM),
                gradientTo: sanitizeHexColor(data.gradientTo, DEFAULT_GRADIENT_TO)
              }
            : {}),
          imageUrl: sanitizeDataImageUrl(data.imageUrl, 120000),
          createdBy: String(data.createdBy || ''),
          createdAt: timestampToMillis(data.createdAt)
        };
      });
      onUpdate(list);
    },
    error => {
      console.warn('subscribeCustomBadges error:', error);
      if (onError) onError(error);
    }
  );
}

export async function createCustomBadgeInCloud(
  adminUid: string,
  input: { label: string; icon: string; color: string; gradientFrom?: string; gradientTo?: string; imageUrl?: string }
): Promise<string> {
  const badgeId = `bdg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `custom_badges/${badgeId}`;
  const safeImg = sanitizeDataImageUrl(input.imageUrl, 120000);
  const safeColor = sanitizeBadgeColor(input.color, 'gray');
  try {
    await setDoc(doc(db, 'custom_badges', badgeId), {
      id: badgeId,
      label: input.label.trim().slice(0, 40) || 'Danh hiệu mới',
      icon: (input.icon || 'star').slice(0, 40),
      color: safeColor,
      ...(safeColor === 'gradient'
        ? {
            gradientFrom: sanitizeHexColor(input.gradientFrom, DEFAULT_GRADIENT_FROM),
            gradientTo: sanitizeHexColor(input.gradientTo, DEFAULT_GRADIENT_TO)
          }
        : {}),
      ...(safeImg ? { imageUrl: safeImg } : {}),
      createdBy: sanitizeId(adminUid, 'adm'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return badgeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCustomBadgeInCloud(
  badgeId: string,
  updates: { label: string; icon: string; color: string; gradientFrom?: string; gradientTo?: string; imageUrl?: string }
): Promise<void> {
  const path = `custom_badges/${badgeId}`;
  const safeImg = sanitizeDataImageUrl(updates.imageUrl, 120000);
  const safeColor = sanitizeBadgeColor(updates.color, 'gray');
  try {
    await updateDoc(doc(db, 'custom_badges', badgeId), {
      label: updates.label.trim().slice(0, 40) || 'Danh hiệu',
      icon: (updates.icon || 'star').slice(0, 40),
      color: safeColor,
      gradientFrom: safeColor === 'gradient' ? sanitizeHexColor(updates.gradientFrom, DEFAULT_GRADIENT_FROM) : '',
      gradientTo: safeColor === 'gradient' ? sanitizeHexColor(updates.gradientTo, DEFAULT_GRADIENT_TO) : '',
      imageUrl: safeImg,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCustomBadgeInCloud(badgeId: string): Promise<void> {
  const path = `custom_badges/${badgeId}`;
  try {
    await deleteDoc(doc(db, 'custom_badges', badgeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeSystemBadges(
  onUpdate: (overrides: Record<string, SystemBadgeOverride>) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'system_badge_overrides';
  return onSnapshot(
    collection(db, path),
    snap => {
      const map: Record<string, SystemBadgeOverride> = {};
      snap.docs.forEach(d => {
        const data = d.data();
        const color = sanitizeBadgeColor(data.color, 'gray');
        map[d.id] = {
          id: d.id,
          label: String(data.label || 'Danh hiệu').slice(0, 40),
          icon: String(data.icon || 'star').slice(0, 40),
          color,
          ...(color === 'gradient'
            ? {
                gradientFrom: sanitizeHexColor(data.gradientFrom, DEFAULT_GRADIENT_FROM),
                gradientTo: sanitizeHexColor(data.gradientTo, DEFAULT_GRADIENT_TO)
              }
            : {}),
          imageUrl: sanitizeDataImageUrl(data.imageUrl, 120000),
          updatedBy: String(data.updatedBy || ''),
          updatedAt: timestampToMillis(data.updatedAt)
        };
      });
      onUpdate(map);
    },
    error => {
      console.warn('subscribeSystemBadges error:', error);
      if (onError) onError(error);
    }
  );
}

export async function saveSystemBadgeOverrideInCloud(
  badgeKey: string,
  adminUid: string,
  input: { label: string; icon: string; color: string; gradientFrom?: string; gradientTo?: string; imageUrl?: string }
): Promise<void> {
  const cleanKey = sanitizeId(badgeKey, 'sys');
  const path = `system_badge_overrides/${cleanKey}`;
  const safeImg = sanitizeDataImageUrl(input.imageUrl, 120000);
  const safeColor = sanitizeBadgeColor(input.color, 'gray');
  try {
    await setDoc(doc(db, 'system_badge_overrides', cleanKey), {
      id: cleanKey,
      label: input.label.trim().slice(0, 40) || 'Danh hiệu',
      icon: (input.icon || 'star').slice(0, 40),
      color: safeColor,
      gradientFrom: safeColor === 'gradient' ? sanitizeHexColor(input.gradientFrom, DEFAULT_GRADIENT_FROM) : '',
      gradientTo: safeColor === 'gradient' ? sanitizeHexColor(input.gradientTo, DEFAULT_GRADIENT_TO) : '',
      imageUrl: safeImg,
      updatedBy: sanitizeId(adminUid, 'adm'),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetSystemBadgeOverrideInCloud(badgeKey: string): Promise<void> {
  const cleanKey = sanitizeId(badgeKey, 'sys');
  const path = `system_badge_overrides/${cleanKey}`;
  try {
    await deleteDoc(doc(db, 'system_badge_overrides', cleanKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeFollows(
  onUpdate: (edges: { followerUid: string; targetUid: string }[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'follows';
  return onSnapshot(
    collection(db, path),
    snap => {
      const edges = snap.docs.map(d => ({
        followerUid: String(d.data().followerUid || ''),
        targetUid: String(d.data().targetUid || '')
      }));
      onUpdate(edges);
    },
    error => {
      console.warn('subscribeFollows error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeCustomWords(
  onUpdate: (words: CustomWord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'custom_words';
  return onSnapshot(
    query(collection(db, path), orderBy('createdAt', 'desc')),
    snap => {
      const words: CustomWord[] = snap.docs.map(d => {
        const data = d.data();
        const rawStatus = data.status;
        const status: WordModerationStatus =
          rawStatus === 'pending' || rawStatus === 'rejected' ? rawStatus : 'approved';
        return {
          id: d.id,
          tiengViet: String(data.tiengViet || ''),
          tiengJrai: String(data.tiengJrai || ''),
          loaiTu: String(data.loaiTu || 'Từ vựng'),
          viDuViet: String(data.viDuViet || ''),
          viDuJrai: String(data.viDuJrai || ''),
          amThanhViet: '',
          amThanhJrai: String(data.amThanhJrai || ''),
          status,
          rejectReason: typeof data.rejectReason === 'string' ? data.rejectReason : '',
          reviewedBy: typeof data.reviewedBy === 'string' ? data.reviewedBy : undefined,
          reviewedAt: data.reviewedAt ? timestampToMillis(data.reviewedAt) : undefined,
          isUserAdded: true,
          contributedBy: String(data.contributedBy || 'Thành viên'),
          contributedByUserId: String(data.contributedByUserId || ''),
          createdAt: timestampToMillis(data.createdAt)
        };
      });
      onUpdate(words);
    },
    error => {
      console.warn('subscribeCustomWords error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeThreads(
  onUpdate: (threads: ThreadPost[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'threads';
  return onSnapshot(
    query(collection(db, path), orderBy('createdAt', 'desc')),
    async snap => {
      try {
        const threads: ThreadPost[] = await Promise.all(
          snap.docs.map(async d => {
            const data = d.data();
            const threadId = d.id;
            const [likesSnap, repliesSnap] = await Promise.all([
              getDocs(collection(db, 'threads', threadId, 'likes')).catch(() => ({ docs: [] as QueryDocumentSnapshot[] })),
              getDocs(query(collection(db, 'threads', threadId, 'replies'), orderBy('createdAt', 'asc'))).catch(() => ({ docs: [] as QueryDocumentSnapshot[] }))
            ]);
            const likes = likesSnap.docs.map(l => l.id);
            const replies: ThreadReply[] = repliesSnap.docs.map(r => {
              const rd = r.data();
              const rMedia = sanitizeThreadMediaList(rd.media).slice(0, 1);
              const rSticker = sanitizeStickerRef(rd.sticker);
              return {
                id: r.id,
                authorId: String(rd.authorUid || ''),
                authorUid: String(rd.authorUid || ''),
                authorName: String(rd.authorName || 'Thành viên'),
                authorRole: rd.authorRole === 'admin' ? 'admin' : 'user',
                text: String(rd.text || ''),
                ...(rMedia.length > 0 ? { media: rMedia } : {}),
                ...(rSticker ? { sticker: rSticker } : {}),
                createdAt: timestampToMillis(rd.createdAt),
                ...(rd.editedAt ? { editedAt: timestampToMillis(rd.editedAt) } : {})
              };
            });
            const media = sanitizeThreadMediaList(data.media);
            const sticker = sanitizeStickerRef(data.sticker);
            const rawModStatus = data.moderationStatus;
            const moderationStatus: ThreadModerationStatus =
              rawModStatus === 'pending_review' || rawModStatus === 'rejected' ? rawModStatus : 'approved';
            return {
              id: threadId,
              authorId: String(data.authorUid || ''),
              authorUid: String(data.authorUid || ''),
              authorName: String(data.authorName || 'Thành viên'),
              authorRole: data.authorRole === 'admin' ? 'admin' : 'user',
              tag: String(data.tag || 'hỏi-đáp'),
              content: String(data.content || ''),
              ...(media.length > 0 ? { media } : {}),
              ...(sticker ? { sticker } : {}),
              isPinned: Boolean(data.isPinned),
              moderationStatus,
              moderationReason: typeof data.moderationReason === 'string' ? data.moderationReason : '',
              moderatedBy: typeof data.moderatedBy === 'string' ? data.moderatedBy : undefined,
              moderatedAt: data.moderatedAt ? timestampToMillis(data.moderatedAt) : undefined,
              likesCount: Number(data.likesCount) || likes.length,
              repliesCount: Number(data.repliesCount) || replies.length,
              likes,
              replies,
              createdAt: timestampToMillis(data.createdAt)
            };
          })
        );
        onUpdate(threads);
      } catch (err) {
        console.warn('subscribeThreads parse error:', err);
        if (onError) onError(err);
      }
    },
    error => {
      console.warn('subscribeThreads listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeStickers(
  onUpdate: (stickers: StickerDef[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'stickers';
  return onSnapshot(
    query(collection(db, path), orderBy('createdAt', 'desc')),
    snap => {
      const list: StickerDef[] = snap.docs
        .map(d => {
          const data = d.data();
          const imageUrl = sanitizeStickerUrl(data.imageUrl);
          if (!imageUrl) return null;
          const rawStatus = data.status;
          const status: StickerStatus =
            rawStatus === 'pending' || rawStatus === 'rejected' ? rawStatus : 'approved';
          return {
            id: d.id,
            name: String(data.name || 'Nhãn dán').slice(0, 40),
            category: String(data.category || 'community').slice(0, 30),
            imageUrl,
            status,
            rejectReason: typeof data.rejectReason === 'string' ? data.rejectReason : '',
            creatorUid: String(data.creatorUid || ''),
            creatorName: String(data.creatorName || 'Thành viên'),
            creatorRole: data.creatorRole === 'admin' ? 'admin' : 'user',
            reviewedBy: typeof data.reviewedBy === 'string' ? data.reviewedBy : undefined,
            reviewedAt: data.reviewedAt ? timestampToMillis(data.reviewedAt) : undefined,
            createdAt: timestampToMillis(data.createdAt),
            updatedAt: timestampToMillis(data.updatedAt)
          } as StickerDef;
        })
        .filter((s): s is StickerDef => Boolean(s));
      onUpdate(list);
    },
    error => {
      console.warn('subscribeStickers error:', error);
      if (onError) onError(error);
    }
  );
}

// ============================================================================
// MUTATIONS (USER + ADMIN)
// ============================================================================
export async function contributeWordToCloud(
  user: AppUser,
  wordInput: {
    tiengViet: string;
    tiengJrai: string;
    loaiTu: string;
    viDuViet: string;
    viDuJrai: string;
    amThanhJrai: string;
  }
): Promise<{ wordId: string; status: WordModerationStatus }> {
  const spamCheck = validateWordContribution(wordInput);
  if (!spamCheck.valid) {
    throw new Error(spamCheck.error || 'Từ đóng góp không hợp lệ.');
  }

  const wordId = `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const wordPath = `custom_words/${wordId}`;
  const isAdmin = user.role === 'admin';
  const status: WordModerationStatus = isAdmin ? 'approved' : 'pending';

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'custom_words', wordId), {
      id: wordId,
      tiengViet: wordInput.tiengViet.trim().slice(0, 160),
      tiengJrai: wordInput.tiengJrai.trim().slice(0, 160),
      loaiTu: (wordInput.loaiTu || 'Từ vựng').slice(0, 60),
      viDuViet: (wordInput.viDuViet || '').trim().slice(0, 400),
      viDuJrai: (wordInput.viDuJrai || '').trim().slice(0, 400),
      amThanhJrai: (wordInput.amThanhJrai || '').trim().slice(0, 300),
      status,
      ...(isAdmin
        ? {
            reviewedBy: sanitizeId(user.uid, 'adm'),
            reviewedAt: serverTimestamp()
          }
        : {}),
      contributedBy: user.name.slice(0, 80),
      contributedByUserId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    if (isAdmin) {
      batch.update(doc(db, 'users', user.uid), {
        pointsMonth: increment(1),
        pointsAll: increment(1),
        wordsAdded: increment(1),
        lastWordId: wordId,
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
    return { wordId, status };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, wordPath);
  }
}

export async function approveWordInCloud(word: CustomWord, adminUid: string): Promise<void> {
  const path = `custom_words/${word.id}`;
  const wasApproved = word.status === 'approved';
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'custom_words', word.id), {
      status: 'approved',
      rejectReason: '',
      reviewedBy: sanitizeId(adminUid, 'adm'),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    if (!wasApproved && word.contributedByUserId) {
      const contributorRef = doc(db, 'users', word.contributedByUserId);
      const contributorSnap = await getDoc(contributorRef).catch(() => null);
      if (contributorSnap && contributorSnap.exists()) {
        batch.update(contributorRef, {
          pointsMonth: increment(1),
          pointsAll: increment(1),
          wordsAdded: increment(1),
          lastWordId: sanitizeId(word.id, 'w'),
          updatedAt: serverTimestamp()
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function rejectWordInCloud(
  wordId: string,
  adminUid: string,
  reason = 'Không đạt tiêu chuẩn hoặc có dấu hiệu spam'
): Promise<void> {
  const path = `custom_words/${wordId}`;
  try {
    await updateDoc(doc(db, 'custom_words', wordId), {
      status: 'rejected',
      rejectReason: String(reason || 'Từ chối bởi Quản trị viên').trim().slice(0, 200),
      reviewedBy: sanitizeId(adminUid, 'adm'),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createThreadInCloud(
  user: AppUser,
  tag: string,
  content: string,
  media: ThreadMediaItem[] = [],
  moderation?: { status?: ThreadModerationStatus; reason?: string },
  sticker?: StickerRef | null
): Promise<string> {
  const cleanMedia = sanitizeThreadMediaList(media);
  const cleanSticker = sanitizeStickerRef(sticker);
  const cleanContent = String(content || '').trim().slice(0, 500);
  if (!cleanContent && cleanMedia.length === 0 && !cleanSticker) {
    throw new Error('Vui lòng nhập nội dung, chọn nhãn dán hoặc đính kèm ảnh/video.');
  }
  const totalMediaChars = cleanMedia.reduce((sum, item) => sum + item.url.length, 0);
  if (totalMediaChars > 720000) {
    throw new Error('Tổng dung lượng ảnh/video đính kèm vượt quá giới hạn bài viết.');
  }

  const isAdmin = user.role === 'admin';
  const modStatus: ThreadModerationStatus =
    !isAdmin && moderation?.status === 'pending_review' ? 'pending_review' : 'approved';
  const modReason = String(moderation?.reason || '').trim().slice(0, 200);

  const threadId = `thr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `threads/${threadId}`;
  try {
    await setDoc(doc(db, 'threads', threadId), {
      id: threadId,
      authorUid: user.uid,
      authorName: user.name.slice(0, 80),
      authorRole: isAdmin ? 'admin' : 'user',
      tag: (tag || 'hỏi-đáp').slice(0, 40),
      content: cleanContent,
      ...(cleanMedia.length > 0 ? { media: cleanMedia } : {}),
      ...(cleanSticker ? { sticker: cleanSticker } : {}),
      isPinned: false,
      moderationStatus: modStatus,
      ...(modReason ? { moderationReason: modReason } : {}),
      likesCount: 0,
      repliesCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return threadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleLikeInCloud(
  thread: ThreadPost,
  uid: string
): Promise<void> {
  const path = `threads/${thread.id}/likes/${uid}`;
  const isCurrentlyLiked = thread.likes.includes(uid);
  try {
    const batch = writeBatch(db);
    const threadRef = doc(db, 'threads', thread.id);
    const likeRef = doc(db, 'threads', thread.id, 'likes', uid);
    if (isCurrentlyLiked) {
      batch.delete(likeRef);
      batch.update(threadRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp()
      });
    } else {
      batch.set(likeRef, {
        uid,
        createdAt: serverTimestamp()
      });
      batch.update(threadRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function addReplyInCloud(
  thread: ThreadPost,
  user: AppUser,
  text: string,
  options?: { media?: ThreadMediaItem[]; sticker?: StickerRef | null }
): Promise<string> {
  const cleanText = String(text || '').trim().slice(0, 400);
  const cleanMedia = sanitizeThreadMediaList(options?.media).slice(0, 1);
  const cleanSticker = sanitizeStickerRef(options?.sticker);
  if (!cleanText && cleanMedia.length === 0 && !cleanSticker) {
    throw new Error('Vui lòng nhập bình luận, chọn nhãn dán hoặc đính kèm ảnh/video.');
  }

  const replyId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `threads/${thread.id}/replies/${replyId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'threads', thread.id, 'replies', replyId), {
      id: replyId,
      authorUid: user.uid,
      authorName: user.name.slice(0, 80),
      authorRole: user.role === 'admin' ? 'admin' : 'user',
      text: cleanText,
      ...(cleanMedia.length > 0 ? { media: cleanMedia } : {}),
      ...(cleanSticker ? { sticker: cleanSticker } : {}),
      createdAt: serverTimestamp()
    });
    batch.update(doc(db, 'threads', thread.id), {
      repliesCount: increment(1),
      updatedAt: serverTimestamp()
    });
    await batch.commit();
    return replyId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function submitStickerInCloud(
  user: AppUser,
  input: { name: string; category?: string; imageUrl: string }
): Promise<{ stickerId: string; status: StickerStatus }> {
  const cleanName = String(input.name || '').trim().slice(0, 40);
  if (!cleanName || hasSpamLink(cleanName)) {
    throw new Error('Tên nhãn dán không hợp lệ hoặc chứa liên kết.');
  }
  const safeUrl = sanitizeStickerUrl(input.imageUrl);
  if (!safeUrl) {
    throw new Error('Ảnh nhãn dán không hợp lệ hoặc vượt quá dung lượng cho phép.');
  }
  const stickerId = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `stickers/${stickerId}`;
  const isAdmin = user.role === 'admin';
  const status: StickerStatus = isAdmin ? 'approved' : 'pending';
  const cleanCategory = String(input.category || (isAdmin ? 'noel' : 'community')).trim().slice(0, 30) || 'community';

  try {
    await setDoc(doc(db, 'stickers', stickerId), {
      id: stickerId,
      name: cleanName,
      category: cleanCategory,
      imageUrl: safeUrl,
      status,
      creatorUid: user.uid,
      creatorName: user.name.slice(0, 80),
      creatorRole: isAdmin ? 'admin' : 'user',
      ...(isAdmin
        ? {
            reviewedBy: sanitizeId(user.uid, 'adm'),
            reviewedAt: serverTimestamp()
          }
        : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return { stickerId, status };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function approveStickerInCloud(
  stickerId: string,
  adminUid: string
): Promise<void> {
  const path = `stickers/${stickerId}`;
  try {
    await updateDoc(doc(db, 'stickers', stickerId), {
      status: 'approved',
      rejectReason: '',
      reviewedBy: sanitizeId(adminUid, 'adm'),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function rejectStickerInCloud(
  stickerId: string,
  adminUid: string,
  reason = 'Chưa phù hợp với tiêu chuẩn cộng đồng'
): Promise<void> {
  const path = `stickers/${stickerId}`;
  try {
    await updateDoc(doc(db, 'stickers', stickerId), {
      status: 'rejected',
      rejectReason: String(reason || 'Từ chối bởi Quản trị viên').trim().slice(0, 200),
      reviewedBy: sanitizeId(adminUid, 'adm'),
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStickerInCloud(stickerId: string): Promise<void> {
  const path = `stickers/${stickerId}`;
  try {
    await deleteDoc(doc(db, 'stickers', stickerId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateReplyInCloud(
  threadId: string,
  replyId: string,
  newText: string
): Promise<void> {
  const cleanText = String(newText || '').trim().slice(0, 400);
  if (!cleanText) {
    throw new Error('Nội dung bình luận không được để trống.');
  }
  const path = `threads/${threadId}/replies/${replyId}`;
  try {
    await updateDoc(doc(db, 'threads', threadId, 'replies', replyId), {
      text: cleanText,
      editedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateThreadInCloud(
  threadId: string,
  content: string,
  tag?: string,
  moderation?: { status?: ThreadModerationStatus; reason?: string }
): Promise<void> {
  const cleanContent = String(content || '').trim().slice(0, 500);
  if (!cleanContent) {
    throw new Error('Nội dung bài viết không được để trống.');
  }
  const path = `threads/${threadId}`;
  const payload: Record<string, unknown> = {
    content: cleanContent,
    updatedAt: serverTimestamp()
  };
  if (tag) payload.tag = tag.slice(0, 40);
  if (moderation?.status) {
    payload.moderationStatus = moderation.status === 'pending_review' ? 'pending_review' : 'approved';
    payload.moderationReason = String(moderation.reason || '').trim().slice(0, 200);
  }
  try {
    await updateDoc(doc(db, 'threads', threadId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function moderateThreadInCloud(
  threadId: string,
  status: 'approved' | 'rejected',
  adminUid: string,
  reason = ''
): Promise<void> {
  const path = `threads/${threadId}`;
  try {
    await updateDoc(doc(db, 'threads', threadId), {
      moderationStatus: status,
      moderationReason: status === 'approved' ? '' : String(reason || 'Vi phạm tiêu chuẩn cộng đồng').trim().slice(0, 200),
      moderatedBy: sanitizeId(adminUid, 'adm'),
      moderatedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReplyInCloud(thread: ThreadPost, replyId: string): Promise<void> {
  const path = `threads/${thread.id}/replies/${replyId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'threads', thread.id, 'replies', replyId));
    batch.update(doc(db, 'threads', thread.id), {
      repliesCount: increment(-1),
      updatedAt: serverTimestamp()
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function togglePinThreadInCloud(threadId: string, nextPinned: boolean): Promise<void> {
  const path = `threads/${threadId}`;
  try {
    await updateDoc(doc(db, 'threads', threadId), {
      isPinned: nextPinned,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteThreadInCloud(threadId: string): Promise<void> {
  const path = `threads/${threadId}`;
  try {
    const [likesSnap, repliesSnap] = await Promise.all([
      getDocs(collection(db, 'threads', threadId, 'likes')),
      getDocs(collection(db, 'threads', threadId, 'replies'))
    ]);
    const batch = writeBatch(db);
    likesSnap.docs.forEach(d => batch.delete(d.ref));
    repliesSnap.docs.forEach(d => batch.delete(d.ref));
    batch.delete(doc(db, 'threads', threadId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleFollowInCloud(
  followerUid: string,
  targetUid: string,
  isCurrentlyFollowing: boolean
): Promise<void> {
  const followId = `${followerUid}_${targetUid}`;
  const path = `follows/${followId}`;
  try {
    if (isCurrentlyFollowing) {
      await deleteDoc(doc(db, 'follows', followId));
    } else {
      await setDoc(doc(db, 'follows', followId), {
        followerUid,
        targetUid,
        createdAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ============================================================================
// ADMIN CLOUD OPERATIONS
// ============================================================================
export async function adminUpdateUserInCloud(
  targetUid: string,
  updates: {
    name?: string;
    pointsMonth: number;
    pointsAll: number;
    wordsAdded?: number;
    role: 'user' | 'admin';
    badges: BadgeObj[];
    suppressedAutoBadges: string[];
    email?: string;
  }
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    const cleanBadges = updates.badges.slice(0, 15).map(b => {
      const safeImg = sanitizeDataImageUrl(b.imageUrl, 120000);
      const safeColor = sanitizeBadgeColor(b.color, 'gray');
      return {
        icon: b.icon || 'star',
        label: b.label.slice(0, 40),
        color: safeColor,
        ...(safeColor === 'gradient'
          ? {
              gradientFrom: sanitizeHexColor(b.gradientFrom, DEFAULT_GRADIENT_FROM),
              gradientTo: sanitizeHexColor(b.gradientTo, DEFAULT_GRADIENT_TO)
            }
          : {}),
        ...(safeImg ? { imageUrl: safeImg } : {})
      };
    });
    const cleanSuppressed = updates.suppressedAutoBadges.slice(0, 25).map(String);

    const payload: Record<string, unknown> = {
      pointsMonth: Math.max(0, Math.round(updates.pointsMonth)),
      pointsAll: Math.max(0, Math.round(updates.pointsAll)),
      role: updates.role === 'admin' ? 'admin' : 'user',
      badges: cleanBadges,
      suppressedAutoBadges: cleanSuppressed,
      updatedAt: serverTimestamp()
    };
    if (updates.name) payload.name = updates.name.slice(0, 80);
    if (typeof updates.wordsAdded === 'number') payload.wordsAdded = Math.max(0, Math.round(updates.wordsAdded));

    await updateDoc(doc(db, 'users', targetUid), payload);

    if (updates.role === 'admin') {
      await setDoc(doc(db, 'admins', targetUid), {
        uid: targetUid,
        email: (updates.email || `${targetUid}@jraifast.local`).slice(0, 200),
        createdAt: serverTimestamp()
      });
    } else if (auth.currentUser?.uid !== targetUid) {
      const adminSnap = await getDoc(doc(db, 'admins', targetUid));
      if (adminSnap.exists()) {
        await deleteDoc(doc(db, 'admins', targetUid));
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminResetMonthlyPointsInCloud(users: AppUser[]): Promise<void> {
  const path = 'users';
  try {
    const batch = writeBatch(db);
    users.forEach(u => {
      batch.update(doc(db, 'users', u.uid), {
        pointsMonth: 0,
        updatedAt: serverTimestamp()
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export interface BulkUserUpdateOptions {
  addBadge?: BadgeObj | null;
  removeBadgeLabel?: string;
  deltaPointsMonth?: number;
  deltaPointsAll?: number;
  role?: 'user' | 'admin' | null;
}

export async function adminBulkUpdateUsersInCloud(
  targetUsers: AppUser[],
  options: BulkUserUpdateOptions,
  currentAdminUid?: string | null
): Promise<{ updatedCount: number }> {
  const path = 'users';
  if (!Array.isArray(targetUsers) || targetUsers.length === 0) {
    return { updatedCount: 0 };
  }

  const cleanAddBadge = options.addBadge
    ? (() => {
        const safeImg = sanitizeDataImageUrl(options.addBadge.imageUrl, 120000);
        const safeColor = sanitizeBadgeColor(options.addBadge.color, 'gray');
        const label = String(options.addBadge.label || '').trim().slice(0, 40);
        if (!label) return null;
        return {
          icon: options.addBadge.icon || 'star',
          label,
          color: safeColor,
          ...(safeColor === 'gradient'
            ? {
                gradientFrom: sanitizeHexColor(options.addBadge.gradientFrom, DEFAULT_GRADIENT_FROM),
                gradientTo: sanitizeHexColor(options.addBadge.gradientTo, DEFAULT_GRADIENT_TO)
              }
            : {}),
          ...(safeImg ? { imageUrl: safeImg } : {})
        } as BadgeObj;
      })()
    : null;

  const removeLabelLower = String(options.removeBadgeLabel || '').trim().toLowerCase();
  const deltaMonth = Math.round(Number(options.deltaPointsMonth) || 0);
  const deltaAll = Math.round(Number(options.deltaPointsAll) || 0);
  const nextRole = options.role === 'admin' || options.role === 'user' ? options.role : null;

  let updatedCount = 0;
  try {
    // Chunk into groups of 180 users (each user may generate up to 2 ops if role changes)
    const CHUNK_SIZE = 180;
    for (let i = 0; i < targetUsers.length; i += CHUNK_SIZE) {
      const chunk = targetUsers.slice(i, i + CHUNK_SIZE);
      const batch = writeBatch(db);
      let opsInChunk = 0;

      for (const user of chunk) {
        const payload: Record<string, unknown> = {
          updatedAt: serverTimestamp()
        };
        let hasUserFieldChange = false;

        let nextBadges: BadgeObj[] = Array.isArray(user.badges)
          ? user.badges
              .map(normalizeBadge)
              .filter((b): b is BadgeObj => Boolean(b))
              .slice(0, 15)
          : [];
        let nextSuppressed: string[] = Array.isArray(user.suppressedAutoBadges)
          ? [...user.suppressedAutoBadges].slice(0, 25).map(String)
          : [];

        if (cleanAddBadge) {
          const addLower = cleanAddBadge.label.toLowerCase();
          const alreadyHasCustom = nextBadges.some(b => b.label.toLowerCase() === addLower);
          if (!alreadyHasCustom && nextBadges.length < 15) {
            nextBadges.push(cleanAddBadge);
            hasUserFieldChange = true;
          }
          SYSTEM_DEFAULT_BADGES.forEach(def => {
            if (addLower.includes(def.label.toLowerCase()) && nextSuppressed.includes(def.autoKey)) {
              nextSuppressed = nextSuppressed.filter(k => k !== def.autoKey);
              hasUserFieldChange = true;
            }
          });
        }

        if (removeLabelLower) {
          const beforeLen = nextBadges.length;
          nextBadges = nextBadges.filter(b => b.label.toLowerCase() !== removeLabelLower);
          if (nextBadges.length !== beforeLen) {
            hasUserFieldChange = true;
          }
          SYSTEM_DEFAULT_BADGES.forEach(def => {
            if (
              def.label.toLowerCase() === removeLabelLower ||
              def.autoKey.toLowerCase() === removeLabelLower
            ) {
              if (!nextSuppressed.includes(def.autoKey) && nextSuppressed.length < 25) {
                nextSuppressed.push(def.autoKey);
                hasUserFieldChange = true;
              }
            }
          });
        }

        if (cleanAddBadge || removeLabelLower) {
          payload.badges = nextBadges.map(b => ({
            icon: b.icon || 'star',
            label: b.label.slice(0, 40),
            color: sanitizeBadgeColor(b.color, 'gray'),
            ...(b.color === 'gradient'
              ? {
                  gradientFrom: sanitizeHexColor(b.gradientFrom, DEFAULT_GRADIENT_FROM),
                  gradientTo: sanitizeHexColor(b.gradientTo, DEFAULT_GRADIENT_TO)
                }
              : {}),
            ...(b.imageUrl ? { imageUrl: b.imageUrl } : {})
          }));
          payload.suppressedAutoBadges = nextSuppressed;
        }

        if (deltaMonth !== 0) {
          payload.pointsMonth = Math.max(0, Math.round((Number(user.pointsMonth) || 0) + deltaMonth));
          hasUserFieldChange = true;
        }
        if (deltaAll !== 0) {
          payload.pointsAll = Math.max(0, Math.round((Number(user.pointsAll) || 0) + deltaAll));
          hasUserFieldChange = true;
        }

        if (nextRole && (nextRole === 'admin' || user.uid !== currentAdminUid)) {
          if (user.role !== nextRole) {
            payload.role = nextRole;
            hasUserFieldChange = true;
            if (nextRole === 'admin') {
              batch.set(doc(db, 'admins', user.uid), {
                uid: user.uid,
                email: `${user.uid}@jraifast.local`,
                createdAt: serverTimestamp()
              });
            } else {
              batch.delete(doc(db, 'admins', user.uid));
            }
          }
        }

        if (hasUserFieldChange) {
          batch.update(doc(db, 'users', user.uid), payload);
          opsInChunk += 1;
          updatedCount += 1;
        }
      }

      if (opsInChunk > 0) {
        await batch.commit();
      }
    }
    return { updatedCount };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteUserInCloud(targetUid: string): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    const privateSnap = await getDoc(doc(db, 'users', targetUid, 'private', 'info'));
    if (privateSnap.exists()) {
      await deleteDoc(doc(db, 'users', targetUid, 'private', 'info'));
    }
    const adminSnap = await getDoc(doc(db, 'admins', targetUid));
    if (adminSnap.exists() && auth.currentUser?.uid !== targetUid) {
      await deleteDoc(doc(db, 'admins', targetUid));
    }
    await deleteDoc(doc(db, 'users', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteWordInCloud(wordId: string, deductContributor?: AppUser | null): Promise<void> {
  const path = `custom_words/${wordId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'custom_words', wordId));
    if (deductContributor) {
      batch.update(doc(db, 'users', deductContributor.uid), {
        wordsAdded: Math.max(0, (Number(deductContributor.wordsAdded) || 1) - 1),
        pointsMonth: Math.max(0, (Number(deductContributor.pointsMonth) || 1) - 1),
        pointsAll: Math.max(0, (Number(deductContributor.pointsAll) || 1) - 1),
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpdateWordInCloud(
  wordId: string,
  updates: { tiengViet: string; tiengJrai: string; loaiTu: string; viDuViet: string; viDuJrai: string }
): Promise<void> {
  const path = `custom_words/${wordId}`;
  try {
    await updateDoc(doc(db, 'custom_words', wordId), {
      tiengViet: updates.tiengViet.slice(0, 160),
      tiengJrai: updates.tiengJrai.slice(0, 160),
      loaiTu: (updates.loaiTu || 'Từ vựng').slice(0, 60),
      viDuViet: (updates.viDuViet || '').slice(0, 400),
      viDuJrai: (updates.viDuJrai || '').slice(0, 400),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ============================================================================
// ONE-CLICK MIGRATION ENGINE (LOCALSTORAGE / JSON -> FIREBASE FIRESTORE)
// ============================================================================
export interface LegacyMigrationPayload {
  users?: Array<Record<string, unknown>>;
  threads?: Array<Record<string, unknown>>;
  customWords?: Array<Record<string, unknown>>;
}

export async function migrateLegacyDataToCloud(
  payload: LegacyMigrationPayload
): Promise<{ usersCount: number; wordsCount: number; threadsCount: number }> {
  const usersList = Array.isArray(payload.users) ? payload.users : [];
  const wordsList = Array.isArray(payload.customWords) ? payload.customWords : [];
  const threadsList = Array.isArray(payload.threads) ? payload.threads : [];

  let usersCount = 0;
  let wordsCount = 0;
  let threadsCount = 0;

  // 1. Migrate Users (public non-PII + isolated private PII + follows)
  for (const rawU of usersList) {
    const uid = sanitizeId(String(rawU.id || rawU.uid || `usr_${Date.now()}`), 'usr');
    const name = String(rawU.name || 'Thành viên').trim().slice(0, 80) || 'Thành viên';
    const role: 'user' | 'admin' = rawU.role === 'admin' ? 'admin' : 'user';
    const rawBadges = Array.isArray(rawU.badges) ? rawU.badges : [];
    const cleanBadges = rawBadges
      .map(normalizeBadge)
      .filter((b): b is BadgeObj => Boolean(b))
      .slice(0, 15)
      .map(b => ({ icon: b.icon, label: b.label, color: b.color }));
    const suppressed = Array.isArray(rawU.suppressedAutoBadges)
      ? rawU.suppressedAutoBadges.slice(0, 10).map(String)
      : [];

    const userPath = `users/${uid}`;
    try {
      const existingUserSnap = await getDoc(doc(db, 'users', uid));
      const joinedAtVal = existingUserSnap.exists()
        ? Number(existingUserSnap.data().joinedAt) || Date.now()
        : Math.max(0, Math.round(Number(rawU.joinedAt) || Date.now()));

      await setDoc(doc(db, 'users', uid), {
        uid,
        name,
        role,
        pointsMonth: Math.max(0, Math.round(Number(rawU.pointsMonth) || 0)),
        pointsAll: Math.max(0, Math.round(Number(rawU.pointsAll) || 0)),
        wordsAdded: Math.max(0, Math.round(Number(rawU.wordsAdded) || 0)),
        joinedAt: joinedAtVal,
        badges: cleanBadges,
        suppressedAutoBadges: suppressed,
        updatedAt: serverTimestamp()
      });

      const email = String(rawU.account || rawU.email || '').trim().slice(0, 200);
      const phone = String(rawU.phone || '').trim().slice(0, 30);
      if (email || phone) {
        await setDoc(doc(db, 'users', uid, 'private', 'info'), {
          uid,
          email,
          phone,
          updatedAt: serverTimestamp()
        });
      }

      if (Array.isArray(rawU.followers)) {
        for (const fId of rawU.followers) {
          const followerUid = sanitizeId(String(fId), 'usr');
          if (followerUid !== uid) {
            const followDocRef = doc(db, 'follows', `${followerUid}_${uid}`);
            const fSnap = await getDoc(followDocRef);
            if (!fSnap.exists()) {
              await setDoc(followDocRef, {
                followerUid,
                targetUid: uid,
                createdAt: serverTimestamp()
              });
            }
          }
        }
      }
      usersCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, userPath);
    }
  }

  // 2. Migrate Custom Contributed Words
  for (const rawW of wordsList) {
    const wordId = sanitizeId(String(rawW.id || `w_${Date.now()}`), 'w');
    const tiengViet = String(rawW.tiengViet || '').trim().slice(0, 160);
    const tiengJrai = String(rawW.tiengJrai || '').trim().slice(0, 160);
    if (!tiengViet || !tiengJrai) continue;

    const wordPath = `custom_words/${wordId}`;
    try {
      const existingWordSnap = await getDoc(doc(db, 'custom_words', wordId));
      const createdAtVal = existingWordSnap.exists() ? existingWordSnap.data().createdAt : serverTimestamp();
      await setDoc(doc(db, 'custom_words', wordId), {
        id: wordId,
        tiengViet,
        tiengJrai,
        loaiTu: String(rawW.loaiTu || 'Từ vựng').trim().slice(0, 60) || 'Từ vựng',
        viDuViet: String(rawW.viDuViet || '').trim().slice(0, 400),
        viDuJrai: String(rawW.viDuJrai || '').trim().slice(0, 400),
        amThanhJrai: String(rawW.amThanhJrai || '').trim().slice(0, 300),
        contributedBy: String(rawW.contributedBy || 'Thành viên').trim().slice(0, 80) || 'Thành viên',
        contributedByUserId: sanitizeId(String(rawW.contributedByUserId || 'usr_admin'), 'usr'),
        createdAt: createdAtVal,
        updatedAt: serverTimestamp()
      });
      wordsCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, wordPath);
    }
  }

  // 3. Migrate Threads, Likes, Replies
  for (const rawT of threadsList) {
    const threadId = sanitizeId(String(rawT.id || `thr_${Date.now()}`), 'thr');
    const content = String(rawT.content || '').trim().slice(0, 500);
    if (!content) continue;

    const likesArr = Array.isArray(rawT.likes) ? rawT.likes : [];
    const repliesArr = Array.isArray(rawT.replies) ? rawT.replies : [];
    const threadPath = `threads/${threadId}`;

    try {
      const existingThreadSnap = await getDoc(doc(db, 'threads', threadId));
      const createdAtVal = existingThreadSnap.exists() ? existingThreadSnap.data().createdAt : serverTimestamp();
      const existingAuthorUid = existingThreadSnap.exists()
        ? String(existingThreadSnap.data().authorUid || '')
        : sanitizeId(String(rawT.authorId || rawT.authorUid || 'usr_admin'), 'usr');

      await setDoc(doc(db, 'threads', threadId), {
        id: threadId,
        authorUid: existingAuthorUid,
        authorName: String(rawT.authorName || 'Thành viên').trim().slice(0, 80) || 'Thành viên',
        authorRole: rawT.authorRole === 'admin' ? 'admin' : 'user',
        tag: String(rawT.tag || 'hỏi-đáp').trim().slice(0, 40) || 'hỏi-đáp',
        content,
        isPinned: Boolean(rawT.isPinned),
        likesCount: likesArr.length,
        repliesCount: repliesArr.length,
        createdAt: createdAtVal,
        updatedAt: serverTimestamp()
      });

      for (const lUid of likesArr) {
        const cleanLikeUid = sanitizeId(String(lUid), 'usr');
        const likeRef = doc(db, 'threads', threadId, 'likes', cleanLikeUid);
        const likeSnap = await getDoc(likeRef);
        if (!likeSnap.exists()) {
          await setDoc(likeRef, {
            uid: cleanLikeUid,
            createdAt: serverTimestamp()
          });
        }
      }

      for (const rawR of repliesArr) {
        if (!rawR || typeof rawR !== 'object') continue;
        const rObj = rawR as Record<string, unknown>;
        const replyId = sanitizeId(String(rObj.id || `rep_${Date.now()}`), 'rep');
        const text = String(rObj.text || '').trim().slice(0, 400);
        if (!text) continue;
        const replyRef = doc(db, 'threads', threadId, 'replies', replyId);
        const replySnap = await getDoc(replyRef);
        if (!replySnap.exists()) {
          await setDoc(replyRef, {
            id: replyId,
            authorUid: sanitizeId(String(rObj.authorId || rObj.authorUid || 'usr_admin'), 'usr'),
            authorName: String(rObj.authorName || 'Thành viên').trim().slice(0, 80) || 'Thành viên',
            authorRole: rObj.authorRole === 'admin' ? 'admin' : 'user',
            text,
            createdAt: serverTimestamp()
          });
        }
      }

      threadsCount += 1;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, threadPath);
    }
  }

  return { usersCount, wordsCount, threadsCount };
}

// ============================================================================
// USER FAVORITES & QUIZ HISTORY AUTO-SAVE (CLOUD SUBCOLLECTIONS)
// ============================================================================
export function subscribeFavorites(
  uid: string,
  onUpdate: (favWordIds: string[], favWords?: SavedFavoriteWord[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'users', uid, 'favorites'),
    snap => {
      const favIds: string[] = [];
      const favWords: SavedFavoriteWord[] = [];
      snap.docs.forEach(d => {
        favIds.push(d.id);
        const data = d.data();
        favWords.push({
          id: d.id,
          wordId: String(data.wordId || d.id),
          tiengViet: String(data.tiengViet || ''),
          tiengJrai: String(data.tiengJrai || ''),
          createdAt: timestampToMillis(data.createdAt)
        });
      });
      favWords.sort((a, b) => b.createdAt - a.createdAt);
      onUpdate(favIds, favWords);
    },
    error => {
      console.warn('subscribeFavorites listener error:', error);
    }
  );
}

export async function toggleFavoriteInCloud(
  uid: string,
  word: { id: string | number; tiengViet: string; tiengJrai: string },
  isCurrentlyFav: boolean
): Promise<boolean> {
  const cleanWordId = sanitizeId(String(word.id || word.tiengViet), 'fav');
  const path = `users/${uid}/favorites/${cleanWordId}`;
  try {
    const ref = doc(db, 'users', uid, 'favorites', cleanWordId);
    if (isCurrentlyFav) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      wordId: cleanWordId,
      uid,
      tiengViet: String(word.tiengViet || '').slice(0, 160),
      tiengJrai: String(word.tiengJrai || '').slice(0, 160),
      createdAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeSavedThreads(
  uid: string,
  onUpdate: (savedThreadIds: string[]) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'users', uid, 'saved_threads'),
    snap => {
      const items = snap.docs.map(d => ({
        id: d.id,
        createdAt: timestampToMillis(d.data().createdAt)
      }));
      items.sort((a, b) => b.createdAt - a.createdAt);
      onUpdate(items.map(i => i.id));
    },
    error => {
      console.warn('subscribeSavedThreads listener error:', error);
    }
  );
}

export async function toggleSavedThreadInCloud(
  uid: string,
  threadId: string,
  isCurrentlySaved: boolean
): Promise<boolean> {
  const cleanThreadId = sanitizeId(threadId, 'thr');
  const path = `users/${uid}/saved_threads/${cleanThreadId}`;
  try {
    const ref = doc(db, 'users', uid, 'saved_threads', cleanThreadId);
    if (isCurrentlySaved) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      threadId: cleanThreadId,
      uid,
      createdAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordQuizAttemptInCloud(
  uid: string,
  score: number,
  total: number
): Promise<{ quizCount: number; bestQuizScore: number }> {
  const attemptId = `quiz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `users/${uid}/quiz_attempts/${attemptId}`;
  const cleanTotal = Math.max(1, Math.min(10, Math.round(total)));
  const cleanScore = Math.max(0, Math.min(cleanTotal, Math.round(score)));
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    const existingData = userSnap.exists() ? userSnap.data() : {};
    const prevQuizCount = typeof existingData.quizCount === 'number' ? existingData.quizCount : 0;
    const prevBestScore = typeof existingData.bestQuizScore === 'number' ? existingData.bestQuizScore : 0;
    const nextQuizCount = prevQuizCount + 1;
    const nextBestScore = Math.max(prevBestScore, cleanScore);

    const batch = writeBatch(db);
    batch.set(doc(db, 'users', uid, 'quiz_attempts', attemptId), {
      id: attemptId,
      uid,
      score: cleanScore,
      total: cleanTotal,
      createdAt: serverTimestamp()
    });
    if (userSnap.exists()) {
      batch.update(userRef, {
        quizCount: nextQuizCount,
        bestQuizScore: nextBestScore,
        lastQuizId: attemptId,
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
    return { quizCount: nextQuizCount, bestQuizScore: nextBestScore };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function tryAutoMigrateLegacyOnAdminLogin(): Promise<{
  migrated: boolean;
  usersCount: number;
  wordsCount: number;
  threadsCount: number;
}> {
  if (typeof localStorage === 'undefined') {
    return { migrated: false, usersCount: 0, wordsCount: 0, threadsCount: 0 };
  }
  if (localStorage.getItem('jraifast_legacy_migrated_v1') === '1') {
    return { migrated: false, usersCount: 0, wordsCount: 0, threadsCount: 0 };
  }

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

  const uList = Array.isArray(users) ? users : [];
  const wList = Array.isArray(customWords) ? customWords : [];
  const tList = Array.isArray(threads) ? threads : [];

  if (uList.length === 0 && wList.length === 0 && tList.length === 0) {
    localStorage.setItem('jraifast_legacy_migrated_v1', '1');
    return { migrated: false, usersCount: 0, wordsCount: 0, threadsCount: 0 };
  }

  const res = await migrateLegacyDataToCloud({
    users: uList,
    customWords: wList,
    threads: tList
  });
  localStorage.setItem('jraifast_legacy_migrated_v1', '1');
  return { migrated: true, ...res };
}

// ============================================================================
// MUTUAL FRIENDS, MESSAGE REQUESTS & REAL-TIME DIRECT MESSAGING
// ============================================================================
export type ConversationStatus = 'accepted' | 'pending' | 'declined';

export interface ConversationItem {
  id: string;
  participantA: string;
  participantB: string;
  participantIds: string[];
  status: ConversationStatus;
  requestedBy: string;
  lastMessageText: string;
  lastSenderUid: string;
  lastMessageAt: number;
  readAtA: number;
  readAtB: number;
  createdAt: number;
  updatedAt: number;
}

export interface ChatMessageItem {
  id: string;
  senderUid: string;
  text: string;
  sticker?: StickerRef;
  media?: ChatMediaItem[];
  createdAt: number;
}

export function getConversationId(uidA: string, uidB: string): string {
  const a = sanitizeId(uidA, 'usr');
  const b = sanitizeId(uidB, 'usr');
  return a < b ? `${a}_${b}` : `${b}_${a}`;
}

export function getSortedParticipants(uidA: string, uidB: string): [string, string] {
  const a = sanitizeId(uidA, 'usr');
  const b = sanitizeId(uidB, 'usr');
  return a < b ? [a, b] : [b, a];
}

export function subscribeUserConversations(
  uid: string,
  onUpdate: (convs: ConversationItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const cleanUid = sanitizeId(uid, 'usr');
  const q = query(
    collection(db, 'conversations'),
    where('participantIds', 'array-contains', cleanUid),
    limit(80)
  );
  return onSnapshot(
    q,
    snap => {
      const list: ConversationItem[] = snap.docs.map(d => {
        const data = d.data();
        const rawStatus = data.status;
        const status: ConversationStatus =
          rawStatus === 'pending' || rawStatus === 'declined' ? rawStatus : 'accepted';
        return {
          id: d.id,
          participantA: String(data.participantA || ''),
          participantB: String(data.participantB || ''),
          participantIds: Array.isArray(data.participantIds) ? data.participantIds.map(String) : [],
          status,
          requestedBy: String(data.requestedBy || ''),
          lastMessageText: String(data.lastMessageText || ''),
          lastSenderUid: String(data.lastSenderUid || ''),
          lastMessageAt: timestampToMillis(data.lastMessageAt),
          readAtA: typeof data.readAtA === 'number' ? data.readAtA : 0,
          readAtB: typeof data.readAtB === 'number' ? data.readAtB : 0,
          createdAt: timestampToMillis(data.createdAt),
          updatedAt: timestampToMillis(data.updatedAt)
        };
      });
      list.sort((a, b) => (b.lastMessageAt || b.updatedAt) - (a.lastMessageAt || a.updatedAt));
      onUpdate(list);
    },
    error => {
      console.warn('subscribeUserConversations listener error:', error);
      if (onError) onError(error);
    }
  );
}

export function subscribeConversationMessages(
  convId: string,
  onUpdate: (messages: ChatMessageItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const cleanConvId = sanitizeId(convId, 'conv');
  const q = query(
    collection(db, 'conversations', cleanConvId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(150)
  );
  return onSnapshot(
    q,
    snap => {
      const list: ChatMessageItem[] = snap.docs.map(d => {
        const data = d.data();
        const stk = sanitizeStickerRef(data.sticker);
        const med = sanitizeChatMediaList(data.media);
        return {
          id: d.id,
          senderUid: String(data.senderUid || ''),
          text: String(data.text || ''),
          ...(stk ? { sticker: stk } : {}),
          ...(med.length > 0 ? { media: med } : {}),
          createdAt: timestampToMillis(data.createdAt)
        };
      });
      onUpdate(list);
    },
    error => {
      console.warn('subscribeConversationMessages listener error:', error);
      if (onError) onError(error);
    }
  );
}

export async function ensureConversationInCloud(
  myUid: string,
  peerUid: string,
  isMutualFriend = false
): Promise<string> {
  const cleanMyUid = sanitizeId(myUid, 'usr');
  const cleanPeerUid = sanitizeId(peerUid, 'usr');
  const [participantA, participantB] = getSortedParticipants(cleanMyUid, cleanPeerUid);
  const convId = `${participantA}_${participantB}`;
  const convRef = doc(db, 'conversations', convId);
  try {
    const snap = await getDoc(convRef);
    if (!snap.exists()) {
      if (isMutualFriend) {
        const nowMs = Date.now();
        await setDoc(convRef, {
          id: convId,
          participantA,
          participantB,
          participantIds: [participantA, participantB],
          status: 'accepted',
          requestedBy: '',
          lastMessageText: '',
          lastSenderUid: '',
          lastMessageAt: serverTimestamp(),
          readAtA: cleanMyUid === participantA ? nowMs : 0,
          readAtB: cleanMyUid === participantB ? nowMs : 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      }
      return convId;
    }
    const data = snap.data();
    if (isMutualFriend && data?.status && data.status !== 'accepted') {
      await updateDoc(convRef, {
        status: 'accepted',
        requestedBy: '',
        updatedAt: serverTimestamp()
      }).catch(() => {});
    }
    return convId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}`);
  }
}

export async function ensureMutualConversationInCloud(
  myUid: string,
  friendUid: string
): Promise<string> {
  return ensureConversationInCloud(myUid, friendUid, true);
}

export async function acceptMessageRequestInCloud(convId: string): Promise<void> {
  const cleanConvId = sanitizeId(convId, 'conv');
  const path = `conversations/${cleanConvId}`;
  try {
    await updateDoc(doc(db, 'conversations', cleanConvId), {
      status: 'accepted',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function declineMessageRequestInCloud(convId: string): Promise<void> {
  const cleanConvId = sanitizeId(convId, 'conv');
  const path = `conversations/${cleanConvId}`;
  try {
    await updateDoc(doc(db, 'conversations', cleanConvId), {
      status: 'declined',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function sendChatMessageInCloud(
  myUid: string,
  peerUid: string,
  payload: {
    text?: string;
    sticker?: StickerRef | null;
    media?: ChatMediaItem[];
    isMutualFriend?: boolean;
  }
): Promise<string> {
  const cleanMyUid = sanitizeId(myUid, 'usr');
  const cleanPeerUid = sanitizeId(peerUid, 'usr');
  const [participantA, participantB] = getSortedParticipants(cleanMyUid, cleanPeerUid);
  const convId = `${participantA}_${participantB}`;
  const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const cleanText = String(payload.text || '').trim().slice(0, 1000);
  const cleanSticker = sanitizeStickerRef(payload.sticker);
  const cleanMedia = sanitizeChatMediaList(payload.media);
  if (!cleanText && !cleanSticker && cleanMedia.length === 0) {
    throw new Error('Vui lòng nhập tin nhắn, chọn nhãn dán hoặc đính kèm ảnh/video/ghi âm.');
  }

  let previewText = cleanText ? cleanText.slice(0, 200) : '';
  if (!previewText && cleanSticker) {
    previewText = `[Nhãn dán: ${(cleanSticker.name || 'Sticker').slice(0, 40)}]`;
  } else if (!previewText && cleanMedia.length > 0) {
    const mType = cleanMedia[0].type;
    previewText = mType === 'video' ? '[Video]' : mType === 'audio' ? '[Tin nhắn thoại]' : '[Hình ảnh]';
  }

  const convRef = doc(db, 'conversations', convId);
  const msgRef = doc(db, 'conversations', convId, 'messages', msgId);
  const readKey = cleanMyUid === participantA ? 'readAtA' : 'readAtB';
  const nowMs = Date.now();
  const isMutual = Boolean(payload.isMutualFriend);

  try {
    const convSnap = await getDoc(convRef);
    const batch = writeBatch(db);
    if (!convSnap.exists()) {
      batch.set(convRef, {
        id: convId,
        participantA,
        participantB,
        participantIds: [participantA, participantB],
        status: isMutual ? 'accepted' : 'pending',
        requestedBy: isMutual ? '' : cleanMyUid,
        lastMessageText: previewText,
        lastSenderUid: cleanMyUid,
        lastMessageAt: serverTimestamp(),
        readAtA: cleanMyUid === participantA ? nowMs : 0,
        readAtB: cleanMyUid === participantB ? nowMs : 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      const existingData = convSnap.data();
      const existingStatus: ConversationStatus =
        existingData?.status === 'pending' || existingData?.status === 'declined'
          ? existingData.status
          : 'accepted';
      const existingRequestedBy = String(existingData?.requestedBy || '');

      if (existingStatus === 'declined' && existingRequestedBy === cleanMyUid) {
        throw new Error('Người nhận đã từ chối tin nhắn chờ từ bạn.');
      }

      const prevRead = Number(existingData?.[readKey]) || 0;
      const shouldPromoteToAccepted =
        existingStatus !== 'accepted' && (existingRequestedBy !== cleanMyUid || isMutual);

      batch.update(convRef, {
        lastMessageText: previewText,
        lastSenderUid: cleanMyUid,
        lastMessageAt: serverTimestamp(),
        [readKey]: Math.max(nowMs, prevRead + 1),
        ...(shouldPromoteToAccepted ? { status: 'accepted' } : {}),
        updatedAt: serverTimestamp()
      });
    }
    batch.set(msgRef, {
      id: msgId,
      senderUid: cleanMyUid,
      text: cleanText,
      ...(cleanSticker ? { sticker: cleanSticker } : {}),
      ...(cleanMedia.length > 0 ? { media: cleanMedia } : {}),
      createdAt: serverTimestamp()
    });
    await batch.commit();
    return msgId;
  } catch (error) {
    if (error instanceof Error && error.message.includes('từ chối tin nhắn chờ')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `conversations/${convId}/messages/${msgId}`);
  }
}

export async function markConversationReadInCloud(
  conv: ConversationItem,
  myUid: string
): Promise<void> {
  if (!conv || !conv.id || !myUid) return;
  const cleanMyUid = sanitizeId(myUid, 'usr');
  const isA = cleanMyUid === conv.participantA;
  const isB = cleanMyUid === conv.participantB;
  if (!isA && !isB) return;

  const currentReadAt = isA ? conv.readAtA : conv.readAtB;
  const lastActivity = conv.lastMessageAt || 0;
  if (lastActivity > 0 && currentReadAt >= lastActivity) return;
  if (!lastActivity && currentReadAt > 0) return;

  const readField = isA ? 'readAtA' : 'readAtB';
  const nextMs = Math.max(Date.now(), lastActivity, currentReadAt + 1);
  try {
    await updateDoc(doc(db, 'conversations', conv.id), {
      [readField]: nextMs,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('markConversationReadInCloud warning:', error);
  }
}

// ============================================================================
// REAL-TIME ACTIVITY NOTIFICATIONS
// ============================================================================
export type NotificationType = 'follow_post' | 'like_post' | 'reply_post' | 'follow_user';

export interface NotificationItem {
  id: string;
  recipientUid: string;
  senderUid: string;
  senderName: string;
  type: NotificationType;
  threadId?: string;
  replyId?: string;
  previewText: string;
  isRead: boolean;
  createdAt: number;
}

export function subscribeUserNotifications(
  uid: string,
  onUpdate: (items: NotificationItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const cleanUid = sanitizeId(uid, 'usr');
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', cleanUid),
    limit(80)
  );
  return onSnapshot(
    q,
    snap => {
      const list: NotificationItem[] = snap.docs.map(d => {
        const data = d.data();
        const rawType = data.type;
        const type: NotificationType =
          rawType === 'follow_post' || rawType === 'like_post' || rawType === 'reply_post' || rawType === 'follow_user'
            ? rawType
            : 'like_post';
        return {
          id: d.id,
          recipientUid: String(data.recipientUid || ''),
          senderUid: String(data.senderUid || ''),
          senderName: String(data.senderName || 'Thành viên'),
          type,
          ...(typeof data.threadId === 'string' && data.threadId ? { threadId: data.threadId } : {}),
          ...(typeof data.replyId === 'string' && data.replyId ? { replyId: data.replyId } : {}),
          previewText: String(data.previewText || ''),
          isRead: Boolean(data.isRead),
          createdAt: timestampToMillis(data.createdAt)
        };
      });
      list.sort((a, b) => b.createdAt - a.createdAt);
      onUpdate(list);
    },
    error => {
      console.warn('subscribeUserNotifications error:', error);
      if (onError) onError(error);
    }
  );
}

export async function upsertActivityNotificationInCloud(input: {
  notifId?: string;
  recipientUid: string;
  senderUid: string;
  senderName: string;
  type: NotificationType;
  threadId?: string;
  replyId?: string;
  previewText?: string;
}): Promise<void> {
  const cleanRecipient = sanitizeId(input.recipientUid || '', '');
  const cleanSender = sanitizeId(input.senderUid || '', '');
  if (!cleanRecipient || !cleanSender || cleanRecipient === cleanSender) return;

  let notifId = input.notifId ? sanitizeId(input.notifId, 'ntf') : '';
  if (!notifId) {
    if (input.type === 'like_post' && input.threadId) {
      notifId = sanitizeId(`like_${input.threadId}_${cleanSender}`, 'ntf');
    } else if (input.type === 'follow_user') {
      notifId = sanitizeId(`follow_${cleanRecipient}_${cleanSender}`, 'ntf');
    } else if (input.type === 'reply_post' && input.replyId) {
      notifId = sanitizeId(`rep_${input.replyId}_${cleanRecipient}`, 'ntf');
    } else {
      notifId = `ntf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    }
  }

  const cleanName = String(input.senderName || 'Thành viên').trim().slice(0, 80) || 'Thành viên';
  const cleanPreview = String(input.previewText || '').trim().slice(0, 220);
  const ref = doc(db, 'notifications', notifId);
  const canCheckExisting = notifId.startsWith('like_') || notifId.startsWith('follow_');

  try {
    if (canCheckExisting) {
      const existingSnap = await getDoc(ref).catch(() => null);
      if (existingSnap && existingSnap.exists() && existingSnap.data()?.senderUid === cleanSender) {
        await updateDoc(ref, {
          senderName: cleanName,
          previewText: cleanPreview,
          isRead: false,
          createdAt: serverTimestamp()
        });
        return;
      }
    }
    await setDoc(ref, {
      id: notifId,
      recipientUid: cleanRecipient,
      senderUid: cleanSender,
      senderName: cleanName,
      type: input.type,
      ...(input.threadId ? { threadId: sanitizeId(input.threadId, 'thr') } : {}),
      ...(input.replyId ? { replyId: sanitizeId(input.replyId, 'rep') } : {}),
      previewText: cleanPreview,
      isRead: false,
      createdAt: serverTimestamp()
    });
  } catch (err) {
    console.warn('upsertActivityNotificationInCloud warning:', err);
  }
}

export async function notifyFollowersNewPostInCloud(
  authorUid: string,
  authorName: string,
  threadId: string,
  previewText: string,
  followerUids: string[]
): Promise<void> {
  const cleanAuthor = sanitizeId(authorUid || '', '');
  const cleanThreadId = sanitizeId(threadId || '', '');
  if (!cleanAuthor || !cleanThreadId || !Array.isArray(followerUids) || followerUids.length === 0) return;

  const uniqueFollowers = Array.from(
    new Set(followerUids.map(u => sanitizeId(String(u || ''), '')).filter(u => u && u !== cleanAuthor))
  ).slice(0, 60);
  if (uniqueFollowers.length === 0) return;

  const cleanName = String(authorName || 'Thành viên').trim().slice(0, 80) || 'Thành viên';
  const cleanPreview = String(previewText || '').trim().slice(0, 220);

  try {
    const batch = writeBatch(db);
    uniqueFollowers.forEach(recipientUid => {
      const notifId = sanitizeId(`fpost_${cleanThreadId}_${recipientUid}`, 'ntf');
      batch.set(doc(db, 'notifications', notifId), {
        id: notifId,
        recipientUid,
        senderUid: cleanAuthor,
        senderName: cleanName,
        type: 'follow_post',
        threadId: cleanThreadId,
        previewText: cleanPreview,
        isRead: false,
        createdAt: serverTimestamp()
      });
    });
    await batch.commit();
  } catch (err) {
    console.warn('notifyFollowersNewPostInCloud warning:', err);
  }
}

export async function markNotificationReadInCloud(notifId: string): Promise<void> {
  const cleanId = sanitizeId(notifId, 'ntf');
  try {
    await updateDoc(doc(db, 'notifications', cleanId), {
      isRead: true
    });
  } catch (err) {
    console.warn('markNotificationReadInCloud warning:', err);
  }
}

export async function markAllNotificationsReadInCloud(items: NotificationItem[]): Promise<void> {
  const unread = (items || []).filter(item => !item.isRead && item.id).slice(0, 120);
  if (unread.length === 0) return;
  try {
    const batch = writeBatch(db);
    unread.forEach(item => {
      batch.update(doc(db, 'notifications', sanitizeId(item.id, 'ntf')), {
        isRead: true
      });
    });
    await batch.commit();
  } catch (err) {
    console.warn('markAllNotificationsReadInCloud warning:', err);
  }
}

// ============================================================================
// GLOBAL SITE-WIDE APPEARANCE / FONT CONFIGURATION (ADMIN -> ALL USERS)
// ============================================================================
export type GlobalAppFontKey =
  | 'be_vietnam_pro'
  | 'lora'
  | 'plus_jakarta'
  | 'quicksand'
  | 'nunito'
  | 'lexend'
  | 'montserrat'
  | 'space_grotesk'
  | 'inter'
  | 'merriweather'
  | 'playfair'
  | 'eb_garamond'
  | 'comfortaa'
  | 'baloo2'
  | 'patrick_hand'
  | 'chakra_petch'
  | 'jetbrains_mono'
  | 'oswald'
  | 'philosopher'
  | 'josefin_sans'
  | 'editor'
  | 'poster'
  | 'bubble'
  | 'deco'
  | 'squeeze'
  | 'app_ios_threads'
  | 'app_tiktok'
  | 'app_discord'
  | 'app_duolingo'
  | 'app_spotify'
  | 'app_youtube'
  | 'app_notion';

export interface GlobalAppFontOption {
  key: GlobalAppFontKey;
  label: string;
  category: 'sans' | 'serif' | 'rounded' | 'special';
  fontFamily: string;
  headingFamily: string;
  note: string;
}

export const GLOBAL_APP_FONTS: GlobalAppFontOption[] = [
  {
    key: 'be_vietnam_pro',
    label: 'Mặc định',
    category: 'sans',
    fontFamily: "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    headingFamily: "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    note: 'Đồng nhất toàn web, sắc nét và chuẩn tiếng Việt – Jrai'
  },
  {
    key: 'editor',
    label: 'Editor',
    category: 'special',
    fontFamily: "'Space Mono', 'JetBrains Mono', 'Be Vietnam Pro', ui-monospace, monospace",
    headingFamily: "'Space Mono', 'JetBrains Mono', 'Be Vietnam Pro', ui-monospace, monospace",
    note: 'Phong cách máy đánh chữ biên tập rõ nét'
  },
  {
    key: 'poster',
    label: 'Poster',
    category: 'serif',
    fontFamily: "'Fraunces', 'Lora', 'Be Vietnam Pro', Georgia, serif",
    headingFamily: "'Fraunces', 'Lora', 'Be Vietnam Pro', Georgia, serif",
    note: 'Chữ có chân bo tròn đậm nổi bật'
  },
  {
    key: 'bubble',
    label: 'Bubble',
    category: 'rounded',
    fontFamily: "'DynaPuff', 'Baloo 2', 'Fredoka', 'Be Vietnam Pro', -apple-system, sans-serif",
    headingFamily: "'DynaPuff', 'Baloo 2', 'Fredoka', 'Be Vietnam Pro', -apple-system, sans-serif",
    note: 'Bong bóng tròn mũm vui tươi sinh động'
  },
  {
    key: 'deco',
    label: 'Deco',
    category: 'rounded',
    fontFamily: "'Comfortaa', 'Quicksand', 'Be Vietnam Pro', -apple-system, sans-serif",
    headingFamily: "'Comfortaa', 'Quicksand', 'Be Vietnam Pro', -apple-system, sans-serif",
    note: 'Nét thanh hình học tối giản thoáng mắt'
  },
  {
    key: 'squeeze',
    label: 'SQUEEZE',
    category: 'special',
    fontFamily: "'Anton', 'Oswald', 'Be Vietnam Pro', -apple-system, sans-serif",
    headingFamily: "'Anton', 'Oswald', 'Be Vietnam Pro', -apple-system, sans-serif",
    note: 'Nén cao siêu đậm gây ấn tượng mạnh'
  },
  {
    key: 'app_ios_threads',
    label: 'Gọn',
    category: 'sans',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter', 'Be Vietnam Pro', sans-serif",
    headingFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', 'Be Vietnam Pro', sans-serif",
    note: 'Nét gọn thanh chuẩn xác, dễ nhìn trên mọi màn hình'
  },
  {
    key: 'app_tiktok',
    label: 'Mượt',
    category: 'sans',
    fontFamily: "'Plus Jakarta Sans', 'DM Sans', 'Be Vietnam Pro', -apple-system, sans-serif",
    headingFamily: "'Plus Jakarta Sans', 'DM Sans', 'Be Vietnam Pro', -apple-system, sans-serif",
    note: 'Hiện đại, tròn gọn năng động và mượt mắt'
  },
  {
    key: 'app_discord',
    label: 'Êm',
    category: 'sans',
    fontFamily: "'Outfit', 'Nunito', 'Be Vietnam Pro', -apple-system, sans-serif",
    headingFamily: "'Outfit', 'Nunito', 'Be Vietnam Pro', -apple-system, sans-serif",
    note: 'Hình học bo nhẹ thân thiện, dễ đọc lâu'
  },
  {
    key: 'app_duolingo',
    label: 'Tròn',
    category: 'rounded',
    fontFamily: "'Nunito', 'Baloo 2', 'Quicksand', 'Be Vietnam Pro', sans-serif",
    headingFamily: "'Nunito', 'Baloo 2', 'Quicksand', 'Be Vietnam Pro', sans-serif",
    note: 'Bo tròn vui tươi, dịu mắt khi học từ vựng'
  },
  {
    key: 'app_spotify',
    label: 'Sắc',
    category: 'sans',
    fontFamily: "'DM Sans', 'Montserrat', 'Be Vietnam Pro', -apple-system, sans-serif",
    headingFamily: "'DM Sans', 'Montserrat', 'Be Vietnam Pro', -apple-system, sans-serif",
    note: 'Sắc nét cân đối, khoảng chữ thoáng đãng'
  },
  {
    key: 'app_youtube',
    label: 'Thẳng',
    category: 'sans',
    fontFamily: "'Roboto', 'Inter', 'Be Vietnam Pro', -apple-system, sans-serif",
    headingFamily: "'Roboto', 'Inter', 'Be Vietnam Pro', -apple-system, sans-serif",
    note: 'Nét thẳng rõ ràng, tra cứu nhanh gọn'
  },
  {
    key: 'app_notion',
    label: 'Sách',
    category: 'serif',
    fontFamily: "'Lora', 'Be Vietnam Pro', Georgia, serif",
    headingFamily: "'Lora', 'Be Vietnam Pro', Georgia, serif",
    note: 'Chữ có chân biên tập gọn gàng thanh lịch'
  },
  {
    key: 'plus_jakarta',
    label: 'Plus Jakarta Sans',
    category: 'sans',
    fontFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
    headingFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
    note: 'Hiện đại, tròn gọn, sắc nét trên mobile'
  },
  {
    key: 'inter',
    label: 'Inter',
    category: 'sans',
    fontFamily: "'Inter', -apple-system, sans-serif",
    headingFamily: "'Inter', -apple-system, sans-serif",
    note: 'Tối giản, khoảng chữ thoáng dễ đọc'
  },
  {
    key: 'lexend',
    label: 'Lexend',
    category: 'sans',
    fontFamily: "'Lexend', -apple-system, sans-serif",
    headingFamily: "'Lexend', -apple-system, sans-serif",
    note: 'Tối ưu đọc nhanh và tra cứu từ điển'
  },
  {
    key: 'montserrat',
    label: 'Montserrat',
    category: 'sans',
    fontFamily: "'Montserrat', -apple-system, sans-serif",
    headingFamily: "'Montserrat', -apple-system, sans-serif",
    note: 'Hình học hiện đại, đường nét dứt khoát'
  },
  {
    key: 'space_grotesk',
    label: 'Space Grotesk',
    category: 'sans',
    fontFamily: "'Space Grotesk', -apple-system, sans-serif",
    headingFamily: "'Space Grotesk', -apple-system, sans-serif",
    note: 'Cá tính, công nghệ, nổi bật hiện đại'
  },
  {
    key: 'josefin_sans',
    label: 'Josefin Sans',
    category: 'sans',
    fontFamily: "'Josefin Sans', -apple-system, sans-serif",
    headingFamily: "'Josefin Sans', -apple-system, sans-serif",
    note: 'Thanh mảnh, cổ điển kiểu tạp chí'
  },
  {
    key: 'quicksand',
    label: 'Quicksand',
    category: 'rounded',
    fontFamily: "'Quicksand', -apple-system, sans-serif",
    headingFamily: "'Quicksand', -apple-system, sans-serif",
    note: 'Mềm mại, bo tròn thân thiện'
  },
  {
    key: 'nunito',
    label: 'Nunito',
    category: 'rounded',
    fontFamily: "'Nunito', -apple-system, sans-serif",
    headingFamily: "'Nunito', -apple-system, sans-serif",
    note: 'Bo tròn cân bằng, ấm áp dễ nhìn'
  },
  {
    key: 'comfortaa',
    label: 'Comfortaa',
    category: 'rounded',
    fontFamily: "'Comfortaa', -apple-system, sans-serif",
    headingFamily: "'Comfortaa', -apple-system, sans-serif",
    note: 'Tròn trịa, nhẹ nhàng, trẻ trung'
  },
  {
    key: 'baloo2',
    label: 'Baloo 2',
    category: 'rounded',
    fontFamily: "'Baloo 2', -apple-system, sans-serif",
    headingFamily: "'Baloo 2', -apple-system, sans-serif",
    note: 'Bo tròn đậm đà, vui tươi sinh động'
  },
  {
    key: 'lora',
    label: 'Lora',
    category: 'serif',
    fontFamily: "'Lora', Georgia, serif",
    headingFamily: "'Lora', Georgia, serif",
    note: 'Có chân biên tập, cổ điển tinh tế'
  },
  {
    key: 'merriweather',
    label: 'Merriweather',
    category: 'serif',
    fontFamily: "'Merriweather', Georgia, serif",
    headingFamily: "'Merriweather', Georgia, serif",
    note: 'Đậm chất sách báo, dễ đọc đoạn dài'
  },
  {
    key: 'playfair',
    label: 'Playfair Display',
    category: 'serif',
    fontFamily: "'Playfair Display', Georgia, serif",
    headingFamily: "'Playfair Display', Georgia, serif",
    note: 'Sang trọng, tương phản nét đậm thanh'
  },
  {
    key: 'eb_garamond',
    label: 'EB Garamond',
    category: 'serif',
    fontFamily: "'EB Garamond', Georgia, serif",
    headingFamily: "'EB Garamond', Georgia, serif",
    note: 'Học thuật từ điển truyền thống'
  },
  {
    key: 'philosopher',
    label: 'Philosopher',
    category: 'serif',
    fontFamily: "'Philosopher', Georgia, serif",
    headingFamily: "'Philosopher', Georgia, serif",
    note: 'Thanh thoát, nét uốn nghệ thuật'
  },
  {
    key: 'patrick_hand',
    label: 'Patrick Hand',
    category: 'special',
    fontFamily: "'Patrick Hand', cursive, sans-serif",
    headingFamily: "'Patrick Hand', cursive, sans-serif",
    note: 'Chữ viết tay tự nhiên, gần gũi'
  },
  {
    key: 'chakra_petch',
    label: 'Chakra Petch',
    category: 'special',
    fontFamily: "'Chakra Petch', -apple-system, sans-serif",
    headingFamily: "'Chakra Petch', -apple-system, sans-serif",
    note: 'Góc cạnh kỹ thuật số, hiện đại'
  },
  {
    key: 'oswald',
    label: 'Oswald',
    category: 'special',
    fontFamily: "'Oswald', -apple-system, sans-serif",
    headingFamily: "'Oswald', -apple-system, sans-serif",
    note: 'Cô đọng, cao nét, mạnh mẽ'
  },
  {
    key: 'jetbrains_mono',
    label: 'JetBrains Mono',
    category: 'special',
    fontFamily: "'JetBrains Mono', ui-monospace, monospace",
    headingFamily: "'JetBrains Mono', ui-monospace, monospace",
    note: 'Đơn cách kỹ thuật, đều nét'
  }
];

export const GOOGLE_FONTS_ALL_STYLESHEET_URL =
  'https://fonts.googleapis.com/css2?family=Anton&family=Baloo+2:wght@400;500;600;700;800&family=Be+Vietnam+Pro:wght@400;500;600;700;800&family=Chakra+Petch:wght@500;600;700&family=Cinzel:wght@700;800&family=Comfortaa:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700;800&family=DynaPuff:wght@500;600;700&family=EB+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Fredoka:wght@600;700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Josefin+Sans:wght@400;500;600;700&family=Lexend:wght@400;500;600;700;800&family=Lora:ital,wght@0,500;0,600;0,700;1,600&family=Merriweather:wght@400;700&family=Montserrat:wght@400;500;600;700;800&family=Nunito:wght@400;600;700;800&family=Oswald:wght@500;600;700&family=Outfit:wght@400;500;600;700;800&family=Pacifico&family=Patrick+Hand&family=Philosopher:wght@400;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Press+Start+2P&family=Quicksand:wght@500;600;700&family=Roboto:wght@400;500;700;900&family=Silkscreen:wght@400;700&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&family=Syne:wght@700;800&family=VT323&display=swap';

export function sanitizeGlobalAppFont(val: unknown): GlobalAppFontKey {
  const found = GLOBAL_APP_FONTS.find(f => f.key === val);
  return found ? found.key : 'be_vietnam_pro';
}

export function getGlobalAppFontConfig(key: unknown): GlobalAppFontOption {
  const safeKey = sanitizeGlobalAppFont(key);
  return GLOBAL_APP_FONTS.find(f => f.key === safeKey) || GLOBAL_APP_FONTS[0];
}

export function subscribeGlobalAppAppearance(
  onUpdate: (config: { globalFont: GlobalAppFontKey; updatedAt?: number; updatedBy?: string }) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const ref = doc(db, 'app_config', 'appearance');
  return onSnapshot(
    ref,
    snap => {
      if (!snap.exists()) {
        onUpdate({ globalFont: 'be_vietnam_pro' });
        return;
      }
      const data = snap.data();
      onUpdate({
        globalFont: sanitizeGlobalAppFont(data?.globalFont),
        updatedAt: timestampToMillis(data?.updatedAt),
        updatedBy: typeof data?.updatedBy === 'string' ? data.updatedBy : undefined
      });
    },
    error => {
      console.warn('subscribeGlobalAppAppearance error:', error);
      if (onError) onError(error);
    }
  );
}

export async function saveGlobalAppFontInCloud(
  globalFont: GlobalAppFontKey,
  adminUid: string
): Promise<void> {
  const safeFont = sanitizeGlobalAppFont(globalFont);
  const cleanAdminUid = sanitizeId(adminUid || auth.currentUser?.uid || '', 'adm');
  const path = 'app_config/appearance';
  try {
    await setDoc(doc(db, 'app_config', 'appearance'), {
      id: 'appearance',
      globalFont: safeFont,
      updatedBy: cleanAdminUid,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
