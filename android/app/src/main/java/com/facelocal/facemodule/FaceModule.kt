package com.facelocal.facemodule

import android.net.Uri
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class FaceModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    private val faceDetector = FaceDetectorHelper()
    private val embeddingHelper = EmbeddingHelper(reactContext)
    private val imageHelper = ImageHelper(reactContext)
    private val executor: ExecutorService = Executors.newSingleThreadExecutor()

    override fun getName(): String = "FaceModule"

    @ReactMethod
    fun detectFaces(imageUri: String, promise: Promise) {
        executor.execute {
            try {
                val bitmap = imageHelper.loadBitmapFromUri(Uri.parse(imageUri))
                    ?: throw IllegalArgumentException("Failed to load image from URI: $imageUri")
                val faces = faceDetector.detectFaces(bitmap)
                val result = Arguments.createArray()

                for (face in faces) {
                    val faceMap = Arguments.createMap()
                    faceMap.putDouble("x", face.boundingBox.left.toDouble())
                    faceMap.putDouble("y", face.boundingBox.top.toDouble())
                    faceMap.putDouble("width", face.boundingBox.width().toDouble())
                    faceMap.putDouble("height", face.boundingBox.height().toDouble())
                    result.pushMap(faceMap)
                }

                promise.resolve(result)
            } catch (error: Exception) {
                promise.reject("FACE_DETECTION_ERROR", error.message, error)
            }
        }
    }

    @ReactMethod
    fun createEmbedding(
        imageUri: String,
        x: Double,
        y: Double,
        width: Double,
        height: Double,
        promise: Promise
    ) {
        executor.execute {
            try {
                val bitmap = imageHelper.loadBitmapFromUri(Uri.parse(imageUri))
                    ?: throw IllegalArgumentException("Failed to load image from URI: $imageUri")
                val croppedFace = imageHelper.cropFace(
                    bitmap,
                    x.toInt(),
                    y.toInt(),
                    width.toInt(),
                    height.toInt()
                )
                val resizedFace = imageHelper.resizeBitmap(croppedFace, 160, 160)
                val embedding = embeddingHelper.getEmbedding(resizedFace)
                val result = Arguments.createArray()

                for (value in embedding) {
                    result.pushDouble(value.toDouble())
                }

                promise.resolve(result)
            } catch (error: Exception) {
                promise.reject("EMBEDDING_ERROR", error.message, error)
            }
        }
    }

    @ReactMethod
    fun detectAndCreateEmbeddings(imageUri: String, promise: Promise) {
        executor.execute {
            try {
                val bitmap = imageHelper.loadBitmapFromUri(Uri.parse(imageUri))
                    ?: throw IllegalArgumentException("Failed to load image from URI: $imageUri")
                val faces = faceDetector.detectFaces(bitmap)
                val result = Arguments.createArray()

                for (face in faces) {
                    val faceMap = Arguments.createMap()
                    val left = face.boundingBox.left.toDouble()
                    val top = face.boundingBox.top.toDouble()
                    val faceWidth = face.boundingBox.width().toDouble()
                    val faceHeight = face.boundingBox.height().toDouble()

                    faceMap.putDouble("x", left)
                    faceMap.putDouble("y", top)
                    faceMap.putDouble("width", faceWidth)
                    faceMap.putDouble("height", faceHeight)

                    try {
                        val croppedFace = imageHelper.cropFace(
                            bitmap,
                            left.toInt(),
                            top.toInt(),
                            faceWidth.toInt(),
                            faceHeight.toInt()
                        )
                        val resizedFace = imageHelper.resizeBitmap(croppedFace, 160, 160)
                        val embedding = embeddingHelper.getEmbedding(resizedFace)
                        val embeddingArray = Arguments.createArray()

                        for (value in embedding) {
                            embeddingArray.pushDouble(value.toDouble())
                        }

                        faceMap.putArray("embedding", embeddingArray)
                    } catch (_: Exception) {
                        // Skip embedding for this face if crop/embed fails
                        continue
                    }

                    result.pushMap(faceMap)
                }

                promise.resolve(result)
            } catch (error: Exception) {
                promise.reject("DETECT_AND_EMBED_ERROR", error.message, error)
            }
        }
    }
}
