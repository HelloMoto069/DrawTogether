package com.drawtogether.wallpaper

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Color
import android.os.Build
import android.os.IBinder
import android.app.WallpaperManager
import androidx.core.app.NotificationCompat
import com.google.firebase.database.ChildEventListener
import com.google.firebase.database.DataSnapshot
import com.google.firebase.database.DatabaseError
import com.google.firebase.database.FirebaseDatabase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.net.URL

/**
 * Foreground service that listens for wallpaper overlay changes
 * and updates the device wallpaper in real-time
 */
class WallpaperUpdateService : Service() {

    companion object {
        const val CHANNEL_ID = "wallpaper_overlay_service"
        const val NOTIFICATION_ID = 1001
        const val EXTRA_COUPLE_ID = "coupleId"
        const val EXTRA_BASE_IMAGE_URL = "baseImageUrl"
    }

    private var coupleId: String? = null
    private var baseImageUrl: String? = null
    private var overlayListener: ChildEventListener? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        coupleId = intent?.getStringExtra(EXTRA_COUPLE_ID)
        baseImageUrl = intent?.getStringExtra(EXTRA_BASE_IMAGE_URL)

        if (coupleId == null || baseImageUrl == null) {
            stopSelf()
            return START_NOT_STICKY
        }

        val notification = createNotification()
        startForeground(NOTIFICATION_ID, notification)

        startListening()

        return START_STICKY
    }

    private fun startListening() {
        val database = FirebaseDatabase.getInstance()
        val overlayRef = database.getReference("wallpaperOverlay/$coupleId/overlayStrokes")

        overlayListener = object : ChildEventListener {
            override fun onChildAdded(snapshot: DataSnapshot, previousChildName: String?) {
                // New stroke added - re-render wallpaper
                renderWallpaperWithOverlays()
            }

            override fun onChildChanged(snapshot: DataSnapshot, previousChildName: String?) {
                renderWallpaperWithOverlays()
            }

            override fun onChildRemoved(snapshot: DataSnapshot) {
                renderWallpaperWithOverlays()
            }

            override fun onChildMoved(snapshot: DataSnapshot, previousChildName: String?) {}
            override fun onCancelled(error: DatabaseError) {}
        }

        overlayRef.addChildEventListener(overlayListener!!)
    }

    private fun renderWallpaperWithOverlays() {
        CoroutineScope(Dispatchers.IO).launch {
            try {
                // Load base wallpaper
                val url = URL(baseImageUrl)
                val connection = url.openConnection()
                val inputStream = connection.getInputStream()
                val baseBitmap = BitmapFactory.decodeStream(inputStream)?.copy(
                    android.graphics.Bitmap.Config.ARGB_8888, true
                )
                inputStream.close()

                if (baseBitmap == null) return@launch

                // Get overlay strokes from Firebase
                val database = FirebaseDatabase.getInstance()
                val overlayRef = database.getReference("wallpaperOverlay/$coupleId/overlayStrokes")

                overlayRef.get().addOnSuccessListener { snapshot ->
                    CoroutineScope(Dispatchers.IO).launch {
                        try {
                            val canvas = Canvas(baseBitmap)
                            val paint = Paint().apply {
                                isAntiAlias = true
                                style = Paint.Style.STROKE
                                strokeCap = Paint.Cap.ROUND
                                strokeJoin = Paint.Join.ROUND
                            }

                            // Render each overlay stroke
                            for (strokeSnapshot in snapshot.children) {
                                val color = strokeSnapshot.child("color").getValue(String::class.java) ?: "#FF6B6B"
                                val width = strokeSnapshot.child("width").getValue(Float::class.java) ?: 5f

                                paint.color = Color.parseColor(color)
                                paint.strokeWidth = width

                                val points = strokeSnapshot.child("points")
                                var prevX: Float? = null
                                var prevY: Float? = null

                                for (pointSnapshot in points.children) {
                                    val x = pointSnapshot.child("x").getValue(Float::class.java) ?: continue
                                    val y = pointSnapshot.child("y").getValue(Float::class.java) ?: continue

                                    if (prevX != null && prevY != null) {
                                        canvas.drawLine(prevX, prevY, x, y, paint)
                                    }

                                    prevX = x
                                    prevY = y
                                }
                            }

                            // Set as wallpaper
                            val wallpaperManager = WallpaperManager.getInstance(applicationContext)
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                                wallpaperManager.setBitmap(baseBitmap, null, true, WallpaperManager.FLAG_SYSTEM)
                            } else {
                                wallpaperManager.setBitmap(baseBitmap)
                            }

                            baseBitmap.recycle()
                        } catch (e: Exception) {
                            e.printStackTrace()
                        }
                    }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Draw Together Wallpaper",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Shows when Draw Together is updating your wallpaper"
                setShowBadge(false)
            }

            val manager = getSystemService(NotificationManager::class.java)
            manager.createNotificationChannel(channel)
        }
    }

    private fun createNotification(): Notification {
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Draw Together")
            .setContentText("Watching for wallpaper updates")
            .setSmallIcon(android.R.drawable.ic_menu_edit)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setOngoing(true)
            .build()
    }

    override fun onDestroy() {
        super.onDestroy()
        // Remove Firebase listener
        if (overlayListener != null && coupleId != null) {
            val database = FirebaseDatabase.getInstance()
            database.getReference("wallpaperOverlay/$coupleId/overlayStrokes")
                .removeEventListener(overlayListener!!)
        }
    }
}
