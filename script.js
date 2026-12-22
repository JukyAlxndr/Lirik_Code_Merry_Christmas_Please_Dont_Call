var LINES = [
  'just.one_ticket( "out_of" ){ your: "heavy_gaze" };', // Baris 1
  'i.want( "one_ticket" ){ off_of: "your_carousel" };', // Baris 2
  'i.want( "one_ticket" ){ out_of: "your_heavy_gaze" };', // Baris 3
  'i.want( "one_ticket" ){ off_of: "your_carousel" };', // Baris 4
  'only.you_should_know( "that" ){ i: "died_slow" };', // Baris 5
  'running.through( "the_halls" ){ of: "your_haunted_home" };', // Baris 6
  'and( "the_toughest_part" ){ is: "that_we_both_know" };', // Baris 7
  'what.happened( "to_you" );', // Baris 8
  'why( "youre_out" ){ on: "your_own" };', // Baris 9
  'merry.christmas( "please" ){ dont: "call" };', // Baris 10
  'merry.christmas( "im_not" ){ yours: "at_all" };', // Baris 11
  'merry.christmas( "please" ){ dont: "call_me" };', // Baris 12
  "IG: @jukynvrls", // Baris 13
];
var SYNC_OFFSET = 0; // geser semua lirik (detik): minus = lebih cepat, plus = lebih lambat
// Waktu [mulai, selesai] ketik tiap baris dalam detik (mengikuti music.mp3, durasi 51.02s)
var TIMINGS = [
  [1.3, 5.1], // Baris 1: Just one ticket out of your heavy gaze
  [5.5, 9.4], // Baris 2: I want one ticket off of your carousel
  [9.8, 13.6], // Baris 3: I want one ticket out of your heavy gaze
  [14.0, 18.0], // Baris 4: I want one ticket off of your carousel
  [18.7, 22.6], // Baris 5: Only, you should know that I died slow
  [23.1, 27.0], // Baris 6: Running through the halls of your haunted home
  [27.5, 31.3], // Baris 7: And the toughest part is that we both know
  [31.8, 33.5], // Baris 8: What happened to you
  [33.9, 36.1], // Baris 9: Why you're out on your own
  [36.7, 40.3], // Baris 10: Merry Christmas, please don't call
  [40.9, 44.6], // Baris 11: Merry Christmas, I'm not yours at all
  [45.2, 48.8], // Baris 12: Merry Christmas, please don't call me
  [49.1, 50.6], // Baris 13: IG: @jukynvrls
];
// ================================
var stage = document.getElementById("stage");
var hint = document.getElementById("hint");

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function hl(s) {
  return esc(s).replace(
    /(\/\/.*$)|(@\w+)|("[^"]*"?)|(\b\w+(?=\.|$))|(\.\w*(?=\(|$))|(\b\w+(?=\s*:|\s*$))|([{}();:])/g,
    function (m, c, at, st, k, f, pr, p) {
      if (at) return '<span class="ig">' + at + "</span>";
      if (
        m === '"heavy_gaze"' ||
        m === '"your_heavy_gaze"' ||
        m === '"died_slow"' ||
        m === '"your_haunted_home"' ||
        m === '"call"' ||
        m === '"call_me"' ||
        m === '"im_not"' ||
        m === "dont" ||
        m === "why"
      )
        return '<span class="error-token">' + m + "</span>";
      if (m === "merry" || m === ".christmas")
        return '<span class="xmas">' + m + "</span>";
      if (c) {
        if ("//.........".startsWith(c))
          return '<span class="special-comment">' + c + "</span>";
        return '<span class="c">' + c + "</span>";
      }
      if (st) return '<span class="s">' + st + "</span>";
      if (k) return '<span class="k">' + k + "</span>";
      if (f) return '<span class="f">' + f + "</span>";
      if (pr) return '<span class="v">' + pr + "</span>";
      if (p === "{" || p === "}") return '<span class="p">' + p + "</span>";
      if (p === "(" || p === ")") return '<span class="b">' + p + "</span>";
      return '<span class="d">' + p + "</span>";
    },
  );
}
function sleep(ms) {
  return new Promise(function (r) {
    setTimeout(r, ms);
  });
}
var AC = null;
function tick() {
  if (!AC) return;
  var o = AC.createOscillator(),
    g = AC.createGain(),
    t = AC.currentTime;
  o.type = "square";
  o.frequency.value = 700 + Math.random() * 500;
  g.gain.setValueAtTime(0.035, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  o.connect(g);
  g.connect(AC.destination);
  o.start(t);
  o.stop(t + 0.05);
}
function press(ch) {
  tick();
}
function ageLines() {
  var els = stage.querySelectorAll(".line");
  var n = els.length;
  els.forEach(function (el, i) {
    var age = n - 1 - i;
    el.className = "line" + (age > 0 ? " a" + Math.min(age, 4) : "");
  });
}

// ===== efek partikel salju / debu musim dingin =====
var fxCanvas = document.getElementById("fx");
var fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
var flakes = [];
var fxRunning = false;
var currentMood = "verse";
var snowBoost = 0;

function resizeFx() {
  if (!fxCanvas) return;
  fxCanvas.width = window.innerWidth;
  fxCanvas.height = window.innerHeight;
}
function initFlakes() {
  flakes = [];
  var count = Math.min(75, Math.max(40, Math.floor(window.innerWidth / 22)));
  for (var i = 0; i < count; i++) {
    flakes.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.7 + Math.random() * 2.4,
      vy: 0.25 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.4,
      a: 0.14 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      warm: Math.random() < 0.28,
    });
  }
}
function fxFrame(t) {
  if (!fxCtx) return;
  var W = fxCanvas.width,
    H = fxCanvas.height;
  fxCtx.clearRect(0, 0, W, H);
  snowBoost *= 0.94;
  var speedMult = (currentMood === "chorus" ? 1.55 : currentMood === "bridge" ? 1.2 : 1) + snowBoost;
  for (var i = 0; i < flakes.length; i++) {
    var f = flakes[i];
    f.y += f.vy * speedMult;
    f.x += f.vx + Math.sin(t / 1900 + f.phase) * 0.22;
    if (f.y > H + 8) {
      f.y = -8;
      f.x = Math.random() * W;
    }
    if (f.x > W + 8) f.x = -8;
    if (f.x < -8) f.x = W + 8;

    var alpha = f.a * (currentMood === "chorus" ? 1.25 : 1);
    if (currentMood === "chorus" && f.warm) {
      fxCtx.fillStyle = "rgba(255, 130, 145, " + Math.min(0.85, alpha) + ")";
    } else if (currentMood === "bridge" && f.warm) {
      fxCtx.fillStyle = "rgba(220, 150, 215, " + Math.min(0.75, alpha) + ")";
    } else {
      fxCtx.fillStyle = "rgba(220, 232, 255, " + Math.min(0.75, alpha) + ")";
    }
    fxCtx.beginPath();
    fxCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    fxCtx.fill();
  }
  requestAnimationFrame(fxFrame);
}
function fxStart() {
  if (fxRunning || !fxCtx) return;
  fxRunning = true;
  resizeFx();
  initFlakes();
  window.addEventListener("resize", resizeFx);
  requestAnimationFrame(fxFrame);
}

var flashEl = document.getElementById("flash");
function triggerFlash() {
  if (!flashEl) return;
  flashEl.classList.remove("hit");
  void flashEl.offsetWidth;
  flashEl.classList.add("hit");
  snowBoost = 2.4;
}

function setMood(m) {
  if (currentMood === m) return;
  currentMood = m;
  document.body.classList.remove("mood-verse", "mood-bridge", "mood-chorus", "mood-outro");
  document.body.classList.add("mood-" + m);
}

var progBar = document.querySelector("#prog i");
var timecodeEl = document.getElementById("timecode");
function fmtTime(sec) {
  var s = Math.max(0, Math.floor(sec));
  var m = Math.floor(s / 60);
  var r = s % 60;
  return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
}

// ===== kamera sinematik: zoom, tilt & getaran halus mengikuti kursor =====
var cam = document.getElementById("cam");
var C = { x: 0, y: 0, s: 1, r: 0 }; // posisi, skala, rotasi kamera sekarang
var T = { s: 1.4, k: 0.08, r: 0, free: true }; // target: skala, kecepatan, tilt, bebas = tampil semua
var camKick = 0;
var lastCur = null,
  camRunning = false,
  needSnap = false;
var SCALES = [1, 1.14, 0.94]; // dolly masuk/keluar sinematik tiap baris
var TILTS = [-0.45, 0.45, -0.3, 0.5]; // kemiringan halus agar tetap nyaman dibaca
function getBaseScale() {
  var W = window.innerWidth;
  var stageW = Math.max(1, stage.clientWidth || 760);
  // zoom lebih dekat (macro sinematik), tetap terkunci di kursor
  return Math.min(2.85, Math.max(2.0, (1.25 * W) / stageW));
}
function getCursorTarget(cur, scale, rotDeg, W, H, ox, oy) {
  var rad = (rotDeg * Math.PI) / 180;
  var cos = Math.cos(rad),
    sin = Math.sin(rad);
  var rx = scale * (cur.x * cos - cur.y * sin);
  var ry = scale * (cur.x * sin + cur.y * cos);
  // jaga kursor sedikit di kanan tengah agar teks sebelumnya tetap terlihat
  return {
    x: W * 0.56 - ox - rx,
    y: H * 0.5 - oy - ry,
  };
}
function getLocalPos(el, root) {
  var x = el.offsetLeft + el.offsetWidth / 2;
  var y = el.offsetTop + el.offsetHeight / 2;
  var p = el.offsetParent;
  while (p && p !== root) {
    x += p.offsetLeft + p.clientLeft;
    y += p.offsetTop + p.clientTop;
    p = p.offsetParent;
  }
  return { x: x, y: y };
}
function camFrame(t) {
  var W = window.innerWidth,
    H = window.innerHeight;
  var cur =
    stage.querySelector(".line:last-child .cur") || stage.querySelector(".cur");
  var hadCur = !!lastCur;
  if (cur) lastCur = getLocalPos(cur, cam);
  var ox = cam.offsetLeft,
    oy = cam.offsetTop,
    tx,
    ty,
    tr;
  camKick *= 0.82;
  if (T.free || !lastCur) {
    tx = 0;
    ty = 0;
    tr = 0;
    C.s += (T.s - C.s) * T.k;
    C.r += (tr - C.r) * 0.05;
  } else {
    C.s += (T.s - C.s) * T.k;
    tr = T.r + Math.sin(t / 2400) * 0.25;
    C.r += (tr - C.r) * 0.05;
    var activeScale = C.s + camKick * 0.008;
    var tgt = getCursorTarget(lastCur, activeScale, C.r, W, H, ox, oy);
    var shakeAmp = currentMood === "chorus" ? 3.2 : 2;
    tx = tgt.x + Math.sin(t / 1300) * shakeAmp + (Math.random() - 0.5) * camKick * 2;
    ty = tgt.y + Math.cos(t / 1700) * shakeAmp - camKick * 1.5;
    // kunci posisi langsung saat kursor baris pertama baru muncul
    if (needSnap || !hadCur) {
      C.x = tgt.x;
      C.y = tgt.y;
      needSnap = false;
    }
  }
  C.x += (tx - C.x) * T.k;
  C.y += (ty - C.y) * T.k;
  cam.style.transform =
    "translate(" +
    C.x +
    "px," +
    C.y +
    "px) rotate(" +
    C.r +
    "deg) scale(" +
    (C.s + camKick * 0.008) +
    ")";
  requestAnimationFrame(camFrame);
}
function camStart() {
  if (camRunning) return;
  camRunning = true;
  requestAnimationFrame(camFrame);
}
fxStart();
var run = 0;
var useAudioClock = false;
var music = document.getElementById("bgMusic");
function getLineTiming(i) {
  if (TIMINGS[i]) {
    return [TIMINGS[i][0] + SYNC_OFFSET, TIMINGS[i][1] + SYNC_OFFSET];
  }
  var last = TIMINGS[TIMINGS.length - 1] || [0, 0];
  var extra = i - TIMINGS.length;
  var start = last[1] + 0.4 + extra * 3.5 + SYNC_OFFSET;
  return [start, start + 3.0];
}
function play() {
  var id = ++run;
  hint.classList.remove("show");
  document.body.classList.remove("finished");
  setMood("verse");
  stage.innerHTML = "";
  lastCur = null;
  // pembuka: mulai dekat & buram, lalu fokus tepat sebelum baris 1 masuk
  document.body.classList.add("intro");
  needSnap = true;
  C.s = getBaseScale() * 1.35;
  C.x = 0;
  C.y = 0;
  C.r = -0.6;
  T.s = getBaseScale();
  T.k = 0.08;
  T.r = 0;
  T.free = false;
  cam.style.transition = "none";
  cam.style.filter = "blur(8px)";
  camStart();
  fxStart();
  void cam.offsetWidth;
  setTimeout(function () {
    if (id !== run) return;
    cam.style.transition = "filter 1.1s ease-out";
    cam.style.filter = "blur(0px)";
    document.body.classList.remove("intro");
  }, 150);

  var fallbackStart = performance.now();
  var lineIdx = -1;
  var lineEl = null;
  var prevLineEl = null;
  var shownChars = 0;
  var finished = false;
  var lastTiming = getLineTiming(LINES.length - 1);
  var totalDur =
    music && music.duration && isFinite(music.duration)
      ? music.duration
      : lastTiming[1] + 0.4;
  var endAt = lastTiming[1] + 0.3;

  function getClock() {
    if (useAudioClock && music) {
      return music.currentTime;
    }
    return (performance.now() - fallbackStart) / 1000;
  }

  function step() {
    if (id !== run || finished) return;
    var now = getClock();
    if (now > 1.2) T.k = 0.07;

    // perbarui progress bar & timecode
    if (progBar) {
      progBar.style.width =
        Math.min(100, Math.max(0, (now / totalDur) * 100)) + "%";
    }
    if (timecodeEl) {
      timecodeEl.textContent = fmtTime(now) + " / " + fmtTime(totalDur);
    }

    // transisi mood visual mengikuti struktur lagu
    if (now >= 49.0 + SYNC_OFFSET) {
      setMood("outro");
    } else if (now >= 36.5 + SYNC_OFFSET) {
      setMood("chorus");
    } else if (now >= 18.5 + SYNC_OFFSET) {
      setMood("bridge");
    } else {
      setMood("verse");
    }

    // cari baris aktif berdasarkan waktu musik saat ini
    var targetIdx = -1;
    for (var i = 0; i < LINES.length; i++) {
      var tm = getLineTiming(i);
      if (now >= tm[0]) targetIdx = i;
      else break;
    }

    if (targetIdx > lineIdx) {
      // jika melompat lebih dari 1 baris, selesaikan baris yang terlewat
      for (var k = lineIdx + 1; k <= targetIdx; k++) {
        if (prevLineEl && lineIdx >= 0) {
          prevLineEl.innerHTML = hl(LINES[lineIdx]);
        }
        var div = document.createElement("div");
        div.className = "line" + (k >= 9 && k <= 11 ? " chorus-line" : "");
        stage.appendChild(div);
        if (k < targetIdx) {
          div.innerHTML = hl(LINES[k]);
        } else {
          div.innerHTML = '<i class="cur"></i>';
        }
        prevLineEl = div;
        lineEl = div;
        lineIdx = k;
      }
      shownChars = 0;
      var chorusBoost = lineIdx >= 9 && lineIdx <= 11 ? 1.07 : 1;
      T.s = SCALES[lineIdx % SCALES.length] * chorusBoost * getBaseScale();
      T.r = TILTS[lineIdx % TILTS.length];
      if (lineIdx >= 9 && lineIdx <= 11) {
        triggerFlash();
        camKick = 2.6;
      } else if (lineIdx === 4) {
        camKick = 1.6;
      }
      ageLines();
    }

    if (lineIdx >= 0 && lineEl) {
      var curTiming = getLineTiming(lineIdx);
      var text = LINES[lineIdx];
      var dur = Math.max(0.05, curTiming[1] - curTiming[0]);
      var progress = Math.min(1, Math.max(0, (now - curTiming[0]) / dur));
      var chars =
        progress >= 1
          ? text.length
          : Math.max(1, Math.ceil(progress * text.length));
      if (chars !== shownChars) {
        if (chars > shownChars) {
          press(text[chars - 1]);
          camKick = Math.min(
            2.8,
            camKick + (currentMood === "chorus" ? 0.65 : 0.35),
          );
        }
        shownChars = chars;
        lineEl.innerHTML = hl(text.slice(0, chars)) + '<i class="cur"></i>';
      }
    }

    if (now >= endAt) {
      finished = true;
      if (lineEl && lineIdx >= 0) {
        lineEl.innerHTML = hl(LINES[lineIdx]);
      }
      if (progBar) progBar.style.width = "100%";
      if (timecodeEl) {
        timecodeEl.textContent = fmtTime(totalDur) + " / " + fmtTime(totalDur);
      }
      // penutup: tarik mundur perlahan menampilkan semua baris bersinar bersama salju
      setMood("outro");
      document.body.classList.add("finished");
      T.free = true;
      T.s = 1;
      T.r = 0;
      T.k = 0.025;
      hint.classList.add("show");
      return;
    }

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}
try {
  var sv = localStorage.getItem("typing-lines");
  if (sv) {
    var arr = JSON.parse(sv);
    if (Array.isArray(arr) && arr.length) LINES = arr;
  }
} catch (e) {}
var ed = document.getElementById("ed"),
  ta = document.getElementById("ta");
document.getElementById("save").addEventListener("click", function (e) {
  e.stopPropagation();
  var out = ta.value.split("\n").filter(function (l) {
    return l.trim() !== "";
  });
  if (out.length) LINES = out;
  try {
    localStorage.setItem("typing-lines", JSON.stringify(LINES));
  } catch (err) {}
  ed.classList.remove("open");
});
var started = false;
var soundEnabled = false;
function startMusicAndPlay() {
  if (soundEnabled && music) {
    useAudioClock = true;
    music.volume = 0.35;
    music.currentTime = 0;
    music
      .play()
      .then(function () {
        console.log("Musik berhasil diputar");
      })
      .catch(function (err) {
        console.error("Gagal memutar musik:", err);
        useAudioClock = false;
      });
  } else {
    useAudioClock = false;
  }
  play();
}
function begin(sound) {
  started = true;
  soundEnabled = sound;
  document.getElementById("start").style.display = "none";
  if (sound) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      AC = null;
    }
  }
  try {
    var r =
      document.documentElement.requestFullscreen &&
      document.documentElement.requestFullscreen();
    if (r && r.catch) r.catch(function () {});
  } catch (e) {}

  startMusicAndPlay();
}
document.getElementById("go-sound").addEventListener("click", function (e) {
  e.stopPropagation();
  begin(true);
});
document.getElementById("go-mute").addEventListener("click", function (e) {
  e.stopPropagation();
  begin(false);
});
document.body.addEventListener("click", function () {
  if (started) {
    startMusicAndPlay();
  }
});
