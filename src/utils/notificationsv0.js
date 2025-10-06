// import messaging from '@react-native-firebase/messaging';
// import axios from 'axios'; // API call ke liye

// // Apni API ka base URL yahaan define karein
// const BACKEND_URL = 'YOUR_BACKEND_API_URL_HERE'; 

// export async function setupPushNotifications() {
//   // 1. User se Permission Maangein
//   const authStatus = await messaging().requestPermission();
//   const enabled =
//     authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
//     authStatus === messaging.AuthorizationStatus.PROVISIONAL;

//   if (enabled) {
//     // 2. Device ka FCM Token Lein
//     const token = await messaging().getToken();
//     console.log("FCM Device Token:", token);

//     // 3. Token ko Backend mein Store Karein
//     await sendTokenToBackend(token);
//   }
// }

// async function sendTokenToBackend(token) {
//   try {
//     // Assume kar rahe hain ki aapke paas user ID pehle se hai
//     const userId = 'CURRENT_LOGGED_IN_USER_ID'; 

//     await axios.post(`${BACKEND_URL}/register-device`, {
//       userId: userId,
//       fcmToken: token,
//       deviceType: Platform.OS, // 'android' ya 'ios'
//     });
//     console.log("Token successfully sent to backend");
//   } catch (error) {
//     console.error("Error sending token to backend:", error);
//   }
// }

import messaging, { AuthorizationStatus } from '@react-native-firebase/messaging'; // AuthorizationStatus ko yahan import karein
import axios from 'axios';
import { Platform } from 'react-native';

// BACKEND_URL ko apni actual working IP par set karein
const BACKEND_URL = 'http://192.168.100.66:3000'; 

export async function setupPushNotifications() {
  // 1. Notification Permission Check/Request
  // Deprecated value messaging.AuthorizationStatus ki jagah, sidha import kiye hue value use karein
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === AuthorizationStatus.AUTHORIZED || // Changed to AuthorizationStatus
    authStatus === AuthorizationStatus.PROVISIONAL; // Changed to AuthorizationStatus

  if (enabled) {
    console.log('Notification permission granted:', authStatus);

    // 2. Device ka FCM Token Lein
    const token = await messaging().getToken(); // .getToken() sahi hai
    console.log("FCM Device Token:", token);

    // 3. Token ko Backend mein Store Karne ki koshish karein
    await sendTokenToBackend(token);
  } else {
    console.log('Notification permission denied');
  }
}

async function sendTokenToBackend(token) {
  try {
    const userId = 'user_abc_123'; 
    await axios.post(`${BACKEND_URL}/register-device`, { 
      userId: userId,
      fcmToken: token,
      deviceType: Platform.OS, 
    });
    // Jab yeh message aaye, toh confirm hai ki token chala gaya aur welcome notification bhej di gayi hai
    console.log("Token successfully sent to backend for user:", userId); 
  } catch (error) {
    // Network Error ka matlab hai ki server unreachable hai
    console.error("Error sending token to backend. Please check Firewall or Local IP.", error.message);
  }
}
