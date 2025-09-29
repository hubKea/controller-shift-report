// Firebase configuration and services
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';

// Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyA5b_4MUunRx37eo1F997sl-zIApV7s120",
  authDomain: "controller-shift-report.firebaseapp.com",
  projectId: "controller-shift-report",
  storageBucket: "controller-shift-report.firebasestorage.app",
  messagingSenderId: "222722570938",
  appId: "1:222722570938:web:49dbd717f2bc1fa1626083",
  measurementId: "G-T0P63LG8JF"
};

// UI Service
export class UIService {
  constructor(messageBoxId) { 
    this.messageBox = document.getElementById(messageBoxId); 
  }
  
  show(message, type = 'info') {
    if (this.messageBox) {
      this.messageBox.style.display = 'block';
      this.messageBox.textContent = message;
      const classes = {
        success: 'bg-green-100 text-green-700 border border-green-200',
        error: 'bg-red-100 text-red-700 border border-red-200',
        info: 'bg-blue-100 text-blue-700 border border-blue-200'
      };
      this.messageBox.className = `p-4 rounded-lg mb-6 font-semibold ${classes[type] || classes.info}`;
      clearTimeout(this._hideTimer);
      this._hideTimer = setTimeout(() => this.messageBox.style.display = 'none', 6000);
    }
  }
}

// Firebase Service
export class FirebaseService {
  constructor() {
    this.app = null;
    this.db = null;
    this.auth = null;
    this.userId = null;
    this.ui = new UIService('message-box');
    this.isRedirecting = false; // Flag to prevent double redirects
    this.init();
  }

  init() {
    try {
      this.app = initializeApp(firebaseConfig);
      this.db = getFirestore(this.app);
      this.auth = getAuth(this.app);

      onAuthStateChanged(this.auth, async (user) => {
        // Prevent double execution during redirects
        if (this.isRedirecting) {
          return;
        }

        if (user) {
          // Any authenticated user can access the system
          this.userId = user.uid;
          
          // If we're on the login page, redirect to main app immediately
          if (window.location.pathname.includes('login.html')) {
            this.isRedirecting = true;
            // Use replace instead of href to prevent back button issues
            window.location.replace('index.html');
            return; // Exit early to prevent further execution
          }
          
          // If we're on the main app, show the app
          const loginScreen = document.getElementById('loginScreen');
          const mainApp = document.getElementById('mainApp');
          if (loginScreen && mainApp) {
            loginScreen.classList.add('hidden');
            mainApp.classList.remove('hidden');
            document.body.className = 'bg-gray-100 p-6';
          }
        } else {
          // User is not authenticated
          if (window.location.pathname.includes('login.html')) {
            // Stay on login page
            const authStatus = document.getElementById('authStatus');
            if (authStatus) {
              authStatus.textContent = 'Please sign in to access the system';
            }
          } else {
            // Redirect to login page
            this.isRedirecting = true;
            window.location.replace('login.html');
          }
        }
      });
    } catch (err) {
      console.error('Firebase init error', err);
      this.ui.show('Firebase initialization error: ' + err.message, 'error');
    }
  }

  async signIn(email, password) {
    try {
      // Use Firebase Authentication - any registered user can login
      await signInWithEmailAndPassword(this.auth, email, password);
    } catch (err) {
      console.error('Login error', err);
      this.ui.show('Login failed: ' + err.message, 'error');
      throw err;
    }
  }

  async logout() {
    try {
      await signOut(this.auth);
      this.ui.show('Logged out successfully', 'info');
    } catch (err) {
      console.error('Logout error', err);
      this.ui.show('Logout failed: ' + err.message, 'error');
    }
  }
}
