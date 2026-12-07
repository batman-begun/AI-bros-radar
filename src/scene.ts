import * as T from "three";
import { physicalState, normalized } from "./timeline";
import { buildDiorama } from "./diorama";
import { cinematic } from "./cinematic";
import { buildCosmos } from "./cosmos";
import { FocusCamera, type View } from "./navigation";
import { atlas, anchorFor } from "./research";
import { createGlyphField } from "./matrix/glyphField";
import { Morph, SHAPES, type Shape } from "./matrix/motion";
const seed = 640;
export function mountScene(host: HTMLElement) {
  const world = new T.Scene();
  world.background = new T.Color("#85afe3");
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.transmissionResolutionScale = 0.5;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  host.prepend(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 100),
    root = new T.Group();
  world.add(root);
  const diorama = buildDiorama(root),
    trailCurve = diorama.trailCurve;
  const cosmos = buildCosmos(world, camera);
  const floorMaterial = new T.MeshStandardMaterial({
    color: "#9db7e1",
    roughness: 0.96,
    transparent: true,
    depthWrite: false,
  });
  floorMaterial.onBeforeCompile = (s) => {
    s.vertexShader = "varying vec2 vFloor;\n" + s.vertexShader;
    s.vertexShader = s.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvFloor=position.xy;",
    );
    s.fragmentShader = "varying vec2 vFloor;\n" + s.fragmentShader;
    s.fragmentShader = s.fragmentShader.replace(
      "#include <alphamap_fragment>",
      "#include <alphamap_fragment>\ndiffuseColor.a*=1.-smoothstep(5.5,10.,length(vFloor));",
    );
  };
  const floor = new T.Mesh(new T.PlaneGeometry(24, 24), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.035;
  floor.receiveShadow = true;
  world.add(floor);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const glyphCanvas = document.createElement("canvas");
  glyphCanvas.width = 360;
  glyphCanvas.height = 480;
  const gx = glyphCanvas.getContext("2d")!;
  const glyphTexture = new T.CanvasTexture(glyphCanvas);
  const glyphs = createGlyphField(29, 37, seed);
  const morph = new Morph();
  const glass = new T.Mesh(
    new T.PlaneGeometry(0.47, 0.66),
    new T.MeshBasicMaterial({
      map: glyphTexture,
      transparent: true,
      depthWrite: false,
    }),
  );
  glass.position.set(-0.35, 1.36, 0.668);
  root.add(glass);
  function drawGlyphs(ms: number) {
    const w = morph.at(ms);
    gx.clearRect(0, 0, 360, 480);
    gx.font = "bold 12px monospace";
    const phase = reduced.matches ? 0 : ms * 0.0007;
    for (const g of glyphs) {
      const x = (g.x - 0.5) * 2,
        y = (g.y - 0.5) * 2;
      const breath = 1 + Math.sin(phase) * 0.025;
      const woman = Math.max(
        Math.exp(-((x / 0.26) ** 2 + ((y + 0.49) / 0.22) ** 2) * 3),
        Math.exp(
          -((x / (0.29 + 0.1 * (y + 0.1))) ** 2 + ((y + 0.01) / 0.53) ** 2) * 2,
        ),
        Math.exp(-((x / 0.42) ** 2 + ((y - 0.54) / 0.25) ** 2) * 2),
      );
      const ocean = Math.exp(
        -(((y - Math.sin(x * 5 + phase) * 0.16) / 0.3) ** 2),
      );
      const brain =
        Math.exp(-((x / 0.65) ** 2 + ((y + 0.08) / 0.6) ** 2) * 1.8) *
        (0.5 + 0.5 * Math.sin(x * 17 + y * 11 + phase));
      const a = (woman * w[0] + ocean * w[1] + brain * w[2]) * breath;
      if (a > 0.08) {
        gx.fillStyle = `rgba(255,241,173,${Math.min(1, a * (0.7 + g.tone * 0.5))})`;
        gx.fillText(String(g.bit), g.x * 360, g.y * 480);
      }
    }
    glyphTexture.needsUpdate = true;
  }
  const lighting = cinematic(renderer, world, camera);
  let timeline = 0.34,
    visible = true,
    disposed = false,
    contextLost = false,
    reading = false,
    last = 0,
    slow = 0;
  let width = 390,
    height = 490;
  const destination = (id: string) => {
    if (id === "home")
      return {
        target: [0, 5.8, 0] as [number, number, number],
        distance: width / height < 0.85 ? 26 : 24.5,
        min: 7,
        max: 43,
      };
    if (id === "receiver")
      return {
        target: [-0.35, 3.85, -0.4] as [number, number, number],
        distance: 6.3,
        min: 3,
        max: 15,
      };
    if (id === "terrain")
      return {
        target: [0.25, 0.85, 1] as [number, number, number],
        distance: 7.2,
        min: 3,
        max: 15,
      };
    return cosmos.destination(id);
  };
  const navigation = new FocusCamera(destination);
  const frames: number[] = [];
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    renderer.setSize(width, height);
    lighting.resize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    cosmos.resize(camera.aspect);
    if (navigation.current.focus === "home" && !navigation.moving) {
      navigation.current.target = destination("home")!.target;
      navigation.current.distance = destination("home")!.distance;
    }
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  function setTimeline(t: number) {
    timeline = normalized(t);
    host.dispatchEvent(new CustomEvent("timeline", { detail: timeline }));
  }
  function render(ms: number) {
    if (disposed) return;
    requestAnimationFrame(render);
    if (!visible || document.hidden || contextLost) return;
    if (last) {
      frames.push(ms - last);
      if (frames.length > 180) frames.shift();
    }
    last = ms;
    if (frames.length > 90 && ++slow % 120 === 0) {
      const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
      if (avg > 32 && renderer.getPixelRatio() > 1) {
        renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.2));
        lighting.resize(width, height);
      }
    }
    const state = physicalState(timeline);
    diorama.animate(state);
    navigation.tick(ms);
    const v = navigation.current;
    const target = new T.Vector3(...v.target);
    camera.position.set(
      target.x + Math.sin(v.azimuth) * Math.cos(v.elevation) * v.distance,
      target.y + Math.sin(v.elevation) * v.distance,
      target.z + Math.cos(v.azimuth) * Math.cos(v.elevation) * v.distance,
    );
    camera.lookAt(target);
    if (reading && width < 600)
      camera.setViewOffset(width, height, 0, height * 0.18, width, height);
    else camera.clearViewOffset();
    camera.updateMatrixWorld();
    host.dispatchEvent(new CustomEvent("scene-frame"));
    drawGlyphs(ms);
    renderer.info.autoReset = false;
    renderer.info.reset();
    lighting.render(
      timeline,
      !["home", "receiver", "terrain"].includes(navigation.current.focus),
    );
  }
  requestAnimationFrame(render);
  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    if (!visible) last = 0;
  });
  io.observe(host);
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    contextLost = true;
    host.classList.add("scene-lost");
    host.dispatchEvent(new CustomEvent("scene-lost"));
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    contextLost = false;
    host.classList.remove("scene-lost");
    host.dispatchEvent(new CustomEvent("scene-restored"));
    lighting.invalidate();
  });
  function projectTrail(t: number) {
    const p = trailCurve.getPoint(normalized(t)).project(camera);
    return { x: ((p.x + 1) * width) / 2, y: ((1 - p.y) * height) / 2 };
  }
  function nearestTrail(x: number, y: number) {
    let distance = Infinity,
      t = 0;
    for (let i = 0; i <= 100; i++) {
      const p = projectTrail(i / 100),
        d = Math.hypot(p.x - x, p.y - y);
      if (d < distance) {
        distance = d;
        t = i / 100;
      }
    }
    return { distance, t };
  }
  const geometryBudget = { meshes: 0, triangles: 0 };
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      geometryBudget.meshes++;
      geometryBudget.triangles +=
        (Math.min(
          o.geometry.drawRange.count,
          o.geometry.index?.count ?? o.geometry.attributes.position.count,
        ) /
          3) *
        (o instanceof T.InstancedMesh ? o.count : 1);
    }
  });
  return {
    setTimeline,
    nearestTrail(x: number, y: number) {
      return navigation.current.focus === "home"
        ? nearestTrail(x, y)
        : { distance: Infinity, t: timeline };
    },
    projectTrail,
    destination,
    reader(open: boolean) {
      reading = open;
    },
    focus(id: string) {
      navigation.go(id, performance.now(), reduced.matches);
    },
    interrupt() {
      navigation.interrupt(performance.now());
    },
    snapshot() {
      return navigation.snapshot();
    },
    restore(view: View) {
      return navigation.restore(view);
    },
    highlight(ids: string[]) {
      cosmos.highlight(ids);
    },
    project(id: string) {
      const point = cosmos.position(id);
      if (!point) return;
      const p = point.project(camera);
      return {
        x: ((p.x + 1) * width) / 2,
        y: ((1 - p.y) * height) / 2,
        visible: p.z > -1 && p.z < 1,
      };
    },
    pick(x: number, y: number) {
      const active = anchorFor(navigation.current.focus);
      const candidates = [
        ...atlas.anchors.map((a) => ({
          id: a.id,
          radius: a.region === "nebula" ? 36 : 28,
          anchor: true,
        })),
        ...atlas.regions.map((r) => ({ id: r.id, radius: 48, anchor: false })),
      ];
      let hit: string | undefined,
        best = Infinity;
      for (const c of candidates) {
        const a = anchorFor(c.id);
        if (
          c.anchor &&
          navigation.current.focus !== "home" &&
          a?.region !== (active?.region ?? navigation.current.focus)
        )
          continue;
        const point = cosmos.position(c.id)!;
        const p = point.project(camera);
        if (p.z < -1 || p.z > 1) continue;
        const distance = Math.hypot(
          ((p.x + 1) * width) / 2 - x,
          ((1 - p.y) * height) / 2 - y,
        );
        const score = distance + (c.anchor ? 0 : 25);
        if (distance < c.radius && score < best) {
          best = score;
          hit = c.id;
        }
      }
      return hit;
    },
    get timeline() {
      return timeline;
    },
    orbit(dx: number, dy: number) {
      navigation.orbit(dx, dy, performance.now());
    },
    zoom(f: number) {
      navigation.zoom(f, performance.now());
    },
    inspect(detail: "receiver" | "terrain" | null) {
      navigation.go(detail ?? "home", performance.now(), true);
    },
    view(shape: Shape) {
      morph.set(shape, performance.now());
      if (reduced.matches) morph.settle();
    },
    reset() {
      navigation.go("home", performance.now(), true);
      setTimeline(0.34);
      morph.set("woman", performance.now());
      if (reduced.matches) morph.settle();
    },
    diagnostics() {
      return {
        seed,
        viewport: [width, height],
        pixelRatio: renderer.getPixelRatio(),
        frames: frames.length,
        meanMs: frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length),
        timeline,
        camera: [
          navigation.current.azimuth,
          navigation.current.elevation,
          navigation.current.distance,
        ],
        navigation: navigation.snapshot(),
        traveling: navigation.moving,
        cameraPosition: camera.position.toArray(),
        state: physicalState(timeline),
        pose: diorama.moving.map((o) => [
          ...o.position.toArray(),
          o.rotation.x,
          o.rotation.y,
          o.rotation.z,
          ...o.scale.toArray(),
        ]),
        weights: morph.at(performance.now()),
        shapes: SHAPES,
        geometryBudget,
        cosmos: cosmos.diagnostics(),
        renderer: { ...renderer.info.render },
      };
    },
    dispose() {
      disposed = true;
      ro.disconnect();
      io.disconnect();
      const materials = new Set<T.Material>(),
        textures = new Set<T.Texture>();
      world.traverse((o) => {
        if (
          o instanceof T.Mesh ||
          o instanceof T.Points ||
          o instanceof T.Line
        ) {
          o.geometry.dispose();
          if (o instanceof T.InstancedMesh) o.dispose();
          for (const m of Array.isArray(o.material) ? o.material : [o.material])
            materials.add(m);
        }
      });
      for (const m of materials) {
        for (const v of Object.values(m))
          if (v instanceof T.Texture) textures.add(v);
        m.dispose();
      }
      textures.forEach((t) => t.dispose());
      lighting.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
