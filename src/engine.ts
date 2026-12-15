import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export type SceneGame = {
  dispose?: () => void;
  tick: (dt: number) => void;
  action?: (action: string) => void;
  drag?: (dx: number, dy: number) => void;
  hover?: (x: number, y: number) => void;
  tap?: (x: number, y: number) => void;
};
export type Status = {
  score: number;
  line: string;
  hint: string;
  phase?: number;
};
export function stage(
  canvas: HTMLCanvasElement,
  update: (s: Status) => void,
  end: (score: number, details: string) => void,
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  }),
) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(52, 1, 0.06, 240);
  const sky = new T.HemisphereLight(0xfffaff, 0xc9bfdf, 1.85);
  const sun = new T.DirectionalLight(0xfff1cd, 2.35);
  sun.position.set(6, 12, 5);
  scene.add(sun, sky);
  const keys = new Set<string>();
  const axis = (a: string, b: string) =>
    Number(keys.has(a)) - Number(keys.has(b));
  const mats = new Map<string, T.Material>(),
    geos = new Map<string, T.BufferGeometry>();
  function shape(
    parent: T.Object3D,
    type: string,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    if (!geos.has(type)) {
      const geo =
        type === "ball"
          ? new T.SphereGeometry(0.5, 20, 14)
          : type === "round"
            ? new RoundedBoxGeometry(1, 1, 1, 2, 0.16)
            : type === "cone"
              ? new T.ConeGeometry(0.5, 1, 9)
              : type === "rock"
                ? new T.DodecahedronGeometry(0.5)
                : type === "tube"
                  ? new T.CylinderGeometry(0.5, 0.5, 1, 16)
                  : type === "ring"
                    ? new T.TorusGeometry(0.45, 0.055, 8, 32)
                    : new T.BoxGeometry();
      geos.set(type, geo);
    }
    if (!mats.has(c))
      mats.set(
        c,
        c.startsWith("!")
          ? new T.MeshBasicMaterial({ color: c.slice(1) })
          : new T.MeshStandardMaterial({
              color: c,
              roughness: 0.7,
              flatShading: type === "rock",
            }),
      );
    const obj = new T.Mesh(geos.get(type)!, mats.get(c)!);
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.castShadow = obj.receiveShadow = true;
    parent.add(obj);
    return obj;
  }
  function group(p: T.Object3D, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    p.add(g);
    return g;
  }
  function tree(
    p: T.Object3D,
    x: number,
    y: number,
    z: number,
    size: number,
    snow = false,
  ) {
    const g = group(p, x, y, z);
    g.scale.setScalar(size);
    shape(g, "tube", "#965634", 0, 0.35, 0, 0.18, 0.7, 0.18);
    for (let i = 0; i < 3; i++) {
      const r = 1.05 - 0.21 * i;
      shape(
        g,
        "cone",
        snow ? "#296678" : "#199f68",
        0,
        0.78 + i * 0.32,
        0,
        r,
        0.89,
        r,
      );
      if (snow)
        shape(
          g,
          "cone",
          "#f8fcff",
          0,
          0.88 + i * 0.32,
          0,
          r * 0.94,
          0.82,
          r * 0.94,
        );
    }
    return g;
  }
  function shadows() {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, {
      left: -10,
      right: 10,
      top: 10,
      bottom: -10,
      near: 0.2,
      far: 35,
    });
    sun.shadow.normalBias = 0.025;
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(
      Math.min(1.6, window.devicePixelRatio, Math.sqrt(2100000 / (w * h))),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  let last = "";
  function status(score: number, line: string, hint: string, phase = 0) {
    const key = score + line + hint + phase;
    if (key === last) return;
    last = key;
    update({ score, line, hint, phase });
  }
  function dispose() {
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
    sun.shadow.dispose();
    renderer.dispose();
  }
  return {
    scene,
    camera,
    renderer,
    sun,
    sky,
    keys,
    axis,
    shape,
    group,
    tree,
    shadows,
    resize,
    status,
    end,
    dispose,
  };
}
export type Stage = ReturnType<typeof stage>;
export const clamp = (x: number, l: number, h: number) =>
  Math.max(l, Math.min(h, x));
