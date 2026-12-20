package app.riserep.posecamera

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.os.SystemClock
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.pose.PoseDetection
import com.google.mlkit.vision.pose.PoseLandmark
import com.google.mlkit.vision.pose.defaults.PoseDetectorOptions
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * CameraX preview + ML Kit on-device pose detection. Sends normalized joints to JS.
 * Frames are analyzed in memory only.
 */
class PoseCameraView(context: Context, appContext: AppContext) : ExpoView(context, appContext) {
  private val onPose by EventDispatcher()
  private val onCameraError by EventDispatcher()

  var maxFps: Double = 15.0
  private val previewView = PreviewView(context).apply {
    layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
    scaleType = PreviewView.ScaleType.FILL_CENTER
    implementationMode = PreviewView.ImplementationMode.COMPATIBLE
  }
  private val executor: ExecutorService = Executors.newSingleThreadExecutor()
  private val detector = PoseDetection.getClient(
    PoseDetectorOptions.Builder().setDetectorMode(PoseDetectorOptions.STREAM_MODE).build())
  private var provider: ProcessCameraProvider? = null
  private var facingFront = true
  private var active = false
  private var lastFrame = 0L
  @Volatile private var busy = false

  private val landmarkNames = listOf(
    PoseLandmark.NOSE to "nose",
    PoseLandmark.LEFT_SHOULDER to "leftShoulder", PoseLandmark.RIGHT_SHOULDER to "rightShoulder",
    PoseLandmark.LEFT_ELBOW to "leftElbow", PoseLandmark.RIGHT_ELBOW to "rightElbow",
    PoseLandmark.LEFT_WRIST to "leftWrist", PoseLandmark.RIGHT_WRIST to "rightWrist",
    PoseLandmark.LEFT_HIP to "leftHip", PoseLandmark.RIGHT_HIP to "rightHip",
    PoseLandmark.LEFT_KNEE to "leftKnee", PoseLandmark.RIGHT_KNEE to "rightKnee",
    PoseLandmark.LEFT_ANKLE to "leftAnkle", PoseLandmark.RIGHT_ANKLE to "rightAnkle",
  )

  init {
    addView(previewView)
  }

  // React Native lays out children itself; make sure the PreviewView fills us.
  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) {
    super.onLayout(changed, l, t, r, b)
    previewView.layout(0, 0, r - l, b - t)
  }

  fun setFacing(facing: String) {
    val front = facing != "back"
    if (front == facingFront) return
    facingFront = front
    if (active) bind()
  }

  fun setActive(value: Boolean) {
    active = value
    if (value) bind() else provider?.unbindAll()
  }

  private fun bind() {
    if (ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
      onCameraError(mapOf("message" to "Camera permission not granted"))
      return
    }
    val owner = appContext.currentActivity as? LifecycleOwner
    if (owner == null) {
      onCameraError(mapOf("message" to "No activity"))
      return
    }
    val future = ProcessCameraProvider.getInstance(context)
    future.addListener({
      try {
        val p = future.get()
        provider = p
        val preview = Preview.Builder().build().also { it.setSurfaceProvider(previewView.surfaceProvider) }
        val analysis = ImageAnalysis.Builder()
          .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
          .build()
        analysis.setAnalyzer(executor) { image -> analyze(image) }
        val selector = if (facingFront) CameraSelector.DEFAULT_FRONT_CAMERA else CameraSelector.DEFAULT_BACK_CAMERA
        p.unbindAll()
        p.bindToLifecycle(owner, selector, preview, analysis)
      } catch (e: Exception) {
        onCameraError(mapOf("message" to (e.message ?: "Camera failed to start")))
      }
    }, ContextCompat.getMainExecutor(context))
  }

  @SuppressLint("UnsafeOptInUsageError")
  private fun analyze(image: ImageProxy) {
    val now = SystemClock.elapsedRealtime()
    val media = image.image
    if (busy || media == null || now - lastFrame < (1000.0 / maxFps).toLong()) {
      image.close()
      return
    }
    lastFrame = now
    busy = true
    val rotation = image.imageInfo.rotationDegrees
    // After rotation, width/height swap for portrait frames.
    val w = if (rotation == 90 || rotation == 270) image.height else image.width
    val h = if (rotation == 90 || rotation == 270) image.width else image.height
    val input = InputImage.fromMediaImage(media, rotation)
    detector.process(input)
      .addOnSuccessListener { pose ->
        val points = HashMap<String, List<Double>>()
        for ((type, name) in landmarkNames) {
          val lm = pose.getPoseLandmark(type) ?: continue
          var x = lm.position.x / w.toDouble()
          val y = lm.position.y / h.toDouble()
          if (facingFront) x = 1.0 - x // match the mirrored preview
          points[name] = listOf(x, y, lm.inFrameLikelihood.toDouble())
        }
        post { onPose(mapOf("points" to points, "t" to now.toDouble())) }
      }
      .addOnCompleteListener {
        busy = false
        image.close()
      }
  }

  fun release() {
    active = false
    try { provider?.unbindAll() } catch (_: Exception) {}
    detector.close()
    executor.shutdown()
  }
}
