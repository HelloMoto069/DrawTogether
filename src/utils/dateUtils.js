import moment from 'moment';

/**
 * Get today's date in YYYY-MM-DD format
 */
export const getTodayKey = () => moment().format('YYYY-MM-DD');

/**
 * Format a timestamp for display
 */
export const formatDate = (timestamp) => {
  if (!timestamp) return '';
  const date = moment(timestamp);
  const now = moment();

  if (date.isSame(now, 'day')) return 'Today';
  if (date.isSame(now.subtract(1, 'day'), 'day')) return 'Yesterday';
  if (date.isSame(now, 'week')) return date.format('dddd');
  if (date.isSame(now, 'year')) return date.format('MMM D');
  return date.format('MMM D, YYYY');
};

/**
 * Format time for display
 */
export const formatTime = (timestamp) => {
  if (!timestamp) return '';
  return moment(timestamp).format('h:mm A');
};

/**
 * Format date and time
 */
export const formatDateTime = (timestamp) => {
  if (!timestamp) return '';
  return moment(timestamp).format('MMM D, YYYY h:mm A');
};

/**
 * Get relative time (e.g., "5 minutes ago")
 */
export const getRelativeTime = (timestamp) => {
  if (!timestamp) return '';
  return moment(timestamp).fromNow();
};

/**
 * Get hours remaining until end of day
 */
export const getHoursRemaining = () => {
  const now = moment();
  const endOfDay = moment().endOf('day');
  const diff = endOfDay.diff(now);
  const duration = moment.duration(diff);
  const hours = Math.floor(duration.asHours());
  const minutes = duration.minutes();
  return { hours, minutes, formatted: `${hours}h ${minutes}m` };
};

/**
 * Check if streak should be active (played today)
 */
export const hasPlayedToday = (lastPlayedAt) => {
  if (!lastPlayedAt) return false;
  return moment(lastPlayedAt).isSame(moment(), 'day');
};

/**
 * Calculate streak days
 */
export const calculateStreak = (lastPlayedAt, currentStreak) => {
  if (!lastPlayedAt) return 0;

  const last = moment(lastPlayedAt);
  const now = moment();

  if (last.isSame(now, 'day')) return currentStreak;
  if (last.isSame(now.subtract(1, 'day'), 'day')) return currentStreak;

  return 0;
};

/**
 * Get milestone for streak
 */
export const getStreakMilestone = (streak) => {
  const milestones = [7, 14, 30, 50, 100, 200, 365];
  return milestones.find((m) => streak === m) || null;
};

/**
 * Format duration in seconds to mm:ss
 */
export const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Format last seen for partner status
 */
export const formatLastSeen = (timestamp) => {
  if (!timestamp) return 'Unknown';
  const diff = moment().diff(moment(timestamp), 'minutes');

  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return formatDate(timestamp);
};
