const { generateDailyPrompt } = require('./dailyPrompt');
const { onPairCodeEntered } = require('./pairing');
const { pushWallpaperToPartner } = require('./wallpaperPush');
const { mergeBlindDrawings } = require('./mergeDrawings');
const { updateStreak } = require('./streakManager');

exports.generateDailyPrompt = generateDailyPrompt;
exports.onPairCodeEntered = onPairCodeEntered;
exports.pushWallpaperToPartner = pushWallpaperToPartner;
exports.mergeBlindDrawings = mergeBlindDrawings;
exports.updateStreak = updateStreak;
