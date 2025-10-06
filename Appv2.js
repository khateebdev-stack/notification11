import React, { useEffect, useState } from 'react';
import { Alert, PermissionsAndroid, BackHandler, Platform, View, Text, ActivityIndicator } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { setupPushNotifications } from './src/utils/notifications'; // Apni file ka path

// --- Global Navigation Handler (Remains the same) ---
const handleDeepLinkNavigation = (data) => {
    // data mein woh sab hoga jo aapne backend se bheja tha
    if (data && data.screenToOpen) {
        // Note: Yahaan aapko apne navigation library (React Navigation) ka access chahiye hoga.
        console.log(`Navigating to screen: ${data.screenToOpen} with ID: ${data.itemId}`);
        // Example: navigation.navigate(data.screenToOpen, { itemId: data.itemId }); 
    }
};

const App = () => {
    const [isPermissionGranted, setIsPermissionGranted] = useState(false);
    const [isSetupComplete, setIsSetupComplete] = useState(false);

    // Function to handle Android Permission Request and App Exit Logic
    const requestPermissionAndSetup = async () => {
        // Use a flag to ensure the process runs only once per mount
        let permissionOK = true;

        // 1. Android 13+ (API 33+) ke liye POST_NOTIFICATIONS permission
        if (Platform.OS === 'android' && Platform.Version >= 33) {
            try {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
                );

                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    permissionOK = false;
                    
                    // Permission Denied: App close kardo
                    Alert.alert(
                        "Permission Required",
                        "Notification permission is mandatory to use the app. Please grant it on the next launch.",
                        [{ 
                            text: "Close App", 
                            onPress: () => BackHandler.exitApp() // App ko band karein
                        }],
                        { cancelable: false }
                    );
                }
            } catch (err) {
                console.error("Error requesting permission:", err);
                permissionOK = false;
                BackHandler.exitApp(); // Exit on any unexpected error
            }
        }
        
        // 2. Agar permission mil gayi hai (ya Android 13 se pehle ka device hai)
        if (permissionOK) {
            setIsPermissionGranted(true);
            await setupPushNotifications();
            setIsSetupComplete(true);
        }
    };

    // --- EFFECT 1: Run Permission and Setup on Mount ---
    useEffect(() => {
        requestPermissionAndSetup();
        // Permission denied hone par app close ho jayegi, isliye koi cleanup zaroori nahi.
    }, []);

    // --- EFFECT 2: Setup Firebase Listeners AFTER successful setup ---
    useEffect(() => {
        if (!isSetupComplete) return;

        // --- 2. Foreground State (In-App Alert) ---
        const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
            console.log('Notification received in foreground:', remoteMessage);
            // notification ya data dono mein se title/body uthao
            const title = remoteMessage.notification?.title || remoteMessage.data?.title || "New Message";
            const body = remoteMessage.notification?.body || remoteMessage.data?.body || "Check your app for details.";
            
            Alert.alert(title, body);
        });

        // --- 3. Background State Handling ---
        messaging().onNotificationOpenedApp(remoteMessage => {
            console.log('Notification caused app to open from background state:', remoteMessage.data);
            handleDeepLinkNavigation(remoteMessage.data); 
        });

        // --- 4. Killed State Handling ---
        messaging()
            .getInitialNotification()
            .then(remoteMessage => {
                if (remoteMessage) {
                    console.log('Notification caused app to open from quit state:', remoteMessage.data);
                    handleDeepLinkNavigation(remoteMessage.data); 
                }
            });
        
        return unsubscribeForeground; // Component unmount hone par listener remove karein
    }, [isSetupComplete]);


    // Loading state UI
    if (!isSetupComplete) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f4f8' }}>
                <ActivityIndicator size="large" color="#4f46e5" />
                <Text style={{ marginTop: 10, fontSize: 16, color: '#4f46e5' }}>
                    Setting up push notifications...
                </Text>
            </View>
        );
    }

    // Main App UI (when setup is complete)
    return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937' }}>FCM Test App</Text>
            <Text style={{ marginTop: 10, color: '#4b5563' }}>Notifications setup complete. App is running.</Text>
        </View>
    );
};

export default App;
