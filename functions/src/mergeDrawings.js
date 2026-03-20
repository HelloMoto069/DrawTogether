const functions = require('firebase-functions');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const storage = admin.storage();
const messaging = admin.messaging();

/**
 * Firestore trigger: When a blind draw drawing is updated
 * Checks if both partners have completed their drawings and merges them
 */
exports.mergeBlindDrawings = functions.firestore
  .document('drawings/{drawingId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const drawingId = context.params.drawingId;

    // Only process blind mode drawings
    if (after.type !== 'blind') return null;

    // Only process when isRevealed changes to true
    if (before.isRevealed || !after.isRevealed) return null;

    // Both partner images must exist
    if (!after.partner1ImageUrl || !after.partner2ImageUrl) return null;

    try {
      const coupleId = after.coupleId;

      // Get couple data
      const coupleDoc = await db.collection('couples').doc(coupleId).get();
      if (!coupleDoc.exists) return null;

      const coupleData = coupleDoc.data();

      // For now, store both images as the "merged" result
      // In production, use Sharp or Canvas to actually merge the images server-side
      // The client handles visual merging/overlay display
      const mergedImageUrl = after.partner1ImageUrl; // Placeholder

      await change.after.ref.update({
        imageUrl: mergedImageUrl,
        revealedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Notify both partners
      const partner1Doc = await db.collection('users').doc(coupleData.partner1Id).get();
      const partner2Doc = await db.collection('users').doc(coupleData.partner2Id).get();

      const tokens = [];
      if (partner1Doc.exists && partner1Doc.data().fcmToken) {
        tokens.push(partner1Doc.data().fcmToken);
      }
      if (partner2Doc.exists && partner2Doc.data().fcmToken) {
        tokens.push(partner2Doc.data().fcmToken);
      }

      if (tokens.length > 0) {
        await messaging.sendEachForMulticast({
          tokens,
          notification: {
            title: 'Blind Draw Revealed! 👀',
            body: 'Your blind drawings have been merged! Tap to see the result.',
          },
          data: {
            type: 'drawing_revealed',
            drawingId,
            coupleId,
          },
          android: {
            priority: 'high',
            notification: {
              channelId: 'drawing_notifications',
              sound: 'default',
            },
          },
          apns: {
            payload: {
              aps: {
                sound: 'default',
                badge: 1,
              },
            },
          },
        });
      }

      console.log(`Blind drawings merged for drawing: ${drawingId}`);
      return null;
    } catch (error) {
      console.error('Error merging blind drawings:', error);
      throw error;
    }
  });
