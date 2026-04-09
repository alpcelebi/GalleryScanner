package com.facelocal.facemodule

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Matrix
import org.tensorflow.lite.Interpreter
import java.io.FileInputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.MappedByteBuffer
import java.nio.channels.FileChannel
import kotlin.math.sqrt

class EmbeddingHelper(private val context: Context) {
    private val modelFile = "models/mobile_face_net.tflite"
    private val inputSize = 160
    private val embeddingDim = 128
    private var interpreter: Interpreter? = null

    private fun getInterpreter(): Interpreter {
        if (interpreter == null) {
            val options = Interpreter.Options().apply {
                setNumThreads(4)
            }
            interpreter = Interpreter(loadModelFile(), options)
        }

        return interpreter!!
    }

    private fun loadModelFile(): MappedByteBuffer {
        val assetDescriptor = context.assets.openFd(modelFile)
        FileInputStream(assetDescriptor.fileDescriptor).use { inputStream ->
            val fileChannel = inputStream.channel
            return fileChannel.map(
                FileChannel.MapMode.READ_ONLY,
                assetDescriptor.startOffset,
                assetDescriptor.declaredLength
            )
        }
    }

    fun getEmbedding(faceBitmap: Bitmap): FloatArray {
        val resized = if (faceBitmap.width != inputSize || faceBitmap.height != inputSize) {
            Bitmap.createScaledBitmap(faceBitmap, inputSize, inputSize, true)
        } else {
            faceBitmap
        }

        val originalEmbedding = runEmbedding(resized)
        val flippedEmbedding = runEmbedding(flipBitmapHorizontally(resized))

        val averagedEmbedding = FloatArray(embeddingDim) { index ->
            (originalEmbedding[index] + flippedEmbedding[index]) / 2f
        }

        return l2Normalize(averagedEmbedding)
    }

    private fun runEmbedding(bitmap: Bitmap): FloatArray {
        val inputBuffer = preprocessBitmap(bitmap)
        val outputBuffer = Array(1) { FloatArray(embeddingDim) }
        getInterpreter().run(inputBuffer, outputBuffer)
        return outputBuffer[0]
    }

    private fun preprocessBitmap(bitmap: Bitmap): ByteBuffer {
        val byteBuffer = ByteBuffer.allocateDirect(4 * inputSize * inputSize * 3)
        byteBuffer.order(ByteOrder.nativeOrder())

        val pixels = IntArray(inputSize * inputSize)
        bitmap.getPixels(pixels, 0, inputSize, 0, 0, inputSize, inputSize)

        for (pixel in pixels) {
            val red = (pixel shr 16 and 0xFF)
            val green = (pixel shr 8 and 0xFF)
            val blue = (pixel and 0xFF)

            byteBuffer.putFloat(red / 255f)
            byteBuffer.putFloat(green / 255f)
            byteBuffer.putFloat(blue / 255f)
        }

        byteBuffer.rewind()
        return byteBuffer
    }

    private fun l2Normalize(embedding: FloatArray): FloatArray {
        var norm = 0f

        for (value in embedding) {
            norm += value * value
        }

        val magnitude = sqrt(norm)
        if (magnitude == 0f) {
            return embedding
        }

        return FloatArray(embedding.size) { index ->
            embedding[index] / magnitude
        }
    }

    private fun flipBitmapHorizontally(bitmap: Bitmap): Bitmap {
        val matrix = Matrix().apply {
            preScale(-1f, 1f)
        }
        return Bitmap.createBitmap(bitmap, 0, 0, bitmap.width, bitmap.height, matrix, true)
    }
}
