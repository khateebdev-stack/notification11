// import messaging, { AuthorizationStatus } from '@react-native-firebase/messaging';
// import axios from 'axios';
// import { Platform } from 'react-native';
// // Notifee ko import karein: Yeh channels banane aur notifications display karne ke liye zaroori hai
// import notifee from '@notifee/react-native'; 

// // --- 1. CONFIGURATION ---
// // BACKEND_URL ko apni actual working IP par set karein
// const BACKEND_URL = 'http://192.168.100.66:3000'; 
// const USER_ID = 'user_abc_123';
// export const CHANNEL_ID = 'fcm_high_priority'; // Ek unique Channel ID
// export const CHANNEL_NAME = 'General App Alerts';

// // --- 2. ANDROID NOTIFICATION CHANNEL SETUP (Android 8.0+ ke liye) ---
// // High-priority messages ko display karne ke liye yeh sabse zaroori hai.
// async function createAndroidNotificationChannel() {
//     if (Platform.OS === 'android') {
//         await notifee.createChannel({
//             id: CHANNEL_ID,
//             name: CHANNEL_NAME,
//             importance: notifee.AndroidImportance.HIGH, // Yahan HIGH importance set ki
//             sound: 'default', // Default sound use karein
//             vibration: true,
//         });
//         console.log('Android Notification Channel created/verified.');
//     }
// }

// // --- 3. BACKGROUND/KILLED STATE HANDLER (App Component se bahar) ---
// // Messaging library is function ko automatically call karta hai jab app background ya killed ho
// messaging().setBackgroundMessageHandler(async remoteMessage => {
//     console.log('[Background/Killed State] Message received and processing:', remoteMessage.messageId);

//     // Agar message mein 'notification' payload hai, toh Android/iOS use khud hi display kar denge.
//     // Hum yahan sirf 'data-only' messages (jaise 'silent_update') ko manually handle kar sakte hain.
    
//     // Agar aap data message ko bhi dikhana chahte hain (jo recommended nahi hai), toh notifee use karein.
//     // Example: notifee.displayNotification({ title: 'New Data', body: 'A silent update was processed.' });
    
//     // Zaroori hai ki yeh function promise return kare
//     return Promise.resolve();
// });

// // --- 4. TOKEN & PERMISSION SETUP ---
// export async function setupPushNotifications() {
//     // 1. Channel create karein (Android ke liye)
//     await createAndroidNotificationChannel(); 

//     // 2. User se Permission Maangein
//     const authStatus = await messaging().requestPermission();
//     const enabled =
//         authStatus === AuthorizationStatus.AUTHORIZED || 
//         authStatus === AuthorizationStatus.PROVISIONAL; 

//     if (enabled) {
//         console.log('Notification permission granted:', authStatus);
//         const token = await messaging().getToken();
//         console.log("FCM Device Token:", token);

//         // 3. Token ko Backend mein Store Karne ki koshish karein
//         await sendTokenToBackend(token);
//     } else {
//         console.log('Notification permission denied');
//     }
// }

// async function sendTokenToBackend(token) {
//     try {
//         const userId = USER_ID; 
//         await axios.post(`${BACKEND_URL}/register-device`, { 
//             userId: userId,
//             fcmToken: token,
//             deviceType: Platform.OS, 
//         });
//         console.log("Token successfully sent to backend for user:", userId); 
//     } catch (error) {
//         console.error("Error sending token to backend. Please check Firewall or Local IP.", error.message);
//     }
// }
import messaging, { AuthorizationStatus } from '@react-native-firebase/messaging';
import axios from 'axios';
import { Platform } from 'react-native';

// BACKEND_URL ko apni actual working IP par set karein
const BACKEND_URL = 'http://192.168.100.66:3000'; 

// --- 1. Background/Killed State Handler ---
// Yeh function app ke band hone par ya background mein hone par call hota hai 
// jab koi data/silent notification aati hai.
// Isko component se bahar top-level par hona chahiye.
messaging().setBackgroundMessageHandler(async remoteMessage => {
    // Yehi woh jagah hai jahan aap background data ko process karte hain
    console.log('[Background/Killed State] Message received:', remoteMessage);

    if (remoteMessage.data && remoteMessage.data.action === 'REFRESH_CACHE') {
        console.log(`[Background Task] Cache key ${remoteMessage.data.key} refreshed.`);
        // Yahan aap AsyncStorage mein data save kar sakte hain ya koi API call kar sakte hain.
    }
});
// Note: Android high-priority messages ko ab Manifest se handle kiya jaa raha hai.

export async function setupPushNotifications() {
    // 1. Notification Permission Check/Request
    const authStatus = await messaging().requestPermission();
    const enabled =
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL;

    if (enabled) {
        console.log('Notification permission granted:', authStatus);

        // 2. Device ka FCM Token Lein
        const token = await messaging().getToken();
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
        console.log("Token successfully sent to backend for user:", userId); 
    } catch (error) {
        console.error("Error sending token to backend. Please check Firewall or Local IP.", error.message);
    }
}
