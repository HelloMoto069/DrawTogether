export const APP_NAME = 'Draw Together';
export const APP_TAGLINE = 'Create, Connect, Color Your Love';
export const APP_VERSION = '1.0.0';

export const PAIR_CODE_LENGTH = 6;
export const OTP_LENGTH = 6;
export const OTP_TIMEOUT = 60;

export const CANVAS_SYNC_INTERVAL = 50;
export const MAX_STROKES_PER_BATCH = 100;
export const STROKE_SMOOTHING_FACTOR = 0.3;

export const IMAGE_QUALITY = 0.8;
export const MAX_IMAGE_DIMENSION = 2048;
export const THUMBNAIL_SIZE = 300;

export const GALLERY_PAGE_SIZE = 20;
export const MAX_UNDO_STEPS = 30;

export const STREAK_RESET_HOUR = 23;
export const STREAK_RESET_MINUTE = 59;

export const NOTIFICATION_CHANNELS = {
  DRAWING: 'drawing_notifications',
  WALLPAPER: 'wallpaper_notifications',
  SOCIAL: 'social_notifications',
  DAILY: 'daily_prompt_notifications',
  STREAK: 'streak_notifications',
};

export const DRAWING_MODES = {
  COLLABORATIVE: 'collaborative',
  BLIND: 'blind',
  TURN_BASED: 'turn_based',
};

export const CANVAS_STATES = {
  WAITING: 'waiting',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
};

export const DRAWING_TYPES = {
  COLLABORATIVE: 'collaborative',
  BLIND: 'blind',
  PROMPT: 'prompt',
  WALLPAPER: 'wallpaper',
};

export const WALLPAPER_TARGETS = {
  HOME: 'homeScreen',
  LOCK: 'lockScreen',
  BOTH: 'both',
};

export const PROMPT_CATEGORIES = {
  FUNNY: 'funny',
  ROMANTIC: 'romantic',
  ABSTRACT: 'abstract',
  CHALLENGE: 'challenge',
};

export const TOOL_TYPES = {
  BRUSH: 'brush',
  PENCIL: 'pencil',
  MARKER: 'marker',
  ERASER: 'eraser',
  FILL: 'fill',
  SHAPE: 'shape',
  TEXT: 'text',
  STICKER: 'sticker',
};

export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  COUPLES: 'couples',
  DRAWINGS: 'drawings',
  WALLPAPERS: 'wallpapers',
  DAILY_PROMPTS: 'dailyPrompts',
  GALLERY: 'gallery',
};

export const REALTIME_PATHS = {
  LIVE_CANVAS: 'liveCanvas',
  WALLPAPER_OVERLAY: 'wallpaperOverlay',
  PRESENCE: 'presence',
};

export const STORAGE_PATHS = {
  DRAWINGS: 'drawings',
  WALLPAPERS: 'wallpapers',
  WALLPAPER_OVERLAYS: 'wallpaper_overlays',
  AVATARS: 'avatars',
  GALLERY: 'gallery',
};

export const BACKGROUND_TYPES = {
  SOLID: 'solid',
  GRADIENT: 'gradient',
  PHOTO: 'photo',
  PATTERN: 'pattern',
};

export const GRADIENT_PRESETS = [
  { name: 'Sunset Love', colors: ['#FF6B6B', '#FFE66D'] },
  { name: 'Ocean Dream', colors: ['#667eea', '#764ba2'] },
  { name: 'Pink Paradise', colors: ['#FD79A8', '#FDCB6E'] },
  { name: 'Midnight', colors: ['#0D0D1A', '#1A1A2E'] },
  { name: 'Forest', colors: ['#2ED573', '#4ECDC4'] },
  { name: 'Royal', colors: ['#6C5CE7', '#A29BFE'] },
  { name: 'Peach', colors: ['#FFE0C2', '#FF9A9E'] },
  { name: 'Aurora', colors: ['#4ECDC4', '#6C5CE7', '#FD79A8'] },
  { name: 'Cotton Candy', colors: ['#FD79A8', '#A29BFE'] },
  { name: 'Golden Hour', colors: ['#FF9F43', '#FFE66D'] },
];

export const STICKERS = [
  '❤️', '💕', '💖', '💗', '💘', '💝', '😍', '🥰', '😘', '💋',
  '🌹', '🌸', '🌺', '🦋', '⭐', '✨', '🌙', '☀️', '🌈', '🎨',
  '🖌️', '✏️', '🎭', '🎪', '🎵', '🎶', '🔥', '💫', '🌟', '💐',
];

export const DAILY_PROMPTS_FALLBACK = [
  { text: 'Draw your partner as a superhero', category: 'funny', difficulty: 'medium' },
  { text: 'Draw your dream vacation together', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw your first date', category: 'romantic', difficulty: 'hard' },
  { text: 'Draw each other with your eyes closed', category: 'challenge', difficulty: 'hard' },
  { text: 'Draw what love looks like', category: 'abstract', difficulty: 'easy' },
  { text: 'Draw your favorite memory together', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw a sunset scene', category: 'abstract', difficulty: 'easy' },
  { text: 'Draw your partner as an animal', category: 'funny', difficulty: 'easy' },
  { text: 'Draw your future home', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw a portrait of each other', category: 'challenge', difficulty: 'hard' },
];
