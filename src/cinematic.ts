import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// GTAOPass calls this virtual method during construction. Its normal implementation
// uses unseeded SimplexNoise; the replacement keeps contact shading reproducible.
class StableGTAO extends GTAOPass {
  _generateNoise(size = 64) {
    let state = 640;
    const pixels = new Uint8Array(size * size * 4);
    for (let i = 0; i < pixels.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      pixels[i] = state >>> 24;
    }
    const tex = new T.DataTexture(
      pixels,
      size,
      size,
      T.RGBAFormat,
      T.UnsignedByteType,
    );
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }
}
export function cinematic(
  renderer: T.WebGLRenderer,
  world: T.Scene,
  camera: T.Camera,
) {
  const room = new RoomEnvironment(),
    pmrem = new T.PMREMGenerator(renderer),
    environment = pmrem.fromScene(room, 0.035);
  world.environment = environment.texture;
  world.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();
  world.add(new T.HemisphereLight("#bed9ff", "#775329", 0.65));
  const key = new T.DirectionalLight("#ffe1ad", 4.8);
  key.position.set(-3.5, 7, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -6,
    right: 6,
    top: 6,
    bottom: -6,
    near: 0.5,
    far: 24,
  });
  key.shadow.normalBias = 0.006;
  key.shadow.bias = -0.0001;
  key.shadow.radius = 3.6;
  key.shadow.blurSamples = 8;
  world.add(key);
  const rim = new T.DirectionalLight("#c8d9ef", 1.2);
  rim.position.set(3, 5, -4);
  world.add(rim);
  const fill = new T.DirectionalLight("#d6dfeb", 0.48);
  fill.position.set(6, 2, 4);
  world.add(fill);
  const target = new T.WebGLRenderTarget(390, 490, {
    type: T.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(world, camera));
  const ao = new StableGTAO(world, camera, 390, 490);
  ao.updateGtaoMaterial({
    radius: 0.3,
    thickness: 1,
    distanceExponent: 1.5,
    distanceFallOff: 1,
    scale: 1,
    samples: 12,
  });
  ao.updatePdMaterial({ radius: 5, samples: 8 });
  ao.blendIntensity = 1.25;
  composer.addPass(ao);
  const bloom = new UnrealBloomPass(new T.Vector2(390, 490), 0.18, 0.35, 1.4);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  renderer.shadowMap.autoUpdate = false;
  let shadowTimeline = NaN;
  return {
    invalidate() {
      shadowTimeline = NaN;
    },
    render(timeline: number, local = false) {
      ao.enabled = !local;
      renderer.shadowMap.needsUpdate = timeline !== shadowTimeline;
      composer.render(0);
      shadowTimeline = timeline;
    },
    resize(w: number, h: number) {
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
      const scale = w > 900 ? 0.72 : 1;
      ao.setSize(
        Math.round(w * renderer.getPixelRatio() * scale),
        Math.round(h * renderer.getPixelRatio() * scale),
      );
    },
    dispose() {
      ao.dispose();
      bloom.dispose();
      composer.dispose();
      environment.dispose();
    },
  };
}
