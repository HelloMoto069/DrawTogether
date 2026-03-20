# DRAW TOGETHER - Complete Setup Guide (Non-Tech Friendly)

> **Ye guide un logon ke liye hai jinhe backend ka kuch nahi aata.**
> Har ek step mein bataya hai ki kaunsa button dabana hai, kya type karna hai, kahan click karna hai.
> Bas copy-paste karo aur follow karo - app chal jayega!

---

# TABLE OF CONTENTS

1. [Kya Kya Chahiye (Prerequisites)](#step-0-kya-kya-chahiye-prerequisites)
2. [Firebase Project Create Karna](#step-1-firebase-project-create-karna)
3. [Android App Register Karna + google-services.json](#step-2-android-app-register-karna)
4. [iOS App Register Karna (Optional)](#step-3-ios-app-register-karna-optional)
5. [Phone Authentication Enable Karna](#step-4-phone-authentication-enable-karna)
6. [Google Sign-In Enable Karna](#step-5-google-sign-in-enable-karna)
7. [Firestore Database Banana](#step-6-firestore-database-banana)
8. [Realtime Database Banana](#step-7-realtime-database-banana)
9. [Cloud Storage Enable Karna](#step-8-cloud-storage-enable-karna)
10. [Firebase CLI Install Karna](#step-9-firebase-cli-install-karna)
11. [Firebase Se Project Link Karna](#step-10-firebase-se-project-link-karna)
12. [Security Rules Deploy Karna](#step-11-security-rules-deploy-karna)
13. [Cloud Functions Deploy Karna](#step-12-cloud-functions-deploy-karna)
14. [Google Sign-In Ka Web Client ID Nikalna](#step-13-google-sign-in-ka-web-client-id-nikalna)
15. [FCM Push Notifications Setup](#step-14-fcm-push-notifications-setup)
16. [Fonts Download Karna (Poppins, Inter, Quicksand)](#step-15-fonts-download-karna)
17. [npm install + App Pehli Baar Run Karna](#step-16-npm-install--app-pehli-baar-run-karna)
18. [Release APK Banana (Share karne ke liye)](#step-17-release-apk-banana)
19. [Google Play Store Pe Upload Karna](#step-18-google-play-store-pe-upload-karna)
20. [Common Errors & Fixes](#step-19-common-errors--fixes)

---

# STEP 0: KYA KYA CHAHIYE (Prerequisites)

Pehle ye cheezein install karo. Agar already hai toh skip karo.

## 0.1 - Google Account (Gmail)

Firebase ke liye Gmail account chahiye. Agar nahi hai:
1. Browser mein jaao: **https://accounts.google.com/signup**
2. Account banao
3. Yaad rakhna email aur password

## 0.2 - Node.js Install Karna

Node.js ek program hai jo JavaScript code computer pe chalata hai. Ye zaroori hai.

1. Browser mein jaao: **https://nodejs.org/**
2. Page pe 2 green buttons dikhenge - **LEFT wala download karo** (LTS version, e.g., "20.x.x LTS")
3. Download hone ke baad file pe **double-click** karo
4. Install wizard aayega - har screen pe **"Next"** click karte jaao
5. Last mein **"Install"** click karo
6. **"Finish"** click karo

**Check karo install hua ya nahi:**
1. Keyboard pe **Windows key + R** dabao
2. Type karo: `cmd` aur Enter dabao
3. Black window (Command Prompt) khulega
4. Type karo ye command aur Enter dabao:
```
node --version
```
5. Kuch aisa dikhna chahiye: `v20.11.0` (number different ho sakta hai)
6. Agar error aaye toh computer restart karo aur phir try karo

## 0.3 - JDK 17 Install Karna (Java)

Android app build karne ke liye Java chahiye.

1. Browser mein jaao: **https://adoptium.net/**
2. Page pe ek bada button hoga **"Latest LTS Release"** - click karo
3. Ye automatically ek `.msi` file download karega
4. Download complete hone pe file pe **double-click** karo
5. Install wizard:
   - **"Next"** click karo
   - **"I accept"** checkbox check karo → **"Next"**
   - **IMPORTANT:** Jab features wala screen aaye, **"Set JAVA_HOME variable"** ke saamne click karke **"Will be installed on local hard drive"** select karo
   - **"Next"** → **"Install"** → **"Finish"**

**Check karo:**
```
java --version
```
Output mein `openjdk 17` ya `21` dikhna chahiye.

## 0.4 - Android Studio Install Karna

Ye Android apps banane ka official tool hai. Isse SDK (Software Development Kit) milta hai.

1. Browser mein jaao: **https://developer.android.com/studio**
2. **"Download Android Studio"** button click karo
3. Terms accept karo → Download start hoga (1GB+ hai, time lagega)
4. Download complete → file pe **double-click**
5. Install wizard:
   - **"Next"** click karo
   - Components screen pe **sab checkboxes checked** rakhna:
     - ✅ Android Studio
     - ✅ Android Virtual Device
   - **"Next"** → Install location default rehne do → **"Next"** → **"Install"**
   - **"Finish"** click karo

6. **Android Studio pehli baar open hoga:**
   - "Import settings" aayega → **"Do not import settings"** select karo → **"OK"**
   - Setup Wizard start hoga → **"Next"**
   - Install Type: **"Standard"** select karo → **"Next"**
   - UI Theme: Jo pasand ho choose karo → **"Next"**
   - Verify Settings → **"Finish"**
   - Ye components download karega (2-5 GB) - **WAIT KARO, band mat karna!**
   - Jab complete ho jaye → **"Finish"**

7. **SDK Manager se extra install karo:**
   - Android Studio ke welcome screen pe → **"More Actions"** dropdown → **"SDK Manager"**
   - **"SDK Platforms"** tab mein:
     - ✅ **Android 14.0 ("UpsideDownCake")** - API Level 34 check karo
   - **"SDK Tools"** tab mein (neeche "Show Package Details" check karo):
     - ✅ **Android SDK Build-Tools 34.0.0**
     - ✅ **Android SDK Command-line Tools (latest)**
     - ✅ **Android SDK Platform-Tools**
   - **"Apply"** click karo → **"OK"** (download hoga)

8. **Environment Variables Set Karo (IMPORTANT!):**

   **Windows 11:**
   - Start menu mein search karo: **"Environment Variables"**
   - **"Edit the system environment variables"** click karo
   - Window aayegi → neeche **"Environment Variables..."** button click karo
   - **"User variables"** section mein:
     - **"New..."** click karo:
       - Variable name: `ANDROID_HOME`
       - Variable value: `C:\Users\<APNA_USERNAME>\AppData\Local\Android\Sdk`
       - (**APNA_USERNAME** ki jagah apna Windows username daalo, e.g., `C:\Users\Pc\AppData\Local\Android\Sdk`)
       - **"OK"**
   - **"Path"** variable select karo → **"Edit..."** click karo
     - **"New"** click karo → type: `%ANDROID_HOME%\platform-tools`
     - **"New"** click karo → type: `%ANDROID_HOME%\tools`
     - **"OK"** → **"OK"** → **"OK"**
   - **COMPUTER RESTART KARO!**

   **Check karo (restart ke baad):**
   ```
   echo %ANDROID_HOME%
   ```
   Path dikhna chahiye. Phir:
   ```
   adb --version
   ```
   Version dikhni chahiye.

## 0.5 - Git Install Karna (Optional but Recommended)

1. **https://git-scm.com/downloads** se download karo
2. Install karo (sab default options)
3. Check: `git --version`

---

# STEP 1: FIREBASE PROJECT CREATE KARNA

Firebase Google ka backend service hai. Ye humara database, login system, file storage, sab handle karega.

## 1.1 - Firebase Console Open Karo

1. Browser mein jaao: **https://console.firebase.google.com/**
2. Google account se sign in karo (Gmail wala)
3. Sign in ke baad Firebase Console ka main page dikhega

## 1.2 - Naya Project Banao

1. Page pe **"Create a project"** ya **"Add project"** button dikhega - **click karo**

2. **Screen 1 - Project Name:**
   - Text box mein type karo: **DrawTogether**
   - Neeche project ID automatically generate hoga (e.g., `drawtogether-abc123`)
   - **"Continue"** button click karo

3. **Screen 2 - Google Analytics:**
   - Toggle ON rakhna (recommended)
   - **"Continue"** click karo

4. **Screen 3 - Analytics Account:**
   - Dropdown mein **"Default Account for Firebase"** select karo
   - **"Create project"** button click karo (BLUE button hai)

5. **Wait karo** - "Your new project is ready" message aayega (30-60 seconds)
6. **"Continue"** click karo

**Ab tum Firebase Console ke main dashboard pe ho!** Ye wahi jagah hai jahaan hum sab setup karenge.

---

# STEP 2: ANDROID APP REGISTER KARNA

Firebase ko batana hai ki humari ek Android app hai.

## 2.1 - App Add Karo

1. Firebase Console mein project ka main page hoga
2. Page ke center mein icons dikhenge - **Android icon** (green robot) click karo
   - Ya phir top pe **"+ Add app"** button → **"Android"** select karo

## 2.2 - App Details Fill Karo

1. **Android package name** field mein type karo:
   ```
   com.drawtogether
   ```
   ⚠️ **EXACTLY ye type karo - ek bhi letter galat nahi hona chahiye!**

2. **App nickname** field mein type karo:
   ```
   Draw Together
   ```

3. **Debug signing certificate SHA-1** field:

   Ye ek special code hai jo Google Sign-In ke liye chahiye. Isko nikalne ke liye:

   **Method 1 (Easy - Command Prompt se):**
   - Command Prompt (cmd) kholo
   - Ye POORI command copy karke paste karo aur Enter dabao:
   ```
   keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
   ```
   - Output mein **SHA1:** ke baad ek lamba code hoga, kuch aisa:
   ```
   SHA1: AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD
   ```
   - **Sirf code copy karo** (AA:BB:CC... wala part, "SHA1:" ke baad wala)

   **Method 2 (Android Studio se):**
   - Agar DrawTogether project Android Studio mein open hai:
   - Right side mein **"Gradle"** tab click karo (vertical text)
   - Navigate karo: `DrawTogether` → `Tasks` → `android` → **`signingReport`** pe double-click
   - Neeche output mein SHA1 dikhega

   **SHA-1 paste karo** Firebase ke field mein.

4. **"Register app"** BLUE button click karo

## 2.3 - google-services.json Download Karo

1. Next screen pe **"Download google-services.json"** button dikhega
2. **Click karo** - file download hogi

3. **File ko sahi jagah daalo:**
   - File Explorer kholo
   - Download folder mein `google-services.json` file hogi
   - Isko **COPY** karo (Right-click → Copy, ya Ctrl+C)
   - Navigate karo: `Desktop` → `DrawTogether` → `android` → `app`
   - Yahan **PASTE** karo (Right-click → Paste, ya Ctrl+V)

   ```
   Final path hona chahiye:
   C:\Users\<username>\Desktop\DrawTogether\android\app\google-services.json
   ```

   ⚠️ **IMPORTANT:** `android\app\` folder mein daalna hai - `android\` mein NAHI!

4. Firebase Console mein wapas jaao → **"Next"** click karo
5. Next screen pe kuch code dikhayega (Firebase SDK add karna) - **"Next"** click karo (ye already hai)
6. Last screen → **"Continue to console"** click karo

---

# STEP 3: iOS APP REGISTER KARNA (Optional)

> Agar sirf Android app banana hai toh ye step SKIP karo aur Step 4 pe jaao.

1. Firebase Console → Project main page
2. **"+ Add app"** → **iOS** (Apple icon) click karo
3. **Apple bundle ID:** type karo: `com.drawtogether`
4. **App nickname:** `Draw Together`
5. **"Register app"**
6. **"Download GoogleService-Info.plist"** → download karo
7. File ko `DrawTogether/ios/DrawTogether/` folder mein daalo
8. Baaki steps skip karo → **"Continue to console"**

---

# STEP 4: PHONE AUTHENTICATION ENABLE KARNA

Phone number se OTP login ke liye ye zaroori hai.

## 4.1 - Authentication Section Open Karo

1. Firebase Console mein left side pe menu hai (sidebar)
2. **"Build"** section mein → **"Authentication"** click karo
   - Agar "Build" nahi dikh raha toh **"All products"** click karo aur "Authentication" dhundho
3. **"Get started"** button click karo (pehli baar ke liye)

## 4.2 - Phone Provider Enable Karo

1. Authentication page pe **"Sign-in method"** tab click karo (top pe 3 tabs hain: Users, Sign-in method, Templates)
2. Sign-in providers ki list dikhegi
3. **"Phone"** pe click karo
4. Right side pe toggle dikhega → **toggle ON karo** (blue ho jayega)
5. **"Save"** button click karo (neeche right side)

## 4.3 - Testing ke liye Phone Number Add Karo (Optional but Recommended)

Real OTP bhejne ke liye Firebase Blaze plan chahiye. Testing ke liye fake number add kar sakte ho:

1. Phone provider ke settings mein (abhi open hai) scroll down karo
2. **"Phone numbers for testing"** section dikhega
3. **"Add a phone number"** click karo
4. Phone number field: `+911234567890`
5. Verification code field: `123456`
6. **"Add"** click karo
7. **"Save"** click karo

> Ab testing mein jab `+911234567890` enter karoge toh OTP mein `123456` daalke login ho jaoge - real SMS nahi jayega.

---

# STEP 5: GOOGLE SIGN-IN ENABLE KARNA

## 5.1 - Google Provider Enable Karo

1. Authentication → **"Sign-in method"** tab (abhi same page pe ho)
2. **"Add new provider"** button click karo (ya list mein **"Google"** pe click karo)
3. **"Google"** select karo
4. Toggle **ON** karo
5. **"Project support email"** dropdown mein → **apna Gmail select karo**
6. **"Save"** click karo

## 5.2 - SHA-1 Certificate Add Karo (Important!)

Agar Step 2 mein SHA-1 add kar diya tha toh ye step skip karo. Agar nahi kiya toh:

1. Firebase Console → Left sidebar top pe **gear icon ⚙️** → **"Project settings"**
2. Page neeche scroll karo → **"Your apps"** section
3. Android app dikhegi → Scroll down to **"SHA certificate fingerprints"**
4. **"Add fingerprint"** click karo
5. SHA-1 code paste karo (Step 2.2 mein jo nikala tha)
6. **"Save"** click karo

---

# STEP 6: FIRESTORE DATABASE BANANA

Firestore humara main database hai - users, couples, drawings, sab yahan save hoga.

## 6.1 - Firestore Create Karo

1. Firebase Console → Left sidebar → **"Build"** → **"Firestore Database"**
2. **"Create database"** button click karo

3. **Screen 1 - Secure rules:**
   - **"Start in test mode"** select karo (radio button)
   - ⚠️ Test mode matlab koi bhi read/write kar sakta hai - baad mein hum proper rules deploy karenge
   - **"Next"** click karo

4. **Screen 2 - Location:**
   - Dropdown mein location select karo:
     - Agar India mein ho: **`asia-south1 (Mumbai)`**
     - Agar US mein ho: **`us-central1`**
     - Agar Europe mein ho: **`europe-west1`**
   - ⚠️ **YE BAAD MEIN CHANGE NAHI HOGI!** Sahi location choose karo.
   - **"Enable"** click karo

5. **Wait karo** - 10-20 seconds lagenge
6. Firestore Dashboard khulega - abhi khaali hai, app automatically collections banayegi

---

# STEP 7: REALTIME DATABASE BANANA

Ye Firestore se ALAG hai! Ye real-time drawing sync ke liye hai (partner ke strokes live dikhane ke liye).

## 7.1 - Realtime Database Create Karo

1. Firebase Console → Left sidebar → **"Build"** → **"Realtime Database"**
2. **"Create Database"** button click karo

3. **Screen 1 - Location:**
   - Dropdown se location choose karo:
     - India: **`asia-southeast1 (Singapore)`** (Mumbai available nahi hai RTDB mein)
     - US: **`us-central1`**
   - **"Next"** click karo

4. **Screen 2 - Security Rules:**
   - **"Start in test mode"** select karo
   - **"Enable"** click karo

5. Database URL note karo (page pe top pe dikhega):
   ```
   https://drawtogether-xxxxx-default-rtdb.firebaseio.com/
   ```
   (xxxxx tumhara project ID hoga)

---

# STEP 8: CLOUD STORAGE ENABLE KARNA

Images store karne ke liye - drawings, avatars, wallpapers.

## 8.1 - Storage Create Karo

1. Firebase Console → Left sidebar → **"Build"** → **"Storage"**
2. **"Get started"** button click karo

3. **Screen 1 - Security Rules:**
   - **"Start in test mode"** select karo
   - **"Next"** click karo

4. **Screen 2 - Location:**
   - Location already selected hogi (Firestore wali same) → **"Done"**

5. Storage Dashboard khulega - khaali hai, app automatically folders banayegi

---

# STEP 9: FIREBASE CLI INSTALL KARNA

Firebase CLI (Command Line Interface) ek tool hai jo computer se Firebase pe cheezein deploy (upload) karta hai.

## 9.1 - Firebase CLI Install Karo

1. Command Prompt (cmd) kholo:
   - **Windows key + R** → type `cmd` → Enter
2. Ye command type karo aur Enter dabao:
   ```
   npm install -g firebase-tools
   ```
3. **Wait karo** - 1-2 minute lagega, kuch text print hoga
4. Jab complete ho jaye, check karo:
   ```
   firebase --version
   ```
5. Version number dikhna chahiye (e.g., `13.1.0`)

## 9.2 - Firebase mein Login Karo

1. Command Prompt mein type karo:
   ```
   firebase login
   ```
2. Browser automatically khulega Google sign-in page ke saath
3. **Same Gmail se sign in karo** jisse Firebase project banaya tha
4. Permission page aayega → **"Allow"** click karo
5. Browser mein "Successfully logged in" dikhega
6. Command Prompt mein wapas jaao - "Success! Logged in as youremail@gmail.com" dikhega

---

# STEP 10: FIREBASE SE PROJECT LINK KARNA

## 10.1 - DrawTogether Folder mein Jaao

Command Prompt mein:
```
cd C:\Users\<APNA_USERNAME>\Desktop\DrawTogether
```
⚠️ `<APNA_USERNAME>` ki jagah apna Windows username daalo (e.g., `cd C:\Users\Pc\Desktop\DrawTogether`)

## 10.2 - Firebase Init Karo

1. Type karo:
   ```
   firebase init
   ```

2. Pehle ye puchega:
   ```
   ? Are you ready to proceed? (Y/n)
   ```
   **Y** type karo aur **Enter** dabao

3. **Features select karo:**
   Screen pe list aayegi with checkboxes. Arrow keys se navigate karo aur **Space** dabake select karo:
   ```
   ? Which Firebase features do you want to set up for this directory?
   ```
   Ye 4 select karo (Space se check karo):
   - ✅ **Firestore: Configure security rules and indexes files**
   - ✅ **Realtime Database: Configure a security rules file**
   - ✅ **Storage: Configure a security rules file**
   - ✅ **Functions: Configure a Cloud Functions directory**

   Sab select karke **Enter** dabao

4. **Project select karo:**
   ```
   ? Please select an option:
   ```
   - **"Use an existing project"** select karo (arrow key se) → **Enter**
   - List mein `drawtogether-xxxxx` dikhega → **select karo** → **Enter**

5. **Firestore Setup:**
   ```
   ? What file should be used for Firestore Rules?
   ```
   Default `firestore.rules` hai → **Enter** dabao (humari file already hai)

   ```
   ? File firestore.rules already exists. Do you want to overwrite it?
   ```
   **N** type karo → **Enter** (overwrite NAHI karna - humari wali better hai)

   ```
   ? What file should be used for Firestore indexes?
   ```
   Default `firestore.indexes.json` → **Enter**

   ```
   ? File firestore.indexes.json already exists. Do you want to overwrite it?
   ```
   **N** type karo → **Enter**

6. **Realtime Database Setup:**
   ```
   ? What file should be used for Realtime Database Security Rules?
   ```
   Type karo: `database.rules.json` → **Enter**

   ```
   ? File database.rules.json already exists. Do you want to overwrite it?
   ```
   **N** type karo → **Enter**

7. **Storage Setup:**
   ```
   ? What file should be used for Storage Rules?
   ```
   Default `storage.rules` → **Enter**

   ```
   ? File storage.rules already exists. Do you want to overwrite it?
   ```
   **N** type karo → **Enter**

8. **Functions Setup:**
   ```
   ? What language would you like to use to write Cloud Functions?
   ```
   **JavaScript** select karo → **Enter**

   ```
   ? Do you want to use ESLint to catch probable bugs?
   ```
   **N** type karo → **Enter**

   ```
   ? File functions/package.json already exists. Do you want to overwrite it?
   ```
   **N** type karo → **Enter**

   ```
   ? File functions/src/index.js already exists. Do you want to overwrite it?
   ```
   **N** type karo → **Enter**

   ```
   ? Do you want to install dependencies with npm now?
   ```
   **Y** type karo → **Enter** (ye functions ke packages install karega)

9. **Firebase Init Complete!**
   ```
   ✔ Firebase initialization complete!
   ```

---

# STEP 11: SECURITY RULES DEPLOY KARNA

Humne project mein already security rules likhe hain. Ab unhe Firebase pe upload karna hai.

## 11.1 - Rules Deploy Karo

Command Prompt mein (DrawTogether folder mein hona chahiye):

```
firebase deploy --only firestore:rules,database,storage,firestore:indexes
```

**Wait karo** - 30-60 seconds lagenge.

Output mein ye dikhna chahiye:
```
✔  firestore: Released rules...
✔  database: Released rules...
✔  storage: Released rules...
✔  firestore: Released indexes...

✔  Deploy complete!
```

⚠️ Agar error aaye toh:
- Check karo sahi folder mein ho (`DrawTogether`)
- Check karo `firebase login` kiya hai
- Check karo internet chal raha hai

## 11.2 - Verify Karo (Firebase Console pe check)

1. Browser mein Firebase Console kholo
2. **Firestore Database** → **"Rules"** tab → Rules dikhne chahiye (code)
3. **Realtime Database** → **"Rules"** tab → JSON rules dikhne chahiye
4. **Storage** → **"Rules"** tab → Storage rules dikhne chahiye

---

# STEP 12: CLOUD FUNCTIONS DEPLOY KARNA

Cloud Functions wo code hai jo Firebase ke server pe chalta hai. Ye pairing, daily prompts, streaks, etc. handle karta hai.

## 12.1 - Firebase Billing Upgrade Karo (ZAROORI HAI!)

> ⚠️ **Cloud Functions ke liye Firebase ka Blaze (Pay as you go) plan ZAROORI hai.**
> Don't worry - free tier mein bohot quota milta hai, testing ke liye koi charge nahi lagega.

1. Firebase Console → Left sidebar bottom pe → **"Upgrade"** ya **"Spark"** plan dikhega
2. **Click karo**
3. **"Select Blaze plan"** button click karo
4. **Billing account add karo:**
   - Agar pehle se hai → select karo
   - Nahi hai → **"Create billing account"** → Credit/Debit card details daalo
   - ⚠️ Card lagega but testing mein koi charge nahi aayega (free limits bohot generous hain)
5. **"Purchase"** click karo
6. Budget alert set karo → default rakhna → **"Continue"**

**Free Limits (ye sab FREE hain):**
| Service | Free Quota | Matlab |
|---------|-----------|--------|
| Cloud Functions | 2 million invocations/month | Bohot zyada hai |
| Firestore | 50K reads/day, 20K writes/day | Normal use ke liye kaafi |
| Realtime Database | 10 GB data transfer/month | Drawing sync ke liye enough |
| Storage | 5 GB storage | Hazaaron drawings store ho sakti |
| Authentication | 10K phone auth/month | Unlimited for testing |

## 12.2 - Functions Dependencies Install Karo

```
cd functions
npm install
cd ..
```

## 12.3 - Functions Deploy Karo

```
firebase deploy --only functions
```

**Wait karo** - ye 2-5 minute lagta hai pehli baar!

Output mein ye dikhna chahiye:
```
✔  functions: Finished running predeploy script.
✔  functions[generateDailyPrompt]: Successful create operation.
✔  functions[onPairCodeEntered]: Successful create operation.
✔  functions[pushWallpaperToPartner]: Successful create operation.
✔  functions[mergeBlindDrawings]: Successful create operation.
✔  functions[updateStreak]: Successful create operation.

✔  Deploy complete!
```

5 functions deploy honi chahiye. Agar error aaye:

**Error: "Could not find functions/src/index.js"**
→ Check karo `functions/src/index.js` file exists

**Error: "Billing account not configured"**
→ Step 12.1 phir se karo

**Error: "Node version"**
→ `functions/package.json` mein `"engines": { "node": "18" }` hona chahiye

## 12.4 - Verify Karo

1. Firebase Console → Left sidebar → **"Functions"** (ya "Build" → "Functions")
2. **5 functions** dikhni chahiye:

| Function | Type | Status |
|----------|------|--------|
| generateDailyPrompt | Scheduled | Active |
| onPairCodeEntered | Callable | Active |
| pushWallpaperToPartner | Callable | Active |
| mergeBlindDrawings | Firestore trigger | Active |
| updateStreak | Scheduled | Active |

Agar sab "Active" dikhein → **SUCCESS!** Backend deploy ho gaya!

---

# STEP 13: GOOGLE SIGN-IN KA WEB CLIENT ID NIKALNA

Google Sign-In kaam kare iske liye ek special ID chahiye.

## 13.1 - Google Cloud Console Open Karo

1. Browser mein jaao: **https://console.cloud.google.com/**
2. Same Gmail se sign in karo
3. Top bar mein project dropdown → **DrawTogether** select karo
   - Agar list mein nahi dikh raha → **"ALL"** tab check karo

## 13.2 - Web Client ID Find Karo

1. Left hamburger menu (☰) → **"APIs & Services"** → **"Credentials"**
2. Page pe **"OAuth 2.0 Client IDs"** section hoga
3. List mein ek entry hogi jiska name **"Web client (auto created by Google Service)"** ya kuch aisa hoga
4. Uska **"Client ID"** column mein ek lamba code hoga:
   ```
   123456789012-abcdefghijklmnop.apps.googleusercontent.com
   ```
5. **Ye poora code copy karo**

## 13.3 - Code mein Daalo

1. File kholo: `DrawTogether/src/services/firebase/authService.js`
2. File mein `webClientId` dhundho (Ctrl+F se search karo)
3. Jo placeholder value hai usse replace karo apne copied client ID se:

   **BEFORE:**
   ```javascript
   GoogleSignin.configure({
     webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
   });
   ```

   **AFTER:**
   ```javascript
   GoogleSignin.configure({
     webClientId: '123456789012-abcdefghijklmnop.apps.googleusercontent.com',
   });
   ```

4. File **save** karo (Ctrl+S)

⚠️ Agar "Web client" list mein nahi dikh raha:
1. Firebase Console → Authentication → Sign-in method → Google → Enable karke Save karo
2. Phir wapas Google Cloud Console check karo - ab dikhega

---

# STEP 14: FCM PUSH NOTIFICATIONS SETUP

Push notifications ka setup mostly automatic hai kyunki `google-services.json` already daala hai.

## 14.1 - Verify Karo

1. Firebase Console → Left sidebar → **"Engage"** → **"Messaging"** (ya "Cloud Messaging")
2. Dashboard dikhega
3. Agar "Get started" dikhaye toh click karo

## 14.2 - Test Notification Bhejo (Optional)

1. **"Create your first campaign"** click karo
2. **"Firebase Notification messages"** select karo → **"Create"**
3. Fill karo:
   - **Notification title:** `Test Notification`
   - **Notification text:** `Hello from Draw Together!`
4. **"Next"** click karo
5. **Target:**
   - **"Target app"** → app select karo (`com.drawtogether`)
6. **"Review"** → **"Publish"**
7. Phone pe notification aani chahiye (agar app installed hai)

---

# STEP 15: FONTS DOWNLOAD KARNA

App mein 3 fonts use hue hain. Ye download karke project mein daalne hain.

## 15.1 - Poppins Font Download Karo

1. Browser mein jaao: **https://fonts.google.com/specimen/Poppins**
2. Page pe right side mein **"Download family"** button click karo
3. ZIP file download hogi
4. ZIP file pe **Right-click** → **"Extract All..."** → **"Extract"**
5. Extracted folder mein se ye 3 files copy karo:
   - `Poppins-Bold.ttf`
   - `Poppins-SemiBold.ttf`
   - `Poppins-Medium.ttf`

## 15.2 - Inter Font Download Karo

1. Jaao: **https://fonts.google.com/specimen/Inter**
2. **"Download family"** click karo
3. Extract karo
4. Ye 4 files copy karo:
   - `Inter-Regular.ttf`
   - `Inter-Medium.ttf`
   - `Inter-SemiBold.ttf`
   - `Inter-Bold.ttf`

   ⚠️ **Note:** Inter ke new version mein "static" folder mein TTF files hoti hain. `Inter/static/` folder mein dekho.

## 15.3 - Quicksand Font Download Karo

1. Jaao: **https://fonts.google.com/specimen/Quicksand**
2. **"Download family"** click karo
3. Extract karo
4. Ye 3 files copy karo:
   - `Quicksand-Regular.ttf`
   - `Quicksand-Medium.ttf`
   - `Quicksand-Bold.ttf`

## 15.4 - Fonts Ko Project Mein Daalo

1. File Explorer mein jaao: `Desktop\DrawTogether\src\assets\`
2. Yahan ek **naya folder banao**: `fonts` (Right-click → New → Folder → name: `fonts`)
3. Sab **10 font files** yahan paste karo:
   ```
   DrawTogether/src/assets/fonts/
   ├── Poppins-Bold.ttf
   ├── Poppins-SemiBold.ttf
   ├── Poppins-Medium.ttf
   ├── Inter-Regular.ttf
   ├── Inter-Medium.ttf
   ├── Inter-SemiBold.ttf
   ├── Inter-Bold.ttf
   ├── Quicksand-Regular.ttf
   ├── Quicksand-Medium.ttf
   └── Quicksand-Bold.ttf
   ```

## 15.5 - Fonts Link Karo

Command Prompt mein (DrawTogether folder):
```
npx react-native-asset
```

Ye command fonts ko Android/iOS ke native folders mein copy karega.

Output mein **"Done"** ya success message aana chahiye.

---

# STEP 16: npm install + APP PEHLI BAAR RUN KARNA

## 16.1 - Dependencies Install Karo

Command Prompt mein:
```
cd C:\Users\<APNA_USERNAME>\Desktop\DrawTogether
npm install
```

⚠️ **Ye 3-5 minute lagega.** Band mat karna. Bohot saari lines print hongi - normal hai.

Jab complete ho jaye:
```
added XXX packages in XXXs
```

## 16.2 - Android Phone Connect Karo

1. **Phone mein Developer Options enable karo:**
   - Phone ka **"Settings"** kholo
   - **"About phone"** pe jaao
   - **"Build number"** ko **7 baar** tap karo (fast fast)
   - Message aayega: "You are now a developer!"

2. **USB Debugging enable karo:**
   - Settings → **"Developer options"** (naya option mil gaya hoga)
   - **"USB debugging"** toggle **ON** karo
   - Warning aayega → **"OK"** click karo

3. **USB cable se phone ko computer se connect karo**
   - Phone pe popup aayega "Allow USB debugging?" → **"Allow"** (checkbox: Always allow)

4. **Verify connection:**
   ```
   adb devices
   ```
   Output mein tumhara device ID dikhna chahiye:
   ```
   List of devices attached
   ABC123DEF456    device
   ```
   Agar "unauthorized" likha hai → phone pe allow karo

## 16.3 - App Run Karo!

```
npx react-native run-android
```

**Pehli baar build hone mein 5-15 minute lagenge.** Patience rakhna!

Ye kya kya karega:
1. JavaScript bundle karega (Metro bundler)
2. Java/Kotlin code compile karega
3. APK banayega
4. Phone pe install karega
5. App automatically open hoga!

**Success message:**
```
BUILD SUCCESSFUL
```

⚠️ Agar error aaye toh Step 19 (Troubleshooting) dekho.

---

# STEP 17: RELEASE APK BANANA

Debug APK sirf testing ke liye hai. Agar dusron ko bhejni ho toh Release APK banana padega.

## 17.1 - Signing Key Banao (Sirf Ek Baar)

```
cd android/app

keytool -genkeypair -v -storetype PKCS12 -keystore drawtogether-release.keystore -alias drawtogether -keyalg RSA -keysize 2048 -validity 10000
```

Ye questions puchega - ek ek karke fill karo:

```
Enter keystore password: ████████
```
→ Koi strong password daalo (e.g., `MyApp@2024`) - **YAAD RAKHNA! LIKHE RAKHNA!**

```
Re-enter new password: ████████
```
→ Same password phir se daalo

```
What is your first and last name?
```
→ Apna naam daalo (e.g., `Rahul Kumar`)

```
What is the name of your organizational unit?
```
→ Kuch bhi daalo ya Enter dabao (e.g., `Dev`)

```
What is the name of your organization?
```
→ Company name ya apna naam (e.g., `DrawTogether`)

```
What is the name of your City or Locality?
```
→ Sheher ka naam (e.g., `Mumbai`)

```
What is the name of your State or Province?
```
→ State (e.g., `Maharashtra`)

```
What is the two-letter country code?
```
→ `IN` (India) ya `US` (America)

```
Is CN=..., OU=..., O=..., L=..., ST=..., C=... correct? [no]:
```
→ `yes` type karo → Enter

**Keystore file ban gayi:** `android/app/drawtogether-release.keystore`

⚠️ **YE FILE SAFE RAKHNA! AGAR KHOYI TOH PLAY STORE PE APP UPDATE NAHI KAR PAOGE!**

## 17.2 - Gradle Properties mein Password Daalo

File kholo: `DrawTogether/android/gradle.properties`

File ke END mein ye 4 lines ADD karo (file mein already kuch text hoga, usse mat chhedo):

```
MYAPP_UPLOAD_STORE_FILE=drawtogether-release.keystore
MYAPP_UPLOAD_KEY_ALIAS=drawtogether
MYAPP_UPLOAD_STORE_PASSWORD=MyApp@2024
MYAPP_UPLOAD_KEY_PASSWORD=MyApp@2024
```

⚠️ `MyApp@2024` ki jagah **APNA password daalo** jo Step 17.1 mein daala tha!

## 17.3 - build.gradle mein Signing Config Add Karo

File kholo: `DrawTogether/android/app/build.gradle`

File mein `android {` section dhundho. Usme ye add karo:

**`signingConfigs` section ADD karo** (`android {` ke andar, `defaultConfig` ke BAAD):

```gradle
    signingConfigs {
        release {
            storeFile file(MYAPP_UPLOAD_STORE_FILE)
            storePassword MYAPP_UPLOAD_STORE_PASSWORD
            keyAlias MYAPP_UPLOAD_KEY_ALIAS
            keyPassword MYAPP_UPLOAD_KEY_PASSWORD
        }
    }
```

**`buildTypes` → `release` mein ye line add karo:**

`buildTypes` section dhundho, usme `release` block mein ye line add karo:

```gradle
    buildTypes {
        release {
            signingConfig signingConfigs.release    // ← YE LINE ADD KARO
            minifyEnabled true                       // ← YE LINE ADD KARO
            shrinkResources true                     // ← YE LINE ADD KARO
            proguardFiles getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro"
        }
    }
```

File **save** karo.

## 17.4 - Release APK Build Karo

```
cd C:\Users\<USERNAME>\Desktop\DrawTogether\android
.\gradlew clean
.\gradlew assembleRelease
```

**Wait karo** - 5-10 minute lagenge.

Success:
```
BUILD SUCCESSFUL
```

## 17.5 - APK File Kahan Hai?

```
DrawTogether\android\app\build\outputs\apk\release\app-release.apk
```

File Explorer mein jaao → ye file WhatsApp/Telegram se share kar sakte ho!

---

# STEP 18: GOOGLE PLAY STORE PE UPLOAD KARNA

## 18.1 - AAB (Android App Bundle) Banao

Play Store ab APK accept nahi karta, AAB chahiye:

```
cd android
.\gradlew bundleRelease
```

AAB file location:
```
DrawTogether\android\app\build\outputs\bundle\release\app-release.aab
```

## 18.2 - Play Console Pe Account Banao

1. Jaao: **https://play.google.com/console/**
2. Google account se sign in karo
3. **$25 one-time fee** pay karni padegi (developer account ke liye)
4. Account details fill karo

## 18.3 - App Upload Karo

1. Play Console → **"Create app"**
2. App details:
   - App name: `Draw Together`
   - Default language: `English (US)`
   - App or game: `App`
   - Free or paid: `Free`
3. Declarations accept karo → **"Create app"**
4. Left sidebar → **"Production"** → **"Create new release"**
5. **"Upload"** → `app-release.aab` file select karo
6. Release notes likho → **"Review release"** → **"Start rollout"**

---

# STEP 19: COMMON ERRORS & FIXES

## Error 1: `Command not found: npx` ya `npm`

**Reason:** Node.js install nahi hai ya path set nahi hai
**Fix:** Step 0.2 phir se follow karo. Computer restart karo baad mein.

---

## Error 2: `SDK location not found`

**Reason:** ANDROID_HOME environment variable set nahi hai
**Fix:** Step 0.4 (section 8) phir se karo. Computer restart zaroori hai.

---

## Error 3: `Could not determine the dependencies of task ':app:compileDebugJavaWithJavac'`

**Reason:** JDK 17 install nahi ya JAVA_HOME set nahi
**Fix:**
```
java --version
```
Agar `17` ya `21` nahi dikh raha → Step 0.3 phir se karo.

---

## Error 4: `No connected devices found`

**Reason:** Phone connected nahi ya USB debugging off
**Fix:**
1. USB cable check karo
2. Phone pe "USB debugging" ON hai? (Step 16.2)
3. `adb devices` run karo - device dikhna chahiye

---

## Error 5: `FAILURE: Build failed - Could not find google-services.json`

**Reason:** google-services.json sahi jagah nahi hai
**Fix:**
- File YAHAN honi chahiye: `DrawTogether/android/app/google-services.json`
- `android/app/` mein - na ki `android/` mein!
- Step 2.3 phir se karo

---

## Error 6: `Firebase App named '[DEFAULT]' already exists`

**Reason:** Firebase duplicate initialization
**Fix:** Ye normally koi issue nahi hai, app chalegi. Agar crash ho rahi hai:
```
cd android
.\gradlew clean
cd ..
npx react-native run-android
```

---

## Error 7: `Phone number authentication error`

**Reason:** SHA-1 certificate Firebase mein add nahi ki
**Fix:**
1. SHA-1 nikalo (Step 2.2)
2. Firebase Console → Project Settings → Android app → **"Add fingerprint"** → SHA-1 paste
3. `google-services.json` **PHIR SE DOWNLOAD** karo (naya wala) aur `android/app/` mein replace karo

---

## Error 8: `Google Sign-In Error Code 10` ya `DEVELOPER_ERROR`

**Reason:** Web Client ID galat hai ya SHA-1 missing
**Fix:**
1. Step 13 phir se karo (Web Client ID)
2. Firebase Console → Project Settings mein **SHA-1** aur **SHA-256** dono add karo
3. `google-services.json` PHIR SE download karo

**SHA-256 kaise nikaalein:**
```
keytool -list -v -keystore "%USERPROFILE%\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```
Output mein SHA256 line copy karo → Firebase mein add karo

---

## Error 9: `Functions deploy failed`

**Reason:** Billing nahi hai ya Node version issue
**Fix:**
1. Firebase Blaze plan enable karo (Step 12.1)
2. Functions folder mein Node version check:
   - `functions/package.json` mein `"engines": { "node": "18" }` hona chahiye

---

## Error 10: `Reanimated plugin not found`

**Reason:** Babel config issue
**Fix:**
```
npx react-native start --reset-cache
```
Phir naye terminal mein:
```
npx react-native run-android
```

---

## Error 11: Metro Bundler crash ya "unable to resolve module"

**Fix (Nuclear option - sab reset):**
```
cd DrawTogether
rm -rf node_modules
npm install
cd android
.\gradlew clean
cd ..
npx react-native start --reset-cache
```
Naye terminal mein:
```
npx react-native run-android
```

---

## Error 12: Build successful but app crash on open

**Possible Reasons:**
1. `google-services.json` missing → Step 2.3 check
2. Firebase services enable nahi kiye → Steps 4-8 check
3. Fonts missing → Step 15 check

**Debug kaise karein:**
```
adb logcat *:E | findstr "DrawTogether"
```
Ye error logs dikhayega.

---

# QUICK COMMAND REFERENCE

Ye sab commands `DrawTogether` folder mein run karo:

```
# App pehli baar setup:
npm install                              # Dependencies install
npx react-native-asset                   # Fonts link

# App run karna:
npx react-native run-android             # Phone pe run

# Firebase deploy:
firebase deploy                          # Sab kuch deploy
firebase deploy --only functions         # Sirf functions
firebase deploy --only firestore:rules   # Sirf Firestore rules
firebase deploy --only database          # Sirf RTDB rules
firebase deploy --only storage           # Sirf Storage rules

# Build:
cd android && .\gradlew assembleRelease  # Release APK
cd android && .\gradlew bundleRelease    # Play Store AAB
cd android && .\gradlew clean            # Build cache clear

# Debug:
adb devices                              # Connected phones list
adb logcat *:E                           # Error logs
npx react-native start --reset-cache     # Metro cache clear
```

---

**Congratulations! Agar tum yahan tak aa gaye ho toh tumhara app READY hai!** 🎉

Dono partners ko same APK do, dono login karein, pair code share karein, aur DRAW TOGETHER!
