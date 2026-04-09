package com.facelocal.facemodule

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import java.io.InputStream
import kotlin.math.roundToInt

class ImageHelper(private val context: Context) {
    fun loadBitmapFromUri(uri: Uri, maxSize: Int = 1280): Bitmap? {
        return try {
            // First pass: get dimensions only
            val boundsOptions = BitmapFactory.Options().apply {
                inJustDecodeBounds = true
            }
            context.contentResolver.openInputStream(uri)?.use { stream ->
                BitmapFactory.decodeStream(stream, null, boundsOptions)
            }

            val origWidth = boundsOptions.outWidth
            val origHeight = boundsOptions.outHeight
            if (origWidth <= 0 || origHeight <= 0) return null

            // Calculate inSampleSize for downsampling
            var sampleSize = 1
            if (origWidth > maxSize || origHeight > maxSize) {
                val halfWidth = origWidth / 2
                val halfHeight = origHeight / 2
                while ((halfWidth / sampleSize) >= maxSize && (halfHeight / sampleSize) >= maxSize) {
                    sampleSize *= 2
                }
            }

            // Second pass: decode with sample size
            val decodeOptions = BitmapFactory.Options().apply {
                inPreferredConfig = Bitmap.Config.ARGB_8888
                inSampleSize = sampleSize
            }
            context.contentResolver.openInputStream(uri)?.use { stream ->
                BitmapFactory.decodeStream(stream, null, decodeOptions)
            }
        } catch (_: Exception) {
            null
        }
    }

    fun cropFace(bitmap: Bitmap, x: Int, y: Int, width: Int, height: Int): Bitmap {
        val centerX = x + width / 2f
        val centerY = y + height / 2f - (height * 0.10f)
        val side = (maxOf(width, height) * 1.5f).roundToInt()

        val desiredLeft = (centerX - side / 2f).roundToInt()
        val desiredTop = (centerY - side / 2f).roundToInt()
        val left = desiredLeft.coerceIn(0, (bitmap.width - 1).coerceAtLeast(0))
        val top = desiredTop.coerceIn(0, (bitmap.height - 1).coerceAtLeast(0))
        val maxAvailableWidth = bitmap.width - left
        val maxAvailableHeight = bitmap.height - top
        val cropSize = side.coerceAtMost(minOf(maxAvailableWidth, maxAvailableHeight))

        require(cropSize > 0) { "Invalid crop dimensions" }

        return Bitmap.createBitmap(bitmap, left, top, cropSize, cropSize)
    }

    fun resizeBitmap(bitmap: Bitmap, targetWidth: Int, targetHeight: Int): Bitmap {
        return Bitmap.createScaledBitmap(bitmap, targetWidth, targetHeight, true)
    }
}
