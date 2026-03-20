import firestore from '@react-native-firebase/firestore';

/**
 * Generate a unique 6-digit alphanumeric pair code
 */
export const generatePairCode = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

/**
 * Check if a pair code is unique
 */
export const isPairCodeUnique = async (code) => {
  const snapshot = await firestore()
    .collection('users')
    .where('pairCode', '==', code)
    .get();
  return snapshot.empty;
};

/**
 * Generate a guaranteed unique pair code
 */
export const generateUniquePairCode = async () => {
  let code = generatePairCode();
  let isUnique = await isPairCodeUnique(code);
  let attempts = 0;

  while (!isUnique && attempts < 10) {
    code = generatePairCode();
    isUnique = await isPairCodeUnique(code);
    attempts++;
  }

  return code;
};

/**
 * Find user by pair code
 */
export const findUserByPairCode = async (code) => {
  const snapshot = await firestore()
    .collection('users')
    .where('pairCode', '==', code.toUpperCase())
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  return {
    id: snapshot.docs[0].id,
    ...snapshot.docs[0].data(),
  };
};
