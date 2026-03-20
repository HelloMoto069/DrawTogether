import React, { useState, useCallback, useRef, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Modal,
  StatusBar,
  Alert,
  Platform,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeIn,
  SlideInUp,
  SlideInDown,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSelector, useDispatch } from 'react-redux';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import {
  createWallpaper,
  selectIsCreatingWallpaper,
} from '../../store/slices/wallpaperSlice';
import { selectUser, selectUserProfile, updateUserProfile } from '../../store/slices/authSlice';
import { setWallpaper } from '../../services/wallpaperService';
import { selectCoupleData, selectPartnerProfile, fetchCoupleData } from '../../store/slices/coupleSlice';
import ViewShot, { captureRef } from 'react-native-view-shot';
import DrawingCanvas from '../../components/canvas/DrawingCanvas';
import ToolBar from '../../components/canvas/ToolBar';
import ColorPicker from '../../components/canvas/ColorPicker';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import { COLORS, FONTS, SIZES, SPACING, RADIUS, SHADOWS, SCREEN } from '../../theme';
import { GRADIENT_PRESETS, BACKGROUND_TYPES } from '../../utils/constants';

const CANVAS_WIDTH = SCREEN.width;
const CANVAS_HEIGHT = SCREEN.height * 0.55;

const SOLID_COLORS = [
  '#FFFFFF', '#000000', '#FF6B6B', '#FD79A8', '#E84393',
  '#6C5CE7', '#A29BFE', '#0984E3', '#74B9FF', '#00CEC9',
  '#4ECDC4', '#00B894', '#2ED573', '#FFEAA7', '#FFE66D',
  '#FF9F43', '#E17055', '#DFE6E9', '#B2BEC3', '#636E72',
];

const PATTERN_TYPES = [
  { id: 'hearts', label: 'Hearts', icon: 'heart' },
  { id: 'stars', label: 'Stars', icon: 'star' },
  { id: 'dots', label: 'Dots', icon: 'ellipse' },
  { id: 'sparkles', label: 'Sparkles', icon: 'sparkles' },
];

const TEMPLATE_OVERLAYS = [
  { id: 'love_name', label: 'I Love [Name]', icon: 'heart-outline' },
  { id: 'date_frame', label: 'Our Date', icon: 'calendar-outline' },
  { id: 'forever', label: 'Forever Yours', icon: 'infinite' },
  { id: 'initials', label: 'Our Initials', icon: 'text-outline' },
];

const BACKGROUND_TABS = [
  { id: BACKGROUND_TYPES.SOLID, label: 'Solid', icon: 'color-fill-outline' },
  { id: BACKGROUND_TYPES.GRADIENT, label: 'Gradient', icon: 'color-filter-outline' },
  { id: BACKGROUND_TYPES.PHOTO, label: 'Photo', icon: 'image-outline' },
  { id: BACKGROUND_TYPES.PATTERN, label: 'Pattern', icon: 'grid-outline' },
];

/**
 * CreateWallpaperScreen - Full canvas for wallpaper creation.
 *
 * Provides background selection (solid, gradient, photo, pattern),
 * drawing tools, template overlays, and save options.
 */
const CreateWallpaperScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const userProfile = useSelector(selectUserProfile);
  const coupleData = useSelector(selectCoupleData);
  const partnerProfile = useSelector(selectPartnerProfile);
  const isCreating = useSelector(selectIsCreatingWallpaper);

  const coupleId = coupleData?.id || userProfile?.coupleId;

  // Fetch couple data if not already loaded
  useEffect(() => {
    if (!coupleData && userProfile?.coupleId) {
      dispatch(fetchCoupleData({ coupleId: userProfile.coupleId }));
    }
  }, [dispatch, coupleData, userProfile?.coupleId]);

  // Background state
  const [bgType, setBgType] = useState(BACKGROUND_TYPES.GRADIENT);
  const [bgColor, setBgColor] = useState('#FF6B6B');
  const [bgGradient, setBgGradient] = useState(GRADIENT_PRESETS[0].colors);
  const [bgPhoto, setBgPhoto] = useState(null);
  const [bgPattern, setBgPattern] = useState('hearts');
  const [activeTab, setActiveTab] = useState(BACKGROUND_TYPES.GRADIENT);

  // Drawing state
  const [strokes, setStrokes] = useState([]);
  const [currentTool, setCurrentTool] = useState('brush');
  const [currentColor, setCurrentColor] = useState('#FFFFFF');
  const [brushSize, setBrushSize] = useState(5);
  const [brushOpacity, setBrushOpacity] = useState(1);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showToolBar, setShowToolBar] = useState(true);

  // Bottom panels
  const [showBackgroundPanel, setShowBackgroundPanel] = useState(true);
  const [showSaveSheet, setShowSaveSheet] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  const canvasRef = useRef(null);
  const viewShotRef = useRef(null);

  /**
   * Handle stroke start from canvas.
   */
  const handleStrokeStart = useCallback((point, config) => {
    setShowBackgroundPanel(false);
  }, []);

  /**
   * Handle stroke update from canvas.
   */
  const handleStrokeUpdate = useCallback(() => {}, []);

  /**
   * Handle stroke end from canvas.
   */
  const handleStrokeEnd = useCallback((stroke) => {
    setStrokes((prev) => [...prev, stroke]);
  }, []);

  /**
   * Undo the last stroke.
   */
  const handleUndo = useCallback(() => {
    setStrokes((prev) => prev.slice(0, -1));
  }, []);

  /**
   * Clear all strokes.
   */
  const handleClear = useCallback(() => {
    Alert.alert('Clear Canvas', 'Remove all drawings?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => setStrokes([]) },
    ]);
  }, []);

  /**
   * Pick a photo from the gallery.
   */
  const handlePickPhoto = useCallback(async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.9,
        maxWidth: 2048,
        maxHeight: 2048,
      });
      if (result.assets && result.assets.length > 0) {
        setBgPhoto(result.assets[0].uri);
        setBgType(BACKGROUND_TYPES.PHOTO);
      }
    } catch (error) {
      // Silently handle cancellation
    }
  }, []);

  /**
   * Take a photo with the camera.
   */
  const handleTakePhoto = useCallback(async () => {
    try {
      const result = await launchCamera({
        mediaType: 'photo',
        quality: 0.9,
        maxWidth: 2048,
        maxHeight: 2048,
      });
      if (result.assets && result.assets.length > 0) {
        setBgPhoto(result.assets[0].uri);
        setBgType(BACKGROUND_TYPES.PHOTO);
      }
    } catch (error) {
      // Silently handle cancellation
    }
  }, []);

  /**
   * Handle background tab change.
   */
  const handleTabChange = useCallback((tabId) => {
    setActiveTab(tabId);
    if (tabId !== BACKGROUND_TYPES.PHOTO) {
      setBgType(tabId);
    }
  }, []);

  /**
   * Handle save option selection.
   */
  const handleSave = useCallback(
    async (option) => {
      setShowSaveSheet(false);

      // Step 1: Capture wallpaper image
      let imageUri;
      try {
        imageUri = await captureRef(viewShotRef, {
          format: 'png',
          quality: 1,
          result: 'tmpfile',
        });
      } catch (captureError) {
        Alert.alert('Error', 'Could not capture wallpaper image.');
        return;
      }

      // Step 2: "Save to Gallery" — photo library only, no device wallpaper
      if (option === 'gallery') {
        try {
          const { CameraRoll } = require('@react-native-camera-roll/camera-roll');
          await CameraRoll.save(imageUri, { type: 'photo' });
          Alert.alert('Saved!', 'Wallpaper saved to your photo gallery.', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } catch (err) {
          Alert.alert('Error', 'Failed to save to gallery. Please check permissions.');
        }
        return;
      }

      // Step 3: Resolve coupleId — try Firestore if Redux has null
      let effectiveCoupleId = coupleId;
      if (!effectiveCoupleId && user?.uid) {
        try {
          const firestore = require('@react-native-firebase/firestore').default;
          const userDoc = await firestore().collection('users').doc(user.uid).get();
          if (userDoc.exists) {
            effectiveCoupleId = userDoc.data()?.coupleId || null;
            if (effectiveCoupleId) {
              dispatch(updateUserProfile({ coupleId: effectiveCoupleId }));
              dispatch(fetchCoupleData({ coupleId: effectiveCoupleId }));
            }
          }
        } catch (e) {
          console.warn('[CreateWallpaper] Firestore fetch failed:', e.message);
        }
      }

      // Step 4A: coupleId available — upload to Firebase + set device wallpaper
      if (effectiveCoupleId && user?.uid) {
        const appliedTo =
          option === 'mine'
            ? 'self'
            : option === 'partner'
            ? 'partner'
            : 'both';

        try {
          await dispatch(
            createWallpaper({
              coupleId: effectiveCoupleId,
              createdBy: user.uid,
              imageUri,
              appliedTo,
            }),
          ).unwrap();

          // Set as device wallpaper for "mine" or "both"
          if (option === 'mine' || option === 'both') {
            try {
              await setWallpaper(imageUri, 'both');
            } catch (e) {
              // Silent — wallpaper saved to Firebase even if device set fails
            }
          }

          Alert.alert('Saved!', 'Your wallpaper has been saved & set!', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        } catch (error) {
          Alert.alert('Error', error || 'Failed to save wallpaper.');
        }
        return;
      }

      // Step 4B: No coupleId (not paired) — save to gallery + set device wallpaper
      try {
        const { CameraRoll } = require('@react-native-camera-roll/camera-roll');
        await CameraRoll.save(imageUri, { type: 'photo' });

        // Set as device wallpaper for "mine" or "both"
        if (option === 'mine' || option === 'both') {
          try {
            await setWallpaper(imageUri, 'both');
          } catch (e) {
            // Silent — saved to gallery even if device set fails
          }
        }

        Alert.alert('Saved!', 'Wallpaper saved to gallery & set on your phone!', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } catch (err) {
        Alert.alert('Error', 'Failed to save wallpaper.');
      }
    },
    [dispatch, coupleId, user, navigation],
  );

  /**
   * Get the current background element to render.
   */
  const renderBackground = useMemo(() => {
    switch (bgType) {
      case BACKGROUND_TYPES.SOLID:
        return (
          <View
            style={[
              styles.canvasBackground,
              { backgroundColor: bgColor },
            ]}
          />
        );
      case BACKGROUND_TYPES.GRADIENT:
        return (
          <LinearGradient
            colors={bgGradient}
            style={styles.canvasBackground}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        );
      case BACKGROUND_TYPES.PHOTO:
        return bgPhoto ? (
          <Image
            source={{ uri: bgPhoto }}
            style={styles.canvasBackground}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.canvasBackground,
              { backgroundColor: COLORS.grey200 },
            ]}
          />
        );
      case BACKGROUND_TYPES.PATTERN:
        return (
          <LinearGradient
            colors={COLORS.gradient.love}
            style={styles.canvasBackground}
          />
        );
      default:
        return null;
    }
  }, [bgType, bgColor, bgGradient, bgPhoto]);

  /**
   * Render the background options panel based on active tab.
   */
  const renderBackgroundOptions = () => {
    switch (activeTab) {
      case BACKGROUND_TYPES.SOLID:
        return (
          <View style={styles.optionsGrid}>
            {SOLID_COLORS.map((color) => (
              <TouchableOpacity
                key={color}
                style={[
                  styles.colorCircle,
                  { backgroundColor: color },
                  bgType === BACKGROUND_TYPES.SOLID &&
                    bgColor === color &&
                    styles.colorCircleSelected,
                  color === '#FFFFFF' && styles.colorCircleWhite,
                ]}
                onPress={() => {
                  setBgColor(color);
                  setBgType(BACKGROUND_TYPES.SOLID);
                }}
                activeOpacity={0.7}
              >
                {bgType === BACKGROUND_TYPES.SOLID && bgColor === color && (
                  <Icon
                    name="checkmark"
                    size={16}
                    color={
                      color === '#FFFFFF' || color === '#FFEAA7' || color === '#FFE66D' || color === '#DFE6E9'
                        ? COLORS.grey800
                        : COLORS.white
                    }
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        );

      case BACKGROUND_TYPES.GRADIENT:
        return (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.gradientRow}
          >
            {GRADIENT_PRESETS.map((preset, index) => (
              <TouchableOpacity
                key={preset.name}
                style={[
                  styles.gradientCard,
                  bgType === BACKGROUND_TYPES.GRADIENT &&
                    bgGradient === preset.colors &&
                    styles.gradientCardSelected,
                ]}
                onPress={() => {
                  setBgGradient(preset.colors);
                  setBgType(BACKGROUND_TYPES.GRADIENT);
                }}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={preset.colors}
                  style={styles.gradientPreview}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
                <Text style={styles.gradientName}>{preset.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        );

      case BACKGROUND_TYPES.PHOTO:
        return (
          <View style={styles.photoOptions}>
            <TouchableOpacity
              style={styles.photoOptionButton}
              onPress={handlePickPhoto}
              activeOpacity={0.7}
            >
              <View style={styles.photoOptionIcon}>
                <Icon name="images-outline" size={24} color={COLORS.purple} />
              </View>
              <Text style={styles.photoOptionLabel}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.photoOptionButton}
              onPress={handleTakePhoto}
              activeOpacity={0.7}
            >
              <View style={styles.photoOptionIcon}>
                <Icon name="camera-outline" size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.photoOptionLabel}>Camera</Text>
            </TouchableOpacity>
            {bgPhoto && (
              <View style={styles.photoPreviewThumb}>
                <Image
                  source={{ uri: bgPhoto }}
                  style={styles.photoThumbImage}
                  resizeMode="cover"
                />
                <TouchableOpacity
                  style={styles.photoRemoveBtn}
                  onPress={() => {
                    setBgPhoto(null);
                    setBgType(BACKGROUND_TYPES.GRADIENT);
                  }}
                >
                  <Icon name="close-circle" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        );

      case BACKGROUND_TYPES.PATTERN:
        return (
          <View style={styles.patternRow}>
            {PATTERN_TYPES.map((pattern) => (
              <TouchableOpacity
                key={pattern.id}
                style={[
                  styles.patternCard,
                  bgPattern === pattern.id &&
                    bgType === BACKGROUND_TYPES.PATTERN &&
                    styles.patternCardSelected,
                ]}
                onPress={() => {
                  setBgPattern(pattern.id);
                  setBgType(BACKGROUND_TYPES.PATTERN);
                }}
                activeOpacity={0.7}
              >
                <Icon
                  name={pattern.icon}
                  size={24}
                  color={
                    bgPattern === pattern.id &&
                    bgType === BACKGROUND_TYPES.PATTERN
                      ? COLORS.primary
                      : COLORS.grey600
                  }
                />
                <Text
                  style={[
                    styles.patternLabel,
                    bgPattern === pattern.id &&
                      bgType === BACKGROUND_TYPES.PATTERN &&
                      styles.patternLabelActive,
                  ]}
                >
                  {pattern.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Canvas Area */}
      <View style={styles.canvasContainer}>
        {/* Only background + canvas inside ViewShot for clean capture */}
        <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1 }} style={styles.canvasCapture}>
          {renderBackground}
          <DrawingCanvas
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            strokes={strokes}
            currentTool={currentTool}
            currentColor={currentColor}
            brushSize={brushSize}
            brushOpacity={brushOpacity}
            onStrokeStart={handleStrokeStart}
            onStrokeUpdate={handleStrokeUpdate}
            onStrokeEnd={handleStrokeEnd}
            editable
            transparent
          />
        </ViewShot>

        {/* UI overlay — outside ViewShot so it won't appear in captured image */}
        <View style={styles.topBar} pointerEvents="box-none">
          <TouchableOpacity
            style={styles.topBarButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
          >
            <Icon name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Create Wallpaper</Text>
          <View style={styles.topBarActions}>
            <TouchableOpacity
              style={styles.topBarButton}
              onPress={handleUndo}
              activeOpacity={0.7}
            >
              <Icon name="arrow-undo" size={20} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.topBarButton}
              onPress={handleClear}
              activeOpacity={0.7}
            >
              <Icon name="trash-outline" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Color Indicator */}
        <TouchableOpacity
          style={styles.colorIndicator}
          onPress={() => setShowColorPicker(true)}
          activeOpacity={0.8}
        >
          <View
            style={[styles.colorIndicatorCircle, { backgroundColor: currentColor }]}
          />
        </TouchableOpacity>
      </View>

      {/* Tool Bar */}
      {showToolBar && (
        <Animated.View entering={SlideInUp.duration(300)} style={styles.toolBarContainer}>
          <ToolBar activeTool={currentTool} onToolSelect={setCurrentTool} />
        </Animated.View>
      )}

      {/* Template Overlays */}
      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.templateSection}>
        <Text style={styles.templateTitle}>Templates</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.templateRow}
        >
          {TEMPLATE_OVERLAYS.map((template) => (
            <TouchableOpacity
              key={template.id}
              style={styles.templateCard}
              onPress={() => Alert.alert('Coming Soon', 'Templates will be available in a future update.')}
              activeOpacity={0.7}
            >
              <View style={styles.templateIconContainer}>
                <Icon name={template.icon} size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.templateLabel} numberOfLines={1}>
                {template.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Animated.View>

      {/* Background Options Panel */}
      {showBackgroundPanel && (
        <Animated.View
          entering={SlideInDown.duration(400)}
          style={styles.backgroundPanel}
        >
          {/* Tabs */}
          <View style={styles.tabBar}>
            {BACKGROUND_TABS.map((tab) => (
              <TouchableOpacity
                key={tab.id}
                style={[
                  styles.tab,
                  activeTab === tab.id && styles.tabActive,
                ]}
                onPress={() => handleTabChange(tab.id)}
                activeOpacity={0.7}
              >
                <Icon
                  name={tab.icon}
                  size={18}
                  color={
                    activeTab === tab.id ? COLORS.primary : COLORS.grey500
                  }
                />
                <Text
                  style={[
                    styles.tabLabel,
                    activeTab === tab.id && styles.tabLabelActive,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Tab Content */}
          <View style={styles.tabContent}>{renderBackgroundOptions()}</View>
        </Animated.View>
      )}

      {/* Toggle Background Panel */}
      {!showBackgroundPanel && (
        <TouchableOpacity
          style={styles.toggleBgBtn}
          onPress={() => setShowBackgroundPanel(true)}
          activeOpacity={0.7}
        >
          <Icon name="color-palette-outline" size={20} color={COLORS.grey700} />
          <Text style={styles.toggleBgText}>Background</Text>
        </TouchableOpacity>
      )}

      {/* Bottom Action Buttons */}
      <View style={styles.bottomActions}>
        <TouchableOpacity
          style={styles.previewButton}
          onPress={async () => {
            try {
              const uri = await captureRef(viewShotRef, {
                format: 'png',
                quality: 1,
                result: 'tmpfile',
              });
              setPreviewImage(uri);
              setShowPreview(true);
            } catch {
              Alert.alert('Error', 'Could not capture preview.');
            }
          }}
          activeOpacity={0.7}
        >
          <Icon name="phone-portrait-outline" size={20} color={COLORS.purple} />
          <Text style={styles.previewButtonText}>Preview</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={() => setShowSaveSheet(true)}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={COLORS.gradient.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveButtonGradient}
          >
            <Icon name="checkmark-circle-outline" size={22} color={COLORS.white} />
            <Text style={styles.saveButtonText}>Save</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Color Picker Modal */}
      <Modal
        visible={showColorPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowColorPicker(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowColorPicker(false)}
        >
          <View style={styles.colorPickerModal}>
            <View style={styles.modalHandle} />
            <ColorPicker
              selectedColor={currentColor}
              opacity={brushOpacity}
              onColorSelect={setCurrentColor}
              onOpacityChange={setBrushOpacity}
            />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Preview Modal */}
      <Modal
        visible={showPreview}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPreview(false)}
      >
        <View style={styles.previewModal}>
          <TouchableOpacity
            style={styles.previewCloseBtn}
            onPress={() => setShowPreview(false)}
            activeOpacity={0.7}
          >
            <Icon name="close" size={24} color={COLORS.white} />
          </TouchableOpacity>
          <View style={styles.previewPhoneMockup}>
            <View style={styles.previewPhoneFrame}>
              <View style={styles.previewPhoneNotch} />
              <View style={styles.previewPhoneScreen}>
                {previewImage ? (
                  <Image
                    source={{ uri: previewImage }}
                    style={StyleSheet.absoluteFill}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={[StyleSheet.absoluteFill, { backgroundColor: COLORS.grey200 }]}
                  />
                )}
              </View>
              <View style={styles.previewPhoneHomeBar} />
            </View>
          </View>
          <Text style={styles.previewLabel}>Wallpaper Preview</Text>
        </View>
      </Modal>

      {/* Save Options Bottom Sheet */}
      <Modal
        visible={showSaveSheet}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSaveSheet(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSaveSheet(false)}
        >
          <Animated.View
            entering={SlideInDown.duration(300)}
            style={styles.saveSheet}
          >
            <View style={styles.modalHandle} />
            <Text style={styles.saveSheetTitle}>Save Wallpaper</Text>
            <Text style={styles.saveSheetSubtitle}>
              Choose where to apply your wallpaper
            </Text>

            <TouchableOpacity
              style={styles.saveOption}
              onPress={() => handleSave('gallery')}
              activeOpacity={0.7}
            >
              <View
                style={[styles.saveOptionIcon, { backgroundColor: COLORS.secondary + '15' }]}
              >
                <Icon name="download-outline" size={22} color={COLORS.secondary} />
              </View>
              <View style={styles.saveOptionInfo}>
                <Text style={styles.saveOptionTitle}>Save to Gallery</Text>
                <Text style={styles.saveOptionDesc}>
                  Download the wallpaper to your phone
                </Text>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.grey400} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveOption}
              onPress={() => handleSave('mine')}
              activeOpacity={0.7}
            >
              <View
                style={[styles.saveOptionIcon, { backgroundColor: COLORS.purple + '15' }]}
              >
                <Icon name="phone-portrait-outline" size={22} color={COLORS.purple} />
              </View>
              <View style={styles.saveOptionInfo}>
                <Text style={styles.saveOptionTitle}>Set as MY Wallpaper</Text>
                <Text style={styles.saveOptionDesc}>
                  Apply to your phone only
                </Text>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.grey400} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveOption}
              onPress={() => handleSave('partner')}
              activeOpacity={0.7}
            >
              <View
                style={[styles.saveOptionIcon, { backgroundColor: COLORS.pink + '15' }]}
              >
                <Icon name="send-outline" size={22} color={COLORS.pink} />
              </View>
              <View style={styles.saveOptionInfo}>
                <Text style={styles.saveOptionTitle}>
                  Send to Partner's Phone
                </Text>
                <Text style={styles.saveOptionDesc}>
                  Set this wallpaper on {partnerProfile?.name || "your partner's"} phone
                </Text>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.grey400} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveOption, styles.saveOptionHighlight]}
              onPress={() => handleSave('both')}
              activeOpacity={0.7}
            >
              <View
                style={[styles.saveOptionIcon, { backgroundColor: COLORS.primary + '15' }]}
              >
                <Icon name="heart-outline" size={22} color={COLORS.primary} />
              </View>
              <View style={styles.saveOptionInfo}>
                <Text style={styles.saveOptionTitle}>Set for Both</Text>
                <Text style={styles.saveOptionDesc}>
                  Apply as matching wallpapers
                </Text>
              </View>
              <Icon name="chevron-forward" size={20} color={COLORS.grey400} />
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      <LoadingOverlay visible={isCreating} message="Saving wallpaper..." />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.light,
  },

  /* Canvas */
  canvasCapture: {
    ...StyleSheet.absoluteFillObject,
  },
  canvasContainer: {
    width: CANVAS_WIDTH,
    height: CANVAS_HEIGHT,
    position: 'relative',
  },
  canvasBackground: {
    ...StyleSheet.absoluteFillObject,
  },

  /* Top Bar */
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 50 : 36,
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.sm,
  },
  topBarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: SPACING.xs,
  },
  topBarTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.lg,
    color: COLORS.white,
    flex: 1,
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  topBarActions: {
    flexDirection: 'row',
  },

  /* Color Indicator */
  colorIndicator: {
    position: 'absolute',
    bottom: SPACING.base,
    left: SPACING.base,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.md,
  },
  colorIndicatorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  /* Tool Bar */
  toolBarContainer: {
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.sm,
  },

  /* Template Section */
  templateSection: {
    paddingVertical: SPACING.sm,
  },
  templateTitle: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
    textTransform: 'uppercase',
    letterSpacing: 1,
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.sm,
  },
  templateRow: {
    paddingHorizontal: SPACING.base,
    gap: SPACING.md,
  },
  templateCard: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.md,
    minWidth: 80,
    ...SHADOWS.sm,
  },
  templateIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary + '12',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  templateLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.text.light,
  },

  /* Background Panel */
  backgroundPanel: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingTop: SPACING.base,
    paddingBottom: SPACING.base,
    ...SHADOWS.lg,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    marginBottom: SPACING.base,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    gap: 4,
  },
  tabActive: {
    backgroundColor: COLORS.primary + '12',
  },
  tabLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.grey500,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontFamily: FONTS.body.semiBold,
  },
  tabContent: {
    paddingHorizontal: SPACING.base,
    minHeight: 80,
  },

  /* Solid Colors Grid */
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  colorCircleSelected: {
    borderWidth: 3,
    borderColor: COLORS.primary,
  },
  colorCircleWhite: {
    borderWidth: 1,
    borderColor: COLORS.grey300,
  },

  /* Gradient Presets */
  gradientRow: {
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  gradientCard: {
    alignItems: 'center',
    borderRadius: RADIUS.md,
    padding: 3,
  },
  gradientCardSelected: {
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md + 2,
  },
  gradientPreview: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.md,
  },
  gradientName: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.text.light,
    marginTop: SPACING.xs,
    textAlign: 'center',
  },

  /* Photo Options */
  photoOptions: {
    flexDirection: 'row',
    gap: SPACING.base,
    alignItems: 'center',
  },
  photoOptionButton: {
    alignItems: 'center',
    backgroundColor: COLORS.grey50,
    padding: SPACING.base,
    borderRadius: RADIUS.md,
    minWidth: 80,
  },
  photoOptionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    ...SHADOWS.sm,
  },
  photoOptionLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.text.light,
  },
  photoPreviewThumb: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    position: 'relative',
  },
  photoThumbImage: {
    width: '100%',
    height: '100%',
  },
  photoRemoveBtn: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.white,
    borderRadius: 10,
  },

  /* Pattern Options */
  patternRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  patternCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.base,
    backgroundColor: COLORS.grey50,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.transparent,
  },
  patternCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '08',
  },
  patternLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.xs,
    color: COLORS.grey600,
    marginTop: SPACING.xs,
  },
  patternLabelActive: {
    color: COLORS.primary,
  },

  /* Toggle Background Button */
  toggleBgBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
    ...SHADOWS.sm,
    marginVertical: SPACING.xs,
  },
  toggleBgText: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.sm,
    color: COLORS.grey700,
  },

  /* Bottom Actions */
  bottomActions: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
    backgroundColor: COLORS.background.light,
  },
  previewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.base,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.purple + '30',
    gap: SPACING.sm,
    ...SHADOWS.sm,
  },
  previewButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.purple,
  },
  saveButton: {
    flex: 2,
    borderRadius: RADIUS.base,
    overflow: 'hidden',
    ...SHADOWS.colored(COLORS.primary),
  },
  saveButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.base,
    gap: SPACING.sm,
  },
  saveButtonText: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.md,
    color: COLORS.white,
  },

  /* Color Picker Modal */
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  colorPickerModal: {
    backgroundColor: COLORS.background.light,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    padding: SPACING.xl,
    paddingTop: SPACING.md,
    maxHeight: SCREEN.height * 0.7,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.grey300,
    alignSelf: 'center',
    marginBottom: SPACING.base,
  },

  /* Preview Modal */
  previewModal: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCloseBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: SPACING.xl,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  previewPhoneMockup: {
    alignItems: 'center',
  },
  previewPhoneFrame: {
    width: SCREEN.width * 0.6,
    height: SCREEN.width * 0.6 * 2.05,
    backgroundColor: COLORS.grey900,
    borderRadius: RADIUS.xxl + 4,
    padding: 6,
    overflow: 'hidden',
  },
  previewPhoneNotch: {
    width: 60,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.grey800,
    alignSelf: 'center',
    marginTop: 8,
    zIndex: 1,
  },
  previewPhoneScreen: {
    flex: 1,
    borderRadius: RADIUS.xxl,
    overflow: 'hidden',
    marginTop: -4,
  },
  previewPhoneHomeBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.grey600,
    alignSelf: 'center',
    marginTop: 6,
  },
  previewLabel: {
    fontFamily: FONTS.body.medium,
    fontSize: SIZES.base,
    color: COLORS.grey400,
    marginTop: SPACING.xl,
  },

  /* Save Sheet */
  saveSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxxl,
  },
  saveSheetTitle: {
    fontFamily: FONTS.heading.semiBold,
    fontSize: SIZES.xl,
    color: COLORS.text.light,
    marginBottom: SPACING.xs,
  },
  saveSheetSubtitle: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.md,
    color: COLORS.textSecondary.light,
    marginBottom: SPACING.xl,
  },
  saveOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.base,
    paddingHorizontal: SPACING.base,
    borderRadius: RADIUS.base,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.grey50,
  },
  saveOptionHighlight: {
    backgroundColor: COLORS.primary + '08',
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
  },
  saveOptionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  saveOptionInfo: {
    flex: 1,
  },
  saveOptionTitle: {
    fontFamily: FONTS.body.semiBold,
    fontSize: SIZES.base,
    color: COLORS.text.light,
    marginBottom: 2,
  },
  saveOptionDesc: {
    fontFamily: FONTS.body.regular,
    fontSize: SIZES.sm,
    color: COLORS.textSecondary.light,
  },
});

export default CreateWallpaperScreen;
