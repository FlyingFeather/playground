export const games = [
  {
    id: "cat",
    name: "今天也要拆家",
    type: "物理破坏",
    time: "2 分钟",
    color: "#ffae62",
    desc: "趁主人不在家，化身调皮橘猫，把客厅闹个天翻地覆！",
    tips: "方向键或 WASD 移动，空格跳跃，Shift 扑击。手机用方向盘和动作键。撞飞摆件，让它们落地得分。两分钟内清空客厅！",
    unit: "元",
    goal: 3000,
    badge: "拆家小能手",
  },
  {
    id: "snow",
    name: "无限雪山",
    type: "极限运动",
    time: "无尽",
    color: "#60ccff",
    desc: "穿过松林，跃过岩石，在粉雪飞扬的山谷里刷新纪录。",
    tips: "左右键或 A、D 转向，空格起跳。手机按住左右方向键控制。收集金环，跳过石头，绕开大树。撞到三次就结束。",
    unit: "米",
    goal: 500,
    badge: "雪域飞人",
  },
  {
    id: "planet",
    name: "我的小小星球",
    type: "休闲建造",
    time: "自由",
    color: "#b9a0ff",
    desc: "种下第一棵树，让一颗小小星球成为你的理想家园。",
    tips: "拖动旋转星球，选择下方工具，轻点草地建造。房屋需要附近有树，风车需要附近有房屋。选铲子可移除建筑。星球自动保存在本机，点击「完成」结算。",
    unit: "座",
    goal: 10,
    badge: "星球建筑师",
  },
  {
    id: "drift",
    name: "午夜漂移",
    type: "竞速漂移",
    time: "无尽",
    color: "#ff7ebe",
    desc: "驰骋在霓虹闪烁的街头，贴着弯道漂移，冲破午夜。",
    tips: "左右键或 A、D 转向，转弯时按住空格漂移蓄能，松开加速。手机使用下方按键。避开车辆和护栏，撞到三次就结束。",
    unit: "米",
    goal: 1000,
    badge: "霓虹车神",
  },
  {
    id: "store",
    name: "凌晨三点的便利店",
    type: "悬疑解谜",
    time: "约 3 分钟",
    color: "#54dcc3",
    desc: "在凌晨三点接班，记住货架上的细节，找出店里的异常。",
    tips: "拖动画面或用方向键巡视。先记住正常的店面，再开始巡查。每轮判断店内有无异常。六轮中至少答对五次，平安下班。",
    unit: "次",
    goal: 5,
    badge: "夜班侦探",
  },
];
export type Result = {
  game: number;
  score: number;
  at: number;
  seconds: number;
};
export let persistent = true;
const memory = new Map<string, string>();
export function read<T>(k: string, fallback: T): T {
  try {
    return (
      JSON.parse(
        memory.get(k) ?? localStorage.getItem("arcade:" + k) ?? "null",
      ) ?? fallback
    );
  } catch {
    return fallback;
  }
}
export function save(k: string, v: unknown) {
  const s = JSON.stringify(v);
  memory.set(k, s);
  try {
    localStorage.setItem("arcade:" + k, s);
  } catch {
    persistent = false;
  }
}
let audio: AudioContext | undefined;
export function sound(f = 520, d = 0.12) {
  if (read("muted", false) || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") void audio.resume();
  const o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = f;
  g.gain.value = 0.095;
  o.connect(g).connect(audio.destination);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
  o.start();
  o.stop(audio.currentTime + d);
}
