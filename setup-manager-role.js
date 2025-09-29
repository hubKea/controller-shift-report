// Script to set up manager role for vincent@thinkersafrika.co.za
// Run this with: node setup-manager-role.js

const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
const serviceAccount = require('./serviceAccountKey.json'); // You'll need to download this from Firebase Console

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'controller-shift-report'
});

const db = admin.firestore();

async function setupManagerRole() {
  try {
    // Vincent's User UID from Firebase Authentication
    const vincentUID = '8Ql3t55HmiQ38pVTPScKwdIuV3B2';
    
    // Create the users collection and add manager role for Vincent
    await db.collection('users').doc(vincentUID).set({
      role: 'manager',
      email: 'vincent@thinkersafrika.co.za',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log('✅ Manager role set up successfully for vincent@thinkersafrika.co.za');
    console.log('User UID:', vincentUID);
    console.log('Role: manager');
    
  } catch (error) {
    console.error('❌ Error setting up manager role:', error);
  }
}

setupManagerRole();
