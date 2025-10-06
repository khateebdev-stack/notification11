import React, { useEffect, useState } from 'react';
import { Alert, PermissionsAndroid, BackHandler, Platform, View, Text, ActivityIndicator } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { setupPushNotifications } from './src/utils/notifications'; // Apni file ka path

// --- Global Navigation Handler (Wahi rahega) ---
const handleDeepLinkNavigation = (data) => {
    // data mein woh sab hoga jo aapne backend se bheja tha
    if (data && data.screenToOpen) {
        // Zaroorat padne par yahaan navigation implement karein.
        console.log(`Navigating to screen: ${data.screenToOpen} with ID: ${data.itemId}`);
    }
};

const App = () => {
    const [isPermissionGranted, setIsPermissionGranted] = useState(false);
    const [isSetupComplete, setIsSetupComplete] = useState(false);

    // Function to handle Android Permission Request and App Exit Logic
    const requestPermissionAndSetup = async () => {
        let permissionOK = true;

        // 1. Android 13+ (API 33+) ke liye POST_NOTIFICATIONS permission
        if (Platform.OS === 'android' && Platform.Version >= 33) {
            try {
                // 1. Pehle check karein ki permission pehle se granted hai ya nahi.
                const checkStatus = await PermissionsAndroid.check(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );

                if (checkStatus) {
                    permissionOK = true;
                } else {
                    // 2. Agar granted nahi hai, toh request karein.
                    const granted = await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                    );

                    if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                        permissionOK = false;

                        // 3. FIX: shouldShowRequestPermissionRationale ko seedha call karein
                        const rationale = await PermissionsAndroid.shouldShowRequestPermissionRationale(
                            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                        );

                        let alertMessage = "Notification permission is mandatory to use the app. Please grant it on the next launch.";
                        
                        if (!rationale) {
                            // User ne permanently deny (Don't ask again) kar diya hai.
                            alertMessage = "You have permanently denied notification permission. Please go to App Settings to enable it manually, then reopen the app.";
                        }
                        
                        // Permission Denied: App close kardo
                        Alert.alert(
                            "Permission Required",
                            alertMessage,
                            [{ 
                                text: "Close App", 
                                onPress: () => BackHandler.exitApp() 
                            }],
                            { cancelable: false }
                        );
                    }
                }

            } catch (err) {
                console.error("Error requesting permission:", err);
                permissionOK = false;
                // Unexpected error hone par bhi app exit karein
                BackHandler.exitApp(); 
            }
        }
        
        // 4. Agar permission mil gayi hai (ya Android 13 se pehle ka device hai)
        if (permissionOK) {
            setIsPermissionGranted(true);
            await setupPushNotifications();
            setIsSetupComplete(true);
        }
    };

    // --- EFFECT 1: Run Permission and Setup on Mount ---
    useEffect(() => {
        // App launch hote hi permission mangega aur setup shuru karega
        requestPermissionAndSetup();
    }, []);

    // --- EFFECT 2: Setup Firebase Listeners AFTER successful setup ---
    useEffect(() => {
        if (!isSetupComplete) return;

        // --- 2. Foreground State (App khuli hui hai) ---
        const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
            console.log('Notification received in foreground:', remoteMessage);
            // Title aur body ko notification ya data payload mein se uthaayein
            const title = remoteMessage.notification?.title || remoteMessage.data?.title || "New Message";
            const body = remoteMessage.notification?.body || remoteMessage.data?.body || "Check your app for details.";
            
            Alert.alert(title, body);
        });

        // --- 3. Background State Handling (App background mein hai) ---
        messaging().onNotificationOpenedApp(remoteMessage => {
            console.log('Notification caused app to open from background state:', remoteMessage.data);
            handleDeepLinkNavigation(remoteMessage.data); 
        });

        // --- 4. Killed State Handling (App band thi) ---
        messaging()
            .getInitialNotification()
            .then(remoteMessage => {
                if (remoteMessage) {
                    console.log('Notification caused app to open from quit state:', remoteMessage.data);
                    handleDeepLinkNavigation(remoteMessage.data); 
                }
            });
        
        // Cleanup: Listener remove karein jab component unmount ho
        return unsubscribeForeground; 
    }, [isSetupComplete]);


    // Loading state UI
    if (!isSetupComplete) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f4f8' }}>
                <ActivityIndicator size="large" color="#4f46e5" />
                <Text style={{ marginTop: 10, fontSize: 16, color: '#4f46e5' }}>
                    Setting up push notifications... (Anumati maangi jaa rahi hai)
                </Text>
            </View>
        );
    }

    // Main App UI (Jab setup complete ho jaaye)
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937' }}>FCM Test App</Text>
            <Text style={{ marginTop: 10, color: '#4b5563' }}>Notifications setup complete. App is running. (Anumati mil chuki hai)</Text>
        </View>
    );
};

export default App;
