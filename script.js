let navigationStack = ['home-grid'];
let currentActiveId = 'home-grid';
let toastTimer = null;

const loaderEl = document.getElementById('loading-screen');
const loaderTextEl = document.getElementById('loader-text');
let isLoaded = false;
let minTimePassed = false;
let timeoutIds = [];

const assetsToLoad = [
  "https://file.garden/acv9q-ww3CLdG7_y/wp/leon.mp4",
  "https://file.garden/acv9q-ww3CLdG7_y/wp/persona.mp4", // Preloading
  "https://file.garden/acv9q-ww3CLdG7_y/wp/1.mp3",
  "https://file.garden/acv9q-ww3CLdG7_y/wp/2.mp3",
  "https://file.garden/acv9q-ww3CLdG7_y/wp/3.mp3",
  "https://file.garden/acv9q-ww3CLdG7_y/wp/4.mp3",
  "https://file.garden/acv9q-ww3CLdG7_y/wp/5.mp3"
];

function checkDone() {
  if (isLoaded && minTimePassed) {
    loaderEl.style.opacity = '0';
    setTimeout(() => {
      loaderEl.style.display = 'none';
      timeoutIds.forEach(id => clearTimeout(id));
    }, 500);
  }
}

setTimeout(() => {
  minTimePassed = true;
  checkDone();
}, 3000);

Promise.all(assetsToLoad.map(url => {
  return new Promise(resolve => {
    const req = new XMLHttpRequest();
    req.open('GET', url, true);
    req.responseType = 'blob'; 
    req.onload = () => resolve(); 
    req.onerror = () => resolve(); 
    req.send();
  });
})).then(() => {
  isLoaded = true;
  checkDone();
});

function changeLoaderText(text) {
  loaderTextEl.style.opacity = '0';
  setTimeout(() => {
    loaderTextEl.innerText = text;
    loaderTextEl.style.opacity = '1';
  }, 500);
}

function startTextLoop() {
  timeoutIds.push(setTimeout(() => {
    changeLoaderText("just a few more seconds");
    loopTexts();
  }, 2000));
}

function loopTexts() {
  function step1() {
    timeoutIds.push(setTimeout(() => {
      changeLoaderText("making sure it's worth the wait");
      step2();
    }, 10000));
  }
  function step2() {
    timeoutIds.push(setTimeout(() => {
      changeLoaderText("just a few more seconds");
      step1();
    }, 15000));
  }
  step1();
}

startTextLoop();


const audioObj = new Audio();
let currentSongIndex = 0;
const songs = [
  { title: "Track 1", url: "https://file.garden/acv9q-ww3CLdG7_y/wp/1.mp3", cover: "song1.png" },
  { title: "Track 2", url: "https://file.garden/acv9q-ww3CLdG7_y/wp/2.mp3", cover: "song2.png" },
  { title: "Track 3", url: "https://file.garden/acv9q-ww3CLdG7_y/wp/3.mp3", cover: "song3.png" },
  { title: "Track 4", url: "https://file.garden/acv9q-ww3CLdG7_y/wp/4.mp3", cover: "song4.png" },
  { title: "Track 5", url: "https://file.garden/acv9q-ww3CLdG7_y/wp/5.mp3", cover: "song5.png" }
];

audioObj.onplay = () => { document.getElementById('play-pause-icon').src = 'pause.png'; };
audioObj.onpause = () => { document.getElementById('play-pause-icon').src = 'play.png'; };


// --- NAVIGATION LOGIC ---
function navigateTo(targetId) {
  if (targetId === currentActiveId) return;
  const currentEl = document.getElementById(currentActiveId);
  const targetEl = document.getElementById(targetId);
  currentEl.classList.remove('active-screen', 'enter-right');
  currentEl.classList.add('exit-left');
  targetEl.classList.remove('exit-left');
  targetEl.classList.add('enter-right');
  requestAnimationFrame(() => {
      targetEl.classList.remove('enter-right');
      targetEl.classList.add('active-screen');
  });
  navigationStack.push(targetId);
  currentActiveId = targetId;
}

function handleBack() {
  if (navigationStack.length <= 1) return;
  const currentId = navigationStack.pop();
  const prevId = navigationStack[navigationStack.length - 1];
  const currentEl = document.getElementById(currentId);
  const prevEl = document.getElementById(prevId);
  if (currentId === 'video-viewer') document.getElementById('full-video').pause();
  if (currentId === 'player-interface') audioObj.pause();
  currentEl.classList.remove('active-screen');
  currentEl.classList.add('enter-right');
  prevEl.classList.remove('exit-left');
  prevEl.classList.add('active-screen');
  currentActiveId = prevId;
}

function goHome() {
  if (currentActiveId === 'home-grid') {
      document.body.classList.remove('animate-tiles');
      void document.body.offsetWidth;
      document.body.classList.add('animate-tiles');
      return;
  }
  audioObj.pause();
  document.getElementById('full-video').pause();
  const currentEl = document.getElementById(currentActiveId);
  const homeEl = document.getElementById('home-grid');
  currentEl.classList.remove('active-screen');
  currentEl.classList.add('enter-right');
  homeEl.classList.remove('exit-left', 'enter-right');
  homeEl.classList.add('active-screen');
  navigationStack = ['home-grid'];
  currentActiveId = 'home-grid';
}


// media
function openViewer(src, caption) {
  document.getElementById('full-img').src = src;
  document.getElementById('image-caption').innerText = caption;
  navigateTo('image-viewer');
}

function openVideo(src, caption) {
  const video = document.getElementById('full-video');
  video.src = src;
  document.getElementById('video-caption').innerText = caption;
  navigateTo('video-viewer');
  video.play();
}

document.getElementById('full-video').onended = function() {
    handleBack();
};

function playSong(index) {
  currentSongIndex = index;
  const song = songs[index];
  audioObj.src = song.url;
  audioObj.play();
  document.getElementById('player-song-title').innerText = song.title;
  document.getElementById('player-cover').style.backgroundImage = `url('${song.cover}')`;
  navigateTo('player-interface');
}

function togglePlay() {
  if (audioObj.paused) audioObj.play();
  else audioObj.pause();
}

function nextSong() {
  currentSongIndex = (currentSongIndex + 1) % songs.length;
  playSong(currentSongIndex);
}

function prevSong() {
  currentSongIndex = (currentSongIndex - 1 + songs.length) % songs.length;
  playSong(currentSongIndex);
}


// UI
function animateBtn(btn) {
  btn.style.transform = 'scale(0.9)';
  setTimeout(() => btn.style.transform = 'scale(1)', 100);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (toastTimer) clearTimeout(toastTimer);
  document.getElementById('toast-msg').innerText = msg;
  t.classList.add('show');
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}

function setAccent(color, el) {
  document.documentElement.style.setProperty('--accent', color);
  document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
  el.classList.add('active');
}


setInterval(() => {
  document.querySelectorAll('.live-tile').forEach((t, i) => {
    setTimeout(() => t.classList.toggle('slide'), i * 800);
  });
}, 7000);

function updateClock() {
  const now = new Date();
  document.getElementById('clock-text').textContent = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}
setInterval(updateClock, 1000); updateClock();

let pIdx = 1;
setInterval(() => {
  pIdx = (pIdx % 4) + 1; 
  const bg = document.getElementById('photo-bg');
  if(bg) bg.style.backgroundImage = `url('${pIdx}.png')`;
}, 5000);