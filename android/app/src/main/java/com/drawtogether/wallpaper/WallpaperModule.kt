package com.drawtogether.wallpaper

import android.app.WallpaperManager
import android.graphics.BitmapFactory
import android.os.Build
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File
import java.net.URL
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class WallpaperModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "WallpaperManager"

    /**
     * Set wallpaper from a local file path
     * @param imagePath - local file path to the image
     * @param screenType - "home" | "lock" | "both"
     */
    @ReactMethod
    fun setWallpaper(imagePath: String, screenType: String, promise: Promise) {
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val file = File(imagePath)
                if (!file.exists()) {
                    promise.reject("FILE_NOT_FOUND", "Image file not found: $imagePath")
                    return@launch
                }

                val bitmap = BitmapFactory.decodeFile(imagePath)
                if (bitmap == null) {
                    promise.reject("DECODE_ERROR", "Failed to decode image")
                    return@launch
                }

                val manager = WallpaperManager.getInstance(reactApplicationContext)

                when (screenType) {
                    "home" -> {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_SYSTEM)
                        } else {
                            manager.setBitmap(bitmap)
                        }
                    }
                    "lock" -> {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK)
                        } else {
                            promise.reject("NOT_SUPPORTED", "Lock screen wallpaper requires Android 7.0+")
                            return@launch
                        }
                    }
                    "both" -> {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_SYSTEM)
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK)
                        } else {
                            manager.setBitmap(bitmap)
                        }
                    }
                    else -> {
                        promise.reject("INVALID_TYPE", "screenType must be 'home', 'lock', or 'both'")
                        return@launch
                    }
                }

                bitmap.recycle()
                withContext(Dispatchers.Main) {
                    promise.resolve(true)
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    promise.reject("SET_WALLPAPER_ERROR", e.message, e)
                }
            }
        }
    }

    /**
     * Set wallpaper from a URL
     * @param imageUrl - remote URL of the image
     * @param screenType - "home" | "lock" | "both"
     */
    @ReactMethod
    fun setWallpaperFromUrl(imageUrl: String, screenType: String, promise: Promise) {
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val url = URL(imageUrl)
                val connection = url.openConnection()
                connection.connectTimeout = 15000
                connection.readTimeout = 15000
                val inputStream = connection.getInputStream()
                val bitmap = BitmapFactory.decodeStream(inputStream)
                inputStream.close()

                if (bitmap == null) {
                    promise.reject("DECODE_ERROR", "Failed to decode image from URL")
                    return@launch
                }

                val manager = WallpaperManager.getInstance(reactApplicationContext)

                when (screenType) {
                    "home" -> {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_SYSTEM)
                        } else {
                            manager.setBitmap(bitmap)
                        }
                    }
                    "lock" -> {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK)
                        } else {
                            promise.reject("NOT_SUPPORTED", "Lock screen wallpaper requires Android 7.0+")
                            return@launch
                        }
                    }
                    "both" -> {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_SYSTEM)
                            manager.setBitmap(bitmap, null, true, WallpaperManager.FLAG_LOCK)
                        } else {
                            manager.setBitmap(bitmap)
                        }
                    }
                }

                bitmap.recycle()
                withContext(Dispatchers.Main) {
                    promise.resolve(true)
                }
            } catch (e: Exception) {
                withContext(Dispatchers.Main) {
                    promise.reject("SET_WALLPAPER_URL_ERROR", e.message, e)
                }
            }
        }
    }

    /**
     * Check if setting wallpaper is supported
     */
    @ReactMethod
    fun isSupported(promise: Promise) {
        try {
            val manager = WallpaperManager.getInstance(reactApplicationContext)
            promise.resolve(manager.isWallpaperSupported)
        } catch (e: Exception) {
            promise.reject("CHECK_ERROR", e.message, e)
        }
    }

    /**
     * Check if setting lock screen wallpaper is supported
     */
    @ReactMethod
    fun isLockScreenSupported(promise: Promise) {
        promise.resolve(Build.VERSION.SDK_INT >= Build.VERSION_CODES.N)
    }
}
