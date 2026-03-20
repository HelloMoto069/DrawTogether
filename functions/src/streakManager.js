const functions = require('firebase-functions');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const messaging = admin.messaging();

/**
 * Scheduled function: Runs daily at 23:59 UTC
 * Updates streak counts for all couples
 */
exports.updateStreak = functions.pubsub
  .schedule('59 23 * * *')
  .timeZone('UTC')
  .onRun(async (context) => {
    try {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      // Get all couples
      const couplesSnapshot = await db.collection('couples').get();

      const batch = db.batch();
      const notifications = [];

      for (const coupleDoc of couplesSnapshot.docs) {
        const coupleData = coupleDoc.data();
        const lastPlayed = coupleData.lastPlayedAt?.toDate();

        if (lastPlayed) {
          const lastPlayedDate = new Date(
            lastPlayed.getFullYear(),
            lastPlayed.getMonth(),
            lastPlayed.getDate(),
          );

          if (lastPlayedDate.getTime() >= today.getTime()) {
            // Played today - increment streak
            batch.update(coupleDoc.ref, {
              streak: admin.firestore.FieldValue.increment(1),
            });

            // Check for milestone notifications
            const newStreak = (coupleData.streak || 0) + 1;
            const milestones = [7, 14, 30, 50, 100, 200, 365];
            if (milestones.includes(newStreak)) {
              notifications.push({
                coupleId: coupleDoc.id,
                partner1Id: coupleData.partner1Id,
                partner2Id: coupleData.partner2Id,
                type: 'milestone',
                streak: newStreak,
              });
            }
          } else if (lastPlayedDate.getTime() >= yesterday.getTime()) {
            // Played yesterday but not today yet - send warning
            if (coupleData.streak >= 3) {
              notifications.push({
                coupleId: coupleDoc.id,
                partner1Id: coupleData.partner1Id,
                partner2Id: coupleData.partner2Id,
                type: 'warning',
                streak: coupleData.streak,
              });
            }
          } else {
            // Missed more than one day - reset streak
            if (coupleData.streak > 0) {
              batch.update(coupleDoc.ref, { streak: 0 });
            }
          }
        }
      }

      await batch.commit();

      // Send notifications
      for (const notif of notifications) {
        const tokens = [];
        const p1 = await db.collection('users').doc(notif.partner1Id).get();
        const p2 = await db.collection('users').doc(notif.partner2Id).get();
        if (p1.exists && p1.data().fcmToken) tokens.push(p1.data().fcmToken);
        if (p2.exists && p2.data().fcmToken) tokens.push(p2.data().fcmToken);

        if (tokens.length === 0) continue;

        let title, body;
        if (notif.type === 'milestone') {
          title = `🎉 ${notif.streak}-Day Streak!`;
          body = `Amazing! You've drawn together for ${notif.streak} days straight! Keep it going!`;
        } else {
          title = `🔥 Your ${notif.streak}-day streak is about to end!`;
          body = "Draw something quick before midnight to keep your streak alive!";
        }

        await messaging.sendEachForMulticast({
          tokens,
          notification: { title, body },
          data: {
            type: 'streak_notification',
            streakCount: String(notif.streak),
            notificationType: notif.type,
          },
          android: {
            priority: 'high',
            notification: {
              channelId: 'streak_notifications',
              sound: 'default',
            },
          },
          apns: {
            payload: {
              aps: { sound: 'default', badge: 1 },
            },
          },
        });
      }

      console.log(`Streak update completed. Processed ${couplesSnapshot.size} couples.`);
      return null;
    } catch (error) {
      console.error('Error updating streaks:', error);
      throw error;
    }
  });
