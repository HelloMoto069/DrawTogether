const functions = require('firebase-functions');
const admin = require('firebase-admin');

if (!admin.apps.length) {
  admin.initializeApp();
}

const db = admin.firestore();
const messaging = admin.messaging();

/**
 * Callable function: Pair two users together using a pair code
 */
exports.onPairCodeEntered = functions.https.onCall(async (data, context) => {
  // Verify authentication
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in to pair.');
  }

  const { pairCode } = data;
  const myUserId = context.auth.uid;

  if (!pairCode || pairCode.length !== 6) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid pair code format.');
  }

  try {
    // Find user with this pair code
    const usersSnapshot = await db
      .collection('users')
      .where('pairCode', '==', pairCode.toUpperCase())
      .limit(1)
      .get();

    if (usersSnapshot.empty) {
      throw new functions.https.HttpsError('not-found', 'No user found with this code.');
    }

    const partnerDoc = usersSnapshot.docs[0];
    const partnerId = partnerDoc.id;
    const partnerData = partnerDoc.data();

    // Validation checks
    if (partnerId === myUserId) {
      throw new functions.https.HttpsError('invalid-argument', "You can't pair with yourself!");
    }

    if (partnerData.partnerId) {
      throw new functions.https.HttpsError('already-exists', 'This user is already paired.');
    }

    // Check if current user is already paired
    const myDoc = await db.collection('users').doc(myUserId).get();
    if (myDoc.exists && myDoc.data().partnerId) {
      throw new functions.https.HttpsError('already-exists', 'You are already paired with someone.');
    }

    // Create couple document
    const coupleId = [myUserId, partnerId].sort().join('_');
    const batch = db.batch();

    batch.set(db.collection('couples').doc(coupleId), {
      partner1Id: myUserId,
      partner2Id: partnerId,
      coupleNickname: '',
      streak: 0,
      totalDrawings: 0,
      totalWallpapers: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastPlayedAt: null,
    });

    batch.update(db.collection('users').doc(myUserId), {
      partnerId: partnerId,
      coupleId: coupleId,
    });

    batch.update(db.collection('users').doc(partnerId), {
      partnerId: myUserId,
      coupleId: coupleId,
    });

    await batch.commit();

    // Send notification to partner
    if (partnerData.fcmToken) {
      const myData = myDoc.data();
      await messaging.send({
        token: partnerData.fcmToken,
        notification: {
          title: "You're now connected! 🎨",
          body: `${myData.displayName || 'Your partner'} has paired with you. Start drawing together!`,
        },
        data: {
          type: 'pair_request',
          partnerId: myUserId,
          partnerName: myData.displayName || '',
          coupleId: coupleId,
        },
        android: {
          priority: 'high',
          notification: {
            channelId: 'social_notifications',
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

    return {
      success: true,
      coupleId,
      partnerId,
      partnerName: partnerData.displayName,
      partnerAvatar: partnerData.avatar,
    };
  } catch (error) {
    if (error instanceof functions.https.HttpsError) throw error;
    console.error('Pairing error:', error);
    throw new functions.https.HttpsError('internal', 'Failed to pair. Please try again.');
  }
});
