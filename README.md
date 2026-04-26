# Sahaaya - Your Digital Bodyguard 🛡️

**Sahaaya** is a comprehensive, stealth-focused safety application designed to empower women with discrete evidence collection and instant emergency response.

---

## 🛑 The Problem (Problem Statement)
In many emergency situations involving harassment or stalking, taking out a phone to call for help or record evidence can **escalate the danger**. Attackers often snatch or destroy phones if they see a recording in progress. Furthermore, victims often face "Panic Paralysis," making it difficult to navigate complex apps during a crisis.

## ✅ The Solution
Sahaaya addresses these challenges by prioritizing **Stealth** and **Simplicity**:
1.  **Stealth Evidence**: Disguises the recording process as a fake lockscreen so users can collect proof safely.
2.  **Instant SOS**: Reduces emergency response to a single button press or long-hold.
3.  **Encrypted Evidence**: Protects recorded proof behind system-level biometrics (Vault).
4.  **Inclusivity**: Breaks language barriers with support for 8+ regional Indian languages.

---

## ✨ Key Features

### 1. Stealth Mode (Hero Feature) 🤫
Hold the SOS button for 1 second to trigger a **silent vibrate confirmation**. The screen immediately shows a **Fake Lockscreen** while the app records high-quality video and audio in the background. Even if the aggressor looks at the phone, it appears locked.

### 2. Secure Vault 🔐
Evidence is moved to a private, hidden directory. Accessing these recordings requires the user's **Lockscreen Password or Biometrics (Fingerprint/FaceID)**, ensuring that even if the phone is unlocked, the evidence remains safe.

### 3. Smart SOS & Location Sharing 📍
A single tap on the SOS button sends a pre-configured emergency SMS with the user's **Live Google Maps location** to all trusted contacts and initiates an automated emergency call.

### 4. Cloud Backup (Google Drive) ☁️
Recordings are automatically synced to the user's **Google Drive**, ensuring evidence survives even if the phone is stolen or destroyed.

### 5. Battery & Optimization (New) 🔋
Ensures the app stays alive during critical moments. Enabling **Battery Saver** dims the screen and forces a **"True Black" Dark Mode**, significantly extending life on OLED devices. 

### 6. Automatic Safety Trigger ⚡
The app automatically triggers its Power Saving mode when the phone's battery drops below 20% or if the system's battery saver is enabled, ensuring the device is ready for emergency use.

### 7. Multi-Language Support 🌐
Available in English, Hindi, and several regional languages to ensure accessibility for everyone.

---

## 🚀 How to Use

### 1. Initial Setup
*   Open the **Profile** section and fill in your medical details.
*   Enable **Auto-Activate** in the Battery & Optimization section to ensure power is saved automatically.
*   Go to **Contacts** and add at least one emergency contact.

### 2. In an Emergency
*   **Tap the SOS Button**: Sends your location and calls your primary contact immediately.
*   **Hold the SOS Button (1s)**: Enters **Stealth Mode**. The screen will change to a fake clock. To stop, touch the fingerprint icon and authenticate.
*   **Use the Siren**: Tap the central Siren tab to play a loud, high-frequency alarm to deter attackers.
*   **Battery Saver**: If your battery is low, the app will automatically dim and enter Dark Mode to preserve every drop of power.

### 3. Accessing Evidence
*   Go to **Profile** -> **Secure Vault**.
*   Authenticate using your phone's lockscreen password/biometrics.
*   View, share, or export your recordings.

---

## 🛠️ Tech Stack
*   **Frontend**: React Native with Expo (Typescript)
*   **Hardware**: Expo Camera, Battery, Brightness, MediaLibrary, Location, LocalAuthentication, Haptics
*   **Routing**: Expo Router (File-based)
*   **Backend/Cloud**: Google Drive API (Oauth2)
*   **Storage**: AsyncStorage, FileSystem

---

## 🏁 Hackathon Submission
Built with ❤️ for the safety and empowerment of women.
