import * as T from "three";
import { random, noise } from "./sculpt";

/** The new reference's sky is a procedural stage; planets and rings remain real 3D meshes. */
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
  camera.add(stage);
  world.add(camera);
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
  stage.add(sky);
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
  makePlanet("mars", 0.28, mars);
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
    color: "#d6c7ad",
    roughness: 0.96,
  });
  for (let i = 0; i < 6; i++) {
    const moon = new T.Mesh(
      new T.IcosahedronGeometry(0.065 + i * 0.008, 3),
      moonMat,
    );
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
      -26 + (rand() - 0.5) * 0.1,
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
  core.position.z = -25.9;
  galaxy.add(core);
  const nebula = new T.Mesh(
    new T.PlaneGeometry(1.65, 1.65),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vUv;void main(){vec2 p=(vUv-.5)*2.;float r=length(p);float core=exp(-r*r*150.);float ray=exp(-abs(p.x+p.y*.23)*85.)*exp(-r*9.);float mist=exp(-r*r*5.)*(.5+.5*sin(atan(p.y,p.x)*5.+r*23.))*.1;gl_FragColor=vec4(mix(vec3(.7,.27,.5),vec3(1.,.93,.87),core),core+ray*.6+mist);}`,
    }),
  );
  stage.add(nebula);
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
  return {
    resize(aspect: number) {
      const halfH = Math.tan(T.MathUtils.degToRad(camera.fov / 2)) * 26,
        halfW = halfH * aspect;
      const portrait = aspect < 0.85;
      const size = portrait ? Math.min(1, halfW / 4.1) : 0.85;
      saturn.position.set(-halfW * (portrait ? 0.46 : 0.36), halfH * 0.26, -26);
      saturn.scale.setScalar(size);
      giant.position.set(halfW * (portrait ? 0.45 : 0.32), halfH * 0.31, -26);
      giant.scale.setScalar(size);
      mars.position.set(-halfW * 0.68, halfH * -0.12, -26);
      nebula.position.set(halfW * 0.49, -halfH * 0.08, -26);
      nebula.scale.setScalar(size);
      mars.scale.setScalar(size);
      galaxy.position.set(-halfW * 0.03, halfH * 0.72, 0);
      galaxy.scale.setScalar(portrait ? size : 1.1);
      sky.scale.set((halfW * 60) / 26, (halfH * 60) / 26, 1);
      (sky.material as T.ShaderMaterial).uniforms.aspect.value = aspect;
    },
    setVisible(value: boolean) {
      saturn.visible =
        giant.visible =
        mars.visible =
        galaxy.visible =
        nebula.visible =
          value;
    },
    diagnostics() {
      return { planets: 3, moons: 6, galaxyPoints: 3500, source: "procedural" };
    },
  };
}
