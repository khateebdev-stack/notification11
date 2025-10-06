import React, { useEffect } from 'react';
import { Alert, PermissionsAndroid } from 'react-native'; // Alert foreground notification ke liye
import messaging from '@react-native-firebase/messaging'; // <<< MISSING IMPORT ADDED
import { setupPushNotifications } from './src/utils/notifications'; // Apni file ka path


// Navigation Logic ko component se bahar declare karein ya useMemo use karein
const handleDeepLinkNavigation = (data) => {
    // data mein woh sab hoga jo aapne backend se bheja tha
    if (data && data.screenToOpen) {
        // Note: Yahaan aapko apne navigation library (React Navigation) ka access chahiye hoga.
        console.log(`Navigating to screen: ${data.screenToOpen} with ID: ${data.itemId}`);
        // Example: navigation.navigate(data.screenToOpen, { itemId: data.itemId }); 
    }
};


const App = () => {

    useEffect(() => {
      requestPermissionAndroid();
      
        // 1. Setup Token and Permissions
        setupPushNotifications(); 
        
        // --- 2. Foreground State (In-App Alert) ---
        const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
            console.log('Notification received in foreground:', remoteMessage);
            
            Alert.alert(remoteMessage.notification.title, remoteMessage.notification.body);
        });
        
        // --- 3. Background State Handling (Jahan se user click karke aaya ho) ---
        messaging().onNotificationOpenedApp(remoteMessage => {
            console.log('Notification caused app to open from background state:', remoteMessage.data);
            handleDeepLinkNavigation(remoteMessage.data); 
        });

        // --- 4. Killed State Handling (Jahan se app band thi aur user click karke khola ho) ---
        messaging()
            .getInitialNotification()
            .then(remoteMessage => {
                if (remoteMessage) {
                    console.log('Notification caused app to open from quit state:', remoteMessage.data);
                    handleDeepLinkNavigation(remoteMessage.data); 
                }
            });
        
        return unsubscribeForeground; // Component unmount hone par listener remove karein

    }, []);


    const requestPermissionAndroid = async()=>{
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
      if(granted===PermissionsAndroid.RESULTS.GRANTED){
        Alert.alert('Permission granted')
      }else{
        Alert.alert('Permission denied')
      }
    }

    // ... baaki App ka UI (render)
    return null; // Abhi ke liye, koi UI nahi dikha rahe hain
};

export default App;
