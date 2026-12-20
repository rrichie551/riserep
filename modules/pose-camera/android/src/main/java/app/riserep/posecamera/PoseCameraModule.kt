package app.riserep.posecamera

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class PoseCameraModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("PoseCamera")

    View(PoseCameraView::class) {
      Events("onPose", "onCameraError")

      Prop("active") { view: PoseCameraView, active: Boolean -> view.setActive(active) }
      Prop("facing") { view: PoseCameraView, facing: String -> view.setFacing(facing) }
      Prop("maxFps") { view: PoseCameraView, fps: Double -> view.maxFps = fps.coerceIn(2.0, 30.0) }

      OnViewDestroys { view: PoseCameraView -> view.release() }
    }
  }
}
