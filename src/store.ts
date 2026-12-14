import * as T from "three";
import { sound } from "./data";
import { clamp, type Stage, type SceneGame } from "./engine";
export default function store({
  camera,
  scene,
  shape,
  group,
  sky,
  sun,
  axis,
  status,
  end,
}: Stage): SceneGame {
  scene.background = new T.Color("#081427");
  sky.intensity = 1.25;
  sky.color.set("#a3f9ff");
  sun.color.set("#91cfef");
  sun.intensity = 0.98;
  const block = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => shape(scene, "box", c, x, y, z, w, h, d);
  for (let i = -6; i < 6; i++)
    for (let j = -6; j < 6; j++)
      block(
        (i + j) % 2 ? "#799495" : "#aac1c1",
        i + 0.5,
        -0.05,
        j + 0.5,
        0.993,
        0.1,
        0.993,
      );
  block("#abc6c8", 0, 2, -6, 12, 4, 0.16);
  block("#435068", 0, 4, 0, 12, 0.15, 12);
  for (let k of [-1, 1]) {
    block("#aec5c5", 6 * k, 2, 0, 0.1, 4, 12);
    block("#082035", 5.91 * k, 2, 0, 0.1, 3.36, 8);
    for (let i = -4; i <= 4; i += 2)
      block("#52656c", 5.83 * k, 2, i, 0.15, 3.36, 0.09);
    block("!#83fbdd", 5.81 * k, 2.56, 0, 0.18, 0.15, 8);
  }
  for (let j = -1; j <= 1; j++) {
    block("!#edffff", j * 3.6, 3.89, -1, 0.28, 0.07, 7);
    const light = new T.PointLight("#a4fffc", 12, 9);
    light.position.set(j * 3.6, 3.44, -2);
    scene.add(light);
  }
  const clock = shape(
    scene,
    "tube",
    "#fff2bc",
    0,
    3.22,
    -5.78,
    1.23,
    0.16,
    1.23,
  );
  clock.rotation.x = Math.PI / 2;
  block("#112233", 0, 3.43, -5.68, 0.06, 0.48, 0.08);
  const hand = block("#c63821", 0.16, 3.22, -5.68, 0.37, 0.09, 0.09);
  const palette = ["#ed5851", "#ffce55", "#46bd8f", "#4487ee"];
  const missing = group(scene);
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.16;
    block("#2e484f", x, 1.25, -5.48, 2.07, 2.5, 0.68);
    for (let j = 0; j < 4; j++) {
      block("#d2e4e4", x, 0.24 + j * 0.56, -5, 2.05, 0.075, 0.6);
      for (let k = -2; k <= 2; k++) {
        const shelf = i === -1 ? missing : scene;
        shape(
          shelf,
          j % 2 ? "tube" : "box",
          palette[(j + 4 + i) % 4],
          x + k * 0.36,
          0.48 + j * 0.56,
          -5,
          0.28,
          0.42,
          0.35,
        );
        shape(
          shelf,
          "box",
          "#ffeeba",
          x + k * 0.36,
          0.51 + j * 0.56,
          -4.82,
          0.18,
          0.09,
          0.012,
        );
      }
    }
    block("!#9be7d5", x, 2.46, -5.07, 2.01, 0.09, 0.12);
  }
  block("#8b5948", 0, 0.53, -1.32, 4, 1.06, 1.08);
  block("#ffe7c7", 0, 1.09, -1.32, 4.14, 0.1, 1.14);
  block("#25323d", -1, 1.37, -1.29, 0.94, 0.48, 0.4);
  block("!#65eac9", -1, 1.39, -1.08, 0.78, 0.3, 0.06);
  for (let k of [-1, 1]) {
    block("#ffe282", k * 1.4, 0.54, -0.77, 0.65, 0.75, 0.04);
    block("#ef7046", k * 1.4, 0.74, -0.74, 0.56, 0.23, 0.02);
    block("#704039", k * 1.4, 0.45, -0.74, 0.38, 0.06, 0.02);
    block("#704039", k * 1.4, 0.3, -0.74, 0.45, 0.06, 0.02);
  }
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6;
    block(
      "#20243d",
      Math.cos(t) * 0.51,
      3.22 + Math.sin(t) * 0.51,
      -5.68,
      0.056,
      0.056,
      0.03,
    );
  }
  const bottles = group(scene, 1, 1.15, -1.2);
  for (let k of [-1, 0, 1]) {
    shape(bottles, "tube", "#fbad38", k * 0.29, 0.26, 0, 0.21, 0.52, 0.21);
    shape(bottles, "tube", "#fef9cf", k * 0.29, 0.23, 0, 0.215, 0.19, 0.215);
    shape(bottles, "tube", "#fffcef", k * 0.29, 0.55, 0, 0.13, 0.08, 0.13);
  }
  const ghost = group(scene, 3.45, 0, -3);
  shape(ghost, "ball", "#080614", 0, 1.87, 0, 0.57, 0.74, 0.61);
  shape(ghost, "cone", "#070412", 0, 0.89, 0, 1, 2.45, 0.89);
  for (let i of [-1, 1])
    shape(ghost, "ball", "!#ff2222", i * 0.11, 1.88, 0.28, 0.073, 0.078, 0.065);
  const changes = [
    "店内一切正常",
    "时针反向了",
    "左侧货架空了",
    "饮料飘起来了",
    "右侧出现黑影",
  ];
  const plan = [0, 0, 1, 2, 3, 4];
  for (let i = plan.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [plan[i], plan[j]] = [plan[j], plan[i]];
  }
  let phase = 0,
    round = 0,
    correct = 0,
    hint = "",
    yaw = 0,
    pitch = 0,
    time = 0;
  return {
    action(id) {
      if (id === "begin" && phase === 0) {
        phase = 1;
      } else if ((id === "ok" || id === "odd") && phase === 1) {
        const right = (id === "ok") === (plan[round] === 0);
        if (right) correct++;
        sound(right ? 680 : 125, 0.3);
        phase = round === 5 ? 3 : 2;
        hint = (right ? "判断正确 · " : "判断错误 · ") + changes[plan[round]];
      } else if (id === "next" && phase === 3) {
        end(
          correct,
          correct >= 5
            ? "06:00 · 天亮了，你顺利下班！"
            : "巡查漏掉了细节，再值一次夜班吧。",
        );
      } else if (id === "next" && phase === 2) {
        phase = 1;
        round++;
      } else return;
      yaw = 0;
      pitch = 0;
    },
    drag(dx, dy) {
      yaw += dx * 0.005;
      pitch += dy * 0.004;
    },
    tick(dt) {
      time += dt;
      yaw = clamp(yaw + axis("left", "right") * dt * 1.5, -1.46, 1.46);
      pitch = clamp(pitch + axis("up", "down") * dt, -0.51, 0.53);
      camera.fov = clamp(65 / camera.aspect, 53, 90);
      camera.updateProjectionMatrix();
      camera.position.set(0, 1.72, 3);
      camera.rotation.set(pitch, yaw, 0, "YXZ");
      const odd = phase ? plan[round] : 0;
      hand.position.x = odd === 1 ? -0.16 : 0.16;
      missing.visible = odd !== 2;
      ghost.visible = odd === 4;
      bottles.position.y = odd === 3 ? 2.14 + Math.sin(time * 3) * 0.17 : 1.15;
      status(
        correct,
        phase ? "巡查 " + (round + 1) + "/6" : "03:00",
        phase === 0
          ? "拖动巡视 · 记住时钟、货架、柜台和过道"
          : phase === 1
            ? "找出异常 · 拖动或用方向键巡视"
            : hint,
        phase,
      );
    },
  };
}
