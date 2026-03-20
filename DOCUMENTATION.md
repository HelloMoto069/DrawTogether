# 🎨 DRAW TOGETHER - Complete Project Documentation

---

## 📋 TABLE OF CONTENTS

1. [App Ka Introduction](#1-app-ka-introduction)
2. [Tech Stack & Dependencies](#2-tech-stack--dependencies)
3. [Project Folder Structure - 4 Main Folders](#3-project-folder-structure---4-main-folders)
4. [Har Ek File Ki Detail](#4-har-ek-file-ki-detail)
   - 4.1 [Root Config Files (15 files)](#41-root-config-files-15-files)
   - 4.2 [src/theme/ (1 file)](#42-srctheme-1-file)
   - 4.3 [src/utils/ (4 files)](#43-srcutils-4-files)
   - 4.4 [src/store/ (8 files)](#44-srcstore-8-files)
   - 4.5 [src/services/ (9 files)](#45-srcservices-9-files)
   - 4.6 [src/hooks/ (5 files)](#46-srchooks-5-files)
   - 4.7 [src/components/ (15 files)](#47-srccomponents-15-files)
   - 4.8 [src/screens/ (20 files)](#48-srcscreens-20-files)
   - 4.9 [src/navigation/ (4 files)](#49-srcnavigation-4-files)
   - 4.10 [functions/ (7 files)](#410-functions-7-files)
   - 4.11 [android/ native (3 files)](#411-android-native-3-files)
5. [Firebase Complete Setup Guide](#5-firebase-complete-setup-guide)
6. [Dono Apps Kaise Link Hongi - Partner Linking](#6-dono-apps-kaise-link-hongi---partner-linking)
7. [APK Build Karna](#7-apk-build-karna)
8. [Fonts & Assets Setup](#8-fonts--assets-setup)
9. [Environment Setup](#9-environment-setup)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. APP KA INTRODUCTION

**Draw Together** ek couples ke liye collaborative drawing game app hai. Isme do partners apne phones pe ek saath draw kar sakte hain - real-time mein!

### App Ki Main Features:

| Feature | Description |
|---------|-------------|
| **Collaborative Drawing** | Dono partners ek hi canvas pe saath mein draw karte hain, real-time mein dikh ta hai |
| **Blind Draw Mode** | Dono apna apna half draw karte hain bina dekhe, phir reveal hota hai with animation |
| **Wallpaper Creator** | Drawings ko wallpaper bana ke partner ke phone pe set kar sakte ho |
| **Wallpaper Overlay** | Partner ke existing wallpaper pe draw kar sakte ho |
| **Gallery** | Sari drawings save hoti hain gallery mein, public bhi share kar sakte ho |
| **Daily Prompts** | Roz ek naya drawing prompt aata hai (e.g., "Draw your dream house together") |
| **Streak System** | Roz draw karo toh streak badhta hai, milestones pe celebrations |
| **Push Notifications** | Partner ne drawing complete ki, wallpaper bheji - sab notifications aate hain |

### IMPORTANT - Ek Hi APK Hai!

> **Dono partners SAME app install karte hain.** Koi alag "Partner A" ya "Partner B" app nahi hai. Ek hi APK hai - "Draw Together". Dono log isse download karte hain, account banate hain, aur pair code se connect hote hain.

### Color Theme:

| Color | Hex Code | Use |
|-------|----------|-----|
| Coral Red (Primary) | `#FF6B6B` | Main buttons, highlights, primary actions |
| Teal (Secondary) | `#4ECDC4` | Secondary buttons, partner elements, accents |
| Yellow (Accent) | `#FFE66D` | Streak badges, warnings, highlights |
| Purple | `#6C5CE7` | Partner 1 cursor color |
| Pink | `#FD79A8` | Partner 2 cursor color, love gradient |

---

## 2. TECH STACK & DEPENDENCIES

### Core Framework
| Technology | Version | Purpose |
|-----------|---------|---------|
| React Native CLI | 0.73.4 | Mobile app framework (NOT Expo) |
| React | 18.2.0 | UI library |
| JavaScript | ES6+ | Programming language (NOT TypeScript) |

### Firebase Services (Backend)
| Service | Package | Purpose |
|---------|---------|---------|
| Authentication | `@react-native-firebase/auth` | Phone OTP + Google Sign-In |
| Cloud Firestore | `@react-native-firebase/firestore` | Main database (users, couples, drawings) |
| Realtime Database | `@react-native-firebase/database` | Live drawing sync, presence |
| Cloud Storage | `@react-native-firebase/storage` | Image storage (drawings, avatars, wallpapers) |
| Cloud Functions | `firebase-functions` | Server-side logic (pairing, streaks, prompts) |
| Cloud Messaging | `@react-native-firebase/messaging` | Push notifications (FCM) |

### State Management
| Package | Purpose |
|---------|---------|
| `@reduxjs/toolkit` | Redux state management simplified |
| `redux-persist` | State ko AsyncStorage mein save karna |
| `@react-native-async-storage/async-storage` | Local storage for persist |

### Drawing & Graphics
| Package | Purpose |
|---------|---------|
| `@shopify/react-native-skia` | GPU-accelerated 2D canvas (Skia engine) |
| `react-native-view-shot` | Canvas ko image mein convert karna |

### Navigation
| Package | Purpose |
|---------|---------|
| `@react-navigation/native` | Navigation framework |
| `@react-navigation/stack` | Stack navigator (screen transitions) |
| `@react-navigation/bottom-tabs` | Bottom tab bar (Home, Gallery, Draw, Wallpaper, Profile) |

### UI & Animation
| Package | Purpose |
|---------|---------|
| `react-native-reanimated` v3 | Smooth 60fps animations |
| `react-native-linear-gradient` | Gradient backgrounds aur buttons |
| `react-native-gesture-handler` | Touch gestures (drawing, swiping) |
| `react-native-safe-area-context` | Notch/status bar handling |
| `react-native-toast-message` | Toast notifications |
| `react-native-share` | Social sharing |

### Authentication
| Package | Purpose |
|---------|---------|
| `@react-native-google-signin/google-signin` | Google Sign-In integration |

---

## 3. PROJECT FOLDER STRUCTURE - 4 MAIN FOLDERS

Project mein **4 main folders** hain. Har folder ka alag kaam hai:

```
DrawTogether/                    ← ROOT FOLDER (Main Project)
│
├── 📁 src/                      ← FOLDER 1: React Native Source Code
│   ├── components/              ← Reusable UI components
│   ├── screens/                 ← App ke screens/pages
│   ├── navigation/              ← Screen navigation setup
│   ├── store/                   ← Redux state management
│   ├── services/                ← Firebase & business logic services
│   ├── hooks/                   ← Custom React hooks
│   ├── theme/                   ← Colors, fonts, spacing design system
│   └── utils/                   ← Helper/utility functions
│
├── 📁 functions/                ← FOLDER 2: Firebase Cloud Functions
│   ├── package.json             ← Cloud Functions dependencies
│   └── src/                     ← Cloud Function source code
│       ├── index.js             ← Entry point - exports all functions
│       ├── dailyPrompt.js       ← Daily drawing prompt generator
│       ├── pairing.js           ← Partner pairing logic
│       ├── wallpaperPush.js     ← Wallpaper push to partner
│       ├── mergeDrawings.js     ← Blind draw merge logic
│       └── streakManager.js     ← Daily streak calculations
│
├── 📁 android/                  ← FOLDER 3: Android Native Code
│   └── app/src/main/java/com/drawtogether/wallpaper/
│       ├── WallpaperModule.kt   ← Wallpaper set karne ka native module
│       ├── WallpaperPackage.kt  ← React Native bridge registration
│       └── WallpaperUpdateService.kt ← Background wallpaper update service
│
└── 📄 Root Config Files          ← FOLDER 4: Project Configuration
    ├── package.json             ← Dependencies & scripts
    ├── App.js                   ← App entry component
    ├── index.js                 ← App registration entry point
    ├── babel.config.js          ← Babel compiler config
    ├── metro.config.js          ← Metro bundler config
    ├── app.json                 ← App name & display name
    ├── firebase.json            ← Firebase project config
    ├── firestore.rules          ← Firestore security rules
    ├── firestore.indexes.json   ← Firestore compound indexes
    ├── database.rules.json      ← Realtime Database security rules
    ├── storage.rules            ← Storage security rules
    ├── .eslintrc.js             ← ESLint code quality config
    ├── .prettierrc.js           ← Prettier formatting config
    ├── jsconfig.json            ← Path aliases config
    └── react-native.config.js   ← Font linking config
```

### Folder 1: `src/` - React Native Source Code (Sabse Important)

Ye folder app ka **main code** hai. Isme sab kuch hai - screens, components, services, state management.

**Isse APK banta hai!** Jab tum `npx react-native run-android` ya `./gradlew assembleRelease` run karte ho, ye sara code bundle hoke APK mein jaata hai.

| Sub-folder | Files | Kya hai |
|-----------|-------|---------|
| `components/` | 15 | Reusable UI pieces (Button, Avatar, Canvas, etc.) |
| `screens/` | 20 | App ke sab pages (Login, Home, Drawing, Gallery, etc.) |
| `navigation/` | 4 | Screens ke beech navigation flow |
| `store/` | 8 | Redux state management (auth, couple, drawing data) |
| `services/` | 9 | Firebase calls aur business logic |
| `hooks/` | 5 | Custom React hooks (drawing sync, presence, etc.) |
| `theme/` | 1 | Design system (colors, fonts, spacing) |
| `utils/` | 4 | Helper functions (canvas math, date format, etc.) |

### Folder 2: `functions/` - Firebase Cloud Functions (Server Code)

Ye code **Firebase ke server pe** chalta hai - phone pe nahi. Ye backend logic hai.

**Iska alag se deploy hota hai!** `firebase deploy --only functions` se deploy hota hai.

**APK mein ye code NAHI jaata** - ye server pe independently run hota hai.

| Function | Trigger | Kya karta hai |
|----------|---------|--------------|
| `dailyPrompt` | Scheduled (daily 00:00 UTC) | Roz naya drawing prompt generate + FCM notification |
| `pairing` | Callable (user triggers) | Do users ko pair karta hai code se |
| `wallpaperPush` | Callable (user triggers) | Partner ko wallpaper push karta hai |
| `mergeDrawings` | Firestore trigger | Blind draw complete hone pe dono halves merge |
| `streakManager` | Scheduled (daily 23:59 UTC) | Streak calculate + increment/reset |

### Folder 3: `android/` - Android Native Kotlin Code

Ye **Android-specific native code** hai jo React Native ke bridge se connect hota hai.

**Ye APK mein compile hota hai** (Kotlin → bytecode → APK).

Sirf wallpaper feature ke liye banaya hai kyunki React Native se directly phone ka wallpaper set nahi kar sakte - Android ka `WallpaperManager` API use karna padta hai.

### Folder 4: Root Config Files

Ye **project configuration** files hain. Build system, code quality, Firebase rules - sab yahan hai.

**Kuch files APK mein bundle hoti hain** (babel, metro, app.json) aur **kuch Firebase pe deploy hoti hain** (rules, indexes).

---

## 4. HAR EK FILE KI DETAIL

### 4.1 ROOT CONFIG FILES (15 files)

---

#### 📄 `package.json`
**Kya hai:** Project ki sabse important config file. Sari dependencies (libraries) yahan listed hain.

**Key Sections:**
- `dependencies` - App mein use hone wali sab libraries (30+ packages)
- `devDependencies` - Development tools (babel, eslint, prettier)
- `scripts` - `npm start`, `npm run android`, `npm run ios` commands

**Important Dependencies:**
```
react-native: 0.73.4
@shopify/react-native-skia: Drawing canvas
@react-native-firebase/*: Firebase ke sab packages
@reduxjs/toolkit: State management
react-native-reanimated: Animations
@react-navigation/*: Navigation
```

---

#### 📄 `index.js`
**Kya hai:** App ka **entry point** - sabse pehle ye file run hoti hai.

**Kya karta hai:**
- `AppRegistry.registerComponent()` - React Native ko batata hai App component kaunsa hai
- FCM background message handler setup - jab app background mein ho tab bhi notifications handle kare
- `messaging().setBackgroundMessageHandler()` - Background push notification handling

**Connection:** `App.js` ko import karke register karta hai

---

#### 📄 `App.js`
**Kya hai:** Root React component - poora app iske andar wrapped hai.

**Kya karta hai (wrapper order):**
1. `<Provider store={store}>` - Redux store provide karta hai puri app ko
2. `<PersistGate>` - Redux state load hone tak loading screen dikhata hai
3. `<GestureHandlerRootView>` - Touch gestures ko enable karta hai
4. `<SafeAreaProvider>` - Notch aur status bar se protect karta hai
5. `<AppNavigator />` - Main navigation render karta hai
6. `<Toast />` - Toast messages ke liye

**Imports:** store (from store/index.js), AppNavigator, LoadingOverlay

---

#### 📄 `babel.config.js`
**Kya hai:** Babel compiler ki configuration.

**Kya karta hai:**
- `metro-react-native-babel-preset` - React Native ka default preset
- `react-native-reanimated/plugin` - Reanimated v3 ke liye zaroori plugin (MUST be last)

**Kyun zaroori:** Bina iske reanimated animations crash karenge

---

#### 📄 `metro.config.js`
**Kya hai:** Metro bundler ki config (Metro = React Native ka JavaScript bundler).

**Kya karta hai:**
- `.lottie` extension ko asset mein add karta hai
- Taaki Lottie animation files bundle ho sakein

---

#### 📄 `app.json`
**Kya hai:** App ki basic info.

**Content:**
```json
{
  "name": "DrawTogether",
  "displayName": "Draw Together"
}
```

---

#### 📄 `firebase.json`
**Kya hai:** Firebase CLI ki project config.

**Kya karta hai:**
- Firestore rules ka path batata hai (`firestore.rules`)
- Firestore indexes ka path (`firestore.indexes.json`)
- Realtime Database rules (`database.rules.json`)
- Storage rules (`storage.rules`)
- Cloud Functions source directory (`functions/`)

**Kyun zaroori:** `firebase deploy` command ye file read karke sab kuch deploy karta hai

---

#### 📄 `firestore.rules`
**Kya hai:** Firestore database ki **security rules** - kaun kya read/write kar sakta hai.

**Rules:**
| Collection | Read | Write | Logic |
|-----------|------|-------|-------|
| `users/{userId}` | Owner ya partner | Owner only | Apna profile ya partner ka dekh sakte ho |
| `couples/{coupleId}` | Couple members | Couple members | Sirf couple ke members hi access kar sakte |
| `drawings/{drawingId}` | Public ya couple | Couple members | Public drawings sab dekh sakte, private sirf couple |
| `wallpapers/{id}` | Couple members | Couple members | Sirf couple ke beech share |
| `dailyPrompts/{date}` | Any auth user | Nobody (Cloud Functions only) | Sab padh sakte, sirf server likh sakta |
| `gallery/{id}` | Public ya couple | Couple members | Same as drawings |

**Helper Functions:**
- `isAuth()` - User logged in hai?
- `isOwner(userId)` - Document owner hai?
- `isCoupleMember(coupleId)` - Couple ka member hai?

---

#### 📄 `firestore.indexes.json`
**Kya hai:** Firestore ke compound indexes - complex queries ke liye zaroori.

**Indexes:**
- `drawings`: coupleId + createdAt (descending) - Couple ki drawings time se sort
- `wallpapers`: coupleId + createdAt (descending) - Couple ke wallpapers
- `gallery`: isPublic + likes (descending) - Public gallery popular sort

**Kyun zaroori:** Bina indexes ke Firestore compound queries fail ho jayengi

---

#### 📄 `database.rules.json`
**Kya hai:** Firebase Realtime Database ki security rules.

**Structure:**
```
liveCanvas/{coupleId}/{partnerId}/
  - currentStroke: SIRF owner likh sakta (auth.uid === $partnerId)
  - strokes: SIRF owner likh sakta
  - isDrawing: SIRF owner likh sakta
  - canvasState: Any authenticated user
  - mode: Any authenticated user

wallpaperOverlay/{coupleId}/
  - Read/Write: Any authenticated user

presence/{userId}/
  - Read: Any authenticated
  - Write: SIRF khud (auth.uid === $userId)
```

---

#### 📄 `storage.rules`
**Kya hai:** Firebase Cloud Storage ki security rules - file upload limits.

**Rules:**
| Path | Max Size | Allowed Types | Who Can Write |
|------|----------|--------------|---------------|
| `avatars/{userId}/` | 5 MB | image/* | Owner only |
| `drawings/{coupleId}/` | 10 MB | image/* | Authenticated |
| `wallpapers/{coupleId}/` | 15 MB | image/* | Authenticated |
| `wallpaper_overlays/{coupleId}/` | 10 MB | image/* | Authenticated |
| `gallery/{coupleId}/` | 10 MB | image/* | Authenticated |

---

#### 📄 `.eslintrc.js`
**Kya hai:** ESLint code quality checker ki config.

**Rules:**
- `@react-native` preset extend karta hai
- Inline styles allowed (drawing app mein zaroori)
- Exhaustive deps warning level pe (strict nahi)

---

#### 📄 `.prettierrc.js`
**Kya hai:** Prettier code formatter ki config.

**Settings:** Single quotes, trailing commas, 2-space tabs, 100 char line width

---

#### 📄 `jsconfig.json`
**Kya hai:** VS Code ke liye path aliases config.

**Aliases:**
- `@/*` → `src/*`
- `@components/*` → `src/components/*`
- `@screens/*` → `src/screens/*`
- `@services/*` → `src/services/*`
- Etc.

---

#### 📄 `react-native.config.js`
**Kya hai:** React Native CLI config - font assets ka path.

**Kya karta hai:** `./src/assets/fonts/` se fonts ko Android/iOS mein link karta hai jab `npx react-native-asset` run karo

---

### 4.2 SRC/THEME (1 file)

---

#### 📄 `src/theme/index.js`
**Kya hai:** Poore app ka **design system** - sab colors, fonts, spacing, shadows ek jagah defined hain.

**Exports:**

| Export | Kya hai | Detail |
|--------|---------|--------|
| `COLORS` | Sab colors | primary (#FF6B6B), secondary (#4ECDC4), accent (#FFE66D), grey scale, light/dark mode variants, gradient arrays |
| `FONTS` | Font families | heading (Poppins), body (Inter), fun (Quicksand) with weight variants |
| `SIZES` | Font sizes | xs(10) se hero(48) tak |
| `SPACING` | Margins/paddings | xs(4) se huge(48) tak |
| `RADIUS` | Border radius | xs(4) se full(999) tak |
| `SHADOWS` | Shadow styles | sm, md, lg, xl + `colored(color)` helper function |
| `SCREEN` | Screen dimensions | width, height, isSmall/isMedium/isLarge booleans |
| `DRAWING` | Drawing constants | 20 default colors, 8 tools, 7 shapes, brush size range |
| `ANIMATION` | Animation config | fast(200ms), normal(300ms), slow(500ms), spring/bounce configs |

**Dark Mode Support:**
- `COLORS.background.light` = `#F8F9FE` (light greyish white)
- `COLORS.background.dark` = `#0D0D1A` (deep dark blue)
- Similar light/dark pairs for surface, card, text, textSecondary, border

**Gradient Presets:**
- `primary`: Coral → Orange
- `secondary`: Teal → Dark Teal
- `sunset`: Coral → Yellow
- `ocean`: Blue → Purple
- `love`: Coral → Pink
- `aurora`: Teal → Purple → Pink

**Kaun use karta hai:** Literally EVERY screen aur component ye file import karta hai

---

### 4.3 SRC/UTILS (4 files)

---

#### 📄 `src/utils/constants.js`
**Kya hai:** App-wide constant values - ek jagah define, har jagah use.

**Key Constants:**

| Constant | Value | Purpose |
|----------|-------|---------|
| `PAIR_CODE_LENGTH` | 6 | Pair code kitne characters ka |
| `CANVAS_SYNC_INTERVAL` | 50 | Drawing sync interval (50ms = 20fps) |
| `MAX_STROKES_PER_BATCH` | 10 | Ek batch mein kitne strokes sync karein |
| `DRAWING_MODES` | Object | `COLLABORATIVE`, `BLIND`, `TURN_BASED` |
| `CANVAS_STATES` | Object | `IDLE`, `DRAWING`, `WAITING`, `REVEALING` |
| `TOOL_TYPES` | Object | `BRUSH`, `PENCIL`, `MARKER`, `ERASER`, `FILL`, `SHAPE`, `TEXT`, `STICKER` |

**Firebase Path Constants:**
- `FIRESTORE_COLLECTIONS`: users, couples, drawings, wallpapers, dailyPrompts, gallery
- `REALTIME_PATHS`: liveCanvas, wallpaperOverlay, presence
- `STORAGE_PATHS`: avatars, drawings, wallpapers, wallpaper_overlays, gallery

**Other Constants:**
- `GRADIENT_PRESETS` - Pre-made gradient combinations
- `STICKERS` - Available sticker emojis
- `DAILY_PROMPTS_FALLBACK` - Agar Firebase se prompt na aaye toh fallback prompts

---

#### 📄 `src/utils/canvasUtils.js`
**Kya hai:** Canvas drawing ke liye mathematical utility functions.

**Functions:**

| Function | Purpose | Algorithm |
|----------|---------|-----------|
| `smoothPoints(points, tension)` | Raw touch points ko smooth curve mein convert | **Catmull-Rom Spline Interpolation** |
| `simplifyPoints(points, tolerance)` | Zyada points ko kam points mein reduce | **Ramer-Douglas-Peucker Algorithm** |
| `pointsToSVGPath(points)` | Points array ko SVG path string mein convert | Quadratic Bezier curves |
| `distance(p1, p2)` | Do points ke beech distance | Euclidean distance formula |
| `midpoint(p1, p2)` | Do points ka middle point | Average of x,y |
| `calculatePressure(velocity)` | Touch velocity se brush pressure | Inverse velocity mapping |
| `createPointBatcher(interval)` | Points ko batch mein collect karke send | 50ms timer-based batching |
| `strokeToSkiaPath(stroke)` | Stroke data ko Skia Path object mein convert | Skia path commands |
| `isInBounds(point, width, height)` | Point canvas ke andar hai? | Boundary check |
| `floodFill(imageData, x, y, color)` | Fill tool - area ko color se bharna | BFS/Queue-based flood fill |

**Catmull-Rom Spline kya hai:** Jab tum finger se draw karte ho toh raw points jagged dikhte hain. Catmull-Rom algorithm in points ke beech smooth curves create karta hai - drawing silky smooth dikhti hai.

**RDP Algorithm kya hai:** Agar 500 points hain ek stroke mein, ye algorithm 50 important points rakh ke baki discard kar deta hai - data kam hota hai, quality same rehti hai.

---

#### 📄 `src/utils/imageUtils.js`
**Kya hai:** Image processing utility functions.

**Functions:**

| Function | Purpose |
|----------|---------|
| `getDeviceDimensions()` | Phone ki screen width/height get karna |
| `captureCanvas(viewRef)` | react-native-view-shot se canvas ko PNG image mein convert |
| `mergeImages(image1, image2)` | Do images ko ek mein merge (blind draw ke liye) |
| `generateImageFilename(prefix)` | Unique filename generate (e.g., `drawing_1709123456789.png`) |
| `getMimeType(extension)` | File extension se MIME type (png → image/png) |
| `calculateAspectRatio(width, height)` | Image ka aspect ratio calculate |
| `hexToRGBA(hex, opacity)` | Hex color ko RGBA mein convert (e.g., #FF6B6B → rgba(255,107,107,0.5)) |
| `rgbaToHex(r, g, b, a)` | RGBA ko hex mein convert |
| `getPhoneMockupDimensions()` | Wallpaper preview ke liye phone mockup ki dimensions |

---

#### 📄 `src/utils/dateUtils.js`
**Kya hai:** Date aur time formatting utility functions.

**Functions:**

| Function | Purpose | Example Output |
|----------|---------|----------------|
| `getTodayKey()` | Aaj ki date key format mein | `"2024-03-15"` |
| `formatDate(date)` | Readable date | `"15 Mar 2024"` |
| `formatTime(date)` | Readable time | `"3:45 PM"` |
| `formatDateTime(date)` | Both combined | `"15 Mar 2024, 3:45 PM"` |
| `getRelativeTime(date)` | Relative time | `"2 hours ago"`, `"just now"` |
| `getHoursRemaining(endDate)` | Hours baaki | `5.5` |
| `hasPlayedToday(lastPlayedAt)` | Aaj khela? | `true/false` |
| `calculateStreak(coupleData)` | Current streak count | `7` |
| `getStreakMilestone(streak)` | Milestone reached? | `{ milestone: 7, emoji: '🔥' }` |
| `formatDuration(ms)` | Duration format | `"2m 30s"` |
| `formatLastSeen(date)` | Last online | `"Online"`, `"5 min ago"` |

---

### 4.4 SRC/STORE (8 files)

---

#### 📄 `src/store/index.js`
**Kya hai:** Redux store ka main configuration file.

**Kya karta hai:**
- `combineReducers()` - 6 slices ko combine karta hai
- `persistReducer()` - State ko AsyncStorage mein save karta hai
- `configureStore()` - Store create karta hai with middleware
- Firebase sync middleware add karta hai

**Persist Config:**
- **Whitelist** (save hoga): `auth`, `couple`, `settings`
- **Blacklist** (save NAHI hoga): `drawing` (temporary data hai, save karne ki zaroorat nahi)

**Exports:** `store`, `persistor`

---

#### 📄 `src/store/middleware/firebaseSync.js`
**Kya hai:** Custom Redux middleware jo settings changes ko automatically Firestore mein sync karta hai.

**Kya karta hai:**
- Jab user dark mode toggle kare → Firestore mein save
- Jab user notification setting change kare → Firestore mein save
- Jab user drawing quality change kare → Firestore mein save
- Jab user auto-save toggle kare → Firestore mein save

**Flow:** User action → Redux update → Middleware intercepts → Firestore write (async, silent fail)

---

#### 📄 `src/store/slices/authSlice.js`
**Kya hai:** Authentication state management.

**Async Thunks (API calls):**

| Thunk | Kya karta hai |
|-------|--------------|
| `signInWithPhone(phoneNumber)` | Phone number pe OTP bhejta hai |
| `verifyOTP(code)` | OTP verify karta hai, user sign in |
| `signInWithGoogle()` | Google Sign-In se login |
| `signOut()` | Logout, state clear |

**State:**

| Field | Type | Purpose |
|-------|------|---------|
| `user` | Object/null | Firebase Auth user (uid, phone, email, displayName) |
| `userProfile` | Object/null | Firestore user document (pairCode, partnerId, avatar) |
| `isAuthenticated` | boolean | Logged in hai? |
| `isProfileComplete` | boolean | Profile setup ho chuka? |
| `isPaired` | boolean | Partner se paired hai? |
| `confirmation` | Object/null | OTP confirmation object |
| `otpSent` | boolean | OTP bhej diya? |
| `loading` | boolean | API call chal rahi hai? |
| `error` | string/null | Error message |

**Selectors:** `selectUser`, `selectUserProfile`, `selectIsAuthenticated`, `selectIsProfileComplete`, `selectIsPaired`

---

#### 📄 `src/store/slices/coupleSlice.js`
**Kya hai:** Couple/partner relationship state management.

**Async Thunks:**

| Thunk | Kya karta hai |
|-------|--------------|
| `pairWithPartner(pairCode)` | Partner ka code enter karke pair karna |
| `fetchCoupleData(coupleId)` | Couple document fetch karna |
| `fetchPartnerProfile(partnerId)` | Partner ka profile fetch karna |
| `updateCoupleName(name)` | Couple nickname update karna |
| `unpairCouple()` | Partner se unpair hona |

**State:**

| Field | Type | Purpose |
|-------|------|---------|
| `coupleData` | Object/null | Couple document (streak, totalDrawings, partner IDs) |
| `partnerProfile` | Object/null | Partner ka user profile |
| `partnerOnline` | boolean | Partner online hai? |
| `partnerLastSeen` | timestamp | Partner last kab online tha |

**Pairing Logic:**
1. User enters 6-char code
2. Thunk calls Cloud Function `onPairCodeEntered`
3. Cloud Function validates → creates couple doc → updates both users
4. Both users' Redux states update via auth state listener

---

#### 📄 `src/store/slices/drawingSlice.js`
**Kya hai:** Drawing canvas state management.

**Async Thunks:**

| Thunk | Kya karta hai |
|-------|--------------|
| `saveDrawing(drawingData)` | Drawing image upload + Firestore doc create |
| `fetchDrawings(coupleId)` | Couple ki sab drawings fetch (paginated) |
| `deleteDrawing(drawingId)` | Drawing delete (image + doc) |

**State:**

| Field | Type | Purpose |
|-------|------|---------|
| `strokes` | Array | User ke khud ke strokes |
| `partnerStrokes` | Array | Partner ke strokes (real-time sync) |
| `currentTool` | string | Active tool (brush/pencil/marker/eraser) |
| `currentColor` | string | Active color hex |
| `brushSize` | number | Brush thickness (1-50) |
| `opacity` | number | Brush opacity (0-1) |
| `undoStack` | Array | Undo history (max 30 items) |
| `redoStack` | Array | Redo history |
| `isPartnerDrawing` | boolean | Partner abhi draw kar raha hai? |
| `drawings` | Array | Saved drawings list |

---

#### 📄 `src/store/slices/wallpaperSlice.js`
**Kya hai:** Wallpaper feature state management.

**Async Thunks:**

| Thunk | Kya karta hai |
|-------|--------------|
| `createWallpaper(data)` | Naya wallpaper create + upload |
| `fetchWallpapers(coupleId)` | Couple ke sab wallpapers fetch |
| `sendWallpaperToPartner(data)` | Cloud Function call → partner ko wallpaper push |
| `addOverlayToWallpaper(data)` | Existing wallpaper pe overlay drawing add |

**State:** `wallpapers` (Array), `activeWallpaper` (Object), `currentOverlayStrokes` (Array)

---

#### 📄 `src/store/slices/gallerySlice.js`
**Kya hai:** Gallery feature state management.

**Async Thunks:**

| Thunk | Kya karta hai |
|-------|--------------|
| `fetchGalleryItems(coupleId)` | Couple ki gallery items (paginated) |
| `fetchPublicGallery()` | Public community gallery fetch |
| `addToGallery(item)` | Drawing ko gallery mein add |
| `likeGalleryItem(itemId)` | Gallery item ko like karna |
| `deleteGalleryItem(itemId)` | Gallery item delete |

**State:** `items` (Array), `publicItems` (Array), `favorites` (Array), `filter` (string)

---

#### 📄 `src/store/slices/settingsSlice.js`
**Kya hai:** App settings state - sab toggles aur preferences.

**State (sab toggleable):**

| Setting | Default | Purpose |
|---------|---------|---------|
| `darkMode` | false | Dark theme on/off |
| `language` | 'en' | App language |
| `notifications.enabled` | true | Push notifications |
| `notifications.drawingComplete` | true | Drawing complete notification |
| `notifications.dailyPrompt` | true | Daily prompt notification |
| `notifications.partnerOnline` | true | Partner online notification |
| `notifications.streak` | true | Streak notifications |
| `drawingQuality` | 'high' | Canvas quality (low/medium/high) |
| `autoSave` | true | Auto-save drawings |
| `hapticFeedback` | true | Vibration feedback |
| `soundEffects` | true | Sound effects |
| `strokeSmoothing` | true | Stroke smoothing on/off |
| `showPartnerCursor` | true | Partner ka cursor dikhao? |

---

### 4.5 SRC/SERVICES (9 files)

---

#### 📄 `src/services/firebase/authService.js`
**Kya hai:** Firebase Authentication ke sab functions.

**Functions:**

| Function | Purpose |
|----------|---------|
| `configureGoogleSignIn()` | Google Sign-In initialize (webClientId set) |
| `sendOtp(phoneNumber)` | Phone pe OTP bhejta hai via Firebase |
| `verifyOtp(confirmation, code)` | OTP code verify karta hai |
| `signInWithGoogle()` | Google account se sign in |
| `linkGoogleAccount()` | Existing account mein Google add |
| `linkPhoneNumber(phoneNumber)` | Existing account mein phone add |
| `signOut()` | Firebase se sign out |
| `getCurrentUser()` | Current logged-in user get |
| `onAuthStateChanged(callback)` | Auth state change listener |
| `onIdTokenChanged(callback)` | Token refresh listener |
| `deleteAccount()` | Account permanently delete |

---

#### 📄 `src/services/firebase/firestoreService.js`
**Kya hai:** Firestore database ka complete CRUD service - sab collections ke liye.

**6 Collections ke operations:**

**Users Collection:**
- `createUserProfile(userId, data)` - Naya user create
- `getUserProfile(userId)` - User profile fetch
- `updateUserProfile(userId, data)` - Profile update
- `listenToUserProfile(userId, callback)` - Real-time listener

**Couples Collection:**
- `createCouple(coupleId, data)` - Naya couple create
- `getCoupleData(coupleId)` - Couple data fetch
- `updateCoupleData(coupleId, data)` - Couple update
- `listenToCoupleData(coupleId, callback)` - Real-time listener

**Drawings Collection:**
- `createDrawing(data)` - Drawing save
- `getDrawings(coupleId, limit)` - Drawings fetch (paginated)
- `deleteDrawing(drawingId)` - Drawing delete

**Wallpapers, DailyPrompts, Gallery** - Similar CRUD operations

**Batch Operations:** Multiple documents ek saath update (e.g., pairing mein couple + 2 users)

---

#### 📄 `src/services/firebase/realtimeService.js`
**Kya hai:** Firebase Realtime Database service - LIVE data ke liye (drawing sync, presence).

**3 Main Sections:**

**1. Live Canvas Operations:**
- `pushStroke(coupleId, userId, stroke)` - Completed stroke save
- `removeStroke(coupleId, userId, strokeKey)` - Stroke delete
- `setCurrentStroke(coupleId, userId, stroke)` - Active stroke update
- `clearCurrentStroke(coupleId, userId)` - Active stroke clear
- `setIsDrawing(coupleId, userId, isDrawing)` - Drawing flag set
- `listenToPartnerStrokes(coupleId, partnerId, callback)` - Partner ke strokes listen
- `clearCanvas(coupleId)` - Poora canvas clear

**2. Wallpaper Overlay Operations:**
- `setOverlayData(coupleId, data)` - Overlay data set
- `listenToOverlay(coupleId, callback)` - Overlay changes listen

**3. Presence System:**
- `setOnline(userId)` - User online mark
- `setOffline(userId)` - User offline mark
- `setupPresence(userId)` - Presence with `onDisconnect()` auto-offline
- `listenToPresence(userId, callback)` - Partner presence listen

**Realtime Database vs Firestore:**
| Feature | Realtime DB | Firestore |
|---------|-------------|-----------|
| Latency | ~100ms | ~300-500ms |
| Real-time | Native, instant | Snapshot listeners |
| Data model | JSON tree | Documents/Collections |
| Use case | Live drawing sync | Persistent data storage |

---

#### 📄 `src/services/firebase/storageService.js`
**Kya hai:** Firebase Cloud Storage service - image upload/download.

**Functions:**

| Function | Purpose | Size Limit |
|----------|---------|-----------|
| `uploadFile(path, fileUri, onProgress)` | Generic file upload with progress callback | - |
| `uploadBase64(path, base64Data)` | Base64 image upload | - |
| `uploadAvatar(userId, fileUri)` | Profile picture upload | 5 MB |
| `uploadDrawing(coupleId, fileUri)` | Drawing image upload | 10 MB |
| `uploadWallpaper(coupleId, fileUri)` | Wallpaper upload | 15 MB |
| `uploadGalleryItem(coupleId, fileUri)` | Gallery image upload | 10 MB |
| `deleteFile(path)` | Single file delete | - |
| `deleteDirectory(path)` | Folder with all files delete | - |
| `getDownloadURL(path)` | File ka download URL get | - |

**Progress Tracking:** `onProgress(percentage)` callback - upload progress bar ke liye

---

#### 📄 `src/services/firebase/messagingService.js`
**Kya hai:** Firebase Cloud Messaging (FCM) - push notifications.

**Functions:**

| Function | Purpose |
|----------|---------|
| `requestPermission()` | Notification permission maango (Android 13+ / iOS) |
| `getToken()` | FCM device token get (server ko bhejte hain) |
| `onTokenRefresh(callback)` | Token change hone pe callback |
| `subscribeToTopic(topic)` | Topic subscribe (e.g., 'daily_prompts') |
| `unsubscribeFromTopic(topic)` | Topic unsubscribe |
| `onForegroundMessage(callback)` | App open hai toh notification handle |
| `onBackgroundMessage(callback)` | App background mein toh handle |
| `onNotificationOpened(callback)` | Notification tap karke app open kiya |
| `parseNotification(remoteMessage)` | Notification data parse |
| `getNavigationTarget(data)` | Notification se kaunsa screen open karna |
| `initializeMessaging()` | Sab setup ek function mein |

**Notification Types:**
- `pair_request` → PairPartner screen
- `drawing_complete` → GalleryDetail screen
- `wallpaper_received` → WallpaperPreview screen
- `daily_prompt` → ModeSelection screen
- `streak_milestone` → CoupleStats screen

---

#### 📄 `src/services/wallpaperService.js`
**Kya hai:** Phone ke wallpaper set karne ka service - Android native module ka wrapper.

**Functions:**

| Function | Platform | Purpose |
|----------|----------|---------|
| `setWallpaper(imagePath)` | Android | File path se wallpaper set (home screen) |
| `setWallpaperFromUrl(imageUrl)` | Android | URL se download karke wallpaper set |
| `setLockScreenWallpaper(imagePath)` | Android | Lock screen wallpaper set |
| `setBothWallpapers(imagePath)` | Android | Home + Lock dono set |
| `isWallpaperSupported()` | Both | Platform support check |
| `isLockScreenSupported()` | Both | Lock screen support check (Android 7+) |

**iOS Note:** iOS mein programmatically wallpaper set nahi kar sakte. App user ko instructions deta hai - "Save image → Settings → Wallpaper → Choose from Photos"

---

#### 📄 `src/services/pairingService.js`
**Kya hai:** Partner pairing ke helper functions.

**Functions:**

| Function | Purpose |
|----------|---------|
| `generatePairCode()` | 6-character random code generate |
| `isPairCodeUnique(code)` | Firestore mein check - code already exists? |
| `generateUniquePairCode()` | Generate + unique check loop (max 10 tries) |
| `findUserByPairCode(code)` | Code se user find karna |

**Pair Code Characters:** `ABCDEFGHJKLMNPQRSTUVWXYZ23456789`
- **Excluded:** O (zero jaisa), 0 (O jaisa), I (1 jaisa), 1 (I jaisa), l (1 jaisa)
- Ye isliye taaki user confusion mein galat code na enter kare

---

#### 📄 `src/services/drawingService.js`
**Kya hai:** Drawing export aur sharing functions.

**Functions:**

| Function | Purpose |
|----------|---------|
| `exportCanvasAsImage(viewRef)` | Canvas ko PNG file mein save |
| `prepareDrawingData(image, metadata)` | Drawing data prepare for Firestore |
| `shareDrawing(imageUri)` | Drawing share via React Native Share |
| `downloadDrawing(imageUrl, filename)` | Drawing download to device |

---

#### 📄 `src/services/notificationService.js`
**Kya hai:** Push notification handling ka high-level service.

**Functions:**

| Function | Purpose |
|----------|---------|
| `requestNotificationPermission()` | Permission request + token get + Firestore save |
| `getFCMToken()` | Current FCM token return |
| `subscribeToCoupleNotifications(coupleId)` | Couple topic subscribe |
| `handleForegroundNotification(message)` | Foreground mein toast show |
| `handleBackgroundNotification(message)` | Background mein data process |
| `getNavigationFromNotification(data)` | Screen name + params get |

---

### 4.6 SRC/HOOKS (5 files)

---

#### 📄 `src/hooks/useDrawingSync.js`
**Kya hai:** **Sabse important hook** - Real-time drawing sync between partners.

**Kaise kaam karta hai:**

```
Partner A draws on phone → Points collected locally
                        → Every 50ms, batch of points sent to Firebase RTDB
                        → Firebase RTDB path: liveCanvas/{coupleId}/{userA}/currentStroke
                        → Partner B ka phone listens to this path
                        → Partner B ke canvas pe Partner A ka stroke render hota hai
```

**Returns:**

| Value | Type | Purpose |
|-------|------|---------|
| `startDrawing(point, options)` | function | Naya stroke start karna |
| `addPoint(point)` | function | Stroke mein point add (50ms batch) |
| `endStroke()` | function | Stroke complete karna |
| `clearCanvas()` | function | Poora canvas clear |
| `partnerStrokes` | Array | Partner ke sab completed strokes |
| `partnerCurrentStroke` | Object/null | Partner ka in-progress stroke |
| `isPartnerDrawing` | boolean | Partner abhi draw kar raha hai? |

**Internal Mechanism:**
1. `startDrawing()` → RTDB pe `currentStroke` node create, batching timer start
2. `addPoint()` → Points local buffer mein collect (memory mein)
3. Every 50ms → Buffer flush → RTDB `currentStroke/points` transaction merge
4. `endStroke()` → Final flush → Move from `currentStroke` to `strokes/{id}` → Clear `currentStroke`
5. Partner side: `child_added` listener on `strokes/` + `value` listener on `currentStroke`

**Cleanup:** Component unmount pe sab listeners off, timers clear, isDrawing = false

---

#### 📄 `src/hooks/usePartnerPresence.js`
**Kya hai:** Partner online/offline status detect karna.

**Kaise kaam karta hai:**

```
User opens app → presence/{userId} = { online: true, lastSeen: timestamp }
User closes app → onDisconnect() triggers → presence/{userId} = { online: false, lastSeen: timestamp }
AppState change (background) → Same offline logic
```

**Returns:**

| Value | Type | Purpose |
|-------|------|---------|
| `partnerOnline` | boolean | Partner online hai? |
| `partnerLastSeen` | Date/null | Partner last kab online tha |

**Key Feature:** `onDisconnect()` - Firebase ka special feature. Agar user suddenly app close kare ya internet jaye, Firebase automatically offline status set kar deta hai. Ye server-side guaranteed hai.

---

#### 📄 `src/hooks/useWallpaperOverlay.js`
**Kya hai:** Wallpaper overlay feature ka real-time sync hook.

**Kaise kaam karta hai:**
- Listens to `wallpaperOverlay/{coupleId}` in RTDB
- Jab partner wallpaper pe draw karta hai, ye hook data receive karta hai
- Local state update hota hai → overlay render hoti hai

**Returns:**

| Value | Type | Purpose |
|-------|------|---------|
| `overlayData` | Object/null | Current overlay strokes data |
| `isPartnerDrawingOverlay` | boolean | Partner overlay draw kar raha? |
| `setOverlayStroke(stroke)` | function | Apna overlay stroke bhejne ke liye |
| `clearOverlay()` | function | Overlay clear karna |

---

#### 📄 `src/hooks/useDailyPrompt.js`
**Kya hai:** Daily drawing prompt fetch karne ka hook.

**Kaise kaam karta hai:**
1. Firestore se `dailyPrompts/{today's date}` document fetch
2. Agar nahi mila → fallback prompts array se deterministic pick (date-based index)
3. 60 second interval pe `hoursRemaining` refresh (countdown timer)

**Returns:**

| Value | Type | Purpose |
|-------|------|---------|
| `prompt` | Object/null | Today's prompt (text, category, difficulty) |
| `hoursRemaining` | number | Prompt expire hone mein kitne hours |
| `loading` | boolean | Loading state |
| `error` | string/null | Error message |

---

#### 📄 `src/hooks/useStreak.js`
**Kya hai:** Couple ka streak track karne ka hook.

**Kaise kaam karta hai:**
- Firestore `onSnapshot` listener on `couples/{coupleId}` document
- Real-time update jab streak change ho

**Returns:**

| Value | Type | Purpose |
|-------|------|---------|
| `streak` | number | Current streak count (days) |
| `milestone` | Object/null | Current milestone (7, 30, 100 days) |
| `hasPlayedToday` | boolean | Aaj draw kiya? |
| `lastPlayedAt` | Date/null | Last drawing kab ki |

---

### 4.7 SRC/COMPONENTS (15 files)

---

#### 📄 `src/components/common/Button.js`
**Kya hai:** Reusable button component with multiple variants.

**Props:**

| Prop | Type | Options | Purpose |
|------|------|---------|---------|
| `variant` | string | primary/secondary/outline/ghost/danger | Button style |
| `size` | string | small/medium/large | Button size |
| `title` | string | - | Button text |
| `onPress` | function | - | Press handler |
| `loading` | boolean | - | Loading spinner show |
| `disabled` | boolean | - | Disabled state |
| `icon` | component | - | Left icon |
| `gradient` | boolean | - | Gradient background use? |

**Variants:**
- `primary` - Coral red background, white text
- `secondary` - Teal background, white text
- `outline` - Border only, colored text
- `ghost` - No background, just text
- `danger` - Red background, destructive actions

---

#### 📄 `src/components/common/Avatar.js`
**Kya hai:** User avatar component with online indicator.

**Props:**

| Prop | Purpose |
|------|---------|
| `imageUrl` | Avatar image URL (Firebase Storage) |
| `name` | User name (initials ke liye fallback) |
| `size` | Avatar size (small/medium/large) |
| `showOnlineIndicator` | Green dot dikhao? |
| `isOnline` | Online status |
| `editable` | Edit badge dikhao (camera icon)? |
| `onPress` | Tap handler |

**Fallback:** Agar image nahi hai → gradient background + name ke initials show (e.g., "AR" for "Aisha Rahman")

---

#### 📄 `src/components/common/StreakBadge.js`
**Kya hai:** Animated streak counter with fire emojis.

**Features:**
- Streak number animated count-up
- Fire emoji scale animation based on streak level
- Gradient colors change at thresholds:
  - 0-6 days: Orange gradient
  - 7-29 days: Red gradient + 2 fire emojis
  - 30-99 days: Purple gradient + 3 fire emojis
  - 100+ days: Aurora gradient + 4 fire emojis + special glow

---

#### 📄 `src/components/common/PartnerStatus.js`
**Kya hai:** Partner ki avatar + name + online status display.

**Shows:** Partner avatar (left) + Partner name (top) + "Online" ya "Last seen 5 min ago" (bottom)

---

#### 📄 `src/components/common/DailyPromptCard.js`
**Kya hai:** Daily drawing prompt display card.

**Elements:**
- Category badge (top-left, e.g., "Nature", "Fun", "Love")
- Difficulty stars (top-right, 1-3 stars)
- Prompt text (center, e.g., "Draw your favorite meal together")
- Timer countdown (hours remaining)
- "Draw Now" gradient CTA button (bottom)

---

#### 📄 `src/components/common/LoadingOverlay.js`
**Kya hai:** Full-screen loading overlay with pulsing animation.

**Features:** Semi-transparent black overlay + pulsing paint emoji + ActivityIndicator + custom message text

---

#### 📄 `src/components/canvas/DrawingCanvas.js`
**Kya hai:** **Main drawing canvas** - Skia-powered GPU-accelerated 2D drawing surface.

**Tech:** `@shopify/react-native-skia` ka `Canvas` component use karta hai.

**Features:**
- Touch handler for drawing (onStart, onActive, onEnd)
- 4 tool types with different rendering:
  - **Brush** - Smooth, round cap, normal blend
  - **Pencil** - Thin, textured, slight opacity
  - **Marker** - Thick, flat cap, multiply blend mode
  - **Eraser** - Clear blend mode (transparent karta hai)
- Stroke smoothing via Catmull-Rom splines
- Layered rendering: background → partner strokes → user strokes → in-progress stroke
- Undo/redo support (max 30 steps)

**Props:**

| Prop | Purpose |
|------|---------|
| `tool` | Current selected tool |
| `color` | Current color |
| `brushSize` | Brush thickness |
| `opacity` | Brush opacity |
| `strokes` | User's completed strokes |
| `partnerStrokes` | Partner's strokes (from useDrawingSync) |
| `partnerCurrentStroke` | Partner's in-progress stroke |
| `onStrokeStart` | Callback when stroke begins |
| `onStrokeEnd` | Callback when stroke ends |

---

#### 📄 `src/components/canvas/ToolBar.js`
**Kya hai:** Drawing tools selection bar.

**8 Tools:** Brush, Pencil, Marker, Eraser, Fill, Shape, Text, Sticker

**Animation:** Selected tool spring scale animation (bouncy effect)

---

#### 📄 `src/components/canvas/ColorPicker.js`
**Kya hai:** Color selection component with multiple input methods.

**Features:**
- 20 preset color buttons (grid layout)
- Recent colors row (last 5 used)
- HSV color wheel with PanResponder (drag to pick any color)
- Brightness slider
- Opacity slider with checkerboard background (transparency visualization)
- Hex input field (manual entry)

---

#### 📄 `src/components/canvas/BrushSettings.js`
**Kya hai:** Brush size aur settings panel.

**Features:**
- Custom slider with PanResponder (drag to resize, 1-50)
- Live brush preview circle (pulse animation shows current size)
- Smoothing toggle switch
- Size number display

---

#### 📄 `src/components/canvas/StrokeRenderer.js`
**Kya hai:** Skia stroke rendering component - actual drawing render karta hai canvas pe.

**Kya karta hai:**
- Stroke data → Skia Path convert
- Tool-appropriate Paint object apply (color, width, blend mode, cap)
- New strokes pe fade-in animation
- Optimized rendering (memoized)

---

#### 📄 `src/components/canvas/CursorIndicator.js`
**Kya hai:** Partner ka cursor location indicator.

**Features:**
- Spring-animated position (smooth movement)
- Colored circle (partner1 = purple, partner2 = pink)
- Pulse ring animation (expanding circle)
- Partner name label below cursor
- `pointerEvents="none"` - Drawing interfere nahi karta

---

#### 📄 `src/components/wallpaper/WallpaperCard.js`
**Kya hai:** Wallpaper grid item card.

**Shows:** Thumbnail image + gradient overlay + date + overlay count badge + active indicator (green dot) + "Draw" action button

---

#### 📄 `src/components/wallpaper/WallpaperPreview.js`
**Kya hai:** Realistic phone mockup frame for wallpaper preview.

**Features:**
- Phone frame border with notch cutout
- Status bar (time, battery, signal icons)
- **Lock screen mode:** Clock, date, swipe up text
- **Home screen mode:** App icon grid (3x4), bottom dock (4 icons)
- Home indicator bar (bottom)

---

#### 📄 `src/components/wallpaper/OverlayNotification.js`
**Kya hai:** Slide-down notification banner jab partner overlay draw kare.

**Features:**
- Slide-down animation from top
- Partner avatar + name + "is drawing on your wallpaper!"
- "View" action button
- Auto-hide after 5 seconds
- Swipe up to dismiss

---

### 4.8 SRC/SCREENS (20 files)

---

#### 📄 `src/screens/auth/SplashScreen.js`
**Kya hai:** App launch screen - pehla screen jo dikhta hai.

**Animation Sequence:**
1. Gradient background fade in
2. Brush emojis float in from sides
3. Heart logo pulse animation
4. "Draw Together" title slide up
5. "Create beautiful art with your partner" tagline fade in
6. Auto-navigate after 2-3 seconds

**Navigation Logic:**
- User logged in + profile complete + paired → `MainTabs`
- User logged in + profile complete + NOT paired → `PairPartner`
- User logged in + profile NOT complete → `ProfileSetup`
- User NOT logged in → `Onboarding`

---

#### 📄 `src/screens/auth/OnboardingScreen.js`
**Kya hai:** 3-slide introduction carousel (first time users).

**Slides:**

| Slide | Title | Description | Gradient |
|-------|-------|-------------|----------|
| 1 | "Draw Together" | "Create art with your partner in real-time" | Coral → Orange |
| 2 | "Express Your Love" | "Blind draw, reveal surprises, make wallpapers" | Teal → Green |
| 3 | "Build Your Gallery" | "Save memories, track streaks, share with world" | Purple → Pink |

**Features:** Horizontal scroll, animated dot indicators, Skip button, Next/Get Started button

---

#### 📄 `src/screens/auth/LoginScreen.js`
**Kya hai:** Phone number + Google sign-in screen.

**Features:**
- Phone input with country code dropdown (10 countries: IN, US, UK, CA, AU, etc.)
- Phone number validation
- "Send OTP" primary button
- "OR" divider
- Google Sign-In button (white, with Google logo)
- Terms & conditions footer text
- Error display

---

#### 📄 `src/screens/auth/OTPScreen.js`
**Kya hai:** 6-digit OTP verification screen.

**Features:**
- 6 individual text inputs (auto-focus next on type)
- Auto-submit when all 6 digits entered
- Countdown timer (30 seconds)
- "Resend OTP" button (after countdown)
- "Change Number" link
- Error display with shake animation

---

#### 📄 `src/screens/auth/ProfileSetupScreen.js`
**Kya hai:** New user profile setup screen (after login).

**Steps:**
1. Avatar upload (camera/gallery picker)
2. Display name input
3. Auto-generated pair code display (6 chars, copyable)
4. Optional: Enter partner's code to pair immediately
5. "Skip" option (pair later from home screen)

---

#### 📄 `src/screens/home/HomeScreen.js`
**Kya hai:** Main home screen - app ka dashboard.

**Layout (top to bottom):**
1. Greeting + couple header (both avatars side by side)
2. Streak badge (animated fire counter)
3. Daily prompt card (today's drawing challenge)
4. 2x2 Quick Actions grid:
   - "Draw Together" (coral gradient) → ModeSelection
   - "Blind Draw" (teal gradient) → BlindDrawCanvas
   - "Create Wallpaper" (sunset gradient) → CreateWallpaper
   - "Gallery" (ocean gradient) → Gallery tab
5. Recent drawings horizontal carousel
6. Partner status bar (bottom - online/offline)
7. Pull-to-refresh

---

#### 📄 `src/screens/home/PairPartnerScreen.js`
**Kya hai:** Partner pairing screen - pair code share/enter.

**Layout:**
1. **Your Code Section:**
   - Large 6-char code display (spaced out, gradient background)
   - Copy button (clipboard pe copy)
   - Share button (via React Native Share)
   - "Share this code with your partner" instruction

2. **Enter Partner's Code Section:**
   - 6-digit code input (similar to OTP - individual boxes)
   - "Pair" submit button

3. **On Success:**
   - Confetti animation
   - Partner name + avatar reveal
   - "You're connected!" message
   - Auto-navigate to MainTabs after 2 seconds

---

#### 📄 `src/screens/draw/ModeSelectionScreen.js`
**Kya hai:** Drawing mode selection - 3 modes choose karo.

**3 Mode Cards:**

| Mode | Icon | Description | Gradient |
|------|------|-------------|----------|
| Collaborative | Two brushes | "Draw together on the same canvas in real-time" | Coral |
| Blind Draw | Eye with slash | "Draw your half without seeing your partner's" | Teal |
| Turn-Based | Clock | "Take turns drawing on the same canvas" | Purple |

**Also Shows:** Daily prompt banner at top (if available)

---

#### 📄 `src/screens/draw/CollaborativeCanvas.js`
**Kya hai:** **Main collaborative drawing screen** - real-time saath mein draw karo.

**Features:**
- Full-screen Skia canvas (DrawingCanvas component)
- ToolBar at bottom
- ColorPicker (expandable bottom sheet)
- BrushSettings (expandable panel)
- Real-time partner strokes visible (via useDrawingSync hook)
- Partner cursor indicator (CursorIndicator component)
- Undo/Redo buttons (top bar)
- "Done" button → capture canvas → save → navigate to DrawingComplete

**Real-time Sync Flow:**
```
User A draws → useDrawingSync.startDrawing() → RTDB write
             → useDrawingSync.addPoint() → 50ms batch → RTDB write
             → User B's useDrawingSync listener → partnerStrokes update
             → User B's DrawingCanvas re-renders with partner stroke
```

---

#### 📄 `src/screens/draw/BlindDrawCanvas.js`
**Kya hai:** Blind draw mode - bina partner ki drawing dekhe draw karo.

**Difference from Collaborative:**
- Partner ke strokes **DIKHAI NAHI** dete (hidden)
- Ek "I'm Done" button hai
- Done press karne pe Firestore mein blind session update
- Jab dono "Done" press karein → auto-navigate to BlindRevealScreen
- Waiting overlay with animated dots jab ek partner done ho aur doosra nahi

---

#### 📄 `src/screens/draw/BlindRevealScreen.js`
**Kya hai:** Blind draw reveal - dono ki drawings ek saath reveal!

**Animation Sequence:**
1. **Countdown:** 3... 2... 1... (large animated numbers)
2. **Curtain Pull:** Left/right gradient panels slide apart (like curtains opening)
3. **Reveal:** Dono drawings side-by-side ya merged display
4. **Celebration:** Confetti animation + sparkle effects

**Options:**
- Side-by-side view (dono drawings alag alag)
- Merged view (dono overlap/combine hoke ek)
- Toggle button to switch between views

**Actions:** Save to gallery, Create wallpaper, Share, Draw again

---

#### 📄 `src/screens/draw/DrawingCompleteScreen.js`
**Kya hai:** Drawing complete hone ke baad - preview + actions screen.

**Layout:**
1. Hero image (full-width drawing preview)
2. Metadata card (date, time, mode, who drew)
3. Emoji reactions row (send reaction to partner)
4. Caption input modal (add text description)
5. "Send to Partner" notification button
6. Action grid:
   - Save to Gallery
   - Make Wallpaper
   - Share (social media)
   - Download (save to phone)
   - Draw Again (new drawing)

---

#### 📄 `src/screens/wallpaper/WallpaperHomeScreen.js`
**Kya hai:** Wallpaper feature ka main screen.

**Layout:**
1. Active wallpaper phone mockup (top - current wallpaper preview)
2. Wallpaper grid (2 columns - all created wallpapers)
3. Each card: WallpaperCard component
4. FAB (floating action button) → CreateWallpaper screen
5. Empty state (no wallpapers yet - illustration + "Create First" button)

---

#### 📄 `src/screens/wallpaper/CreateWallpaperScreen.js`
**Kya hai:** Naya wallpaper create karne ka screen (sabse bada file - 1300+ lines).

**Tab System:**
| Tab | Purpose |
|-----|---------|
| Solid | Solid color background choose |
| Gradient | Gradient preset ya custom gradient |
| Photo | Camera/gallery se photo pick |
| Pattern | Pre-made patterns (dots, stripes, waves) |

**Drawing Layer:** Background ke upar transparent canvas - drawing tools available

**Template Overlays:** Pre-made text/shape templates (hearts, quotes, frames)

**Save Options (Bottom Sheet):**
- Save locally
- Set as wallpaper (home/lock/both)
- Send to partner

---

#### 📄 `src/screens/wallpaper/WallpaperOverlayScreen.js`
**Kya hai:** Partner ke existing wallpaper pe draw karne ka screen.

**Features:**
- Background: Partner ka current wallpaper (non-editable)
- Foreground: Transparent drawing canvas (only drawing layer)
- Drawing tools available (ToolBar, ColorPicker)
- Real-time sync via useWallpaperOverlay hook
- Save → overlay render hota hai partner ke wallpaper pe
- Info tooltip explaining how overlay works

---

#### 📄 `src/screens/wallpaper/WallpaperPreviewScreen.js`
**Kya hai:** Wallpaper apply karne se pehle realistic preview.

**Features:**
- Realistic phone mockup frame
- Toggle: Lock screen / Home screen preview
- Lock screen: Clock, date display with wallpaper behind
- Home screen: App icons grid with wallpaper behind
- Apply options bottom sheet:
  - Set as Home Screen
  - Set as Lock Screen
  - Set as Both
  - Send to Partner

---

#### 📄 `src/screens/wallpaper/ActiveWallpaperView.js`
**Kya hai:** Currently active wallpaper ka detailed view.

**Layout:**
1. Phone frame with current wallpaper
2. Info card (creation date, creator, overlay count)
3. Overlay history timeline (chronological list of overlays)
4. Action buttons:
   - Draw Overlay (add new overlay)
   - Change Wallpaper
   - Remove Wallpaper
   - Share

---

#### 📄 `src/screens/gallery/GalleryScreen.js`
**Kya hai:** Drawing gallery - sab saved drawings.

**Features:**
- Filter chips: All, Drawings, Wallpapers, Favorites
- 2-column masonry grid
- Each item: image thumbnail + date + mode badge
- Public badge (globe icon for public items)
- Pull-to-refresh
- Empty state with illustration
- Tap → GalleryDetailScreen

---

#### 📄 `src/screens/gallery/GalleryDetailScreen.js`
**Kya hai:** Single gallery item detailed view.

**Layout:**
1. Hero image (full-width, pinch-to-zoom)
2. Like button (heart, animated on tap)
3. Metadata card: Date, Time, Drawing Mode, Partner names
4. Tags/labels
5. Action grid:
   - Set as Wallpaper
   - Share
   - Download
   - Draw Again (same prompt)

---

#### 📄 `src/screens/gallery/PublicGalleryScreen.js`
**Kya hai:** Community public gallery - sab couples ki public drawings.

**Features:**
- Vertical feed layout
- Each item: Drawing image + couple avatars + couple name + like count
- Like button (heart)
- Pull-to-refresh
- Infinite scroll (paginated loading)

---

#### 📄 `src/screens/profile/ProfileScreen.js`
**Kya hai:** User + couple profile screen.

**Layout:**
1. Gradient header with couple info:
   - Both partner avatars (side by side)
   - Couple nickname (editable)
   - "Paired since" date
2. Animated stat cards (AnimatedCounter):
   - Total Drawings
   - Total Wallpapers
   - Current Streak
   - Days Together
3. Quick action buttons:
   - View Couple Stats
   - Settings
   - Share App

---

#### 📄 `src/screens/profile/CoupleStatsScreen.js`
**Kya hai:** Detailed couple statistics screen.

**Stats:**
1. Drawing stats (total, by mode, average per week)
2. Day-of-week bar chart (kaunse din zyada draw karte ho)
3. Favorite colors analysis (most used colors)
4. Milestone badges grid:
   - **Achieved:** Glowing gradient card with checkmark
   - **Unachieved:** Greyed out with lock icon
   - Milestones: First Drawing, 7-Day Streak, 30-Day Streak, 100 Drawings, etc.

---

#### 📄 `src/screens/profile/SettingsScreen.js`
**Kya hai:** App settings screen with grouped toggle cards.

**Settings Groups:**

| Group | Settings |
|-------|----------|
| **Account** | Edit profile, Change avatar, Update name |
| **Notifications** | 5 toggles: Enabled, Drawing complete, Daily prompt, Partner online, Streak |
| **Drawing** | Quality radio (low/medium/high), Auto-save, Stroke smoothing, Partner cursor |
| **Wallpaper** | Update frequency dropdown |
| **App** | Dark mode, Language, Haptic feedback, Sound effects |
| **Danger Zone** | Unpair from partner, Logout, Delete account (red buttons, confirmation dialogs) |

---

### 4.9 SRC/NAVIGATION (4 files)

---

#### 📄 `src/navigation/AppNavigator.js`
**Kya hai:** Root navigator - poore app ka navigation flow control.

**Auth State Based Navigation:**
```
NOT authenticated? → AuthNavigator (Splash → Login → OTP)
Authenticated but NO profile? → ProfileSetupScreen
Authenticated + Profile but NOT paired? → PairPartnerScreen
Authenticated + Profile + Paired? → MainTabNavigator + all other screens
```

**Features:**
- `auth().onAuthStateChanged()` listener
- Dark mode theme support
- `TransitionPresets.SlideFromRightIOS` for all screens
- Gesture disabled for canvas screens (drawing interfere na kare)

**Registered Screens (when paired):**
- MainTabs, ModeSelection, CollaborativeCanvas, BlindDrawCanvas, BlindReveal, DrawingComplete
- CreateWallpaper, WallpaperOverlay, WallpaperPreview, ActiveWallpaper
- GalleryDetail, PublicGallery
- CoupleStats, Settings, PairPartner

---

#### 📄 `src/navigation/AuthNavigator.js`
**Kya hai:** Authentication flow ka stack navigator.

**Stack:**
```
SplashScreen → OnboardingScreen → LoginScreen → OTPScreen → ProfileSetupScreen
```

---

#### 📄 `src/navigation/MainTabNavigator.js`
**Kya hai:** Main bottom tab bar navigator.

**5 Tabs:**

| Tab | Screen | Icon | Special |
|-----|--------|------|---------|
| Home | HomeScreen | Home icon | - |
| Gallery | GalleryScreen | Grid icon | - |
| Draw | ModeSelectionScreen | Brush icon | **Elevated FAB-style** (bigger, gradient, raised) |
| Wallpaper | WallpaperHomeScreen | Image icon | - |
| Profile | ProfileScreen | User icon | - |

**Draw Tab Special:** Center tab elevated like a floating action button - bigger circle, coral gradient background, raised above other tabs

---

#### 📄 `src/navigation/DrawNavigator.js`
**Kya hai:** Drawing flow ka stack navigator.

**Stack:**
```
ModeSelectionScreen → CollaborativeCanvas/BlindDrawCanvas → BlindRevealScreen → DrawingCompleteScreen
```

---

### 4.10 FUNCTIONS/ (7 files - Cloud Functions)

---

#### 📄 `functions/package.json`
**Kya hai:** Cloud Functions ki dependencies.

**Dependencies:** `firebase-admin`, `firebase-functions`

**Ye alag se install hoti hain:** `cd functions && npm install`

---

#### 📄 `functions/src/index.js`
**Kya hai:** Cloud Functions ka entry point - sab functions export karta hai.

**Exports:**
```javascript
exports.generateDailyPrompt = ...  // Scheduled function
exports.onPairCodeEntered = ...    // Callable function
exports.pushWallpaperToPartner = ...// Callable function
exports.mergeBlindDrawings = ...   // Firestore trigger
exports.updateStreak = ...         // Scheduled function
```

---

#### 📄 `functions/src/dailyPrompt.js`
**Kya hai:** Daily drawing prompt generator.

**Trigger:** Scheduled - every day at **00:00 UTC** (midnight)

**Kya karta hai:**
1. 30 curated prompts ki list se ek pick karta hai (date-based rotation)
2. Firestore `dailyPrompts/{date}` document create karta hai
3. FCM topic notification bhejta hai (`daily_prompts` topic)

**Prompt Structure:**
```json
{
  "text": "Draw your dream vacation spot together",
  "category": "Travel",
  "difficulty": 2,
  "emoji": "✈️",
  "createdAt": "server timestamp"
}
```

---

#### 📄 `functions/src/pairing.js`
**Kya hai:** **Partner pairing Cloud Function** - do users ko connect karta hai.

**Trigger:** Callable (client se `functions().httpsCallable('onPairCodeEntered')` se call)

**Flow:**
1. Authentication check (user logged in hai?)
2. Pair code validation (6 chars, uppercase)
3. Firestore query: `users` collection mein `pairCode == code` find
4. Validations:
   - Khud se pair nahi kar sakte
   - Partner already paired nahi hona chahiye
   - Khud bhi paired nahi hona chahiye
5. **Couple ID generate:** `[userId1, userId2].sort().join('_')` (deterministic)
6. **Batch write (atomic):**
   - `couples/{coupleId}` document CREATE
   - `users/{myId}` UPDATE (partnerId, coupleId)
   - `users/{partnerId}` UPDATE (partnerId, coupleId)
7. FCM notification partner ko: "You're now connected! 🎨"

**Return:** `{ success: true, coupleId, partnerId, partnerName, partnerAvatar }`

---

#### 📄 `functions/src/wallpaperPush.js`
**Kya hai:** Partner ko wallpaper push karne ka function.

**Trigger:** Callable

**Kya karta hai:**
1. Wallpaper data validate
2. Partner ka `currentWallpaper` field update in Firestore
3. High-priority FCM notification with image preview

---

#### 📄 `functions/src/mergeDrawings.js`
**Kya hai:** Blind draw mode mein dono halves merge karne ka function.

**Trigger:** Firestore trigger - `drawings/{drawingId}` update hone pe

**Logic:**
1. Check if drawing mode is `blind`
2. Check if both partners have marked `done: true`
3. If yes → merge both image halves into one
4. Update drawing document with merged image URL
5. Notify both partners: "Your blind drawing is ready to reveal!"

---

#### 📄 `functions/src/streakManager.js`
**Kya hai:** Daily streak calculator.

**Trigger:** Scheduled - every day at **23:59 UTC**

**Logic:**
1. Sab couples fetch (with active streaks)
2. Har couple ke liye check:
   - Aaj drawing ki? → streak++ → update Firestore
   - Aaj drawing NAHI ki? → streak = 0 → reset
3. Milestone check (7, 30, 50, 100 days)
4. Milestone pe FCM celebration notification
5. Streak break pe warning notification

---

### 4.11 ANDROID/ NATIVE (3 files)

---

#### 📄 `android/.../WallpaperModule.kt`
**Kya hai:** Android native Kotlin module - phone ka wallpaper programmatically set karna.

**Kyun native code chahiye:** React Native se directly Android ka `WallpaperManager` API access nahi kar sakte. Native module banana padta hai jo React Native ke JavaScript bridge se connect hota hai.

**Functions (React Native se callable):**

| Function | Purpose |
|----------|---------|
| `setWallpaper(filePath)` | Local file se wallpaper set (home screen) |
| `setWallpaperFromUrl(imageUrl)` | URL se download → wallpaper set |
| `isSupported()` | Wallpaper API supported hai? (always true for Android) |
| `isLockScreenSupported()` | Lock screen wallpaper supported? (Android 7+) |

**Supports:**
- Home screen wallpaper
- Lock screen wallpaper (Android N / API 24+)
- Both simultaneously

**Tech:** Kotlin coroutines for async operations, `WallpaperManager` API

---

#### 📄 `android/.../WallpaperPackage.kt`
**Kya hai:** React Native bridge registration file.

**Kya karta hai:** `WallpaperModule` ko React Native ke native module registry mein register karta hai. Iske bina JavaScript se Kotlin code call nahi kar sakte.

**How it connects:** `MainApplication.java/kt` mein `packages.add(WallpaperPackage())` add karna padta hai

---

#### 📄 `android/.../WallpaperUpdateService.kt`
**Kya hai:** Background foreground service - live wallpaper overlay updates.

**Kya karta hai:**
1. Foreground service start hota hai (notification bar mein dikhta hai)
2. Firebase RTDB `wallpaperOverlay/{coupleId}` pe listener lagata hai
3. Jab partner overlay draw kare → data receive
4. Base wallpaper bitmap load
5. Overlay strokes ko Canvas/Paint API se bitmap pe render
6. `WallpaperManager` se updated wallpaper set
7. Real-time mein wallpaper update hota rehta hai!

**Android Requirements:**
- `FOREGROUND_SERVICE` permission
- `SET_WALLPAPER` permission
- Notification channel for foreground service
- Battery optimization exemption recommended

---

## 5. FIREBASE COMPLETE SETUP GUIDE

Ye section step-by-step guide hai Firebase project setup karne ka. Har ek step carefully follow karo.

### Step 1: Firebase Console Pe Project Create Karo

1. Browser mein jaao: **https://console.firebase.google.com/**
2. Google account se sign in karo
3. **"Create a project"** button click karo
4. Project name daalo: **DrawTogether**
5. Google Analytics enable karo (recommended) → Continue
6. Analytics account select karo ya naya banao → **"Create Project"**
7. Project ready hone ka wait karo (30 seconds) → **"Continue"**

### Step 2: Android App Register Karo

1. Firebase Console mein project open karo
2. Main page pe **Android icon** (robot) click karo ya **"Add app"** → **Android**
3. Ye fields fill karo:

| Field | Value |
|-------|-------|
| Android package name | `com.drawtogether` |
| App nickname | `Draw Together` |
| Debug signing certificate SHA-1 | (neeche dekho kaise nikalna hai) |

4. **"Register app"** click karo

**SHA-1 Certificate kaise nikaalein:**
```bash
# Windows (Android Studio installed hona chahiye):
cd android
./gradlew signingReport

# Ya manually:
keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
```

Output mein se `SHA1:` wali line copy karo (e.g., `AA:BB:CC:DD:...`)

### Step 3: google-services.json Download Karo

1. Register app ke baad **"Download google-services.json"** button aayega
2. Download karo
3. File ko **`DrawTogether/android/app/`** folder mein daalo
4. **"Next"** click karte jaao (Firebase SDK add karne ki zaroorat nahi - already package.json mein hai)

```
DrawTogether/
├── android/
│   ├── app/
│   │   ├── google-services.json    ← YAHAN DAALO
│   │   ├── build.gradle
│   │   └── src/
│   └── build.gradle
```

### Step 4: iOS Setup (Optional - agar iOS build banana hai)

1. Firebase Console → Project Settings → **"Add app"** → **iOS**
2. Bundle ID: `com.drawtogether`
3. **"Register app"**
4. **"Download GoogleService-Info.plist"**
5. File ko **`DrawTogether/ios/DrawTogether/`** mein daalo
6. Xcode mein project open karke file add karo

### Step 5: Authentication Enable Karo

1. Firebase Console → Left sidebar → **"Authentication"**
2. **"Get started"** click karo
3. **"Sign-in method"** tab pe jaao

**Phone Authentication Enable:**
1. **"Phone"** click karo
2. Toggle **"Enable"** ON karo
3. **"Save"** click karo

**Google Sign-In Enable:**
1. **"Google"** click karo
2. Toggle **"Enable"** ON karo
3. **Project support email** select karo (apna email)
4. **"Save"** click karo

**Testing ke liye Phone Numbers Add (Optional):**
1. Phone sign-in settings mein scroll down
2. **"Phone numbers for testing"** section
3. Add: `+91 1234567890` → OTP: `123456`
4. Ye testing mein real SMS nahi bhejega

### Step 6: Cloud Firestore Create Karo

1. Firebase Console → Left sidebar → **"Firestore Database"**
2. **"Create database"** click karo
3. **"Start in test mode"** select karo (baad mein rules deploy karenge)
4. Location select karo:
   - India ke liye: **`asia-south1` (Mumbai)**
   - US ke liye: **`us-central1`**
5. **"Enable"** click karo

**Firestore Collections Create (Automatic honge app se, but reference ke liye):**

| Collection | Purpose | Key Fields |
|-----------|---------|------------|
| `users` | User profiles | uid, displayName, avatar, pairCode, partnerId, coupleId, fcmToken |
| `couples` | Couple data | partner1Id, partner2Id, streak, totalDrawings, createdAt |
| `drawings` | Drawings | coupleId, imageUrl, mode, createdBy, isPublic, createdAt |
| `wallpapers` | Wallpapers | coupleId, baseImage, overlays, createdAt |
| `dailyPrompts` | Daily prompts | text, category, difficulty, emoji, createdAt |
| `gallery` | Gallery items | coupleId, imageUrl, isPublic, likes, tags |

### Step 7: Realtime Database Create Karo

1. Firebase Console → Left sidebar → **"Realtime Database"**
2. **"Create Database"** click karo
3. Location select karo (same region as Firestore)
4. **"Start in test mode"** select karo
5. **"Enable"** click karo

**Database URL note karo** - kuch aisa hoga:
```
https://drawtogether-xxxxx-default-rtdb.firebaseio.com/
```

**Realtime Database Structure (automatic banega):**
```json
{
  "liveCanvas": {
    "{coupleId}": {
      "{userId}": {
        "currentStroke": { "points": [], "color": "#000", "width": 5 },
        "strokes": { "{strokeId}": { "points": [], "color": "#000" } },
        "isDrawing": false
      }
    }
  },
  "wallpaperOverlay": {
    "{coupleId}": { "strokes": [], "updatedBy": "", "updatedAt": 0 }
  },
  "presence": {
    "{userId}": { "online": true, "lastSeen": 1709123456789 }
  }
}
```

### Step 8: Cloud Storage Enable Karo

1. Firebase Console → Left sidebar → **"Storage"**
2. **"Get started"** click karo
3. **"Start in test mode"** → **"Next"**
4. Location select karo (same region) → **"Done"**

**Storage Folders (automatic banenge):**
```
gs://drawtogether-xxxxx.appspot.com/
├── avatars/{userId}/profile.jpg
├── drawings/{coupleId}/drawing_1709123456.png
├── wallpapers/{coupleId}/wallpaper_1709123456.png
├── wallpaper_overlays/{coupleId}/overlay_1709123456.png
└── gallery/{coupleId}/gallery_1709123456.png
```

### Step 9: Cloud Functions Deploy Karo

**Prerequisites:**
```bash
# Firebase CLI install karo (agar nahi hai)
npm install -g firebase-tools

# Firebase login karo
firebase login

# Project link karo
cd DrawTogether
firebase init
# Select: Functions, Firestore, Database, Storage
# Select existing project: DrawTogether
# Sab default options accept karo
```

**Functions Deploy:**
```bash
# Functions dependencies install karo
cd functions
npm install

# Deploy sab kuch
cd ..
firebase deploy
```

**Ya individual deploy:**
```bash
# Sirf functions deploy
firebase deploy --only functions

# Sirf rules deploy
firebase deploy --only firestore:rules,database,storage

# Sirf indexes deploy
firebase deploy --only firestore:indexes

# Ek specific function deploy
firebase deploy --only functions:generateDailyPrompt
```

**Deploy ke baad verify:**
1. Firebase Console → **"Functions"** tab
2. 5 functions dikhne chahiye:
   - `generateDailyPrompt` (Scheduled)
   - `onPairCodeEntered` (Callable)
   - `pushWallpaperToPartner` (Callable)
   - `mergeBlindDrawings` (Firestore trigger)
   - `updateStreak` (Scheduled)

### Step 10: FCM (Push Notifications) Setup

**Android ke liye:**
- `google-services.json` already daala hai toh FCM auto-configured hai
- Koi extra setup nahi chahiye

**Notification Channels (Android 8+):**
App automatically ye channels create karta hai:
- `drawing_notifications` - Drawing related
- `social_notifications` - Pairing, partner activity
- `daily_prompt` - Daily prompts
- `wallpaper_notifications` - Wallpaper updates

**Testing Notification:**
Firebase Console → **"Messaging"** → **"Create your first campaign"** → **"Firebase Notification messages"**
- Title: "Test"
- Text: "Hello from Draw Together!"
- Target: App → `com.drawtogether`
- **"Review"** → **"Publish"**

### Step 11: Security Rules Deploy Karo

```bash
# Project root mein jaao
cd DrawTogether

# Sab rules deploy at once
firebase deploy --only firestore:rules,database,storage

# Individual deploy
firebase deploy --only firestore:rules      # Firestore rules
firebase deploy --only database             # Realtime DB rules
firebase deploy --only storage              # Storage rules
firebase deploy --only firestore:indexes    # Firestore indexes
```

**Verify Rules:**
- Firebase Console → Firestore → **"Rules"** tab → Rules dikhne chahiye
- Firebase Console → Realtime Database → **"Rules"** tab → Rules dikhne chahiye
- Firebase Console → Storage → **"Rules"** tab → Rules dikhne chahiye

### Step 12: Google Sign-In Extra Setup

**Android ke liye Web Client ID chahiye:**
1. Google Cloud Console jaao: **https://console.cloud.google.com/**
2. Project select karo (same as Firebase project)
3. **"APIs & Services"** → **"Credentials"**
4. **"OAuth 2.0 Client IDs"** mein se **"Web client"** wala ID copy karo
5. Ye ID `authService.js` mein `configureGoogleSignIn()` mein use hota hai

```javascript
GoogleSignin.configure({
  webClientId: 'YOUR_WEB_CLIENT_ID_HERE.apps.googleusercontent.com',
});
```

---

## 6. DONO APPS KAISE LINK HONGI - PARTNER LINKING

### IMPORTANT: Ek Hi App Hai!

> **Koi do alag apps NAHI hain.** Ek hi "Draw Together" APK hai. Dono partners SAME app download karte hain. App ke andar pairing system se connect hote hain.

### Complete Pairing Flow

```
┌─────────────────────────────────────────────────────┐
│                  PARTNER A (Phone 1)                 │
│                                                      │
│  1. App download karo (Draw Together)                │
│  2. Phone number se login karo                       │
│  3. Profile setup karo (name, avatar)                │
│  4. Unique pair code generate hota hai: "XK7M3P"     │
│  5. Ye code Partner B ko share karo                  │
│     (WhatsApp, SMS, verbally, etc.)                  │
│  6. Wait karo...                                     │
│  7. Notification aayega: "You're now connected! 🎨"  │
│  8. Home screen open hoga with partner's info        │
└─────────────────────────────────────────────────────┘
                        │
                   Code Share
                   "XK7M3P"
                        │
                        ▼
┌─────────────────────────────────────────────────────┐
│                  PARTNER B (Phone 2)                 │
│                                                      │
│  1. SAME app download karo (Draw Together)           │
│  2. Phone number se login karo                       │
│  3. Profile setup karo (name, avatar)                │
│  4. Partner A ka code enter karo: "XK7M3P"           │
│  5. "Pair" button press karo                         │
│  6. Cloud Function trigger hota hai                  │
│  7. Confetti animation! "You're connected!"          │
│  8. Home screen open hoga with partner's info        │
└─────────────────────────────────────────────────────┘
```

### Backend Pairing Process (Cloud Function)

Jab Partner B code enter karke "Pair" press karta hai:

```
Step 1: Client → Cloud Function call
        functions().httpsCallable('onPairCodeEntered')({ pairCode: 'XK7M3P' })

Step 2: Cloud Function validates:
        ✓ User authenticated hai?
        ✓ Code 6 characters ka hai?
        ✓ Code se user milta hai? (Firestore query)
        ✓ Khud se pair toh nahi kar raha?
        ✓ Partner already paired toh nahi?
        ✓ Khud already paired toh nahi?

Step 3: Couple ID generate (DETERMINISTIC):
        coupleId = [userIdA, userIdB].sort().join('_')

        Example:
        User A ID: "abc123"
        User B ID: "xyz789"
        Sorted: ["abc123", "xyz789"]
        coupleId = "abc123_xyz789"

        NOTE: Chahe A pair kare ya B pair kare,
        coupleId HAMESHA same aayega!

Step 4: Batch Write (ATOMIC - sab ya kuch nahi):
        ┌─────────────────────────────────────┐
        │ CREATE couples/abc123_xyz789        │
        │   partner1Id: "abc123"              │
        │   partner2Id: "xyz789"              │
        │   streak: 0                         │
        │   totalDrawings: 0                  │
        │   createdAt: SERVER_TIMESTAMP       │
        ├─────────────────────────────────────┤
        │ UPDATE users/abc123                 │
        │   partnerId: "xyz789"               │
        │   coupleId: "abc123_xyz789"         │
        ├─────────────────────────────────────┤
        │ UPDATE users/xyz789                 │
        │   partnerId: "abc123"               │
        │   coupleId: "abc123_xyz789"         │
        └─────────────────────────────────────┘

Step 5: FCM Push Notification → Partner A ka device
        "You're now connected! 🎨"
        "Partner B has paired with you. Start drawing together!"

Step 6: Return success → Client updates Redux → Navigate to Home
```

### Real-time Drawing Sync Architecture

Jab dono partners saath mein draw karte hain:

```
Phone A (Drawing)                    Firebase RTDB                    Phone B (Viewing)
─────────────────                    ────────────                    ─────────────────

User touches screen
       │
       ▼
startDrawing(point, {color, width})
       │
       ▼
RTDB Write:                     liveCanvas/
liveCanvas/{coupleId}/             {coupleId}/
  {userA}/                           {userA}/
    currentStroke: {                    currentStroke ──────────► value listener fires
      id: "abc_1709...",                                               │
      color: "#FF6B6B",                                                ▼
      width: 5,                                              setPartnerCurrentStroke()
      points: [{x,y}]                                         Canvas re-renders
    }                                                         Partner's stroke visible!
    isDrawing: true                    isDrawing ──────────► setIsPartnerDrawing(true)
       │                                                      Cursor indicator shows
       │
User drags finger (every touch move)
       │
       ▼
addPoint({x, y})
       │
       ▼
Points buffer locally (RAM)
       │
Every 50ms (batch timer)
       │
       ▼
flushPendingPoints()
       │
       ▼
RTDB Transaction:               currentStroke/
  currentStroke/points             points: [..., newPoints] ──► value listener fires
  MERGE new points                                                     │
                                                                       ▼
                                                              Canvas re-renders
                                                              Stroke extends smoothly!

User lifts finger
       │
       ▼
endStroke()
       │
       ▼
RTDB Atomic Update:
  strokes/{strokeId}: {         strokes/
    ...completedStroke            {strokeId} ────────────────► child_added listener
  }                                                                    │
  currentStroke: null           currentStroke: null ─────────► value listener
  isDrawing: false              isDrawing: false ───────────► cursor hides
                                                                       │
                                                                       ▼
                                                              addPartnerStroke()
                                                              Permanent stroke added!
```

### Presence System (Online/Offline Detection)

```
App Opens (foreground)
       │
       ▼
setupPresence(userId)
       │
       ├── RTDB Write: presence/{userId} = { online: true, lastSeen: TIMESTAMP }
       │
       └── RTDB onDisconnect() SET:
           presence/{userId} = { online: false, lastSeen: TIMESTAMP }
           (Firebase SERVER pe register hota hai - guaranteed execute)
       │
       │
Partner's phone listens:
       │
       └── listenToPresence(partnerId) → callback({ online: true/false, lastSeen })
                                               │
                                               ▼
                                        "Online" ya "Last seen 5 min ago" display

SCENARIOS:
─────────
1. User normally closes app:
   → AppState listener detects 'background'
   → Manually set offline

2. User's internet drops suddenly:
   → onDisconnect() triggers on Firebase server
   → Auto-set offline (SERVER-SIDE GUARANTEED!)

3. Phone battery dies:
   → Same as #2 - onDisconnect() handles it

4. User force-kills app:
   → Same as #2 - Firebase server handles cleanup
```

### Push Notification Flow

```
Event                      → Cloud Function/Client    → FCM Message              → Partner's Phone
──────                       ────────────────────       ───────────               ─────────────────
Partner pairs              → pairing.js               → "You're connected! 🎨"   → Social notification
Drawing complete           → Client direct send       → "New drawing from X!"    → Drawing notification
Wallpaper sent             → wallpaperPush.js         → "X sent you a wallpaper" → Wallpaper notification
Daily prompt               → dailyPrompt.js           → "Today's prompt: ..."    → Prompt notification
Streak milestone           → streakManager.js         → "7-day streak! 🔥"      → Social notification
Streak about to break      → streakManager.js         → "Draw today to keep!"    → Social notification
Blind draw ready           → mergeDrawings.js         → "Reveal your drawing!"   → Drawing notification
```

### Wallpaper Sharing Flow

```
Partner A creates wallpaper
       │
       ▼
"Send to Partner" button press
       │
       ▼
Cloud Function: pushWallpaperToPartner({
  wallpaperId, imageUrl, coupleId
})
       │
       ▼
Server-side:
  1. Update Partner B's Firestore: users/{B}/currentWallpaper = imageUrl
  2. Send high-priority FCM to Partner B
       │
       ▼
Partner B's phone receives notification
       │
       ├── App OPEN hai: OverlayNotification slide-down banner
       │                  "X sent you a new wallpaper! [View]"
       │
       └── App CLOSED hai: System notification
                           Tap → app opens → WallpaperPreview screen
       │
       ▼
Partner B taps "Set as Wallpaper"
       │
       ▼
WallpaperModule.setWallpaper(imagePath)
       │
       ▼
Android WallpaperManager API → Phone wallpaper changes!
```

---

## 7. APK BUILD KARNA

### Pre-requisites

```bash
# Verify installations
node --version      # v18+ chahiye
java --version      # JDK 17 chahiye
npx react-native --version  # Should work

# Android SDK check
echo $ANDROID_HOME  # Path set hona chahiye
```

### Method 1: Debug APK (Testing ke liye)

```bash
# Step 1: Project folder mein jaao
cd DrawTogether

# Step 2: Dependencies install karo (pehli baar)
npm install

# Step 3: Metro bundler start karo (ek terminal mein)
npx react-native start

# Step 4: Doosre terminal mein Android build karo
npx react-native run-android
```

Debug APK location:
```
DrawTogether/android/app/build/outputs/apk/debug/app-debug.apk
```

**Debug APK ke limitations:**
- Sirf testing ke liye
- Metro bundler chalna chahiye
- Play Store pe upload NAHI kar sakte
- Performance thodi slow hoti hai

### Method 2: Release APK (Distribution ke liye)

**Step 1: Signing Key Generate Karo (sirf ek baar)**
```bash
cd android/app

keytool -genkeypair -v -storetype PKCS12 -keystore drawtogether-release.keystore -alias drawtogether -keyalg RSA -keysize 2048 -validity 10000
```

Ye details fill karo:
- **Keystore password:** (kuch strong password - YAAD RAKHNA!)
- **Key password:** (same ya different password)
- **First and Last name:** Your Name
- **Organization:** Your Org
- **City, State, Country:** Your location

**Step 2: `gradle.properties` mein credentials add karo**

File: `android/gradle.properties`
```properties
MYAPP_UPLOAD_STORE_FILE=drawtogether-release.keystore
MYAPP_UPLOAD_KEY_ALIAS=drawtogether
MYAPP_UPLOAD_STORE_PASSWORD=your_keystore_password
MYAPP_UPLOAD_KEY_PASSWORD=your_key_password
```

**Step 3: `android/app/build.gradle` mein signing config add karo**

```gradle
android {
    ...
    signingConfigs {
        release {
            storeFile file(MYAPP_UPLOAD_STORE_FILE)
            storePassword MYAPP_UPLOAD_STORE_PASSWORD
            keyAlias MYAPP_UPLOAD_KEY_ALIAS
            keyPassword MYAPP_UPLOAD_KEY_PASSWORD
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

**Step 4: Release APK Build Karo**
```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

Release APK location:
```
DrawTogether/android/app/build/outputs/apk/release/app-release.apk
```

### Method 3: AAB for Google Play Store

```bash
cd android
./gradlew clean
./gradlew bundleRelease
```

AAB location:
```
DrawTogether/android/app/build/outputs/bundle/release/app-release.aab
```

**AAB vs APK:**
| | APK | AAB |
|---|-----|-----|
| Google Play Store | NAHI accept karta (2024+) | REQUIRED hai |
| Direct install | Haan | Nahi (Play Store convert karta hai) |
| Size | Bada | Play Store optimize karta hai |
| Use case | Testing, direct share | Play Store upload |

### Build Summary Table

| Command | Output | Use Case | Location |
|---------|--------|----------|----------|
| `npx react-native run-android` | Debug APK | Testing on connected device | auto-install on phone |
| `./gradlew assembleDebug` | Debug APK file | Testing, share with testers | `android/app/build/outputs/apk/debug/` |
| `./gradlew assembleRelease` | Release APK | Direct distribution, share | `android/app/build/outputs/apk/release/` |
| `./gradlew bundleRelease` | AAB Bundle | **Google Play Store upload** | `android/app/build/outputs/bundle/release/` |

### Dono Partners Ko APK Kaise Dein?

1. **Testing Phase:** Release APK build karo → WhatsApp/Telegram se share karo → dono phones pe install
2. **Production:** AAB build karo → Google Play Store pe upload → dono partners Play Store se download

**YAAD RAKHNA: Ek hi APK/AAB hai. Dono partners SAME app install karte hain!**

---

## 8. FONTS & ASSETS SETUP

### Fonts Download & Install

**Step 1: Google Fonts se download karo:**
- **Poppins**: https://fonts.google.com/specimen/Poppins
  - Download: Bold, SemiBold, Medium
- **Inter**: https://fonts.google.com/specimen/Inter
  - Download: Regular, Medium, SemiBold, Bold
- **Quicksand**: https://fonts.google.com/specimen/Quicksand
  - Download: Regular, Medium, Bold

**Step 2: Font files ko project mein daalo:**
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

**Step 3: Fonts link karo (Android/iOS mein copy):**
```bash
npx react-native-asset
```

Ye command fonts ko automatically copy karega:
- Android: `android/app/src/main/assets/fonts/`
- iOS: Xcode project mein

### Assets Folders

```
DrawTogether/src/assets/
├── fonts/          ← Font TTF files (upar wale)
├── images/         ← App images (logo, illustrations, icons)
├── lottie/         ← Lottie animation JSON files
└── stickers/       ← Sticker PNG images
```

**Lottie Animations (optional - enhanced UX):**
- lottiefiles.com se free animations download kar sakte ho
- Confetti, heart, loading, success animations
- `.json` format mein download karke `src/assets/lottie/` mein daalo

---

## 9. ENVIRONMENT SETUP

### Windows Setup

```bash
# 1. Node.js install karo (v18+)
# Download: https://nodejs.org/
node --version  # verify: v18.x.x+

# 2. JDK 17 install karo
# Download: https://adoptium.net/ (Temurin JDK 17)
java --version  # verify: openjdk 17.x.x

# 3. Android Studio install karo
# Download: https://developer.android.com/studio
# Install karte waqt select karo:
#   ✓ Android SDK
#   ✓ Android SDK Platform
#   ✓ Android Virtual Device
#   ✓ Performance (Intel HAXM ya Hyper-V)

# 4. Android SDK setup (Android Studio → Settings → SDK Manager)
# Install karo:
#   ✓ Android 14 (API 34) - SDK Platform
#   ✓ Android SDK Build-Tools 34
#   ✓ Android SDK Command-line Tools
#   ✓ Android Emulator
#   ✓ Android SDK Platform-Tools

# 5. Environment Variables set karo
# System Environment Variables mein add karo:
#   ANDROID_HOME = C:\Users\<username>\AppData\Local\Android\Sdk
#   JAVA_HOME = C:\Program Files\Eclipse Adoptium\jdk-17.x.x
#
# Path mein add karo:
#   %ANDROID_HOME%\platform-tools
#   %ANDROID_HOME%\tools
#   %ANDROID_HOME%\tools\bin

# 6. React Native CLI (global install NOT needed)
# npx automatically use karta hai

# 7. Firebase CLI install karo
npm install -g firebase-tools
firebase --version  # verify

# 8. Project setup
cd DrawTogether
npm install
```

### Mac Setup

```bash
# 1. Homebrew install karo (agar nahi hai)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# 2. Node.js
brew install node@18

# 3. Watchman (React Native ke liye recommended)
brew install watchman

# 4. JDK
brew install --cask temurin@17

# 5. Android Studio
brew install --cask android-studio
# SDK Manager se API 34 install karo

# 6. iOS ke liye (Mac only)
# Xcode install karo App Store se
# CocoaPods install karo:
sudo gem install cocoapods

# 7. Project setup
cd DrawTogether
npm install

# iOS pods install:
cd ios && pod install && cd ..
```

---

## 10. TROUBLESHOOTING

### Common Errors & Solutions

---

#### Error: `Could not determine the dependencies of task ':app:compileDebugJavaWithJavac'`
**Reason:** JDK version mismatch
**Fix:**
```bash
java --version  # Check - should be 17
# Agar 17 nahi hai toh JAVA_HOME update karo
```

---

#### Error: `SDK location not found`
**Reason:** ANDROID_HOME set nahi hai
**Fix:**
```bash
# Windows:
set ANDROID_HOME=C:\Users\<user>\AppData\Local\Android\Sdk

# Mac/Linux:
export ANDROID_HOME=$HOME/Library/Android/sdk
```

---

#### Error: `Execution failed for task ':app:installDebug'`
**Reason:** Phone connected nahi ya USB debugging off
**Fix:**
1. Phone mein **Developer Options** enable karo (Build Number 7 baar tap)
2. **USB Debugging** ON karo
3. USB cable se connect karo
4. `adb devices` check karo - device dikhna chahiye

---

#### Error: `Unable to resolve module` (any import error)
**Reason:** Dependencies install nahi hui
**Fix:**
```bash
rm -rf node_modules
rm package-lock.json
npm install

# Android clean:
cd android && ./gradlew clean && cd ..
```

---

#### Error: `Firebase App not initialized`
**Reason:** `google-services.json` missing ya galat jagah hai
**Fix:**
- Verify: `android/app/google-services.json` exists
- Firebase Console se fresh download karo
- Package name match karna chahiye: `com.drawtogether`

---

#### Error: `Reanimated plugin not found`
**Reason:** Babel config mein plugin nahi hai
**Fix:** `babel.config.js` check karo:
```javascript
module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: ['react-native-reanimated/plugin'], // MUST be last
};
```
Then:
```bash
npx react-native start --reset-cache
```

---

#### Error: `Phone number auth error`
**Reason:** SHA-1 certificate Firebase mein add nahi ki
**Fix:**
1. `cd android && ./gradlew signingReport`
2. SHA1 copy karo
3. Firebase Console → Project Settings → Android app → **Add fingerprint** → SHA-1 paste
4. `google-services.json` re-download karo

---

#### Error: `Google Sign-In error code 10`
**Reason:** SHA-1 certificate missing ya Web Client ID galat
**Fix:**
1. Firebase Console mein SHA-1 add karo (debug + release dono)
2. Google Cloud Console → Credentials → Web Client ID copy karo
3. `authService.js` mein `webClientId` update karo

---

#### Error: `Skia canvas not rendering`
**Reason:** @shopify/react-native-skia native build issue
**Fix:**
```bash
cd android && ./gradlew clean && cd ..
npx react-native run-android
```

---

#### Error: Cloud Functions deploy fail
**Reason:** Node version ya billing issue
**Fix:**
```bash
# Functions folder mein Node 18 use karo
cd functions
node --version  # Should be 18+

# Firebase Blaze plan zaroori hai (Cloud Functions ke liye)
# Firebase Console → Upgrade to Blaze (pay-as-you-go)
# Free tier mein enough quota hai normal use ke liye
```

---

#### Performance Tips:
1. **Drawing laggy hai?** → Settings mein Drawing Quality "medium" karo
2. **App slow start?** → Release build use karo, debug build slow hoti hai
3. **Memory issue?** → Gallery mein images lazy load hoti hain, ok hai
4. **Firebase quota exceeded?** → Blaze plan mein upgrade karo (free tier limits)

---

## QUICK REFERENCE CARD

```
┌───────────────────────────────────────────────────────┐
│              DRAW TOGETHER - Quick Reference            │
├───────────────────────────────────────────────────────┤
│                                                        │
│  START:     cd DrawTogether && npm install              │
│  RUN:       npx react-native run-android               │
│  BUILD:     cd android && ./gradlew assembleRelease     │
│  STORE:     cd android && ./gradlew bundleRelease       │
│  DEPLOY:    firebase deploy                             │
│  FONTS:     npx react-native-asset                      │
│                                                        │
│  APK:       android/app/build/outputs/apk/release/     │
│  AAB:       android/app/build/outputs/bundle/release/  │
│                                                        │
│  FIREBASE:  console.firebase.google.com                │
│  GOOGLE:    console.cloud.google.com                   │
│                                                        │
│  Total Files: 90                                       │
│  Total Screens: 20                                     │
│  Total Components: 15                                  │
│  Cloud Functions: 5                                    │
│  Firebase Services: 6                                  │
│                                                        │
│  Color: #FF6B6B (Coral) #4ECDC4 (Teal) #FFE66D (Gold)│
│  Fonts: Poppins / Inter / Quicksand                    │
│                                                        │
└───────────────────────────────────────────────────────┘
```

---

*Documentation generated for Draw Together App - 90 files, 4 folders, complete React Native + Firebase project.*
