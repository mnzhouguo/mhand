const KEY = "dex-hand-academy-v5";
const COLORS = {
  thumb: "#ff8a1a",
  index: "#3ad15c",
  middle: "#3ec6ff",
  ring: "#ff5ad5",
  pinky: "#ffe14d",
};

const CHAPTERS = [
  { id: "home", label: "风暴夜", place: "序章", kicker: "00" },
  { id: "map", label: "雾影森林", place: "第1关", kicker: "01" },
  { id: "hw", label: "5V炸弹", place: "第2关", kicker: "02" },
  { id: "sw", label: "酒馆乱斗", place: "第3关", kicker: "03" },
  { id: "algo", label: "诅咒熔炉", place: "第4关", kicker: "04" },
  { id: "boot", label: "禁咒陷阱", place: "第5关", kicker: "05" },
  { id: "agent", label: "影子分身", place: "第6关", kicker: "06" },
  { id: "exam", label: "决战城门", place: "终章", kicker: "07" },
];

const QUEST_STOPS = [
  { id: "map", no: "01", x: 18, y: 16, side: "left", title: "雾影森林", topic: "第1关", hint: "找回 21 颗追踪星，让小五重新看见手", color: "#ff8a1a" },
  { id: "hw", no: "02", x: 78, y: 28, side: "right", title: "5V 炸弹", topic: "第2关", hint: "配错线，神殿会炸，队长会烧掉", color: "#3ad15c" },
  { id: "sw", no: "03", x: 20, y: 40, side: "left", title: "酒馆乱斗", topic: "第3关", hint: "四个人抢方向盘，信会被撕碎", color: "#3ec6ff" },
  { id: "algo", no: "04", x: 80, y: 52, side: "right", title: "诅咒熔炉", topic: "第4关", hint: "信被灌成 21 倍重，假招牌会炸锅", color: "#ff5ad5" },
  { id: "boot", no: "05", x: 18, y: 64, side: "left", title: "禁咒陷阱", topic: "第5关", hint: "跳一步，石化会反扑", color: "#ffe14d" },
  { id: "agent", no: "06", x: 76, y: 76, side: "right", title: "影子分身", topic: "第6关", hint: "假助手抢同一卷轴，两封信会对撞", color: "#7b6cff" },
  { id: "exam", no: "07", x: 50, y: 88, side: "center", title: "决战城门", topic: "终章", hint: "滋滋亲自拦路，答错石头就长回来", color: "#ff6b6b" },
];

const BOOK = {
  home: {
    chapter: "序章 · 静电风暴之夜",
    danger: "危机：小五正在变成石头",
    prev: "",
    action: "半夜，五指城的灯全灭了。风里全是滋滋滋的静电。一只黑影子从屋顶滑下来，一口咬断小五手上的五根神经。拇指先灰，食指再灰——石头从指尖往手掌爬。",
    now: "那影子叫滋滋，是吃信号的盗贼。它把翻译官吞进肚子，又在每条路上埋了陷阱。灵灵抢出最后一封还在发光的信：这是小五能听见的最后一声。你是被选中的少年操控师。七关之内把信送回去，石头就会退。晚了，小五会变成一尊永远握不拢的石像。",
    villain: "嘻嘻，神经真脆。石头爬得真快。",
    talk: "别愣着！石头已经爬过小五的指尖了。我是灵灵，这封发光信是最后的活路。跟我闯七关——滋滋就在前面等着。",
  },
  map: {
    chapter: "第1关 · 雾影森林",
    danger: "危机：小五拍到了手，却找不到手指",
    prev: "滋滋咬断神经，小五开始石化。你接过最后一封发光信。",
    action: "观察窗里明明有一只手，小五却伸手抓了个空。灵灵追着几个闪动的亮点冲进雾里，下一秒，亮点全灭了。黑暗中，小五只挤出一句：‘我知道你在……可我找不到你的手指。’",
    now: "滋滋把完整的手影搅成了跳动碎光。你要替小五重新校准观察窗：让整只手进入画面，点亮 21 颗追踪星，并让它们连续稳定 5 秒。这一关真机保持关闭。",
    villain: "看见几个亮点，就敢说看清了？来追我呀。",
    talk: "我刚才差点把碎光当成线索。先别听我催——这次你来判断，怎样才算真的看见。",
    win: "21 颗追踪星稳稳亮了 5 秒。小五第一次准确描出了你的手：‘我看见你了。’可它把你挥手的动作认成了握拳——眼睛回来了，记忆却乱了。下一关：记忆迷宫。",
  },
  hw: {
    chapter: "第2关 · 5V 炸弹",
    danger: "陷阱：神殿全黑，错误接线即爆炸",
    prev: "信过了断桥。滋滋逃进积木神殿，咬灭了灯。",
    action: "门一推开，全是火花。队长 ESP32 被绑在柱子上，脉冲工厂在冒烟，五条舵机肌肉在抽搐。滋滋把 5V 装进一颗假 3.3V 瓶子里——喝错的人会烧掉。",
    now: "五块积木必须重新牵手：3.3V 给逻辑，5V 只给肌肉，地线必须连在一起，GPIO4→SDA，GPIO5→SCL。左边点一针，右边点一孔。配错，炸弹会嘀嘀响。",
    villain: "来呀，把大红瓶子灌进队长嘴里。噼啪一声，故事就结束了。",
    talk: "神殿是个雷区。3.3V 给队长喝，5V 只给肌肉。配错一对，炸弹就响。",
    win: "炸弹拆了，灯亮了！可酒馆里爆出打砸声——滋滋挑拨四个人抢方向盘，信会被撕碎。下一关：冲进去拉开他们。",
  },
  sw: {
    chapter: "第3关 · 酒馆大乱斗",
    danger: "陷阱：四个人抢方向盘，信会被撕成碎片",
    prev: "神殿拆弹成功。酒馆里已经打起来了。",
    action: "杯子在飞。店长抓着方向盘不放，翻译拿菜单砸人，演员在台上假打，邮差被堵在门口。滋滋躲在梁上笑：谁抢到方向盘，谁就能直接拧小五——那会把石头拧进骨头里。",
    now: "规矩只有一条：看的人看，算的人算，寄的人寄，拧的人拧。AI 模型不许上手。一个文件也不能两人同时改——后面影子分身关要用。先把这场架劝开。",
    villain: "抢啊抢啊。抢到方向盘的人，会帮我把小五拧成石雕。",
    talk: "拉开他们！方向盘只能在门卫手里。模型不许拧舵机。再打下去，信就碎了。",
    win: "架劝开了。可信突然沉得像铅——滋滋往里面灌了 21 倍图钉，还竖起假招牌。下一关：诅咒熔炉。假招牌进锅，炉会炸。",
  },
  algo: {
    chapter: "第4关 · 诅咒熔炉",
    danger: "陷阱：信重了 21 倍，假招牌会炸炉",
    prev: "酒馆停手了。信却被灌成 21 颗图钉那么沉。",
    action: "熔炉在地底轰鸣。信溅出 21 颗图钉。墙上海报全是「握拳！OK！」，字会自己往锅里跳。那是滋滋的诅咒：姿势名一旦进锅，石头会加速。",
    now: "每指只抽 3 个点，加上腕点 0，熬成 0 到 1 的 curl。伸展不足占 65%，折叠占 35%。0 是张开，1 是握拳。拉滑条，看小五的手指弯不弯。DIP 和拇指 CMC 是诱饵钉，不要捡。",
    villain: "把招牌扔进去呀。炸开的时候，石头会一下子爬到手肘。",
    talk: "锅在响！假招牌不要进锅。只熬 curl。拉开滑条，逼石头退回去。",
    win: "信变短了，诅咒裂开！滋滋把叫醒咒语打乱，设成禁咒：跳一步，石化就反扑。下一关：按顺序踩符文。",
  },
  boot: {
    chapter: "第5关 · 禁咒陷阱",
    danger: "陷阱：跳步会使石化反扑，小五会乱抓",
    prev: "诅咒信熬短了。滋滋把叫醒阵变成禁咒。",
    action: "七颗符文亮起，顺序却是假的。有人想直接打开真机同步——阵眼喷出灰雾。灵灵按住你：先接线、烧录、PING 通、开网页，先看到 21/21 和仿真跟上，最后才打开同步。",
    now: "这是叫醒小五的唯一安全顺序。一天踩一颗也可以，第七天再让真机跟手。跳步的人，会把还没看清的手直接接到石头上。",
    villain: "跳啊，跳到最后一颗。我最喜欢看手指乱抓的样子。",
    talk: "这是禁咒阵。21 点不稳就别开同步。跳一步，石头会反扑。",
    win: "符文按顺序亮了！滋滋分裂出影子分身，混进帮手里抢同一卷轴。下一关：识破分身。抢同一文件的，就是它。",
  },
  agent: {
    chapter: "第6关 · 影子分身",
    danger: "陷阱：假助手抢同一卷轴，两封信会在城里对撞",
    prev: "禁咒被解开。滋滋却分裂成了假帮手。",
    action: "四名助手脸一模一样。真探子只碰摄像头，真炼金只改 hand.js，真画师只碰 3D，真铁匠只改固件。影子会笑着去抢别人的文件。两封信对撞的那一刻，石头会瞬间爬满手掌。",
    now: "先把接口刻在城墙上：curl 永远 5 个数，HAND 永远一行字。再分头。同一文件同时只给一个人。先视觉后真机。开战模拟——撞车的那个，就是滋滋。",
    villain: "我是你，你也是我。来，我们一起改同一份文件。",
    talk: "分身就在里面。谁去抢别人的文件，谁就是滋滋。先刻接口，再派任务。",
    win: "分身被识破，滋滋现出原形，扑向城门！下一关：决战。答错一拳，石头就长回来。",
  },
  exam: {
    chapter: "终章 · 决战城门",
    danger: "BOSS：滋滋亲自拦路，答错石头就反攻",
    prev: "六关闯过。滋滋不再躲，它堵在城门上。",
    action: "城门被静电封死。滋滋涨得像一团黑雷，一拳一题。你每答对一题，石头就退一寸；答错，灰雾就爬回来。6 拳打中，它会炸开。真正的最后一击，在现实控制台——让小五跟着你的手挥出去。",
    now: "把断桥、炸弹、乱斗、熔炉、禁咒、分身一路上学到的都打出去。答对 6 题以上，城门开。可以反复挑战，直到把它打爆。",
    villain: "来打啊，少年。你记得路吗？还是……你也想变成石头？",
    talk: "终章了。滋滋就在门上。6 拳打中，小五就会睁眼。打空了就再来——我们不退。",
    win: "滋滋炸开了！石头从指尖崩裂。小五的眼睛亮了。快去现实控制台，让它真的挥一次——那才是把盗贼彻底赶走的一击。",
  },
};

const state = loadState();
let talkTimer = 0;
let visionTimer = 0;

function loadState() {
  const empty = {
    done: {},
    score: 0,
    boot: {},
    exam: null,
    vision: {
      approach: null,
      light: false,
      frame: false,
      calm: false,
      stableSeconds: 0,
      simulated: false,
      answers: {},
    },
  };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    return {
      ...empty,
      ...saved,
      done: { ...empty.done, ...(saved.done || {}) },
      boot: { ...empty.boot, ...(saved.boot || {}) },
      vision: { ...empty.vision, ...(saved.vision || {}), answers: { ...(saved.vision?.answers || {}) } },
    };
  } catch {
    return empty;
  }
}

function saveState() {
  localStorage.setItem(KEY, JSON.stringify(state));
  renderNav();
}

function markDone(id) {
  state.done[id] = true;
  saveState();
  burst();
  speak(BOOK[id]?.win || "这一章讲完了。");
}

function doneCount() {
  return CHAPTERS.filter((c) => c.id !== "home" && state.done[c.id]).length;
}

function route() {
  const id = (location.hash.replace("#/", "") || "home").split("?")[0];
  return CHAPTERS.some((c) => c.id === id) ? id : "home";
}

function nextId(id) {
  const ids = CHAPTERS.map((c) => c.id);
  return ids[Math.min(ids.indexOf(id) + 1, ids.length - 1)];
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function speak(text) {
  const box = document.querySelector("#guideTalk");
  const mascot = document.querySelector("#mascot");
  if (!box) return;
  window.clearInterval(talkTimer);
  document.body.classList.add("is-talking");
  if (reducedMotion()) {
    box.textContent = text;
    document.body.classList.remove("is-talking");
    return;
  }
  let i = 0;
  box.textContent = "";
  talkTimer = window.setInterval(() => {
    box.textContent = text.slice(0, ++i);
    if (i >= text.length) {
      window.clearInterval(talkTimer);
      document.body.classList.remove("is-talking");
    }
  }, 16);
}

function burst() {
  if (reducedMotion()) return;
  const layer = document.createElement("div");
  layer.className = "burst";
  const palette = Object.values(COLORS);
  for (let i = 0; i < 18; i += 1) {
    const speck = document.createElement("i");
    const angle = (Math.PI * 2 * i) / 18;
    speck.style.setProperty("--x", "50%");
    speck.style.setProperty("--y", "42%");
    speck.style.setProperty("--dx", `${Math.cos(angle) * (80 + Math.random() * 90)}px`);
    speck.style.setProperty("--dy", `${Math.sin(angle) * (50 + Math.random() * 80)}px`);
    speck.style.setProperty("--c", palette[i % palette.length]);
    layer.append(speck);
  }
  document.body.append(layer);
  window.setTimeout(() => layer.remove(), 1000);
}

function renderNav() {
  const current = route();
  const n = doneCount();
  document.querySelector("#xpText").textContent = `${n} / 7`;
  document.querySelector("#xpFill").style.width = `${(n / 7) * 100}%`;
  const stone = document.querySelector("#stoneHand");
  if (stone) {
    stone.innerHTML = ["拇指", "食指", "中指", "无名", "小指"].map((name, i) => {
      const thawed = n >= i + 1;
      return `<i class="${thawed ? "is-thaw" : "is-stone"}" title="${name}"></i>`;
    }).join("");
  }
  document.querySelector("#nav").innerHTML = CHAPTERS.map((c) => {
    const on = current === c.id ? "is-on" : "";
    const cleared = c.id !== "home" && state.done[c.id] ? "is-cleared" : "";
    return `<a href="#/${c.id}" class="${on} ${cleared}"><i class="beacon"></i><small>${c.kicker} · ${c.place}</small>${c.label}</a>`;
  }).join("");
}

function el(html) {
  const box = document.createElement("div");
  box.innerHTML = html.trim();
  return box.firstElementChild;
}

function storyBox(id) {
  const b = BOOK[id];
  if (!b) return "";
  return `
    <section class="story-box">
      ${b.danger ? `<p class="story-danger">${b.danger}</p>` : ""}
      <p class="story-ch">${b.chapter}</p>
      ${b.prev ? `<p class="story-prev">上一关：${b.prev}</p>` : ""}
      ${b.action ? `<p class="story-action">${b.action}</p>` : ""}
      <p class="story-now">${b.now}</p>
      ${b.villain ? `<p class="story-villain">滋滋：${b.villain}</p>` : ""}
    </section>`;
}

function storyNav(id) {
  const i = CHAPTERS.findIndex((c) => c.id === id);
  const prev = i > 0 ? CHAPTERS[i - 1] : null;
  const next = i >= 0 && i < CHAPTERS.length - 1 ? CHAPTERS[i + 1] : null;
  return `<nav class="story-nav">${prev ? `<a href="#/${prev.id}">← ${prev.place} ${prev.label}</a>` : "<span></span>"}${next ? `<a href="#/${next.id}">${next.place} ${next.label} →</a>` : "<span></span>"}</nav>`;
}

function render() {
  window.clearInterval(visionTimer);
  renderNav();
  const id = route();
  document.body.dataset.scene = id;
  const stage = document.querySelector("#stage");
  stage.innerHTML = "";
  stage.append(views[id]());
  stage.querySelectorAll("[data-bind]").forEach(bind);
  setupPipes();
  setupVision();
  setupWires();
  setupAlgo();
  setupAgents();
  setupExam();
  setupBoot();
  speak(BOOK[id]?.talk || "");
  window.scrollTo(0, 0);
}

function nextQuest() {
  return QUEST_STOPS.find((s) => !state.done[s.id]) || QUEST_STOPS[QUEST_STOPS.length - 1];
}

function routeMap() {
  const next = nextQuest();
  const progress = doneCount();
  const offset = 100 - (progress / QUEST_STOPS.length) * 100;
  const road = "M 180 144 C 430 90, 620 180, 780 252 C 910 320, 470 330, 200 360 C 50 430, 560 430, 800 468 C 940 540, 440 540, 180 576 C 40 650, 530 660, 760 684 C 900 760, 680 770, 500 792";
  return `
    <section class="route-board" aria-label="五指城打卡路线">
      <div class="compass" aria-hidden="true"><b>N</b><span>故事地图</span></div>
      <p class="route-legend"><i class="lg-next"></i>正在讲　<i class="lg-done"></i>讲完了　<i class="lg-todo"></i>还没翻到</p>
      <svg class="route-lines" viewBox="0 0 1000 900" preserveAspectRatio="none" aria-hidden="true">
        <path class="route-base" d="${road}" />
        <path class="route-glow" d="${road}" pathLength="100" style="stroke-dashoffset:${offset}" />
      </svg>
      ${QUEST_STOPS.map((stop) => {
        const done = Boolean(state.done[stop.id]);
        const here = next.id === stop.id && progress < 7;
        const cls = `checkpoint is-${stop.side}${done ? " is-done" : ""}${here ? " is-next" : ""}`;
        return `
          <a class="${cls}" href="#/${stop.id}" style="--x:${stop.x}%;--y:${stop.y}%;--c:${stop.color}">
            <span class="pin">${done ? "✓" : stop.no}</span>
            <span class="plaque">
              <small>${stop.no} · ${stop.topic}</small>
              <b>${stop.title}</b>
              <em>${stop.hint}</em>
              <strong class="stamp">${done ? "本章讲完" : here ? "正在讲" : "翻开这一章"}</strong>
            </span>
          </a>`;
      }).join("")}
      <div class="walker" style="--x:${next.x}%;--y:${next.y}%" title="你在这里">
        <img src="/learn/assets/mascot.png" alt="" />
      </div>
    </section>`;
}

function clearBtn(id, label) {
  return `<p class="actions"><button class="btn" data-bind="clear-${id}">${label}</button> <a class="btn btn-ghost" href="#/home">故事地图</a></p>${storyNav(id)}`;
}

const views = {
  home() {
    return el(`
      <article class="quest">
        ${storyBox("home")}
        <h1>石头正在爬上小五的手</h1>
        <p class="lead">这不是一堂安静的课。静电盗贼滋滋咬断了五根神经，小五正在变成石像。你要护送最后一封发光信，闯过七个陷阱关。每过一关，石头退一寸。晚了，它就再也握不拢。</p>
        <div class="cast">
          <div class="card"><h3>你</h3><p>被选中的少年操控师，护送信闯关。</p></div>
          <div class="card"><h3>灵灵</h3><p>抢出发光信的向导，会在耳边喊危险。</p></div>
          <div class="card"><h3>小五</h3><p>五指城的仿生手，手指正在石化。</p></div>
          <div class="card"><h3>滋滋</h3><p>吃信号的盗贼。每一关都有它的陷阱。</p></div>
        </div>
        <h2>七关陷阱地图</h2>
        <p>点关卡就是跳进陷阱。走过的路会变成金黄。灵灵站在你必须马上冲进去的那一关。</p>
        ${routeMap()}
        <p class="actions"><button class="btn" data-bind="go-map">${doneCount() ? "继续闯关" : "冲出城门"}</button></p>
        ${storyNav("home")}
        <footer class="note">对应仓库 esp32_servo_test · 故事的结局在真机控制台 http://127.0.0.1:8766</footer>
      </article>
    `);
  },

  map() {
    const vision = state.vision;
    const stops = [
      ["窗", "摄像头", "提供画面"],
      ["0", "腕点", "手掌的锚点"],
      ["1–4", "拇指", "四颗追踪星"],
      ["5–8", "食指", "四颗追踪星"],
      ["9–16", "中指与无名指", "八颗追踪星"],
      ["17–20", "小指", "四颗追踪星"],
    ];
    const quizRight = VISION_QUIZ.every((item) => vision.answers[item.id] === item.i);
    const canClear = vision.simulated && quizRight;
    const approachResult = vision.approach === "observe"
      ? "先观察，再行动。现在找出影响识别稳定的三个条件。"
      : vision.approach === "rush"
        ? "碎光只亮了一瞬就散开了。回到观察窗，用证据重新判断。"
        : "";
    return el(`
      <article class="quest lesson-simple">
        <header class="mission-hero">
          <p class="mission-kicker">第一季 · 第 1 关</p>
          <h1>让小五重新看见你的手</h1>
          <p class="mission-lead">找到 21 个关键点，并让识别连续稳定 5 秒。</p>
          <div class="mission-meta"><span>约 10 分钟</span><span>仿真模式</span><span>真机关闭</span></div>
        </header>

        <nav class="lesson-progress" aria-label="本关进度">
          <span class="${!vision.approach ? "is-current" : "is-done"}"><b>1</b> 选择</span>
          <span class="${vision.approach && !vision.simulated ? "is-current" : vision.simulated ? "is-done" : ""}"><b>2</b> 实验</span>
          <span class="${vision.simulated && !quizRight ? "is-current" : quizRight ? "is-done" : ""}"><b>3</b> 验证</span>
        </nav>

        ${!vision.approach ? `
          <section class="lesson-step">
            <p class="step-label">步骤 1 / 3</p>
            <h2>你准备怎么开始？</h2>
            <p class="step-intro">屏幕里出现了亮点，但小五仍然抓不准。选择一种调查方法。</p>
            <div class="lesson-video-card">
              <div class="lesson-video-heading"><b>任务动画</b><span>1 分 14 秒</span></div>
              <video controls playsinline preload="metadata" poster="/learn/assets/video/level-01/level-01-poster.jpg">
                <source src="/learn/assets/video/level-01/level-01-intro.mp4" type="video/mp4" />
                当前浏览器无法播放视频。
              </video>
            </div>
            <div class="choice-stack approach-choice">
              <button class="choice-card" data-bind="map-approach" data-choice="observe">
                <span class="choice-icon">A</span><span><b>先观察，再行动</b><small>看看哪些点先消失</small></span>
              </button>
              <button class="choice-card" data-bind="map-approach" data-choice="rush">
                <span class="choice-icon">B</span><span><b>追着亮点试一次</b><small>先快速试探，再回来看结果</small></span>
              </button>
            </div>
          </section>` : ""}

        ${vision.approach && !vision.simulated ? `
          <section class="lesson-step">
            <p class="step-label">步骤 2 / 3</p>
            <h2>让追踪点稳定下来</h2>
            <p class="step-intro">选择三个正确条件，然后启动扫描。</p>
            <p class="status-note" id="approachTalk" aria-live="polite">${approachResult}</p>
            <div class="control-list vision-controls">
              <button class="control-card ${vision.light ? "is-selected" : ""}" data-bind="vision-toggle" data-id="light"><span>光线清楚</span><small>避免手影被背景吞掉</small><i>${vision.light ? "✓" : ""}</i></button>
              <button class="control-card ${vision.frame ? "is-selected" : ""}" data-bind="vision-toggle" data-id="frame"><span>完整入镜</span><small>手掌和指尖都在画面内</small><i>${vision.frame ? "✓" : ""}</i></button>
              <button class="control-card ${vision.calm ? "is-selected" : ""}" data-bind="vision-toggle" data-id="calm"><span>动作稳定</span><small>慢一点，让模型跟得上</small><i>${vision.calm ? "✓" : ""}</i></button>
            </div>
            <div class="vision-meter" aria-label="稳定扫描进度"><div id="visionBar" style="width:${Math.min(100, vision.stableSeconds * 20)}%"></div><strong id="visionCount">仿真稳定 ${vision.stableSeconds} / 5 秒</strong></div>
            <p class="actions"><button class="btn" data-bind="vision-scan">开始 5 秒扫描</button></p>
            <p class="feedback-line" id="visionTalk" aria-live="polite">一次只调整一个条件，结果会更清楚。</p>
            <details class="learn-more">
              <summary>21 个关键点在哪里？</summary>
              <p>摄像头提供画面，识别模型负责估计关键点位置。</p>
              <div class="pipeline" id="pipes">${stops.map(([k, t, s], i) => `<button class="pipe" data-bind="pipe" data-i="${i}"><small>0${i + 1}</small><b>${k} · ${t}</b><span>${s}</span></button>`).join("")}</div>
              <p class="feedback-line" id="pipeTalk">从观察窗开始，逐组查看。</p>
            </details>
          </section>` : ""}

        ${vision.simulated ? `
          <section class="lesson-step">
            <p class="step-label">步骤 3 / 3</p>
            <h2>确认你真的理解了</h2>
            <p class="step-intro">完成三个简短判断，就能获得视觉徽章。</p>
            <div class="quiz-list">
              ${VISION_QUIZ.map((item, qIndex) => `
                <section class="quiz-item" data-vision-question="${item.id}">
                  <p><span>${qIndex + 1}</span>${item.q}</p>
                  <div>${item.a.map((answer, i) => `<button class="choice ${vision.answers[item.id] === i ? (i === item.i ? "is-right" : "is-wrong") : ""}" data-bind="vision-answer" data-q="${item.id}" data-j="${i}">${answer}</button>`).join("")}</div>
                  <small id="vision-${item.id}" aria-live="polite">${vision.answers[item.id] == null ? "" : vision.answers[item.id] === item.i ? "回答正确" : "再想一想画面、模型和稳定性的区别。"}</small>
                </section>`).join("")}
            </div>
            <p class="safety-note">本关只观察识别结果，不驱动真实机械手。</p>
            <p class="actions"><button class="btn" data-bind="clear-map" ${canClear ? "" : "disabled"}>${canClear ? "完成第一关" : "答对三题后完成"}</button></p>
          </section>` : ""}

        <footer class="lesson-footer"><a href="#/home">← 返回课程地图</a></footer>
      </article>
    `);
  },

  hw() {
    const bricks = [
      ["ESP32-C3", "小队队长", "听电脑串口命令，通过 I2C 指挥 PCA9685。SDA=GPIO4，SCL=GPIO5。"],
      ["PCA9685", "脉冲工厂", "地址 0x40。把 0–180° 变成 500–2500µs 脉冲，50 次/秒，CH0-CH4 对应五指。"],
      ["五只舵机", "手指肌肉", "拇指 S1/CH0，食指 S2/CH1，中指 S3/CH2，无名指 S4/CH3，小指 S5/CH4。"],
      ["两路电源", "能量饮料", "3.3V 给逻辑芯片。舵机要外部 5V 接到 PCA9685 的 V+，地线必须和 ESP32 共地。"],
    ];
    return el(`
      <article class="quest">
        ${storyBox("hw")}
        <h1>假 5V 瓶子会炸掉队长</h1>
        <p>神殿是雷区。点积木认人，再把针配成对。配错，炸弹嘀嘀响；把 5V 灌进 3.3V，队长会烧掉。</p>
        <div class="grid grid-2">
          ${bricks.map(([t, k, p], i) => `<button class="card" data-bind="hw-card" data-talk="${p}" style="animation-delay:${i * 0.06}s"><h3>${t}</h3><p>${k}。点我听细节。</p></button>`).join("")}
        </div>
        <div class="callout" id="hwTalk">点一块积木。咒语：逻辑吃 3.3V，肌肉吃 5V，地线必须牵手。</div>
        <h2>接线试炼</h2>
        <p>左边点一针，右边点一孔。配成一对，闪电才会变绿。</p>
        <div class="wire-grid">
          <div class="wire-col" id="wireL"></div>
          <div class="bolt" id="bolt" aria-hidden="true"></div>
          <div class="wire-col" id="wireR"></div>
        </div>
        <p class="mono" id="wireMsg">选一对针脚</p>
        <div class="callout">外接 5V 只给舵机喝。如果把 5V 灌进 ESP32 的 3.3V，队长会烫到没朋友。</div>
        ${clearBtn("hw", "炸弹拆除 · 冲进酒馆")}
      </article>
    `);
  },

  sw() {
    return el(`
      <article class="quest">
        ${storyBox("sw")}
        <h1>拉开他们，信要被撕碎了</h1>
        <p>滋滋挑拨四个人抢方向盘。谁抢到谁就会把石头拧进小五骨头里。看的人看，寄的人寄，拧的人拧。模型不许上手。</p>
        <div class="grid grid-2">
          <div class="card"><h3>web/app.js · 店长</h3><p>开摄像头、画 21 点彩线、更新 3D 手、决定要不要把角度寄出去。同步开关、80ms 节流、busy 锁都在这里。</p></div>
          <div class="card"><h3>web/hand.js · 翻译</h3><p>curl 公式和姿势分类。姿势标签给界面看，不进控制回路。</p></div>
          <div class="card"><h3>web/hand3d.js · 演员</h3><p>Three.js 皮肤手。5 路 curl 再拆回 MCP/PIP/DIP，只为看起来像真手。实物仍然每指 1 个舵机。</p></div>
          <div class="card"><h3>web_server.py · 邮差</h3><p>http://127.0.0.1:8766。把 JSON 变成串口一行字：HAND 0,45,90,135,180。端口 COM8，波特率 115200。</p></div>
          <div class="card"><h3>src/main.cpp · 肌肉</h3><p>ESP32 固件。解析 PING / STATUS / OPEN / FIST / CENTER / S1-S5 / HAND。角度 map 到脉宽后写 PCA9685。</p></div>
          <div class="card"><h3>控制台 · 演武场</h3><p>示例图自检、打开视频、镜像显示、反向映射。先验证 21/21，再勾选「视觉反向同步到舵机」。</p></div>
        </div>
        <h2>卷轴不许抢</h2>
        <p>后面招募小队时会反复用到：一个文件同一时间只交给一个助手改。</p>
        ${clearBtn("sw", "架劝开了 · 冲进熔炉")}
      </article>
    `);
  },

  algo() {
    const fingers = [
      ["拇指", "4 / 3 / 2", COLORS.thumb],
      ["食指", "8 / 6 / 5", COLORS.index],
      ["中指", "12 / 10 / 9", COLORS.middle],
      ["无名指", "16 / 14 / 13", COLORS.ring],
      ["小指", "20 / 18 / 17", COLORS.pinky],
    ];
    return el(`
      <article class="quest">
        ${storyBox("algo")}
        <h1>假招牌会把锅炸开</h1>
        <p>信被灌成 21 倍重。姿势名是诅咒，扔进锅里石头会加速。只熬 curl。拉滑条，逼小五的手指动起来——动了，诅咒就在退。</p>
        <div class="curl-hand" id="curlFingers" aria-hidden="true">
          ${fingers.map(([n, , c]) => `<div class="finger" data-name="${n}" style="--c:${c}"><span></span><span></span><span></span></div>`).join("")}
        </div>
        <div class="grid grid-5">
          ${fingers.map(([n, p, c]) => `<div class="card"><span class="swatch" style="background:${c}"></span><h3>${n}</h3><p class="mono">${p}</p></div>`).join("")}
        </div>
        <h2>curl 配方</h2>
        <p>伸展度看指尖离手腕远不远（占 65%）。折叠度看指尖是不是对折回来（占 35%）。拇指张开跨度系数 1.55，其余四指 2.05。</p>
        <div class="card">
          <div class="slider-row"><span>伸展不足</span><input id="ext" type="range" min="0" max="100" value="20"><b id="extV">0.20</b></div>
          <div class="slider-row"><span>折叠程度</span><input id="fold" type="range" min="0" max="100" value="10"><b id="foldV">0.10</b></div>
          <p>curl = 0.65 × 伸展不足 + 0.35 × 折叠 = <b class="mono" id="curlOut">0.17</b></p>
          <p>舵机角 = 180° × curl。张开 → 0°，握拳 → 180°。勾选反向映射后两端对调，握拳才变成 0°。</p>
        </div>
        <div class="callout">DIP 和拇指 CMC 也会被钉出来，炼金时不用。3D 手会把这一路 curl 再拆成三个关节角，那是演戏，不是多装了电机。</div>
        ${clearBtn("algo", "诅咒裂开 · 踩禁咒阵")}
      </article>
    `);
  },

  boot() {
    const items = [
      ["wire", "对照 README 接线：3.3V、GND、GPIO4→SDA、GPIO5→SCL，外接 5V 到 V+ 并共地"],
      ["flash", "在 esp32_servo_test 目录烧录固件：platformio run --target upload"],
      ["serial", "确认串口是 COM8，波特率 115200，能 PING 通"],
      ["server", "运行 py web_server.py，打开 http://127.0.0.1:8766"],
      ["vision", "先点「示例图自检」或打开视频，看到 21 / 21 和五指彩线"],
      ["sim", "看右侧 3D 手是否跟着 curl 弯曲，拇指从掌侧长出"],
      ["sync", "确认无误后再勾选「视觉反向同步到舵机」，真机跟着挥"],
    ];
    return el(`
      <article class="quest">
        ${storyBox("boot")}
        <h1>跳一步，石化就会反扑</h1>
        <p>这是禁咒阵。直接打开真机同步，小五会乱抓。先接线、烧录、PING、开网页，先看到 21/21 和仿真跟上，最后才同步。</p>
        <div class="runes" id="runes">${items.map(() => `<span class="rune"><i></i></span>`).join("")}</div>
        <div class="mission" id="bootList">
          ${items.map(([id, text], i) => `
            <label class="${state.boot[id] ? "is-done" : ""}">
              <input type="checkbox" data-bind="boot" data-id="${id}" ${state.boot[id] ? "checked" : ""}>
              <span><b>0${i + 1}</b> ${text}</span>
            </label>`).join("")}
        </div>
        <h2>七天冒险日程</h2>
        <div class="grid grid-2">
          <div class="card"><h3>D1 零件</h3><p>能指着桌子说出 ESP32、PCA9685、舵机、两路电源。</p></div>
          <div class="card"><h3>D2 接线</h3><p>独立完成对对碰，解释为什么舵机要单独 5V。</p></div>
          <div class="card"><h3>D3 固件</h3><p>烧录成功，串口看到 READY 和 STATUS。</p></div>
          <div class="card"><h3>D4 视觉</h3><p>示例图或摄像头稳定 21 / 21，五指颜色对得上。</p></div>
          <div class="card"><h3>D5 算法</h3><p>能口述 curl 配方，知道姿势名不进舵机。</p></div>
          <div class="card"><h3>D6 仿真</h3><p>3D 手张开/握拳跟得上，反向映射会改方向。</p></div>
          <div class="card"><h3>D7 真机</h3><p>打开同步，五指跟着你。再用多 Agent 规则改一个小功能。</p></div>
        </div>
        <p class="actions"><a class="btn" href="/">去打出最后一击</a> <button class="btn btn-ghost" data-bind="clear-boot">符文点亮 · 识破分身</button> <a class="btn btn-ghost" href="#/home">故事地图</a></p>
        ${storyNav("boot")}
      </article>
    `);
  },

  agent() {
    return el(`
      <article class="quest">
        ${storyBox("agent")}
        <h1>谁抢同一卷轴，谁就是滋滋</h1>
        <p>影子分身混进帮手里。真助手各守各的文件。两封信对撞，石头会瞬间爬满手掌。开战模拟——撞车的那个，就是它。</p>
        <h2>城里的 5 个岗位</h2>
        <div class="grid grid-2">
          <div class="card hero-card"><div class="face" style="background:${COLORS.thumb}"></div><h3>探子 · 视觉</h3><p>MediaPipe。产出 21 点。不管电机。</p></div>
          <div class="card hero-card"><div class="face" style="background:${COLORS.index}"></div><h3>炼金 · 映射</h3><p>hand.js。产出 5 路 curl 和角度。</p></div>
          <div class="card hero-card"><div class="face" style="background:${COLORS.middle}"></div><h3>画师 · 仿真</h3><p>hand3d.js。只读 curl，画出 3D 手。</p></div>
          <div class="card hero-card"><div class="face" style="background:${COLORS.ring}"></div><h3>门卫 · 闸门</h3><p>app.js。决定寄不寄、多久寄一次。</p></div>
          <div class="card hero-card"><div class="face" style="background:${COLORS.pinky}"></div><h3>铁匠 · 固件</h3><p>ESP32。只认 HAND / S1-S5 这些短命令。</p></div>
        </div>
        <div class="callout">它们能并行，是因为接口先刻在城墙上：curl 永远是 5 个数，命令永远是一行 ASCII。换 3D 模型不会把固件弄崩。</div>
        <h2>派任务给 Cursor 助手</h2>
        <p>点任务，再点助手。抢同一文件的那个，就是滋滋的分身。</p>
        <div class="agent-board">
          <div>
            <h3>待办卷轴</h3>
            <div id="taskPool"></div>
          </div>
          <div>
            <h3>四名助手</h3>
            <div class="grid" id="agents"></div>
          </div>
        </div>
        <p class="actions"><button class="btn" data-bind="run-agents">开战模拟</button> <button class="btn btn-ghost" data-bind="reset-agents">重置</button></p>
        <p class="mono" id="agentResult">先派任务，再开战。</p>
        <h2>三条铁律</h2>
        <div class="grid grid-3">
          <div class="card"><h3>先接口</h3><p>angles[5]、HAND a,b,c,d,e、curl 0=张开。写在纸上再分头。</p></div>
          <div class="card"><h3>文件独占</h3><p>main.cpp、app.js、hand3d.js、web_server.py 同时只给一个人。</p></div>
          <div class="card"><h3>先视觉后真机</h3><p>21 点不稳就别开同步。Agent 再快也不能跳过这一步。</p></div>
        </div>
        ${clearBtn("agent", "分身识破 · 决战城门")}
      </article>
    `);
  },

  exam() {
    const passed = state.exam != null && state.exam >= 6;
    return el(`
      <article class="quest">
        ${storyBox("exam")}
        <h1>滋滋堵在城门上</h1>
        <p>一拳一题。答对，石头退一寸；答错，灰雾爬回来。6 拳打中，它会炸开。真正的最后一击在真机控制台。</p>
        ${passed ? `<div class="ending"><h3>滋滋炸开了。小五睁眼了。</h3><p>石头从指尖崩裂。去现实控制台，让小五跟着你的手挥出去——那一挥，才是把盗贼彻底赶走。</p><p><a class="btn" href="/">打出最后一击</a></p></div>` : ""}
        <div id="examBox"></div>
        <p class="quiz-score" id="examScore">${state.exam == null ? "" : `上次 ${state.exam} / 8`}</p>
        <p class="actions"><button class="btn" data-bind="grade">出拳</button> <a class="btn btn-ghost" href="#/home">故事地图</a></p>
        ${storyNav("exam")}
      </article>
    `);
  },
};

const PIPE_TALK = [
  "观察窗打开了。摄像头负责把画面送进来，但它不会自己判断哪里是手。",
  "小五：我找到腕点 0 了。它像地图的起点，其他追踪星都从这里展开。",
  "小五：拇指的 1 到 4 号星亮了。它们是模型估计的位置，不是真正贴在手上的灯。",
  "小五：食指的 5 到 8 号星也回来了。指尖出框时，最前面的星会先变得不稳定。",
  "小五：中指和无名指都看见了。手指互相遮挡时，星还可能出现，但位置会跳动。",
  "小五：17 到 20 号星归位。现在一共 21 颗——还要连续稳定，才算真正跟住。",
];

const VISION_QUIZ = [
  { id: "camera", q: "摄像头在这一关负责什么？", a: ["提供画面", "直接控制舵机", "保证识别永远正确"], i: 0 },
  { id: "model", q: "识别模型输出的是什么？", a: ["五个舵机角度", "21 个关键点估计", "一条串口命令"], i: 1 },
  { id: "stable", q: "21/21 闪现一下，能通关吗？", a: ["能，出现一次就够", "不能，还要连续稳定", "能，只要手挥得更快"], i: 1 },
];

const WIRES = [
  { l: "3.3V", r: "VCC", ok: "逻辑芯片喝 3.3V" },
  { l: "GND", r: "GND", ok: "地线必须连在一起" },
  { l: "GPIO4", r: "SDA", ok: "I2C 数据线" },
  { l: "GPIO5", r: "SCL", ok: "I2C 时钟线" },
  { l: "外部 5V", r: "V+", ok: "只给舵机供电" },
];

const AGENT_DEFS = [
  { id: "vision", name: "探子小视", file: "app.js / 摄像头", color: COLORS.thumb },
  { id: "map", name: "炼金小卷", file: "hand.js", color: COLORS.index },
  { id: "sim", name: "画师小仿", file: "hand3d.js", color: COLORS.middle },
  { id: "fw", name: "铁匠小固", file: "main.cpp", color: COLORS.pinky },
];

const AGENT_TASKS = [
  { id: "t1", text: "给 21 点按手指上色连线", file: "app.js / 摄像头", good: "vision" },
  { id: "t2", text: "改 curl 里伸展和折叠的比例", file: "hand.js", good: "map" },
  { id: "t3", text: "把拇指接到掌侧鱼际", file: "hand3d.js", good: "sim" },
  { id: "t4", text: "增加一条 PING 回复", file: "main.cpp", good: "fw" },
];

const EXAM = [
  { q: "这套机械手每根手指有几个舵机？", a: ["3 个，对应三个关节", "1 个", "21 个"], i: 1 },
  { q: "21 个点里，食指映射用哪几个？", a: ["8 / 7 / 5", "8 / 6 / 5", "12 / 10 / 9"], i: 1 },
  { q: "curl = 0 表示？", a: ["握拳", "张开", "回中 90°"], i: 1 },
  { q: "姿势名「OK / 握拳」会直接驱动舵机吗？", a: ["会", "不会，只显示在界面上", "只驱动拇指"], i: 1 },
  { q: "PCA9685 的 CH0 对应？", a: ["小指", "拇指 S1", "摄像头"], i: 1 },
  { q: "舵机的 5V 应该接在？", a: ["ESP32 的 3.3V", "PCA9685 的 V+，并与 GND 共地", "随便哪根杜邦线"], i: 1 },
  { q: "多 Agent 开发时最容易翻车的是？", a: ["两个助手改同一个文件", "一个人写注释", "先约定 HAND 命令格式"], i: 0 },
  { q: "真机同步前，应该先看到？", a: ["分数 100", "关键点 21 / 21，3D 手跟得上", "立刻勾选同步"], i: 1 },
];

let wirePick = { l: null, r: null, ok: 0 };
let agentPick = { task: null, assign: {} };

function bind(node) {
  const kind = node.dataset.bind;
  if (kind === "go-map") node.onclick = () => { location.hash = `#/${nextQuest().id}`; };
  if (kind === "map-approach") {
    node.onclick = () => {
      if (state.vision.approach) return;
      state.vision.approach = node.dataset.choice;
      state.vision.stableSeconds = 0;
      saveState();
      render();
    };
  }
  if (kind === "vision-toggle") {
    node.onclick = () => {
      const id = node.dataset.id;
      state.vision[id] = !state.vision[id];
      state.vision.stableSeconds = 0;
      state.vision.simulated = false;
      saveState();
      setupVision();
    };
  }
  if (kind === "vision-scan") node.onclick = startVisionScan;
  if (kind === "vision-answer") {
    node.onclick = () => {
      const item = VISION_QUIZ.find((q) => q.id === node.dataset.q);
      const answer = Number(node.dataset.j);
      state.vision.answers[item.id] = answer;
      saveState();
      const card = node.closest("[data-vision-question]");
      card.querySelectorAll(".choice").forEach((button) => {
        const i = Number(button.dataset.j);
        button.classList.toggle("is-right", i === answer && i === item.i);
        button.classList.toggle("is-wrong", i === answer && i !== item.i);
      });
      const note = document.querySelector(`#vision-${item.id}`);
      note.textContent = answer === item.i ? "判断正确" : "再观察一次：画面、模型输出和稳定性不是同一件事。";
      speak(answer === item.i ? "证据对上了。" : "别急着猜。回到观察窗，看看到底是哪一层出了问题。");
      updateVisionGate();
    };
  }
  if (kind?.startsWith("clear-")) {
    node.onclick = () => {
      const id = kind.replace("clear-", "");
      markDone(id);
      const nxt = nextId(id);
      node.textContent = id === "map" ? "第一关完成 · 返回故事地图" : "本章讲完 · 翻下一章";
      node.onclick = () => { location.hash = id === "map" ? "#/home" : `#/${nxt}`; };
    };
  }
  if (kind === "hw-card") {
    node.onclick = () => {
      document.querySelectorAll("[data-bind='hw-card']").forEach((c) => c.classList.remove("is-hot"));
      node.classList.add("is-hot");
      document.querySelector("#hwTalk").textContent = node.dataset.talk;
      speak(node.dataset.talk);
    };
  }
  if (kind === "pipe") {
    node.onclick = () => selectPipe(Number(node.dataset.i));
  }
  if (kind === "boot") {
    node.onchange = () => {
      state.boot[node.dataset.id] = node.checked;
      node.closest("label").classList.toggle("is-done", node.checked);
      saveState();
      setupBoot();
    };
  }
  if (kind === "run-agents") node.onclick = runAgents;
  if (kind === "reset-agents") node.onclick = () => { agentPick = { task: null, assign: {} }; setupAgents(); };
  if (kind === "grade") node.onclick = gradeExam;
}

function setupVision() {
  if (route() !== "map") return;
  document.querySelectorAll("[data-bind='vision-toggle']").forEach((button) => {
    const selected = Boolean(state.vision[button.dataset.id]);
    button.classList.toggle("is-selected", selected);
    const check = button.querySelector("i");
    if (check) check.textContent = selected ? "✓" : "";
  });
  const count = document.querySelector("#visionCount");
  const bar = document.querySelector("#visionBar");
  if (count) count.textContent = state.vision.simulated ? "仿真稳定 5 / 5 秒" : `仿真稳定 ${state.vision.stableSeconds} / 5 秒`;
  if (bar) bar.style.width = `${Math.min(100, state.vision.stableSeconds * 20)}%`;
  updateVisionGate();
}

function startVisionScan() {
  const missing = [
    ["light", "暗雾还遮着观察窗。先补光，再看追踪星是否回来。"],
    ["frame", "有指尖越出了画面。把整只手放回观察窗。"],
    ["calm", "手移动得太快，追踪星正在跳。慢下来，保持稳定。"],
  ].find(([id]) => !state.vision[id]);
  const talk = document.querySelector("#visionTalk");
  if (missing) {
    state.vision.stableSeconds = 0;
    saveState();
    setupVision();
    talk.textContent = missing[1];
    speak(missing[1]);
    return;
  }

  window.clearInterval(visionTimer);
  state.vision.stableSeconds = 0;
  state.vision.simulated = false;
  talk.textContent = "追踪开始。别追着光点跑，让它们自己稳定下来。";
  visionTimer = window.setInterval(() => {
    state.vision.stableSeconds += 1;
    saveState();
    setupVision();
    if (state.vision.stableSeconds >= 5) {
      window.clearInterval(visionTimer);
      state.vision.stableSeconds = 5;
      state.vision.simulated = true;
      saveState();
      render();
      speak("我看见你了。不是一闪而过——这次，我真的跟住了。");
      burst();
    }
  }, 1000);
}

function updateVisionGate() {
  const quizRight = VISION_QUIZ.every((item) => state.vision.answers[item.id] === item.i);
  const button = document.querySelector("[data-bind='clear-map']");
  if (!button) return;
  const ready = state.vision.simulated && quizRight;
  button.disabled = !ready;
  button.textContent = ready ? "完成第一关" : "答对三题后完成";
}

function selectPipe(i, silent) {
  document.querySelectorAll(".pipe").forEach((p) => p.classList.remove("is-on", "is-hint"));
  const node = document.querySelector(`.pipe[data-i="${i}"]`);
  if (!node) return;
  node.classList.add("is-on");
  const packet = document.querySelector("#packet");
  if (packet) packet.style.setProperty("--stop", String(i));
  document.querySelector("#pipeTalk").textContent = PIPE_TALK[i];
  if (!silent) speak(PIPE_TALK[i]);
}

function setupPipes() {
  if (!document.querySelector("#packet")) return;
  window.setTimeout(() => selectPipe(0, true), 400);
}

function setupWires() {
  const left = document.querySelector("#wireL");
  const right = document.querySelector("#wireR");
  if (!left) return;
  wirePick = { l: null, r: null, ok: 0 };
  const rightOrder = WIRES.map((_, i) => i).sort(() => Math.random() - 0.5);
  left.innerHTML = WIRES.map((w, i) => `<button data-side="l" data-i="${i}">${w.l}</button>`).join("");
  right.innerHTML = rightOrder.map((i) => `<button data-side="r" data-i="${i}">${WIRES[i].r}</button>`).join("");
  [...left.children, ...right.children].forEach((btn) => {
    btn.onclick = () => {
      const side = btn.dataset.side;
      wirePick[side] = Number(btn.dataset.i);
      [...document.querySelectorAll(`[data-side="${side}"]`)].forEach((b) => b.classList.remove("is-on"));
      btn.classList.add("is-on");
      if (wirePick.l != null && wirePick.r != null) {
        const good = wirePick.l === wirePick.r;
        const bolt = document.querySelector("#bolt");
        const msg = document.querySelector("#wireMsg");
        bolt.className = `bolt ${good ? "is-good" : "is-bad"}`;
        msg.textContent = good ? `拆了一根！${WIRES[wirePick.l].ok}` : "炸弹嘀嘀响！配错了，再拆";
        if (good) {
          const lBtn = left.querySelector(`[data-i="${wirePick.l}"]`);
          const rBtn = right.querySelector(`[data-i="${wirePick.r}"]`);
          lBtn.classList.add("is-ok");
          rBtn.classList.add("is-ok");
          lBtn.disabled = true;
          rBtn.disabled = true;
          wirePick.ok += 1;
          if (wirePick.ok >= WIRES.length) {
            msg.textContent = "五根线全拆对！炸弹哑了，队长还活着。";
            speak("炸弹哑火了。灯亮了。酒馆那边打起来了，快冲！");
            burst();
          } else {
            speak(WIRES[wirePick.l].ok);
          }
        }
        [...document.querySelectorAll("[data-side]")].forEach((b) => {
          if (!b.classList.contains("is-ok")) b.classList.remove("is-on");
        });
        wirePick.l = wirePick.r = null;
      }
    };
  });
}

function setupAlgo() {
  const ext = document.querySelector("#ext");
  const fold = document.querySelector("#fold");
  if (!ext) return;
  const update = () => {
    const e = Number(ext.value) / 100;
    const f = Number(fold.value) / 100;
    const curl = e * 0.65 + f * 0.35;
    document.querySelector("#extV").textContent = e.toFixed(2);
    document.querySelector("#foldV").textContent = f.toFixed(2);
    document.querySelector("#curlOut").textContent = curl.toFixed(2);
    document.querySelectorAll("#curlFingers .finger").forEach((el, idx) => {
      el.style.setProperty("--bend", `${8 + curl * (38 + idx * 6)}deg`);
    });
  };
  ext.oninput = fold.oninput = update;
  update();
}

function setupBoot() {
  const runes = document.querySelectorAll("#runes .rune");
  if (!runes.length) return;
  const ids = ["wire", "flash", "serial", "server", "vision", "sim", "sync"];
  ids.forEach((id, i) => runes[i]?.classList.toggle("is-lit", Boolean(state.boot[id])));
}

function setupAgents() {
  const pool = document.querySelector("#taskPool");
  const board = document.querySelector("#agents");
  if (!pool) return;
  pool.innerHTML = AGENT_TASKS.map((t) =>
    `<button class="task ${agentPick.assign[t.id] ? "is-used" : ""}" data-task="${t.id}">${t.text}<br><small class="mono">${t.file}</small></button>`
  ).join("");
  board.innerHTML = AGENT_DEFS.map((a) => {
    const held = Object.entries(agentPick.assign).filter(([, id]) => id === a.id).map(([tid]) => AGENT_TASKS.find((t) => t.id === tid)?.text);
    return `<div class="card hero-card"><div class="face" style="background:${a.color}"></div><h3>${a.name}</h3><p class="mono">${a.file}</p><div class="drop" data-agent="${a.id}">${held.join("<br>") || "空闲，等你派任务"}</div></div>`;
  }).join("");
  pool.querySelectorAll(".task").forEach((btn) => {
    btn.onclick = () => {
      if (agentPick.assign[btn.dataset.task]) return;
      agentPick.task = btn.dataset.task;
      pool.querySelectorAll(".task").forEach((b) => b.classList.toggle("is-on", b === btn));
    };
  });
  board.querySelectorAll(".drop").forEach((drop) => {
    drop.onclick = () => {
      if (!agentPick.task) return;
      agentPick.assign[agentPick.task] = drop.dataset.agent;
      agentPick.task = null;
      setupAgents();
    };
  });
}

function runAgents() {
  const box = document.querySelector("#agentResult");
  if (Object.keys(agentPick.assign).length < 4) {
    box.textContent = "四件卷轴都派完再开打。";
    speak("还有任务没人接。先派完。");
    return;
  }
  const files = {};
  let clash = false;
  let mismatch = 0;
  Object.entries(agentPick.assign).forEach(([tid, aid]) => {
    const task = AGENT_TASKS.find((t) => t.id === tid);
    const agent = AGENT_DEFS.find((a) => a.id === aid);
    files[agent.file] = (files[agent.file] || 0) + 1;
    if (files[agent.file] > 1) clash = true;
    if (task.good !== aid) mismatch += 1;
  });
  if (clash) {
    box.textContent = "滋滋得逞了：两个分身改同一份文件，两封信在城里对撞。";
    speak("就是它！抢同一卷轴的那个是影子。石头正在往上爬！");
    box.classList.add("is-wrong");
    return;
  }
  if (mismatch) {
    box.textContent = `没撞文件，但有 ${mismatch} 件任务派错岗位。能跑，效率差。`;
    speak("文件没撞车，可岗位不对。能跑，就是慢。");
    return;
  }
  box.textContent = "分身现形！接口清楚、文件独占、岗位对口。滋滋被逼到城门去了。";
  speak("就是这样！抢文件的是假的。真小队把滋滋逼到城门了。准备决战！");
  burst();
}

function setupExam() {
  const box = document.querySelector("#examBox");
  if (!box) return;
  box.innerHTML = EXAM.map((item, i) => `
    <div class="card" data-exam="${i}">
      <h3>${i + 1}. ${item.q}</h3>
      ${item.a.map((opt, j) => `<button class="choice" data-j="${j}">${opt}</button>`).join("")}
    </div>
  `).join("");
  box.querySelectorAll(".card").forEach((card) => {
    card.querySelectorAll(".choice").forEach((btn) => {
      btn.onclick = () => {
        card.querySelectorAll(".choice").forEach((b) => b.classList.remove("is-on"));
        btn.classList.add("is-on");
        card.dataset.pick = btn.dataset.j;
      };
    });
  });
}

function gradeExam() {
  const cards = [...document.querySelectorAll("[data-exam]")];
  let score = 0;
  cards.forEach((card, i) => {
    const pick = Number(card.dataset.pick);
    const right = EXAM[i].i;
    card.querySelectorAll(".choice").forEach((btn, j) => {
      btn.classList.toggle("is-right", j === right);
      btn.classList.toggle("is-wrong", j === pick && j !== right);
    });
    if (pick === right) score += 1;
  });
  state.exam = score;
  if (score >= 6) {
    markDone("exam");
    document.querySelector("#examScore").textContent = `得分 ${score} / 8 · 滋滋炸开了！`;
  } else {
    saveState();
    speak("滋滋挡住了。石头爬回来一寸。再出拳，6 下才能把它打爆。");
    document.querySelector("#examScore").textContent = `得分 ${score} / 8 · 石头还在爬`;
  }
}

window.addEventListener("hashchange", render);
render();
