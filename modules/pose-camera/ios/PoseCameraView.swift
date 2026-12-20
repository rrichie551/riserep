import AVFoundation
import ExpoModulesCore
import UIKit
import Vision

/// Camera preview that runs Apple's on-device body pose detection (Vision) on each frame and
/// sends normalized joint positions to JS. No frames leave the device or get stored.
class PoseCameraView: ExpoView, AVCaptureVideoDataOutputSampleBufferDelegate {
  let onPose = EventDispatcher()
  let onCameraError = EventDispatcher()

  var maxFps: Double = 15
  private let session = AVCaptureSession()
  private let previewLayer = AVCaptureVideoPreviewLayer()
  private let videoQueue = DispatchQueue(label: "app.riserep.posecamera.video")
  private let output = AVCaptureVideoDataOutput()
  private var position: AVCaptureDevice.Position = .front
  private var configured = false
  private var wantsActive = false
  private var lastFrameTime: CFTimeInterval = 0
  private lazy var request = VNDetectHumanBodyPoseRequest()

  private static let jointMap: [(VNHumanBodyPoseObservation.JointName, String)] = [
    (.nose, "nose"),
    (.leftShoulder, "leftShoulder"), (.rightShoulder, "rightShoulder"),
    (.leftElbow, "leftElbow"), (.rightElbow, "rightElbow"),
    (.leftWrist, "leftWrist"), (.rightWrist, "rightWrist"),
    (.leftHip, "leftHip"), (.rightHip, "rightHip"),
    (.leftKnee, "leftKnee"), (.rightKnee, "rightKnee"),
    (.leftAnkle, "leftAnkle"), (.rightAnkle, "rightAnkle"),
  ]

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    clipsToBounds = true
    backgroundColor = .black
    previewLayer.session = session
    previewLayer.videoGravity = .resizeAspectFill
    layer.addSublayer(previewLayer)
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    previewLayer.frame = bounds
  }

  func setFacing(_ p: AVCaptureDevice.Position) {
    guard p != position else { return }
    position = p
    videoQueue.async { [weak self] in
      guard let self = self else { return }
      if self.configured {
        self.session.beginConfiguration()
        self.session.inputs.forEach { self.session.removeInput($0) }
        self.addInput()
        self.orientConnection()
        self.session.commitConfiguration()
      }
    }
  }

  func setActive(_ active: Bool) {
    wantsActive = active
    videoQueue.async { [weak self] in
      guard let self = self else { return }
      if active {
        if !self.configured { self.configure() }
        if self.configured && !self.session.isRunning { self.session.startRunning() }
      } else if self.session.isRunning {
        self.session.stopRunning()
      }
    }
  }

  private func configure() {
    guard AVCaptureDevice.authorizationStatus(for: .video) == .authorized else {
      onCameraError(["message": "Camera permission not granted"])
      return
    }
    session.beginConfiguration()
    session.sessionPreset = .vga640x480
    addInput()
    output.alwaysDiscardsLateVideoFrames = true
    output.videoSettings = [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_420YpCbCr8BiPlanarFullRange]
    output.setSampleBufferDelegate(self, queue: videoQueue)
    if session.canAddOutput(output) { session.addOutput(output) }
    orientConnection()
    session.commitConfiguration()
    configured = true
  }

  private func addInput() {
    guard
      let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: position)
        ?? AVCaptureDevice.default(for: .video),
      let input = try? AVCaptureDeviceInput(device: device),
      session.canAddInput(input)
    else {
      onCameraError(["message": "No camera available"])
      return
    }
    session.addInput(input)
  }

  /// Deliver upright (portrait) frames, mirrored for the front camera, so Vision's
  /// coordinates line up with what the user sees in the preview.
  private func orientConnection() {
    guard let connection = output.connection(with: .video) else { return }
    if #available(iOS 17.0, *) {
      if connection.isVideoRotationAngleSupported(90) { connection.videoRotationAngle = 90 }
    } else if connection.isVideoOrientationSupported {
      connection.videoOrientation = .portrait
    }
    if connection.isVideoMirroringSupported {
      connection.automaticallyAdjustsVideoMirroring = false
      connection.isVideoMirrored = position == .front
    }
  }

  func captureOutput(_ output: AVCaptureOutput, didOutput sampleBuffer: CMSampleBuffer, from connection: AVCaptureConnection) {
    let now = CACurrentMediaTime()
    guard now - lastFrameTime >= 1.0 / maxFps else { return }
    lastFrameTime = now
    guard let pixelBuffer = CMSampleBufferGetImageBuffer(sampleBuffer) else { return }
    let handler = VNImageRequestHandler(cvPixelBuffer: pixelBuffer, orientation: .up, options: [:])
    do {
      try handler.perform([request])
    } catch {
      return
    }
    var points: [String: [Double]] = [:]
    if let observation = request.results?.first,
       let recognized = try? observation.recognizedPoints(.all) {
      for (joint, name) in Self.jointMap {
        if let p = recognized[joint], p.confidence > 0 {
          // Vision uses a bottom-left origin; JS expects top-left.
          points[name] = [Double(p.location.x), Double(1 - p.location.y), Double(p.confidence)]
        }
      }
    }
    let t = now * 1000
    DispatchQueue.main.async { [weak self] in
      self?.onPose(["points": points, "t": t])
    }
  }

  deinit {
    if session.isRunning { session.stopRunning() }
  }
}
