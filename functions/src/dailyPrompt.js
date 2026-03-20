const functions = require('firebase-functions');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const messaging = admin.messaging();

const PROMPTS = [
  { text: 'Draw your partner as a superhero', category: 'funny', difficulty: 'medium' },
  { text: 'Draw your dream vacation together', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw your first date memory', category: 'romantic', difficulty: 'hard' },
  { text: 'Draw each other blindfolded style', category: 'challenge', difficulty: 'hard' },
  { text: 'Draw what love looks like to you', category: 'abstract', difficulty: 'easy' },
  { text: 'Draw your favorite memory together', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw a sunset scene together', category: 'abstract', difficulty: 'easy' },
  { text: 'Draw your partner as an animal', category: 'funny', difficulty: 'easy' },
  { text: 'Draw your future dream home', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw a portrait of each other', category: 'challenge', difficulty: 'hard' },
  { text: 'Draw your morning routine together', category: 'funny', difficulty: 'easy' },
  { text: 'Draw a galaxy with your love story', category: 'abstract', difficulty: 'medium' },
  { text: 'Draw your partner cooking', category: 'funny', difficulty: 'medium' },
  { text: 'Draw a map of your relationship journey', category: 'romantic', difficulty: 'hard' },
  { text: 'Draw each other as cartoon characters', category: 'funny', difficulty: 'medium' },
  { text: 'Draw your perfect date night', category: 'romantic', difficulty: 'easy' },
  { text: 'Draw an abstract representation of music', category: 'abstract', difficulty: 'medium' },
  { text: 'Draw your partner sleeping', category: 'funny', difficulty: 'easy' },
  { text: 'Draw a scene from your favorite movie', category: 'challenge', difficulty: 'hard' },
  { text: 'Draw the four seasons of your love', category: 'abstract', difficulty: 'hard' },
  { text: 'Draw your partner as a Disney character', category: 'funny', difficulty: 'medium' },
  { text: 'Draw what happiness means to you both', category: 'abstract', difficulty: 'easy' },
  { text: 'Draw your pet together (real or imagined)', category: 'funny', difficulty: 'easy' },
  { text: 'Draw a garden that represents your love', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw your partner with superpowers', category: 'funny', difficulty: 'medium' },
  { text: 'Draw an underwater adventure together', category: 'abstract', difficulty: 'medium' },
  { text: 'Draw your cozy spot at home', category: 'romantic', difficulty: 'easy' },
  { text: 'Draw each other in 10 years', category: 'challenge', difficulty: 'hard' },
  { text: 'Draw a love letter as a picture', category: 'romantic', difficulty: 'medium' },
  { text: 'Draw your favorite food together', category: 'funny', difficulty: 'easy' },
];

/**
 * Scheduled function: Runs daily at midnight UTC
 * Generates a new daily prompt and notifies active couples
 */
exports.generateDailyPrompt = functions.pubsub
  .schedule('0 0 * * *')
  .timeZone('UTC')
  .onRun(async (context) => {
    try {
      const today = new Date().toISOString().split('T')[0];

      // Pick a prompt based on day of year for variety
      const dayOfYear = Math.floor(
        (Date.now() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24),
      );
      const promptIndex = dayOfYear % PROMPTS.length;
      const selectedPrompt = PROMPTS[promptIndex];

      // Save to Firestore
      await db.collection('dailyPrompts').doc(today).set({
        promptText: selectedPrompt.text,
        category: selectedPrompt.category,
        difficulty: selectedPrompt.difficulty,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Send notification to all users subscribed to daily_prompts topic
      await messaging.sendToTopic('daily_prompts', {
        notification: {
          title: "Today's Drawing Prompt! 🎨",
          body: selectedPrompt.text,
        },
        data: {
          type: 'daily_prompt',
          promptText: selectedPrompt.text,
          category: selectedPrompt.category,
          date: today,
        },
      });

      console.log(`Daily prompt set for ${today}: ${selectedPrompt.text}`);
      return null;
    } catch (error) {
      console.error('Error generating daily prompt:', error);
      throw error;
    }
  });
