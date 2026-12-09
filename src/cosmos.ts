import * as T from "three";
import { random, noise } from "./sculpt";
import { atlas, anchorFor } from "./research";

/** Deterministic world-space celestial regions; only the distant sky follows the camera. */
function planetMap(kind: "giant" | "saturn" | "mars") {
  const width = 1024,
    height = 512,
    data = new Uint8Array(width * height * 4);
  const light = new T.Color("#f7dfb6").convertLinearToSRGB();
  const warm = new T.Color(
    kind === "mars" ? "#b54c23" : "#d48e65",
  ).convertLinearToSRGB();
  const cool = new T.Color("#9daabd").convertLinearToSRGB();
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const u = x / width,
        v = y / height;
      const turbulence =
        noise(u * 28, v * 32) * 0.6 +
        noise(u * 69, v * 61) * 0.27 +
        noise(u * 135, v * 147) * 0.13;
      const warp =
        v +
        0.023 * Math.sin(u * 36 + Math.sin(v * 41) * 2) +
        0.014 * (turbulence - 0.5);
      let band =
        0.5 +
        0.5 * Math.sin(warp * (kind === "saturn" ? 72 : 105) + turbulence * 4);
      band =
        band * 0.75 +
        (0.5 + 0.5 * Math.sin(warp * 215 + turbulence * 7)) * 0.25;
      const c = light
        .clone()
        .lerp(
          warm,
          Math.pow(band, kind === "giant" ? 1.1 : 2) *
            (kind === "giant" ? 0.94 : 0.67),
        );
      if (kind === "giant") {
        c.lerp(cool, Math.pow(0.5 + 0.5 * Math.sin(warp * 59 + 1), 8) * 0.4);
        const dx = (u - 0.5) * 18,
          dy = (v - 0.4) * 53;
        const vortex = Math.exp(-(dx * dx + dy * dy) * 0.35);
        c.lerp(
          new T.Color("#c76b43").convertLinearToSRGB(),
          0.86 * vortex * (0.65 + 0.35 * Math.sin(Math.hypot(dx, dy) * 9)),
        );
      }
      if (kind === "mars")
        c.copy(warm)
          .lerp(light, 0.2 + turbulence * 0.45)
          .multiplyScalar(0.6 + noise(u * 17, v * 19) * 0.6);
      const i = (y * width + x) * 4;
      data.set([c.r * 255, c.g * 255, c.b * 255, 255], i);
    }
  const texture = new T.DataTexture(data, width, height, T.RGBAFormat);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = T.RepeatWrapping;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
export function buildCosmos(world: T.Scene, camera: T.PerspectiveCamera) {
  const stage = new T.Group();
  world.add(stage, camera);
  const backdrop = new T.Group();
  camera.add(backdrop);
  // Sky scattering, sunlight and long, broken wisps. No photo or image input.
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      uniforms: { aspect: { value: 1 } },
      vertexShader: `varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragmentShader: `varying vec2 vUv; uniform float aspect;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec2 p=vUv;float f=n(p*vec2(8.,22.))*.6+n(p*vec2(25.,57.))*.27+n(p*vec2(83.,121.))*.13;
float wisps=pow(smoothstep(.47,.83,n(vec2(p.x*18.+f*3.,p.y*90.+p.x*27.))*.65+n(p*vec2(45.,193.))*.35),3.);
vec3 sky=mix(vec3(.29,.48,.9),vec3(.065,.23,.65),p.y);
float sun=exp(-length((p-vec2(.0,.98))*vec2(aspect,1.))*6.);
sky=mix(sky,vec3(1.,.78,.56),sun*.7);sky=mix(sky,vec3(.93,.93,1.),wisps*smoothstep(.42,.74,f)*.32);
gl_FragColor=vec4(sky,1.);}`,
    }),
  );
  sky.position.z = -60;
  sky.renderOrder = -1000;
  backdrop.add(sky);
  const saturn = new T.Group(),
    giant = new T.Group(),
    mars = new T.Group();
  stage.add(saturn, giant, mars);
  const makePlanet = (
    kind: "giant" | "saturn" | "mars",
    radius: number,
    parent: T.Group,
  ) => {
    const map = planetMap(kind);
    const m = new T.Mesh(
      new T.SphereGeometry(radius, 96, 64),
      new T.MeshPhysicalMaterial({
        map,
        roughness: 0.84,
        metalness: 0,
        clearcoat: 0.02,
        envMapIntensity: 0.35,
      }),
    );
    m.rotation.set(0, -1.35, 0.25);
    parent.add(m);
    return m;
  };
  makePlanet("saturn", 0.78, saturn);
  makePlanet("giant", 1.12, giant);
  makePlanet("mars", 0.38, mars);
  const ringGeometry = new T.RingGeometry(1.03, 1.64, 256, 1);
  const p = ringGeometry.attributes.position,
    uv = ringGeometry.attributes.uv;
  for (let i = 0; i < p.count; i++)
    uv.setXY(i, (Math.hypot(p.getX(i), p.getY(i)) - 1.03) / 0.61, 0.5);
  const ringData = new Uint8Array(1024 * 4);
  for (let i = 0; i < 1024; i++) {
    const t = i / 1024,
      band = noise(t * 63, 2),
      gap = (t > 0.56 && t < 0.6) || (t > 0.87 && t < 0.89);
    const c = new T.Color("#e4c999")
      .lerp(new T.Color("#8e9caf"), band * 0.8)
      .convertLinearToSRGB();
    ringData.set(
      [c.r * 255, c.g * 255, c.b * 255, gap ? 15 : 140 + band * 100],
      i * 4,
    );
  }
  const ringMap = new T.DataTexture(ringData, 1024, 1);
  ringMap.needsUpdate = true;
  ringMap.colorSpace = T.SRGBColorSpace;
  ringMap.magFilter = T.LinearFilter;
  const rings = new T.Mesh(
    ringGeometry,
    new T.MeshStandardMaterial({
      map: ringMap,
      transparent: true,
      side: T.DoubleSide,
      roughness: 0.9,
      depthWrite: false,
    }),
  );
  rings.rotation.set(1.12, 0.13, 0.12);
  saturn.add(rings);
  saturn.rotation.z = 0.36;
  const rand = random(806);
  const moonMat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
  });
  for (let i = 0; i < 6; i++) {
    const moonGeometry = new T.IcosahedronGeometry(0.065 + i * 0.008, 3);
    const vertices = moonGeometry.attributes.position,
      shades = [];
    for (let j = 0; j < vertices.count; j++) {
      const x = vertices.getX(j),
        y = vertices.getY(j),
        z = vertices.getZ(j);
      const grain = noise(x * 160 + y * 70, z * 170 - y * 33);
      const scale = 1 + (grain - 0.5) * 0.1;
      vertices.setXYZ(j, x * scale, y * scale, z * scale);
      const c = new T.Color("#a39885").multiplyScalar(0.45 + grain * 0.55);
      shades.push(c.r, c.g, c.b);
    }
    moonGeometry.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
    moonGeometry.computeVertexNormals();
    const moon = new T.Mesh(moonGeometry, moonMat);
    moon.position.set(1.2 + i * 0.2, -0.35 + i * 0.24, 0.05);
    giant.add(moon);
  }
  // Elliptical spiral cloud of dust/points, with a soft core behind it.
  const galaxy = new T.Group();
  stage.add(galaxy);
  galaxy.rotation.z = 0.33;
  const positions = [],
    colors = [];
  for (let i = 0; i < 3500; i++) {
    const r = Math.pow(rand(), 0.72) * 2.8,
      arm = i % 3;
    const a =
      r * 2.8 + (arm * Math.PI * 2) / 3 + (rand() - 0.5) * (0.25 + r * 0.38);
    positions.push(
      Math.cos(a) * r,
      Math.sin(a) * r * 0.31 + (rand() - 0.5) * 0.09,
      (rand() - 0.5) * 0.22,
    );
    const c = new T.Color().setRGB(
      1,
      0.65 + rand() * 0.25,
      0.42 + rand() * 0.35,
    );
    colors.push(c.r, c.g, c.b);
  }
  const dustG = new T.BufferGeometry();
  dustG.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  dustG.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const dust = new T.Points(
    dustG,
    new T.PointsMaterial({
      size: 0.009,
      vertexColors: true,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  galaxy.add(dust);
  const core = new T.Mesh(
    new T.PlaneGeometry(6.0, 2.4),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float arms=pow(.5+.5*cos(atan(p.y,p.x)*3.-r*14.),7.);float a=exp(-r*r*9.)*.4+arms*exp(-r*2.8)*(1.-smoothstep(.6,1.,r))*.5;float core=exp(-r*r*150.);gl_FragColor=vec4(mix(vec3(1.,.45,.27),vec3(1.,.88,.65),core),a+core*.7);}`,
    }),
  );
  core.position.z = 0.1;
  galaxy.add(core);
  // Several intersecting clouds plus a 3D particle volume remain deep under orbit.
  const nebula = new T.Group();
  stage.add(nebula);
  const cloudPositions = [],
    cloudColors = [];
  for (let i = 0; i < 1600; i++) {
    const a = rand() * Math.PI * 2,
      r = Math.pow(rand(), 0.6) * 1.3;
    cloudPositions.push(
      Math.cos(a) * r,
      Math.sin(a) * r * 0.7,
      (rand() - 0.5) * (1.4 - r * 0.5),
    );
    const c = new T.Color().setHSL(0.06 + rand() * 0.68, 0.55, 0.65);
    cloudColors.push(c.r, c.g, c.b);
  }
  const cloudGeometry = new T.BufferGeometry();
  cloudGeometry.setAttribute(
    "position",
    new T.Float32BufferAttribute(cloudPositions, 3),
  );
  cloudGeometry.setAttribute(
    "color",
    new T.Float32BufferAttribute(cloudColors, 3),
  );
  nebula.add(
    new T.Points(
      cloudGeometry,
      new T.ShaderMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `varying vec3 vColor;void main(){vColor=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(30./-p.z,1.,28.);}`,
        fragmentShader: `varying vec3 vColor;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;gl_FragColor=vec4(vColor,exp(-r*5.)*.5);}`,
      }),
    ),
  );
  // Sparse mineral dust satellites sit along two orbital arcs, not a uniform starfield.
  const orbitPos = [];
  for (let i = 0; i < 1000; i++) {
    const a = rand() * Math.PI * 2,
      r = 1.9 + rand() * 0.3;
    orbitPos.push(
      Math.cos(a) * r,
      Math.sin(a) * r * 0.43,
      (rand() - 0.5) * 0.12,
    );
  }
  const orbitG = new T.BufferGeometry();
  orbitG.setAttribute("position", new T.Float32BufferAttribute(orbitPos, 3));
  const orbitMat = new T.PointsMaterial({
    color: "#fbe3b0",
    size: 0.012,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  saturn.add(new T.Points(orbitG, orbitMat));
  const otherDust = new T.Points(orbitG, orbitMat);
  otherDust.scale.setScalar(0.9);
  giant.add(otherDust);
  // Freeze the accepted portrait staging into world coordinates once. Resize never
  // relocates regions/anchors, so a journey changes emphasis rather than geography.
  const reference = new T.PerspectiveCamera(33, 1080 / 1920, 0.1, 100);
  reference.position.set(
    Math.sin(0.5) * Math.cos(0.3) * 26,
    5.8 + Math.sin(0.3) * 26,
    Math.cos(0.5) * Math.cos(0.3) * 26,
  );
  reference.lookAt(0, 5.8, 0);
  reference.updateMatrixWorld();
  const place = (object: T.Object3D, x: number, y: number, z: number) =>
    object.position.copy(
      new T.Vector3(x, y, z).applyMatrix4(reference.matrixWorld),
    );
  place(saturn, -1.9, 2.03, -26);
  place(giant, 1.86, 2.42, -26);
  place(mars, -2.7, -0.65, -26);
  place(nebula, 2.9, 0.25, -28);
  nebula.scale.setScalar(0.72);
  place(galaxy, -0.12, 5.55, -26);
  galaxy.quaternion.premultiply(reference.quaternion);
  const regions: Record<string, T.Group> = {
    jupiter: giant,
    saturn,
    mars,
    nebula,
  };
  const anchors = new Map<string, T.Object3D>();
  for (const a of atlas.anchors) {
    const cloud = a.region === "nebula";
    const shape = new T.IcosahedronGeometry(cloud ? 0.12 : 0.13, 4);
    const positions = shape.attributes.position,
      tones = [];
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i),
        y = positions.getY(i),
        z = positions.getZ(i);
      const n = noise(x * 93 + y * 31, z * 87 - y * 43),
        grain = noise(x * 211, z * 233);
      const scale = 1 + (n - 0.5) * 0.11;
      positions.setXYZ(i, x * scale, y * scale, z * scale);
      const c = new T.Color(cloud ? "#ffcf9d" : "#b7aa95").multiplyScalar(
        0.48 + n * 0.35 + grain * 0.17,
      );
      tones.push(c.r, c.g, c.b);
    }
    shape.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
    shape.computeVertexNormals();
    const marker = new T.Mesh(
      shape,
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.94,
        emissive: cloud ? "#b76c3e" : "#000000",
        emissiveIntensity: cloud ? 0.5 : 0,
      }),
    );
    marker.position.fromArray(a.offset);
    regions[a.region].add(marker);
    const halo = new T.Mesh(
      new T.TorusGeometry(cloud ? 0.29 : 0.23, 0.012, 6, 48),
      new T.MeshBasicMaterial({
        color: cloud ? "#ffe4b1" : "#d4e7f3",
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
    );
    halo.rotation.x = 0.5;
    marker.add(halo);
    anchors.set(a.id, marker);
  }
  stage.updateMatrixWorld(true);
  const position = (id: string) =>
    (anchors.get(id) ?? regions[id])?.getWorldPosition(new T.Vector3());
  const paths = new T.Group();
  stage.add(paths);
  function clearPaths() {
    for (const child of [...paths.children]) {
      const line = child as T.Line;
      line.geometry.dispose();
      (line.material as T.Material).dispose();
      paths.remove(child);
    }
  }
  return {
    position,
    destination(id: string) {
      const p = position(id);
      if (!p) return;
      const anchor = anchorFor(id);
      const region = anchor?.region ?? id;
      const distance =
        region === "jupiter"
          ? 5.8
          : region === "saturn"
            ? 6.3
            : region === "mars"
              ? 3.2
              : 4.2;
      const framing = anchor ? 1 : Math.max(1, 0.85 / camera.aspect);
      return {
        target: p.toArray() as [number, number, number],
        distance: anchor ? distance * 0.82 : distance * framing,
        min: anchor ? 1.2 : region === "mars" ? 1.5 : 2.7,
        max: Math.max(12, distance * framing * 1.6),
      };
    },
    highlight(ids: string[]) {
      clearPaths();
      for (let i = 0; i < ids.length - 1; i++) {
        const from = position(ids[i]),
          to = position(ids[i + 1]);
        if (!from || !to) continue;
        const middle = from
          .clone()
          .lerp(to, 0.5)
          .add(new T.Vector3(0, 0.6, 0));
        const curve = new T.QuadraticBezierCurve3(from, middle, to);
        const line = new T.Line(
          new T.BufferGeometry().setFromPoints(curve.getPoints(64)),
          new T.LineDashedMaterial({
            color: 0xffe8b4,
            transparent: true,
            opacity: 0.7,
            dashSize: 0.12,
            gapSize: 0.09,
            depthWrite: false,
          }),
        );
        line.computeLineDistances();
        paths.add(line);
      }
    },
    resize(aspect: number) {
      const halfH = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * 60;
      sky.scale.set(halfH * aspect, halfH, 1);
      (sky.material as T.ShaderMaterial).uniforms.aspect.value = aspect;
    },
    diagnostics() {
      return {
        planets: 3,
        moons: 10,
        galaxyPoints: 3500,
        nebulaPoints: 1600,
        source: "procedural",
        worldSpace: true,
        regions: Object.fromEntries(
          Object.entries(regions).map(([id, o]) => [
            id,
            o.getWorldPosition(new T.Vector3()).toArray(),
          ]),
        ),
        anchors: Object.fromEntries(
          [...anchors].map(([id, o]) => [
            id,
            o.getWorldPosition(new T.Vector3()).toArray(),
          ]),
        ),
      };
    },
  };
}
