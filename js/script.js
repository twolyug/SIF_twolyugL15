const SPEED = 80;
const bar = document.querySelector(".bar");
const marquee = bar.querySelector(".marquee");
const track = marquee.querySelector(".track");
const original = track.innerHTML;

function setupMarquee() {
  marquee.querySelectorAll(".track + .track").forEach((el) => el.remove());
  track.innerHTML = original;
  const unit = track.offsetWidth;
  if (!unit) return;
  track.innerHTML = original.repeat(Math.ceil(bar.offsetWidth / unit));
  marquee.appendChild(track.cloneNode(true));
  marquee.style.setProperty("--duration", `${track.offsetWidth / SPEED}s`);
}
document.fonts.ready.then(setupMarquee);
window.addEventListener("resize", setupMarquee);

const ITEMS = [
  {
    file: "20261211_003633.png",
    name: "엽서",
    size: 36,
    msg: "이륙의 캘리그라피가 담긴 엽서다.",
  },
  { file: "20261211_002912.png", name: "인형", size: 30, msg: "" },
  {
    file: "1796920091144.png",
    name: "포카홀더",
    size: 24,
    msg: "",
    holder: true,
  },
  {
    file: "20261211_003137.png",
    name: "명함",
    size: 32,
    msg: "이륙의 명함이다. 앞면은 캘리그라피, 뒷면은 그래픽 디자인을 볼 수 있다.",
  },
  {
    file: "20261211_003206.png",
    name: "만년필",
    size: 38,
    msg: "여행갈 때 필수품인 만년필과 딥펜이다.",
  },
  {
    file: "20261211_003250.png",
    name: "카드",
    size: 28,
    msg: "이륙의 카드스티커가 붙여있다.",
  },
  {
    file: "20261211_003324.png",
    name: "스티커",
    size: 20,
    msg: "잉크는 마시면 안 된다.",
  },
  {
    file: "20261211_003347.png",
    name: "책갈피",
    size: 42,
    msg: "이륙의 무지개 책갈피다. love wins all",
  },
  {
    file: "20261211_002942.png",
    name: "문진",
    size: 22,
    msg: "저번 페어에서 인기 많았던 물빛 문진이다.",
  },
  {
    file: "1796210120584.png",
    name: "검은 책싸개",
    size: 38,
    msg: "SNS에서 핫했던 그 책싸개가 맞다.(자랑)",
  },
  {
    file: "1796210119061.png",
    name: "흰 책싸개",
    size: 38,
    msg: "책싸개 하얀색 버전도 출시되었다.",
  },
];

const desk = document.querySelector(".desk");
const tray = document.querySelector(".tray");
const trash = document.querySelector(".trash");
const inventory = document.querySelector(".inventory");
const photoInput = document.querySelector("#photo");
const holderInput = document.querySelector("#holderPhoto");
const defaults = [];
let holderItem = null;
let topZ = 1;

[photoInput, holderInput].forEach((input) => {
  input.hidden = false;
  Object.assign(input.style, {
    position: "fixed",
    left: "-9999px",
    top: "0",
    width: "1px",
    height: "1px",
    opacity: "0",
  });
});

function makeItem(src, name) {
  const item = document.createElement("div");
  item.className = "item";
  const img = new Image();
  img.src = src;
  img.alt = name;
  img.className = "base";
  img.draggable = false;
  item.appendChild(img);
  return item;
}

function setHolderPhoto(file) {
  if (!file || !holderItem) return;
  const photo = holderItem.querySelector(".holder-photo");
  if (photo.src) URL.revokeObjectURL(photo.src);
  photo.src = URL.createObjectURL(file);
  photo.hidden = false;
  holderItem.classList.add("filled");
}

function clearHolderPhoto(item) {
  const photo = item.querySelector(".holder-photo");
  if (!photo || !photo.src) return;
  URL.revokeObjectURL(photo.src);
  photo.removeAttribute("src");
  photo.hidden = true;
  item.classList.remove("filled");
}

ITEMS.forEach(({ file, name, size, msg, holder }) => {
  const slot = document.createElement("div");
  slot.className = "slot";
  const item = makeItem(`assets/${file}`, name);
  item.style.setProperty("--w", size);
  item.dataset.msg = msg;

  if (holder) {
    holderItem = item;
    item.classList.add("holder");

    const photo = new Image();
    photo.className = "holder-photo";
    photo.draggable = false;
    photo.hidden = true;

    const hint = document.createElement("span");
    hint.className = "hint";
    hint.textContent = "눌러서 포카 넣기";

    const pick = document.createElement("label");
    pick.className = "pick";
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    pick.appendChild(input);

    item.prepend(photo);
    item.append(hint, pick);

    pick.addEventListener("pointerdown", (e) => e.stopPropagation());
    input.addEventListener("change", () => {
      setHolderPhoto(input.files[0]);
      input.value = "";
    });
  }

  slot.appendChild(item);
  inventory.appendChild(slot);
  defaults.push({ item, slot });
  item.addEventListener("pointerdown", (e) => onTrayDown(e, item, slot));
});

function onTrayDown(e, item, slot) {
  if (e.pointerType === "mouse" || item.parentElement === desk) {
    startDrag(e, item, slot);
    return;
  }

  const sx = e.clientX,
    sy = e.clientY;
  const stop = () => {
    window.removeEventListener("pointermove", probe);
    window.removeEventListener("pointerup", stop);
    window.removeEventListener("pointercancel", stop);
  };
  const probe = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    const dx = ev.clientX - sx,
      dy = ev.clientY - sy;
    if (Math.hypot(dx, dy) < 8) return;
    stop();
    if (Math.abs(dy) > Math.abs(dx)) startDrag(e, item, slot);
  };
  window.addEventListener("pointermove", probe);
  window.addEventListener("pointerup", stop);
  window.addEventListener("pointercancel", stop);
}

document
  .querySelector("#addBtn")
  .addEventListener("click", () => photoInput.click());
document
  .querySelector("#holderBtn")
  .addEventListener("click", () => holderInput.click());

holderInput.addEventListener("change", () => {
  const f = holderInput.files[0];
  if (f && holderItem) {
    if (holderItem.parentElement !== desk) {
      desk.appendChild(holderItem);
      holderItem.style.left = "50%";
      holderItem.style.top = "62%";
      holderItem.style.zIndex = ++topZ;
    }
    setHolderPhoto(f);
  }
  holderInput.value = "";
});

photoInput.addEventListener("change", () => {
  [...photoInput.files].forEach((f, i) => {
    const item = makeItem(URL.createObjectURL(f), "내 사진");
    item.classList.add("photo");
    item.style.left = `${50 + (i % 5) * 4}%`;
    item.style.top = `${68 + (i % 5) * 3}%`;
    item.style.zIndex = ++topZ;
    item.addEventListener("pointerdown", (e) => startDrag(e, item, null));
    desk.appendChild(item);
  });
  photoInput.value = "";
});

document.querySelector(".reset").addEventListener("click", () => {
  desk.querySelectorAll(".tip").forEach((t) => t.remove());
  desk.querySelectorAll(".item.photo").forEach((p) => {
    URL.revokeObjectURL(p.querySelector(".base").src);
    p.remove();
  });
  defaults.forEach(({ item, slot }) => {
    clearHolderPhoto(item);
    item.classList.remove("dragging");
    item.style.left = item.style.top = item.style.zIndex = "";
    slot.appendChild(item);
  });
  trash.hidden = true;
  inventory.scrollLeft = 0;
  topZ = 1;
});

function showTip(item) {
  const text = item.dataset.msg;
  if (!text) return;
  desk.querySelectorAll(".tip").forEach((t) => t.remove());

  const tip = document.createElement("div");
  tip.className = "tip";
  tip.textContent = text;
  desk.appendChild(tip);

  const d = desk.getBoundingClientRect();
  const r = item.getBoundingClientRect();
  const half = tip.offsetWidth / 2 + 8;
  const x = Math.min(
    Math.max(r.left + r.width / 2 - d.left, half),
    d.width - half,
  );
  const above = r.top - d.top - tip.offsetHeight - 10;

  tip.style.left = `${x - tip.offsetWidth / 2}px`;
  tip.style.top = `${above > 4 ? above : r.bottom - d.top + 10}px`;
  tip.addEventListener("animationend", () => tip.remove());
}

function startDrag(e, item, slot) {
  if (e.button !== 0 || item.classList.contains("dragging")) return;
  e.preventDefault();

  const wasOnDesk = item.parentElement === desk;
  let dx = 0,
    dy = 0;
  if (wasOnDesk) {
    const r = item.getBoundingClientRect();
    dx = e.clientX - (r.left + r.width / 2);
    dy = e.clientY - (r.top + r.height / 2);
  }
  const startX = e.clientX,
    startY = e.clientY;
  let moved = false;
  let zoneOn = false;

  if (!wasOnDesk) desk.appendChild(item);
  item.classList.add("dragging");
  item.style.zIndex = ++topZ;
  item.setPointerCapture(e.pointerId);

  const showZone = !slot || wasOnDesk;
  const inTray = (ev) => ev.clientY >= tray.getBoundingClientRect().top;

  const showTrash = () => {
    zoneOn = true;
    trash.textContent = slot
      ? "↓  여기에 놓으면 템창으로 넣어둬요"
      : "🗑  여기에 놓으면 삭제";
    trash.classList.toggle("store", !!slot);
    trash.hidden = false;
  };

  if (showZone && !wasOnDesk) showTrash();

  const move = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    if (!moved && Math.hypot(ev.clientX - startX, ev.clientY - startY) > 6) {
      moved = true;
      if (showZone && !zoneOn) showTrash();
    }
    const d = desk.getBoundingClientRect();
    item.style.left = `${((ev.clientX - dx - d.left) / d.width) * 100}%`;
    item.style.top = `${((ev.clientY - dy - d.top) / d.height) * 100}%`;
    if (zoneOn) trash.classList.toggle("hot", inTray(ev));
  };

  const end = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    item.classList.remove("dragging");
    trash.hidden = true;
    trash.classList.remove("hot");

    if (ev.type === "pointerup" && inTray(ev)) {
      if (slot) {
        clearHolderPhoto(item);
        item.style.left = item.style.top = item.style.zIndex = "";
        slot.appendChild(item);
      } else {
        URL.revokeObjectURL(item.querySelector(".base").src);
        item.remove();
      }
      return;
    }

    const clamp = (v) => Math.min(100, Math.max(0, parseFloat(v)));
    item.style.left = `${clamp(item.style.left)}%`;
    item.style.top = `${clamp(item.style.top)}%`;

    if (ev.type === "pointerup") showTip(item);
  };

  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  move(e);
}
