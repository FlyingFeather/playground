import * as T from "three";
import { read, save, sound } from "./data";
import { clamp, type SceneGame, type Stage } from "./engine";

const [GRASS, ROAD, HOUSE, OFFICE, PARK] = [0, 1, 2, 3, 4];
const size = 9,
  port = 76;
const X = (i: number) => (i % size) - 4,
  Z = (i: number) => Math.floor(i / size) - 4;
const distance = (a: number, b: number) =>
  Math.abs(X(a) - X(b)) + Math.abs(Z(a) - Z(b));
const adjacent = Array.from({ length: 81 }, (_, i) =>
  [i - 1, i + 1, i - 9, i + 9].filter(
    (j) => j >= 0 && j < 81 && distance(i, j) === 1,
  ),
);
const initial = [
  "000000000",
  "000303000",
  "002111200",
  "000141000",
  "002111200",
  "000010000",
  "000010000",
  "000010000",
  "000010000",
]
  .join("")
  .split("")
  .map(Number);

export function census(map: number[]) {
  const roads = new Set([port]);
  for (const i of roads)
    for (const j of adjacent[i]) if (map[j] === ROAD) roads.add(j);
  let homes = 0,
    jobs = 20;
  const offline = new Set<number>();
  map.forEach((type, i) => {
    if (type === ROAD && !roads.has(i)) offline.add(i);
    if (type !== HOUSE && type !== OFFICE) return;
    if (!adjacent[i].some((j) => roads.has(j))) {
      offline.add(i);
      return;
    }
    if (type === OFFICE) jobs += 60;
    else
      homes += map.some((p, j) => p === PARK && distance(i, j) <= 2) ? 40 : 20;
  });
  return { roads, offline, homes, jobs, population: Math.min(homes, jobs) };
}

export default function city({
  scene,
  camera,
  group,
  shape,
  shadows,
  sky,
  sun,
  status,
  axis,
  end,
}: Stage): SceneGame {
  const stored = read<number[]>("city", initial);
  let map = (
    Array.isArray(stored) &&
    stored.length === 81 &&
    stored[port] === ROAD &&
    stored.every((v) => Number.isInteger(v) && v >= 0 && v <= 4)
      ? stored
      : initial
  ).slice();
  let stats = census(map);
  const history: number[][] = [];
  const PI = Math.PI;
  let yaw = 0.7,
    pitch = 0.72,
    zoom = 1,
    clock = 0,
    tool = 0,
    night = false;
  let note = "",
    ttl = 0;
  const message = (s: string) => {
    note = s;
    ttl = 1.9;
  };
  const box = (
    p: T.Object3D,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => shape(p, "box", c, x, y, z, w, h, d);
  shadows();
  sun.position.set(-6, 12, 6);
  const ocean = shape(scene, "box", "#2fbbcd", 0, -0.66, 0, 180, 0.1, 180);
  ocean.receiveShadow = false;
  const island = group(scene);
  shape(island, "round", "#df9f67", 0, -0.51, 0, 9.5, 0.77, 9.5);
  shape(island, "round", "#ffdb98", 0, -0.21, 0, 9.31, 0.3, 9.31);
  box(island, "#6db887", 0, -0.14, 0, 9.02, 0.13, 9.02);
  const rocks = group(scene);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.382,
      r = 9 + (i % 4) * 1.61;
    const shoal = group(rocks, Math.cos(a) * r, -0.61, Math.sin(a) * r);
    shape(shoal, "rock", "#668e9d", 0, 0, 0, 0.96, 0.97, 1.14);
    shape(shoal, "rock", "#89a4a5", 0.56, 0, 0.24, 0.62, 0.54, 0.78);
    shape(shoal, "ring", "#83ebe0", 0, 0.013, 0, 1.93, 1.73, 0.12).rotation.x =
      1.57;
  }
  const waves = Array.from({ length: 140 }, (_, i) => {
    const a = i * 2.39996,
      r = 4.97 + Math.pow(i / 140, 1.3) * 10;
    const x = r * Math.sin(a),
      z = r * Math.cos(a);
    const m = box(
      scene,
      i % 4 ? "#64dce0" : "#b5f5e8",
      x,
      -0.6,
      z,
      0.16 + (i % 8) * 0.075,
      0.008,
      0.05,
    );
    m.rotation.y = -0.42;
    m.castShadow = false;
    return m;
  });
  // A fixed ferry terminal marks where the road network begins.
  for (let i = 0; i < 10; i++)
    box(island, "#d98c4b", 0, -0.1, 4.62 + 0.112 * i, 1.15, 0.12, 0.103);
  for (let k of [-1, 1])
    for (let z of [4.62, 5.58])
      shape(island, "tube", "#714429", k * 0.56, -0.28, z, 0.12, 0.84, 0.12);
  const beacon = group(island, -4.05, -0.65, 5.12);
  shape(beacon, "rock", "#7a9193", 0, 0.05, 0, 1.45, 1.1, 1.39);
  for (let j = 0; j < 5; j++)
    shape(
      beacon,
      "tube",
      j % 2 ? "#fff9ee" : "#ef5631",
      0,
      0.58 + j * 0.22,
      0,
      0.56 - j * 0.048,
      0.22,
      0.56 - j * 0.048,
    );
  shape(beacon, "tube", "!#fff390", 0, 1.68, 0, 0.36, 0.25, 0.36);
  shape(beacon, "cone", "#ec4732", 0, 1.97, 0, 0.69, 0.38, 0.69);
  const boat = group(scene);
  for (let i of [-1, 1]) {
    const wake = box(
      boat,
      "#93eee3",
      i * 0.34,
      -0.034,
      -0.91,
      0.085,
      0.018,
      0.95,
    );
    wake.rotation.y = -i * 0.32;
    wake.castShadow = false;
  }
  shape(boat, "round", "#dc4c32", 0, 0.06, 0, 0.55, 0.22, 1.25);
  shape(boat, "round", "#fff2dc", 0, 0.19, 0, 0.52, 0.14, 1.13);
  box(boat, "#2a6583", 0, 0.35, 0.04, 0.38, 0.2, 0.58);
  box(boat, "#fff9e6", 0, 0.48, 0.04, 0.49, 0.07, 0.66);
  box(boat, "#e65232", 0, 0.59, 0.12, 0.14, 0.19, 0.13);
  const windowColor = "#234970";
  const glass = box(boat, windowColor, 0, 0.37, 0.32, 0.3, 0.12, 0.04)
    .material as T.MeshStandardMaterial;
  function light() {
    sky.intensity = night ? 0.48 : 1.59;
    sun.intensity = night ? 0.43 : 2.24;
    sky.color.set(night ? "#88acff" : "#fffafa");
    sun.color.set(night ? "#9cb3ff" : "#ffe7c1");
    glass.emissive.set(night ? "#ffce68" : "#000");
    (ocean.material as T.MeshStandardMaterial).color.set(
      night ? "#155582" : "#2fbbcd",
    );
  }
  light();
  const cars = Array.from({ length: 5 }, (_, i) => {
    const g = group(scene),
      c = ["#ffc229", "#ef433c", "#fcfcff", "#36afec", "#ff872e"][i];
    shape(g, "round", c, 0, 0.09, 0, 0.184, 0.13, 0.32);
    box(g, windowColor, 0, 0.155, -0.01, 0.164, 0.08, 0.19);
    box(g, c, 0, 0.204, -0.01, 0.164, 0.028, 0.15);
    for (const s of [-1, 1])
      box(g, "!#fffa9e", 0.052 * s, 0.11, 0.161, 0.044, 0.04, 0.011);
    return { g, prev: -1, from: 0, to: 0, t: 0 };
  });
  function garden(g: T.Group, x: number, z: number, h: number, color: string) {
    shape(g, "tube", "#9c5731", x, h * 0.32, z, 0.088, h * 0.67, 0.088);
    shape(g, "rock", color, x, h * 0.77, z, h * 0.77, h * 0.79, h * 0.76);
  }
  // Merge repeated static pieces into instanced draws. Rebuild only after edits.
  const blocks = group(scene);
  const cellAtInstance = new Map<T.Matrix4, number>();
  function rebuild() {
    for (const obj of blocks.children)
      if (obj instanceof T.InstancedMesh) obj.dispose();
    blocks.clear();
    cellAtInstance.clear();
    stats = census(map);
    const buildings = new T.Group();
    map.forEach((kind, i) => {
      const g = group(buildings, X(i), 0, Z(i));
      g.userData.tile = i;
      const empty = kind === GRASS;
      box(
        g,
        empty
          ? i % 2
            ? "#a0d767"
            : "#a8dd74"
          : kind === PARK
            ? "#6bbb4b"
            : "#eadfc9",
        0,
        -0.055,
        0,
        0.986,
        0.094,
        0.986,
      );
      if (empty) {
        if (i % 3 === 0) {
          for (let j = 0; j < 3; j++)
            shape(
              g,
              "rock",
              j === 1 ? "#fff6b6" : "#62b153",
              0.18 + 0.083 * j,
              0.018,
              0.22 - 0.045 * j,
              0.08,
              0.07,
              0.08,
            );
        }
        return;
      }
      if (kind === ROAD) {
        const c = stats.offline.has(i) ? "#946d58" : "#424e63";
        box(g, c, 0, 0, 0, 0.7, 0.04, 0.7);
        let links = 0;
        for (let j of adjacent[i]) {
          if (map[j] !== ROAD) continue;
          links++;
          const dx = X(j) - X(i),
            dz = Z(j) - Z(i);
          box(
            g,
            c,
            dx * 0.425,
            0,
            dz * 0.425,
            dx ? 0.16 : 0.7,
            0.04,
            dz ? 0.16 : 0.7,
          );
          box(
            g,
            "#fff6ba",
            dx * 0.3,
            0.024,
            dz * 0.3,
            dx ? 0.19 : 0.03,
            0.008,
            dz ? 0.19 : 0.03,
          );
        }
        if (i === port || links > 2)
          for (let k = -2; k <= 2; k++)
            box(g, "#faf2cf", k * 0.117, 0.027, 0.19, 0.071, 0.009, 0.18);
      } else if (kind === HOUSE) {
        const roof = ["#d7442c", "#e47433", "#cd3b25", "#369eb1"][i % 4];
        box(g, "#fff3da", 0, 0.31, 0, 0.69, 0.61, 0.62);
        for (let s of [-1, 1]) {
          box(g, roof, s * 0.205, 0.704, 0, 0.503, 0.1, 0.8).rotation.z =
            -s * 0.55;
          box(g, windowColor, s * 0.21, 0.367, 0.316, 0.132, 0.191, 0.027);
          box(g, windowColor, 0.35, 0.367, s * 0.14, 0.022, 0.17, 0.15);
          box(
            g,
            "#feeab9",
            0,
            0.64,
            s * 0.298,
            0.425,
            0.425,
            0.035,
          ).rotation.z = PI / 4;
        }
        box(g, "#8b532c", 0, 0.19, 0.326, 0.145, 0.38, 0.023);
        box(g, "#fff4d8", 0.22, 0.807, -0.19, 0.12, 0.41, 0.13);
        garden(g, -0.34, 0.34, 0.48, "#59a139");
        if (i % 3 === 0) g.rotation.y = PI / 2;
      } else if (kind === OFFICE) {
        const floors = 3 + ((i * 7) % 4),
          h = floors * 0.375 + 0.24;
        box(g, "#1685af", 0, h / 2, 0, 0.7, h, 0.7);
        for (let k = 0; k < floors; k++) {
          const y = 0.29 + k * 0.375;
          box(g, "#e1f1eb", 0, y, 0, 0.79, 0.076, 0.79);
          for (const s of [-1, 1]) {
            box(g, windowColor, 0, y + 0.19, s * 0.354, 0.5, 0.217, 0.018);
            box(g, windowColor, s * 0.354, y + 0.19, 0, 0.018, 0.217, 0.5);
          }
        }
        for (const x of [-0.34, 0.34])
          for (const z of [-0.34, 0.34])
            box(g, "#fef2c6", x, h / 2, z, 0.093, h, 0.093);
        box(g, "#fff5dc", 0, h, 0, 0.806, 0.12, 0.806);
        box(g, "#7893ab", -0.11, h + 0.14, -0.06, 0.36, 0.19, 0.45);
        if (i % 2)
          shape(g, "tube", "#c6dae5", 0.2, h + 0.32, 0.2, 0.038, 0.61, 0.038);
      } else {
        box(g, "#ffde99", 0, 0, 0, 0.16, 0.028, 0.98);
        garden(g, -0.24, -0.23, 0.93, "#1b9852");
        garden(g, 0.24, 0.2, 0.67, "#96d532");
        garden(g, -0.28, 0.26, 0.54, "#ffae93");
        box(g, "#bc6636", 0.255, 0.11, -0.31, 0.34, 0.16, 0.12);
      }
      if (stats.offline.has(i) && kind !== ROAD) {
        const y = kind === HOUSE ? 1.18 : 2.83;
        shape(g, "rock", "!#ff4934", 0, y, 0, 0.25, 0.28, 0.25);
      }
    });
    buildings.updateMatrixWorld(true);
    const groups = new Map<T.Material, Map<T.BufferGeometry, T.Matrix4[]>>();
    buildings.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      let root: T.Object3D = o;
      while (root.parent !== buildings) root = root.parent!;
      cellAtInstance.set(o.matrixWorld, root.userData.tile);
      if (!groups.has(o.material)) groups.set(o.material, new Map());
      const mats = groups.get(o.material)!;
      if (!mats.has(o.geometry)) mats.set(o.geometry, []);
      mats.get(o.geometry)!.push(o.matrixWorld);
    });
    for (const [m, geos] of groups)
      for (const [geo, matrices] of geos) {
        const mesh = new T.InstancedMesh(geo, m, matrices.length);
        matrices.forEach((v, i) => mesh.setMatrixAt(i, v));
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.tiles = matrices.map((m) => cellAtInstance.get(m));
        blocks.add(mesh);
      }
    const routes = [...stats.roads];
    cars.forEach((car, i) => {
      car.g.visible = routes.length >= 2 + i * 3;
      car.from = car.to = routes[(i * 3) % routes.length];
      car.prev = -1;
      car.t = 1;
    });
  }
  rebuild();
  const ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const cursor = box(scene, "!#fffaba", 0, 0.026, 0, 0.98, 0.012, 0.98);
  cursor.material.transparent = true;
  cursor.material.opacity = 0.46;
  cursor.castShadow = false;
  cursor.visible = false;
  function pick(x: number, y: number) {
    ray.setFromCamera(new T.Vector2(x, y), camera);
    if (tool === 4) {
      const hit = ray.intersectObjects(blocks.children, false)[0];
      if (hit?.instanceId !== undefined)
        return hit.object.userData.tiles[hit.instanceId];
    }
    const v = ray.ray.intersectPlane(plane, new T.Vector3());
    if (!v || Math.abs(v.x) >= 4.5 || Math.abs(v.z) >= 4.5) return -1;
    return Math.round(v.x) + 4 + (Math.round(v.z) + 4) * 9;
  }
  function update() {
    rebuild();
    save("city", map);
    sound(400 + 80 * tool);
  }
  return {
    hover(x, y) {
      const i = pick(x, y);
      cursor.visible = i >= 0;
      cursor.position.set(X(i), 0.026, Z(i));
    },
    drag(dx, dy) {
      cursor.visible = false;
      yaw -= dx * 0.009;
      pitch = clamp(pitch + dy * 0.006, 0.38, 1.48);
    },
    tap(x, y) {
      const i = pick(x, y);
      if (i < 0) return;
      if (i === port) return message("码头入口需要保留");
      if (tool === 4 && map[i] === GRASS) return message("这里已经是空地");
      if (tool !== 4 && map[i] !== GRASS)
        return message("请先拆除原有建筑，或选择空地");
      history.push(map.slice());
      if (history.length > 60) history.shift();
      map[i] = (tool + 1) % 5;
      update();
      if (stats.offline.has(i)) message("还没通车 · 铺路连接码头");
      else if (tool === 1 && stats.homes > stats.jobs)
        message("岗位不足 · 临街建商厦");
      else
        message(
          [
            "道路已铺设",
            "住宅已落成",
            "商厦已营业",
            "公园已开放",
            "地块已清理",
          ][tool],
        );
    },
    action(id) {
      if (id === "end")
        return end(
          stats.population,
          "城市已保存 · 住房 " +
            stats.homes +
            " 人，岗位 " +
            stats.jobs +
            " 个，通车道路 " +
            stats.roads.size +
            " 格。",
        );
      if (id === "undo" && history.length) {
        map = history.pop()!;
        update();
        message("已撤销上一步");
      }
      if (id === "light") {
        night = !night;
        light();
      }
      if (id === "in" || id === "out")
        zoom = clamp(zoom + (id === "in" ? 0.18 : -0.18), 0.82, 1.75);
      if (id === "reset") {
        pitch = 0.72;
        yaw = 0.7;
        zoom = 1;
      }
      if (/^[0-4]$/.test(id)) {
        tool = Number(id);
        ttl = 0;
      }
    },
    tick(dt) {
      ttl -= dt;
      clock += dt;
      yaw += axis("right", "left") * dt;
      pitch = clamp(pitch + axis("up", "down") * dt, 0.38, 1.48);
      const span = Math.max(13.95, 14.15 / camera.aspect) / zoom;
      const d = span * 1.86;
      camera.fov = 30;
      camera.updateProjectionMatrix();
      camera.position.set(
        d * Math.cos(pitch) * Math.sin(yaw),
        d * Math.sin(pitch),
        d * Math.cos(pitch) * Math.cos(yaw),
      );
      camera.lookAt(0, -0.28, 0);
      waves.forEach(
        (o, i) => (o.scale.x = 0.26 + 0.205 * Math.sin(clock * 1.7 + i)),
      );
      boat.position.set(
        7.16 * Math.sin(clock * 0.147 + 1.79),
        -0.52 + 0.03 * Math.sin(clock * 2.7),
        7.16 * Math.cos(clock * 0.147 + 1.79),
      );
      boat.rotation.y = PI / 2 + clock * 0.147 + 1.79;
      cars.forEach((c, i) => {
        if (!c.g.visible) return;
        c.t += dt * (1.08 + i * 0.11);
        if (c.t >= 1) {
          c.t -= 1;
          c.prev = c.from;
          c.from = c.to;
          const opts = adjacent[c.from].filter(
            (j) => stats.roads.has(j) && j !== c.prev,
          );
          c.to = opts[Math.floor(Math.random() * opts.length)] ?? c.prev;
        }
        const dx = X(c.to) - X(c.from),
          dz = Z(c.to) - Z(c.from);
        c.g.position.set(
          X(c.from) + dx * c.t - 0.149 * dz,
          0.026,
          Z(c.from) + dz * c.t + 0.149 * dx,
        );
        c.g.rotation.y = Math.atan2(dx, dz);
      });
      const hints = [
        "点空地延伸道路 · 拖动旋转视角",
        "临街建住宅 · 靠近公园容量翻倍",
        "临街建商厦 · 增加 60 个岗位",
        "公园两格内的住宅可住 40 人",
        "点地块拆除 · 断路会影响入住",
      ];
      status(
        stats.population,
        "住房 " + stats.homes + " · 岗位 " + stats.jobs,
        ttl > 0
          ? note
          : hints[tool] +
              (stats.offline.size
                ? " · " + stats.offline.size + " 处未通路"
                : ""),
        history.length,
      );
    },
    dispose() {
      for (const o of blocks.children)
        if (o instanceof T.InstancedMesh) o.dispose();
    },
  };
}
