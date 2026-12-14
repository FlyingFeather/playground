import * as T from "three";
import { read, save, sound } from "./data";
import type { Stage, SceneGame } from "./engine";
type Building = { dir: number[]; kind: number };
export default function planet({
  scene,
  camera,
  shape,
  group,
  tree,
  shadows,
  status,
  end,
}: Stage): SceneGame {
  scene.background = new T.Color("#251c50");
  shadows();
  const globe = group(scene);
  for (let i = 0; i < 200; i++) {
    const size = 0.02 + Math.random() ** 3 * 0.13;
    shape(
      scene,
      "rock",
      i % 3 ? "!#e7d2ff" : "!#fff5bf",
      Math.random() * 48 - 24,
      Math.random() * 32 - 16,
      -9 - Math.random() * 10,
      size,
      size,
      size,
    );
  }
  for (let i = 0; i < 8; i++) {
    const theta = i * 2.4;
    const c = group(
      scene,
      Math.cos(theta) * 6.4,
      Math.sin(theta) * 5.4,
      -2 - i * 0.4,
    );
    for (let j = -1; j <= 1; j++)
      shape(c, "ball", "#d8c6ff", j * 0.6, 0, 0, 1.4, j ? 0.65 : 1.26, 0.85);
  }
  const ground = shape(globe, "ball", "#88d453", 0, 0, 0, 6, 6, 6);
  const water = (x: number, y: number, z: number) =>
    Math.abs(y + 0.12 * Math.sin(6 * x + z) + 0.16) < 0.07 ||
    Math.sin(4 * x + z) * Math.cos(y * 5 - z) > 0.78;
  const normal = new T.Vector3();
  // Small triangular coastline patches share the sphere's surface and rotation.
  const geo = new T.IcosahedronGeometry(0.5, 35);
  const colors = [];
  for (let i = 0; i < geo.attributes.position.count; i += 3) {
    normal.fromBufferAttribute(geo.attributes.position, i).normalize();
    const { x, y, z } = normal;
    const c = new T.Color(
      water(x, y, z)
        ? "#37c5ee"
        : Math.cos(x * 14 + z + y * 8) > 0
          ? "#82cc45"
          : "#9eda50",
    );
    for (let j = 0; j < 3; j++) colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  ground.geometry = geo;
  const mat = new T.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
  });
  ground.material = mat;
  const up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < 74; i++) {
    const v = new T.Vector3().setFromSphericalCoords(
      1,
      Math.acos(1 - (i + 0.5) / 37),
      i * 2.4,
    );
    if (water(v.x, v.y, v.z)) continue;
    const tuft = group(globe);
    tuft.position.copy(v).multiplyScalar(3);
    tuft.quaternion.setFromUnitVectors(up, v);
    shape(
      tuft,
      "rock",
      i % 2 ? "#f7e474" : "#fff6e6",
      0,
      0.025,
      0,
      0.08,
      0.09,
      0.08,
    );
    shape(tuft, "rock", "#499853", 0.058, 0, 0, 0.09, 0.095, 0.1);
  }
  const buildings = read<Building[]>("planet", []);
  function build({ dir, kind }: Building) {
    const v = new T.Vector3(...dir);
    const g = group(globe);
    g.position.copy(v).multiplyScalar(2.97);
    g.quaternion.setFromUnitVectors(up, v);
    if (kind === 0) tree(g, 0, 0, 0, 0.46);
    if (kind === 1) {
      shape(g, "box", "#fff5c6", 0, 0.22, 0, 0.58, 0.47, 0.53);
      shape(g, "cone", "#fa6537", 0, 0.62, 0, 0.94, 0.45, 0.94); // roof
      shape(g, "box", "#9a542c", 0, 0.15, 0.27, 0.18, 0.32, 0.04);
      for (let s of [-1, 1])
        shape(g, "box", "#44b9dc", s * 0.29, 0.25, 0, 0.04, 0.2, 0.22);
    }
    if (kind === 2) {
      shape(g, "tube", "#ffe9ad", 0, 0.49, 0, 0.41, 1, 0.41);
      shape(g, "cone", "#e55345", 0, 1.12, 0, 0.62, 0.38, 0.62);
      const sails = group(g, 0, 0.81, 0.28);
      sails.name = "sails";
      for (let i = 0; i < 4; i++) {
        const part = group(sails);
        part.rotation.z = (i * Math.PI) / 2;
        shape(part, "box", "#fff", 0, 0.31, 0, 0.12, 0.6, 0.05);
      }
      shape(sails, "ball", "#863434", 0, 0, 0.06, 0.2, 0.2, 0.2);
    }
    return g;
  }
  const objects = buildings.map(build);
  const ray = new T.Raycaster();
  let tool = 0,
    tip = "",
    ttl = 0;
  function message(text: string) {
    tip = text;
    ttl = 2;
  }
  return {
    action(id) {
      if (id === "end") {
        end(buildings.length, "已保存星球。下次进入可继续建造。");
        return;
      }
      tool = Number(id);
      ttl = 0;
    },
    drag(dx, dy) {
      globe.rotateOnWorldAxis(up, dx * 0.009);
      globe.rotateOnWorldAxis(new T.Vector3(1, 0, 0), dy * 0.009);
    },
    tap(x, y) {
      ray.setFromCamera(new T.Vector2(x, y), camera);
      const hit = ray.intersectObject(ground, false)[0];
      if (!hit) return;
      const v = globe.worldToLocal(hit.point).normalize();
      const dist = buildings.map(
        (b) => new T.Vector3(...b.dir).distanceTo(v) * 3,
      );
      const nearest = Math.min(...dist);
      if (tool === 3) {
        if (nearest > 0.7) return message("点击建筑根部移除");
        const i = dist.indexOf(nearest);
        globe.remove(objects[i]);
        objects.splice(i, 1);
        buildings.splice(i, 1);
      } else {
        if (water(v.x, v.y, v.z)) return message("请在草地上建造");
        if (nearest < 0.62) return message("这里太挤啦，换个位置");
        if (
          tool > 0 &&
          !buildings.some((b, i) => b.kind === tool - 1 && dist[i] < 2)
        )
          return message(
            tool === 1 ? "房屋旁边需要有树" : "风车旁边需要有房屋",
          );
        const b = { dir: v.toArray(), kind: tool };
        buildings.push(b);
        objects.push(build(b));
      }
      ttl = 0;
      sound(430 + tool * 120);
      save("planet", buildings);
    },
    tick(dt) {
      ttl -= dt;
      for (const obj of objects) {
        const fan = obj.getObjectByName("sails");
        if (fan) fan.rotation.z += dt * 1.6;
      }
      camera.position.z = 9.8 / Math.min(1, camera.aspect ** 0.87);
      status(
        buildings.length,
        "星球建造",
        ttl > 0
          ? tip
          : [
              "拖动旋转 · 点击草地种树",
              "在树旁点击建房",
              "在房屋旁点击建风车",
              "点击建筑根部移除",
            ][tool],
      );
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    },
  };
}
