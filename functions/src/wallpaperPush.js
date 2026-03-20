const functions = require('firebase-functions');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const messaging = admin.messaging();

/**
 * Callable function: Push a wallpaper to partner's phone
 */
exports.pushWallpaperToPartner = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in.');
  }

  const { wallpaperId, partnerId, imageUrl } = data;
  const myUserId = context.auth.uid;

  if (!wallpaperId || !partnerId || !imageUrl) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields.');
  }

  try {
    // Get partner's FCM token
    const partnerDoc = await db.collection('users').doc(partnerId).get();
    if (!partnerDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Partner not found.');
    }

    const partnerData = partnerDoc.data();

    // Get sender's name
    const senderDoc = await db.collection('users').doc(myUserId).get();
    const senderName = senderDoc.exists ? senderDoc.data().displayName : 'Your partner';

    // Update partner's current wallpaper in Firestore
    await db.collection('users').doc(partnerId).update({
      currentWallpaper: {
        wallpaperId,
        imageUrl,
        setBy: myUserId,
        setAt: admin.firestore.FieldValue.serverTimestamp(),
      },
    });

    // Send high-priority push notification to partner
    if (partnerData.fcmToken) {
      await messaging.send({
        token: partnerData.fcmToken,
        notification: {
          title: `New wallpaper from ${senderName}! 🖼️`,
          body: 'Tap to view and apply your new wallpaper',
        },
        data: {
          type: 'wallpaper_updated',
          wallpaperId,
          imageUrl,
          senderId: myUserId,
          senderName,
        },
        android: {
          priority: 'high',
          notification: {
            channelId: 'wallpaper_notifications',
            sound: 'default',
            imageUrl: imageUrl,
          },
        },
        apns: {
          headers: {
            'apns-priority': '10',
          },
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
              'mutable-content': 1,
            },
          },
          fcmOptions: {
            imageUrl: imageUrl,
          },
        },
      });
    }

    return { success: true, wallpaperId };
  } catch (error) {
    if (error instanceof functions.https.HttpsError) throw error;
    console.error('Wallpaper push error:', error);
    throw new functions.https.HttpsError('internal', 'Failed to send wallpaper.');
  }
});
