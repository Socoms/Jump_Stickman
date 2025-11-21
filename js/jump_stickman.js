// ========================================
// Jump Stickman 게임 JavaScript 코드
// 플랫폼 점프 게임
// ========================================

// ========================================
// 화면 전환 관리
// ========================================
let currentScreen = "main"; // main, settings, game
let gameRunning = false;
let animationFrameId = null;

// 설정 상태
let settings = {
  bgMusic: true,
  sfx: true
};

// 화면 요소
const mainScreen = document.getElementById("mainScreen");
const settingsScreen = document.getElementById("settingsScreen");
const gameScreen = document.getElementById("gameScreen");
const startButton = document.getElementById("startButton");
const settingsButton = document.getElementById("settingsButton");
const backButton = document.getElementById("backButton");
const bgMusicToggle = document.getElementById("bgMusicToggle");
const sfxToggle = document.getElementById("sfxToggle");

// 화면 전환 함수
function showScreen(screenName) {
  // 모든 화면 숨기기
  mainScreen.classList.add("hidden");
  settingsScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  
  // 선택한 화면 보이기
  if (screenName === "main") {
    mainScreen.classList.remove("hidden");
    currentScreen = "main";
    // 메인 화면으로 돌아갈 때 게임 중지
    if (gameRunning) {
      stopGame();
    }
  } else if (screenName === "settings") {
    settingsScreen.classList.remove("hidden");
    currentScreen = "settings";
  } else if (screenName === "game") {
    gameScreen.classList.remove("hidden");
    currentScreen = "game";
    // 게임이 이미 실행 중이면 중지하고 새로 시작
    if (gameRunning) {
      stopGame();
    }
    initGame();
    startGame();
  }
}

// 버튼 이벤트 리스너
startButton.addEventListener("click", () => {
  showScreen("game");
});

settingsButton.addEventListener("click", () => {
  showScreen("settings");
});

backButton.addEventListener("click", () => {
  showScreen("main");
});

// 설정 토글 이벤트 리스너
bgMusicToggle.addEventListener("change", (e) => {
  settings.bgMusic = e.target.checked;
  // 배경음악 제어
  if (settings.bgMusic) {
    if (gameRunning && currentScreen === "game") {
      playBgMusic();
    }
  } else {
    stopBgMusic();
  }
  console.log("배경음악:", settings.bgMusic ? "켜짐" : "꺼짐");
});

sfxToggle.addEventListener("change", (e) => {
  settings.sfx = e.target.checked;
  console.log("효과음:", settings.sfx ? "켜짐" : "꺼짐");
});

// ========================================
// Canvas 설정
// ========================================
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// ========================================
// 오디오 설정 (Web Audio API로 생성)
// ========================================
let audioContext = null;
let bgMusicSource = null;
let bgMusicGainNode = null;
let isBgMusicPlaying = false;

// AudioContext 초기화 (사용자 상호작용 후에만 가능)
function initAudioContext() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.log("AudioContext 지원하지 않음:", e);
    }
  }
  return audioContext;
}

// 배경음악 생성 (간단한 멜로디)
let bgMusicInterval = null;

function createBgMusic() {
  if (!audioContext) return;
  
  // 기존 인터벌 정리
  if (bgMusicInterval) {
    clearInterval(bgMusicInterval);
    bgMusicInterval = null;
  }
  
  const gainNode = audioContext.createGain();
  gainNode.gain.value = 0.2;  // 볼륨 20%
  gainNode.connect(audioContext.destination);
  
  bgMusicGainNode = gainNode;
  
  // 간단한 멜로디 재생
  const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25]; // C4 ~ C5
  let noteIndex = 0;
  
  function playNote() {
    if (!isBgMusicPlaying || !settings.bgMusic || !audioContext) return;
    
    // AudioContext가 suspended 상태면 resume
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    
    const oscillator = audioContext.createOscillator();
    const noteGain = audioContext.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.value = notes[noteIndex];
    
    noteGain.gain.setValueAtTime(0, audioContext.currentTime);
    noteGain.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.1);
    noteGain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.4);
    
    oscillator.connect(noteGain);
    noteGain.connect(gainNode);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
    
    noteIndex = (noteIndex + 1) % notes.length;
  }
  
  // 0.5초마다 음표 재생
  playNote(); // 첫 음표 즉시 재생
  bgMusicInterval = setInterval(playNote, 500);
}

// 배경음악 재생
function playBgMusic() {
  if (!settings.bgMusic) return;
  
  initAudioContext();
  if (!audioContext) return;
  
  // AudioContext가 suspended 상태면 resume
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  
  isBgMusicPlaying = true;
  createBgMusic();
}

// 배경음악 정지
function stopBgMusic() {
  isBgMusicPlaying = false;
  if (bgMusicInterval) {
    clearInterval(bgMusicInterval);
    bgMusicInterval = null;
  }
  if (bgMusicSource) {
    bgMusicSource.stop();
    bgMusicSource = null;
  }
}

// 점프 효과음 생성
function playJumpSound() {
  if (!settings.sfx) return;
  
  initAudioContext();
  if (!audioContext) return;
  
  // AudioContext가 suspended 상태면 resume
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  // 점프 소리: 짧고 높은 톤
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
  oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.1);
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.15);
}

// ========================================
// 게임 상태 변수
// ========================================

// 플레이어 이미지 로드
const playerImage = new Image();
playerImage.src = "images/Stickman.png";

// 발판 이미지 로드
const startPlatformImage = new Image();  // 시작 발판 (1.png)
startPlatformImage.src = "images/1.png";

const normalPlatformImage = new Image();  // 일반 발판 (2.png)
normalPlatformImage.src = "images/2.png";

const chargedPlatformImage = new Image();  // 차징 발판 (3.png)
chargedPlatformImage.src = "images/3.png";

// 플레이어 설정
let player = {
  x: 180,                    // 플레이어 X 좌표
  y: 500,                    // 플레이어 Y 좌표
  width: 36,                 // 플레이어 너비 (조금 줄임)
  height: 36,                // 플레이어 높이 (조금 줄임)
  originalHeight: 36,        // 원래 플레이어 높이 (웅크리기용) (조금 줄임)
  xSpeed: 0,                 // 플레이어 X 방향 속도
  ySpeed: 0,                 // ❤️ 플레이어 Y 방향 속도
  jumpPower: -8.5,           // ❤️ 기본 점프 힘 (음수 = 위쪽) - 조금 높임
  maxJumpPower: -12,         // ❤️ 최대 점프 힘 (일반 점프의 약 2배 높이) - 조금 높임
  gravity: 0.4,              // ❤️ 중력 가속도
  grounded: false,           // ❤️ 플레이어가 바닥에 서있는지 여부
  isCrouching: false,        // 웅크리고 있는지 여부
  isCharging: false,         // 기를 모으는 중인지 여부
  chargePower: 0,            // 현재 모은 점프 파워 (0 ~ 1)
  chargeRate: 0.05           // 차징 속도
};

// 플랫폼 배열
let platforms = [];

// 장애물 배열
let obstacles = [];

// 돌 배열 (던지는 장애물이 던진 돌들)
let rocks = [];

// 플레이어 스턴 상태
let playerStunned = false;
let stunEndTime = 0;

// 동적 발판 생성 관련 변수
let currentPlatformOn = null;  // 현재 플레이어가 서있는 발판
let visitedPlatforms = new Set();  // 이미 방문한 발판들 (중복 생성 방지)

// 점프 거리 변수 (전역으로 선언) - 조금 높임
let maxJumpDistanceX = 110;
let maxJumpDistanceY = 90;
let safeJumpDistance = 75;

// 게임 시간 관리
let startTime = Date.now();  // 게임 시작 시간 (밀리초)
let elapsedTime = 0;         // 경과 시간 (초)

// ========================================
// 스테이지 시스템
// ========================================
let currentStage = 1;        // 현재 스테이지
let stageStartY = 0;         // 스테이지 시작 Y 좌표 (플레이어 초기 위치)
let stageGoalY = 0;          // 스테이지 목표 Y 좌표 (클리어 조건)
let initialPlayerY = 0;      // 플레이어 초기 Y 좌표 저장
let isStageClearing = false; // 스테이지 클리어 중 플래그 (중복 방지)
// 별 객체
let star = {
  x: 0,
  y: 0,
  size: 30,
  collected: false
};

// ========================================
// 키보드 입력 처리
// ========================================
let keys = {};  // 현재 눌려있는 키들을 저장하는 객체
let wasSpacePressed = false;  // 이전 프레임에서 스페이스바가 눌려있었는지
let spaceKeyJustPressed = false;  // 스페이스바가 방금 눌렸는지 (중복 점프 방지)
let shouldChargeJump = false;  // 차징 점프를 실행해야 하는지 플래그

document.addEventListener("keydown", e => {
  // 스페이스바는 키 반복 입력 방지 (다른 키는 반복 허용)
  if (e.key === " ") {
    if (keys[e.key]) {
      return; // 이미 눌려있는 스페이스바는 무시
    }
    keys[e.key] = true;
    spaceKeyJustPressed = true; // 스페이스바가 방금 눌렸음을 표시
  } else {
    // 다른 키는 반복 입력 허용 (웅크리기 등)
    keys[e.key] = true;
  }
});

document.addEventListener("keyup", e => {
  keys[e.key] = false;
  
  // 스페이스바를 떼면 차징 점프 플래그 설정 (실제 점프는 게임 루프에서 처리)
  if (e.key === " ") {
    if (player.isCharging) {
      // 차징 중이면 차징 점프 플래그 설정
      shouldChargeJump = true;
    }
    spaceKeyJustPressed = false; // 스페이스바를 떼면 플래그 초기화
  }
});

// alert가 닫힌 후 포커스가 돌아왔을 때 키 상태 초기화 (방향키 버그 방지)
window.addEventListener("focus", () => {
  // 스테이지 클리어 중일 때만 키 상태 초기화
  if (isStageClearing) {
    keys = {};
    wasSpacePressed = false;
    spaceKeyJustPressed = false;
    shouldChargeJump = false;
  }
});

// ========================================
// 스테이지별 플랫폼 생성 함수
// ========================================

// 스테이지별 플랫폼 생성
function generateStagePlatforms(stage) {
  platforms = [];
  
  // 기본 플랫폼 설정
const startPlatformY = canvas.height - 50;   // 기본 플랫폼 Y 좌표 (화면 하단 근처)
  const startPlatformX = canvas.width / 2 - 50; // 기본 플랫폼 X 좌표 (중앙)
const startPlatformWidth = 100;              // 기본 플랫폼 너비
const startPlatformHeight = 10;              // 기본 플랫폼 높이

  // 플레이어를 기본 플랫폼 위에 배치
  player.x = startPlatformX + startPlatformWidth / 2 - player.width / 2;
  player.y = startPlatformY - player.height;
  initialPlayerY = player.y;
  stageStartY = startPlatformY;
  
  // 스테이지별 설정
  const platformWidth = 80;
  const platformHeight = 10;
  const minDistanceFromStart = 20;
  const minPlatformY = 50;
  
  // 스테이지별 난이도 조절
  let numPlatforms = 15 + (stage - 1) * 3;  // 스테이지마다 플랫폼 3개씩 증가 (기본 15개)
  let platformSpacing = 100 - (stage - 1) * 3;  // 스테이지마다 간격 감소 (최소 60)
  platformSpacing = Math.max(60, platformSpacing);
  
  // 목표 높이 설정 (스테이지가 높을수록 더 높은 곳까지 올라가야 함)
  const maxHeight = minPlatformY + (numPlatforms * platformSpacing);
  stageGoalY = minPlatformY - 20;  // 가장 위쪽 플랫폼보다 20px 위
  
  // 점프 거리 계산 (물리 공식 기반)
  // 최대 점프 높이 = v0^2 / (2 * g)
  // 일반 점프: jumpPower = -10, gravity = 0.4
  // maxJumpHeight = 10^2 / (2 * 0.4) = 125px
  // 차징 점프: maxJumpPower = -14
  // maxChargedJumpHeight = 14^2 / (2 * 0.4) = 245px
  
  // 실제 점프 거리 (보수적으로 설정) - 조금 높임
  const maxJumpHeight = 90;  // 일반 점프 최대 높이 (안전 마진 포함) - 조금 높임
  const maxChargedJumpHeight = 170;  // 차징 점프 최대 높이 (안전 마진 포함) - 조금 높임
  maxJumpDistanceX = 110;  // 좌우 이동 고려한 최대 X 거리 (보수적으로) - 조금 높임
  maxJumpDistanceY = maxJumpHeight;  // 위로 올라갈 수 있는 최대 Y 거리
  safeJumpDistance = 75;  // 안전한 점프 거리 (일반 점프 기준, 보수적으로) - 조금 높임
  
  // 시작 플랫폼 추가
  platforms.push({
    x: startPlatformX,
    y: startPlatformY,
    width: startPlatformWidth,
    height: startPlatformHeight,
    platformType: 'start'  // 시작 발판 타입
  });
  
  // 별 생성 (목표 플랫폼 대신 별만 생성)
  star = {
    x: canvas.width / 2,
    y: stageGoalY - 20, // 목표 높이에서 20px 위
    size: 30,
    collected: false
  };
  
  // ========================================
  // 동적 발판 생성 시스템
  // 게임 시작 시 초기 발판 생성, 플레이어가 발판에 올라갈 때마다 새 발판 생성
  // ========================================
  
  // 동적 발판 생성 변수 초기화
  currentPlatformOn = null;
  visitedPlatforms = new Set();
  
  // 시작 플랫폼을 visitedPlatforms에 추가 (게임 시작 시 중복 발판 생성 방지)
  const startPlatformKey = `${startPlatformX},${startPlatformY}`;
  visitedPlatforms.add(startPlatformKey);
  
  // 게임 시작 시: 시작 플랫폼 위로 점프 가능한 위치에 발판 하나 생성
  // 생성 발판처럼 발판의 끝점(A, B) 기준으로 생성
  const startPlatformLeft = startPlatformX;  // A 지점 (왼쪽 끝)
  const startPlatformRight = startPlatformX + startPlatformWidth;  // B 지점 (오른쪽 끝)
  const startCenterX = startPlatformX + startPlatformWidth / 2;
  const startCenterY = startPlatformY;
  
  // 별 중심점 (별 위치 사용)
  const goalCenterX = star.x;
  
  // 목표 방향 결정
  const directionToGoal = goalCenterX - startCenterX;
  let spawnFromLeft = false;
  
  // 목표가 왼쪽에 있으면 왼쪽에 생성
  if (directionToGoal < -50) {
    spawnFromLeft = true;
  }
  // 목표가 오른쪽에 있으면 오른쪽에 생성
  else if (directionToGoal > 50) {
    spawnFromLeft = false;
  }
  // 목표가 가까이 있거나 위에 있으면 목표 방향으로
  else {
    spawnFromLeft = directionToGoal < 0;
  }
  
  // 첫 번째 발판 생성 (발판 끝점 기준) - 확률적으로 일반/차징 점프 발판 생성
  // 스테이지에 따른 차징 발판 확률 조정
  // 스테이지 1-4: 차징 발판 0% (일반 발판만)
  // 스테이지 5+: 차징 발판 30% (일반 발판 70%)
  let chargedPlatformProbability = 0;
  if (currentStage >= 5) {
    chargedPlatformProbability = 0.3;
  }
  const normalPlatformProbability = 1 - chargedPlatformProbability;
  
  const firstPlatformType = Math.random();
  let firstPlatformY;
  let isFirstCharged = false;
  if (firstPlatformType < normalPlatformProbability) {
    // 일반 점프 발판
    firstPlatformY = startCenterY - safeJumpDistance * (0.7 + Math.random() * 0.3); // 50~75px (조금 높임)
    isFirstCharged = false;
  } else {
    // 차징 점프 발판
    firstPlatformY = startCenterY - maxChargedJumpHeight * 0.87; // 약 150px (조금 높임)
    isFirstCharged = true;
  }
  let firstPlatformX;
  
  if (spawnFromLeft) {
    // 왼쪽에 생성: A 지점에서 왼쪽으로 80~100px
    const offset = 80 + Math.random() * 20; // 80~100px
    firstPlatformX = startPlatformLeft - offset - platformWidth;
  } else {
    // 오른쪽에 생성: B 지점에서 오른쪽으로 80~100px
    const offset = 80 + Math.random() * 20; // 80~100px
    firstPlatformX = startPlatformRight + offset;
  }
  
  // 화면 범위 내로 제한
  const clampedFirstX = Math.max(0, Math.min(canvas.width - platformWidth, firstPlatformX));
  
  platforms.push({
    x: clampedFirstX,
    y: firstPlatformY,
    width: platformWidth,
    height: platformHeight,
    platformType: isFirstCharged ? 'charged' : 'normal'  // 발판 타입 저장
  });
  
  // 스테이지별 장애물 생성
  generateStageObstacles(stage, startPlatformY, minPlatformY, platformSpacing);
}

// ========================================
// 동적 발판 생성 함수 (플레이어가 발판에 올라갔을 때 호출)
// ========================================
function generateNextPlatform(fromPlatform) {
  // 별이 수집되었으면 발판 생성하지 않음
  if (star.collected) return;
  
  const platformWidth = 80;
  const platformHeight = 10;
  const minYSpacing = 30;
  const maxChargedJumpHeight = 170;  // 차징 점프 최대 높이 - 조금 높임
  const maxJumpHeight = 90;  // 일반 점프 최대 높이 - 조금 높임
  
  // 스테이지에 따른 차징 발판 확률 조정
  // 스테이지 1-4: 차징 발판 0% (일반 발판만)
  // 스테이지 5+: 차징 발판 30% (일반 발판 70%)
  let chargedPlatformProbability = 0;
  if (currentStage >= 5) {
    chargedPlatformProbability = 0.3;
  }
  const normalPlatformProbability = 1 - chargedPlatformProbability;
  
  // 현재 발판의 왼쪽 끝(A)과 오른쪽 끝(B)
  const platformLeft = fromPlatform.x;  // A 지점
  const platformRight = fromPlatform.x + fromPlatform.width;  // B 지점
  const fromCenterX = fromPlatform.x + fromPlatform.width / 2;
  const fromCenterY = fromPlatform.y;
  
  // 별 중심점
  const goalCenterX = star.x;
  const goalCenterY = star.y;
  
  // 목표까지 거리 계산
  const goalDistanceX = Math.abs(goalCenterX - fromCenterX);
  const goalDistanceY = fromCenterY - goalCenterY;
  const totalDistance = Math.sqrt(goalDistanceX * goalDistanceX + goalDistanceY * goalDistanceY);
  
  // 목표까지 도달 가능하면 발판 생성하지 않음 (일반 점프와 차징 점프 모두 고려)
  const canReachWithNormalJump = goalDistanceY > 0 && goalDistanceY <= maxJumpHeight && goalDistanceX <= maxJumpDistanceX && totalDistance <= safeJumpDistance * 1.2;
  const canReachWithChargedJump = goalDistanceY > 0 && goalDistanceY <= maxChargedJumpHeight && goalDistanceX <= maxJumpDistanceX && totalDistance <= maxChargedJumpHeight * 1.1;
  if (canReachWithNormalJump || canReachWithChargedJump) {
    return; // 목표까지 도달 가능
  }
  
  // 플레이어가 서있는 발판의 위쪽 면 (플레이어 발 위치)
  const platformTop = fromPlatform.y;
  const playerFootY = platformTop - player.originalHeight;
  
  // 플레이어가 점프할 수 있는 충분한 공간 확보
  const minJumpSpace = player.originalHeight + platformHeight + 30; // 여유 공간
  
  // 발판 타입 확률적으로 결정 (스테이지에 따라 조정) - 루프 밖에서 한 번만 결정
  const platformType = Math.random();
  const isNormalJumpPlatform = platformType < normalPlatformProbability;
  const isChargedPlatform = !isNormalJumpPlatform;  // 차징 발판 여부
  
  // 발판 생성 시도 (최대 30번)
  let attempts = 0;
  const maxAttempts = 30;
  let newX = 0;
  let newY = 0;
  let foundValidPosition = false;
  
  while (!foundValidPosition && attempts < maxAttempts) {
    attempts++;
    
    // 발판 타입에 따라 간격 결정
    let jumpHeight;
    if (isNormalJumpPlatform) {
      // 일반 점프 발판 (70% 확률) - 50~75px 범위 (조금 높임)
      jumpHeight = safeJumpDistance * (0.7 + Math.random() * 0.3);
    } else {
      // 차징 점프 발판 (30% 확률) - 135~150px 범위 (조금 높임)
      jumpHeight = maxChargedJumpHeight * (0.78 + Math.random() * 0.09);
    }
    
    newY = fromCenterY - jumpHeight;
    
    // 플레이어 발 위에 충분한 공간이 있는지 확인
    const newPlatformBottom = newY + platformHeight;
    const space = playerFootY - newPlatformBottom;
    if (space < minJumpSpace) {
      // 공간이 부족하면 더 위에 배치
      newY = playerFootY - minJumpSpace - platformHeight;
    }
    
    // 목표 방향 결정
    const directionToGoal = goalCenterX - fromCenterX;
    const jumpDistanceY = fromCenterY - newY;
    
    // 목표까지 도달 가능한지 확인하여 생성 방향 결정
    // 목표가 왼쪽에 있으면 왼쪽에 생성, 오른쪽에 있으면 오른쪽에 생성
    // 하지만 목표까지 도달 가능한 경로를 보장
    let spawnFromLeft = false;
    
    // 목표까지의 거리 계산
    const goalDistX = Math.abs(goalCenterX - fromCenterX);
    const goalDistY = fromCenterY - goalCenterY;
    
    // 목표가 왼쪽에 있으면 왼쪽에 생성
    if (directionToGoal < -50) {
      spawnFromLeft = true;
    }
    // 목표가 오른쪽에 있으면 오른쪽에 생성
    else if (directionToGoal > 50) {
      spawnFromLeft = false;
    }
    // 목표가 가까이 있거나 위에 있으면 목표 방향으로
    else {
      spawnFromLeft = directionToGoal < 0;
    }
    
    // 발판 끝점 기준으로 X 좌표 계산
    let targetX;
    if (spawnFromLeft) {
      // 왼쪽에 생성: A 지점에서 왼쪽으로 80~100px
      const offset = 80 + Math.random() * 20; // 80~100px
      targetX = platformLeft - offset - platformWidth;
    } else {
      // 오른쪽에 생성: B 지점에서 오른쪽으로 80~100px
      const offset = 80 + Math.random() * 20; // 80~100px
      targetX = platformRight + offset;
    }
    
    // 화면 범위 내로 제한
    newX = Math.max(0, Math.min(canvas.width - platformWidth, targetX));
    
    // newX가 NaN이 되지 않도록 안전장치
    if (isNaN(newX) || !isFinite(newX)) {
      newX = fromCenterX + (Math.random() - 0.5) * maxJumpDistanceX * 0.5;
      newX = Math.max(0, Math.min(canvas.width - platformWidth, newX));
    }
    
    // 발판이 목표보다 아래에 있으면 안 됨
    if (newY < stageGoalY) {
      continue;
    }
    
    // 같은 Y 좌표에 발판이 있는지 확인
    let hasSameY = false;
    for (let existing of platforms) {
      if (Math.abs(existing.y - newY) < minYSpacing) {
        hasSameY = true;
        break;
      }
    }
    if (hasSameY) {
      continue;
    }
    
    // 같은 X축에 겹치는 발판 체크 (Y 좌표가 30px 이내일 때만)
    let hasXOverlap = false;
    for (let existing of platforms) {
      const existingLeft = existing.x;
      const existingRight = existing.x + existing.width;
      const newLeft = newX;
      const newRight = newX + platformWidth;
      
      const xOverlap = !(newRight <= existingLeft || newLeft >= existingRight);
      if (xOverlap && Math.abs(existing.y - newY) < 30) {
        hasXOverlap = true;
        break;
      }
    }
    if (hasXOverlap) {
      continue;
    }
    
    // 현재 발판에서 도달 가능한지 확인 (발판 끝점 기준)
    const newCenterX = newX + platformWidth / 2;
    const newCenterY = newY;
    
    // 왼쪽에 생성된 경우: A 지점에서 새 발판까지의 거리
    // 오른쪽에 생성된 경우: B 지점에서 새 발판까지의 거리
    let fromPointX;
    if (spawnFromLeft) {
      fromPointX = platformLeft; // A 지점
    } else {
      fromPointX = platformRight; // B 지점
    }
    
    const distanceX = Math.abs(newCenterX - fromPointX);
    const distanceY = fromCenterY - newY;
    const totalDist = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    
    // 현재 발판에서 새 발판까지 도달 가능한지 체크
    // 일반 점프 발판인 경우: 일반 점프로 도달 가능해야 함
    // 차징 점프 발판인 경우: 차징 점프로 도달 가능해야 함
    const maxReachHeight = isNormalJumpPlatform ? maxJumpHeight * 1.1 : maxChargedJumpHeight * 1.1;
    const maxReachDist = isNormalJumpPlatform ? safeJumpDistance * 1.2 : maxChargedJumpHeight * 1.1;
    const canReachFromCurrent = distanceY > 0 && distanceY <= maxReachHeight && distanceX <= maxJumpDistanceX * 1.2 && totalDist <= maxReachDist;
    
    if (!canReachFromCurrent) {
      continue; // 도달 불가능하면 다음 시도
    }
    
    // 새 발판에서 목표까지 도달 가능한지 확인 (중요!)
    const newToGoalX = Math.abs(goalCenterX - newCenterX);
    const newToGoalY = newCenterY - goalCenterY;
    const newToGoalDist = Math.sqrt(newToGoalX * newToGoalX + newToGoalY * newToGoalY);
    
    // 새 발판에서 목표까지 도달 가능하거나, 다른 발판을 통해 도달 가능한 경로가 있는지 확인
    // 일반 점프와 차징 점프 모두 고려
    const canReachGoalWithNormalJump = newToGoalY > 0 && newToGoalY <= maxJumpHeight * 1.5 && newToGoalX <= maxJumpDistanceX * 1.5 && newToGoalDist <= safeJumpDistance * 2.0;
    const canReachGoalWithChargedJump = newToGoalY > 0 && newToGoalY <= maxChargedJumpHeight * 1.5 && newToGoalX <= maxJumpDistanceX * 1.5 && newToGoalDist <= maxChargedJumpHeight * 1.5;
    
    // 목표까지 직접 도달 가능하거나, 최소한 한 발판 더 생성할 수 있는 거리면 OK
    if (canReachGoalWithNormalJump || canReachGoalWithChargedJump || newToGoalY <= maxChargedJumpHeight * 2.0) {
      foundValidPosition = true;
    }
  }
  
  // 발판 생성
  if (foundValidPosition && !isNaN(newX) && isFinite(newX) && !isNaN(newY) && isFinite(newY)) {
    platforms.push({
      x: newX,
      y: newY,
      width: platformWidth,
      height: platformHeight,
      platformType: isChargedPlatform ? 'charged' : 'normal'  // 발판 타입 저장
    });
    console.log("새 발판 생성됨:", newX, newY);
  } else {
    // 발판 생성 실패 시 간단한 발판 생성 시도 (발판 끝점 기준)
    // 스테이지에 따른 확률로 일반/차징 점프 발판 생성
    // 스테이지 1-4: 차징 발판 0% (일반 발판만)
    // 스테이지 5+: 차징 발판 30% (일반 발판 70%)
    console.log("발판 생성 실패, 대체 발판 생성 시도");
    let chargedPlatformProbability = 0;
    if (currentStage >= 5) {
      chargedPlatformProbability = 0.3;
    }
    const normalPlatformProbability = 1 - chargedPlatformProbability;
    
    const fallbackType = Math.random();
    let fallbackY;
    let isFallbackCharged = false;
    if (fallbackType < normalPlatformProbability) {
      // 일반 점프 발판
      fallbackY = fromCenterY - safeJumpDistance * 0.8; // 60px (조금 높임)
      isFallbackCharged = false;
    } else {
      // 차징 점프 발판
      fallbackY = fromCenterY - maxChargedJumpHeight * 0.87; // 약 150px (조금 높임)
      isFallbackCharged = true;
    }
    
    // 목표 방향에 따라 왼쪽 또는 오른쪽 선택
    const directionToGoal = goalCenterX - fromCenterX;
    let spawnFromLeft = directionToGoal < 0 || (directionToGoal === 0 && Math.random() < 0.5);
    
    let fallbackX;
    if (spawnFromLeft) {
      // 왼쪽에 생성: A 지점에서 왼쪽으로 80~100px
      const offset = 80 + Math.random() * 20;
      fallbackX = platformLeft - offset - platformWidth;
    } else {
      // 오른쪽에 생성: B 지점에서 오른쪽으로 80~100px
      const offset = 80 + Math.random() * 20;
      fallbackX = platformRight + offset;
    }
    
    fallbackX = Math.max(0, Math.min(canvas.width - platformWidth, fallbackX));
    
    // 간단한 체크
    let canPlace = true;
    for (let existing of platforms) {
      if (Math.abs(existing.y - fallbackY) < 20) {
        canPlace = false;
        break;
      }
    }
    
    if (canPlace && fallbackY >= stageGoalY && !isNaN(fallbackX) && isFinite(fallbackX)) {
        platforms.push({
          x: fallbackX,
          y: fallbackY,
          width: platformWidth,
          height: platformHeight,
          platformType: isFallbackCharged ? 'charged' : 'normal'  // 발판 타입 저장
        });
      console.log("대체 발판 생성됨:", fallbackX, fallbackY);
    }
  }
}

// ========================================
// 경로 도달 가능성 검증 함수 (BFS 사용)
// ========================================
function isPathReachable(platforms, startX, startY, startWidth, maxJumpX, maxJumpY, safeJumpDist) {
  const startPlatform = { x: startX, y: startY, width: startWidth, height: 10 };
  
  // 별이 수집되었으면 경로 도달 불가능
  if (star.collected) return false;
  
  // 별을 목표로 설정
  const goalPlatform = { x: star.x, y: star.y, width: star.size, height: star.size };
  
  // BFS로 시작에서 목표까지 도달 가능한지 확인
  const visited = new Set();
  const queue = [startPlatform];
  visited.add(`${startPlatform.x},${startPlatform.y}`);
  
  // 발판에서 도달 가능한지 확인하는 함수
  function canReach(fromPlatform, toPlatform) {
    const fromCenterX = fromPlatform.x + fromPlatform.width / 2;
    const fromCenterY = fromPlatform.y;
    const toCenterX = toPlatform.x + toPlatform.width / 2;
    const toCenterY = toPlatform.y;
    
    const distanceX = Math.abs(toCenterX - fromCenterX);
    const distanceY = fromCenterY - toCenterY; // Y는 위로 올라가므로 양수여야 함
    
    if (distanceY <= 0 || distanceY > maxJumpY || distanceX > maxJumpX) {
      return false;
    }
    
    const totalDistance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    return totalDistance <= safeJumpDist * 1.1; // 약간의 여유
  }
  
  let maxIterations = 1000; // 최대 반복 횟수 제한
  let iterations = 0;
  
  while (queue.length > 0 && iterations < maxIterations) {
    iterations++;
    const current = queue.shift();
    
    // 목표 플랫폼에 도달 가능한지 확인
    if (canReach(current, goalPlatform)) {
      return true;
    }
    
    // 모든 발판을 확인하여 도달 가능한 발판 찾기
    for (const platform of platforms) {
      if (platform.isGoal) continue; // 목표는 이미 확인함
      
      const key = `${platform.x},${platform.y}`;
      if (visited.has(key)) continue;
      
      if (canReach(current, platform)) {
        visited.add(key);
        queue.push(platform);
      }
    }
  }
  
  return false;
}

// ========================================
// 도달 가능한 경로 추가 함수 (목표 발판 위치는 변경하지 않음)
// ========================================
function addReachablePath(platforms, startX, startY, startWidth, goalY, platformWidth, platformHeight, maxJumpX, maxJumpY, safeJumpDist, minPlatformY) {
  const startPlatform = { x: startX, y: startY, width: startWidth, height: 10 };
  
  // 별이 수집되었으면 경로 추가하지 않음
  if (star.collected) return;
  
  // 별을 목표로 설정
  const goalPlatform = { x: star.x, y: star.y, width: star.size, height: star.size };
  
  // 목표 발판 위치는 변경하지 않고, 그 위치에 도달 가능한 발판만 추가
  const totalHeight = startY - goalPlatform.y;
  let numPathPlatforms = Math.ceil(totalHeight / safeJumpDist);
  numPathPlatforms = Math.min(numPathPlatforms, 50); // 최대 50개로 제한
  
  // 이전 발판에서 도달 가능한지 확인하는 함수
  function canReachPlatform(fromPlatform, toX, toY) {
    const fromCenterX = fromPlatform.x + fromPlatform.width / 2;
    const fromCenterY = fromPlatform.y;
    const toCenterX = toX + platformWidth / 2;
    
    const distanceX = Math.abs(toCenterX - fromCenterX);
    const distanceY = fromCenterY - toY;
    
    if (distanceY <= 0 || distanceY > maxJumpY || distanceX > maxJumpX) {
      return false;
    }
    
    const totalDistance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    return totalDistance <= safeJumpDist * 0.9;
  }
  
  let prevPlatform = startPlatform;
  
  for (let i = 1; i <= numPathPlatforms && i <= 50; i++) { // 최대 50개로 제한
    const progress = i / (numPathPlatforms + 1);
    let y = startY - (totalHeight * progress);
    
    const prevCenterX = prevPlatform.x + prevPlatform.width / 2;
    const prevCenterY = prevPlatform.y;
    
    // Y 거리 조정
    let distanceY = prevCenterY - y;
    if (distanceY > safeJumpDist) {
      y = prevCenterY - safeJumpDist;
      distanceY = safeJumpDist;
    } else if (distanceY < 50) {
      y = prevCenterY - 50;
      distanceY = 50;
    }
    
    // 목표 X 계산 (목표 플랫폼 방향으로)
    const goalCenterX = goalPlatform.x + goalPlatform.width / 2;
    const targetX = prevCenterX + (goalCenterX - prevCenterX) * progress;
    
    // 이전 발판에서 도달 가능한 X 범위 계산
    const maxXDistance = Math.sqrt(Math.pow(safeJumpDist, 2) - Math.pow(distanceY, 2));
    const maxXOffset = Math.min(maxXDistance, maxJumpX * 0.8);
    
    // 도달 가능한 범위 내에서 X 선택
    const minX = Math.max(0, prevCenterX - maxXOffset);
    const maxX = Math.min(canvas.width - platformWidth, prevCenterX + maxXOffset);
    
    let x = Math.max(minX, Math.min(maxX, targetX));
    
    // 기존 발판과 겹치지 않고 점프 공간이 확보된 위치 찾기
    let attempts = 0;
    const playerHeight = 36;  // 조금 줄임
    const minJumpSpace = 60;
    
    // X축 겹침 체크 함수
    function hasXOverlapInPath(newLeft, newRight) {
      for (const existing of platforms) {
        const existingLeft = existing.x;
        const existingRight = existing.x + existing.width;
        // X 좌표가 조금이라도 겹치면 true
        if (!(newRight <= existingLeft || newLeft >= existingRight)) {
          return true;
        }
      }
      return false;
    }
    
    while (attempts < 10) {
      attempts++;
      let overlaps = false;
      let hasEnoughSpace = true;
      
      const newLeft = x;
      const newRight = x + platformWidth;
      
      // X축 겹침 체크 (가장 중요!)
      if (hasXOverlapInPath(newLeft, newRight)) {
        overlaps = true;
        // X축 겹침이 있으면 X 좌표를 변경
        x = Math.random() * (maxX - minX) + minX;
        if (attempts >= 10) break; // 최대 시도 횟수 초과 시 종료
        continue;
      }
      
      for (const existing of platforms) {
        // 같은 Y 좌표에서 X 겹침 체크
        if (Math.abs(existing.y - y) < 5) {
          const existingLeft = existing.x;
          const existingRight = existing.x + existing.width;
          
          if (!(newRight < existingLeft || newLeft > existingRight)) {
            overlaps = true;
            // 겹치면 약간 이동
            x = existingRight + 10;
            if (x + platformWidth > canvas.width) {
              x = existingLeft - platformWidth - 10;
            }
            if (x < 0) {
              x = Math.random() * (maxX - minX) + minX;
            }
            break;
          }
        }
        
        // 점프 공간 체크: 기존 발판 위에 새 발판을 배치할 때
        if (y < existing.y) {
          const existingTop = existing.y;
          const newBottom = y + platformHeight;
          const verticalGap = existingTop - newBottom;
          
          const existingLeft = existing.x;
          const existingRight = existing.x + existing.width;
          const newLeft = x;
          const newRight = x + platformWidth;
          const xOverlap = !(newRight < existingLeft || newLeft > existingRight);
          
          if (xOverlap || (Math.abs((existingLeft + existingRight) / 2 - (newLeft + newRight) / 2) < platformWidth * 1.5)) {
            if (verticalGap < minJumpSpace) {
              hasEnoughSpace = false;
              // Y를 더 아래로 조정하여 공간 확보
              y = existingTop - minJumpSpace - platformHeight;
              distanceY = prevCenterY - y;
              break;
            }
          }
        }
        
        // 반대 경우도 체크
        if (existing.y < y) {
          const newTop = y;
          const existingBottom = existing.y + existing.height;
          const verticalGap = newTop - existingBottom;
          
          const existingLeft = existing.x;
          const existingRight = existing.x + existing.width;
          const newLeft = x;
          const newRight = x + platformWidth;
          const xOverlap = !(newRight < existingLeft || newLeft > existingRight);
          
          if (xOverlap || (Math.abs((existingLeft + existingRight) / 2 - (newLeft + newRight) / 2) < platformWidth * 1.5)) {
            if (verticalGap < minJumpSpace) {
              hasEnoughSpace = false;
              // Y를 더 위로 조정하여 공간 확보
              y = existingBottom + minJumpSpace;
              distanceY = prevCenterY - y;
              break;
            }
          }
        }
      }
      
      if (!overlaps && hasEnoughSpace && canReachPlatform(prevPlatform, x, y)) {
        break;
      }
      
      // 겹치거나 도달 불가능하면 Y 조정
      if (attempts < 10) {
        y = prevCenterY - safeJumpDist * 0.8;
        distanceY = prevCenterY - y;
      }
    }
    
    // 최종 위치 확인
    x = Math.max(0, Math.min(x, canvas.width - platformWidth));
    
    if (canReachPlatform(prevPlatform, x, y)) {
      platforms.push({
        x: x,
        y: y,
        width: platformWidth,
        height: platformHeight
      });
      prevPlatform = { x: x, y: y, width: platformWidth, height: platformHeight };
    }
  }
  
  // 마지막으로 목표 플랫폼까지 도달 가능한지 다시 확인
  // 도달 불가능하면 마지막 발판에서 목표까지 도달 가능한 추가 발판 생성
  if (prevPlatform) {
    const lastCenterX = prevPlatform.x + prevPlatform.width / 2;
    const lastCenterY = prevPlatform.y;
    const goalCenterX = goalPlatform.x + goalPlatform.width / 2;
    const goalCenterY = goalPlatform.y;
    
    const distanceX = Math.abs(goalCenterX - lastCenterX);
    const distanceY = lastCenterY - goalCenterY;
    const totalDistance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    
    // 목표까지 도달 불가능하면 중간 발판 추가
    if (totalDistance > safeJumpDist * 0.9) {
      // 중간 발판 생성
      const midY = lastCenterY - (distanceY / 2);
      const midX = lastCenterX + (goalCenterX - lastCenterX) / 2;
      
      // 도달 가능한 범위 내에서 조정
      const maxXDistance = Math.sqrt(Math.pow(safeJumpDist, 2) - Math.pow(distanceY / 2, 2));
      const maxXOffset = Math.min(maxXDistance, maxJumpX * 0.8);
      
      let finalX = Math.max(0, Math.min(canvas.width - platformWidth, midX - platformWidth / 2));
      finalX = Math.max(lastCenterX - maxXOffset, Math.min(lastCenterX + maxXOffset, finalX));
      
      // 기존 발판과 겹치지 않는지 확인
      let canPlaceMid = true;
      for (const existing of platforms) {
        if (Math.abs(existing.y - midY) < 5) {
          const existingLeft = existing.x;
          const existingRight = existing.x + existing.width;
          const newLeft = finalX;
          const newRight = finalX + platformWidth;
          
          if (!(newRight < existingLeft || newLeft > existingRight)) {
            canPlaceMid = false;
            break;
          }
        }
      }
      
      if (canPlaceMid && canReachPlatform(prevPlatform, finalX, midY)) {
        platforms.push({
          x: finalX,
          y: midY,
          width: platformWidth,
          height: platformHeight
        });
      }
    }
  }
}


// ========================================
// 스테이지별 장애물 생성 함수
// ========================================
function generateStageObstacles(stage, startY, minY, spacing) {
  obstacles = [];
  
  // 스테이지 1-2: 장애물 없음
  if (stage <= 2) {
    return;
  }
  
  // 스테이지가 진행될수록 장애물 개수 증가
  // 스테이지 3부터 시작, 스테이지가 높을수록 장애물 증가
  const numObstacles = Math.min(stage - 2, 8); // 최대 8개
  
  for (let i = 0; i < numObstacles; i++) {
    const obstacleY = startY - 100 - (i + 1) * spacing * 1.5;
    
    // 장애물이 목표 높이보다 위에 있으면 스킵
    if (obstacleY < minY - 50) {
      continue;
    }
    
    // 장애물 타입 랜덤 선택 (Atest, Btest, Ctest)
    const obstacleType = Math.random();
    
    if (obstacleType < 0.4) {
      // Atest: 흐려지고 진해지는 장애물 (통과 가능, 구름처럼)
      // 다양한 크기와 위치로 생성
      const width = 60 + Math.random() * 80; // 60~140
      const height = 100 + Math.random() * 100; // 100~200
      const x = Math.random() * (canvas.width - width);
      
      obstacles.push({
        type: 'Atest',
        x: x,
        y: obstacleY,
        width: width,
        height: height,
        speed: 0
      });
    } else if (obstacleType < 0.7) {
      // Btest: 좌우로 움직이며 플레이어를 밀어내는 장애물
      const speed = 1 + (stage - 3) * 0.2; // 스테이지가 높을수록 빠름
      const x = Math.random() * (canvas.width - 40);
      
      obstacles.push({
        type: 'Btest',
        x: x,
        y: obstacleY,
        width: 40,
        height: 40,
        speed: speed,
        direction: Math.random() > 0.5 ? 1 : -1,
        minX: 0,
        maxX: canvas.width - 40
      });
    } else {
      // Ctest: 돌을 던지는 장애물 (양옆 모서리 끝에서 스폰)
      const spawnLeft = Math.random() > 0.5; // 왼쪽 또는 오른쪽에서 스폰
      const x = spawnLeft ? 0 : canvas.width - 30;
      
      obstacles.push({
        type: 'Ctest',
        x: x,
        y: obstacleY,
        width: 30,
        height: 30,
        speed: 0,
        lastThrowTime: 0, // 마지막으로 돌을 던진 시간
        throwInterval: 2000 + Math.random() * 2000, // 2~4초마다 돌 던지기
        spawnLeft: spawnLeft // 왼쪽에서 스폰했는지 여부
      });
    }
  }
}

// ========================================
// 그리기 함수
// ========================================

// 플레이어 그리기
function drawPlayer() {
  // 이미지가 로드되었으면 이미지를 그리기, 아니면 파란색 사각형으로 대체
  if (playerImage.complete && playerImage.naturalHeight !== 0) {
    // 웅크리기 효과: 웅크리고 있을 때 높이를 줄여서 그리기
    const drawHeight = player.height;
    const drawY = player.y + (player.originalHeight - drawHeight); // 아래쪽 기준으로 정렬
    ctx.drawImage(playerImage, player.x, drawY, player.width, drawHeight);
  } else {
    // 이미지 로딩 중일 때는 파란색 사각형으로 표시
    const drawHeight = player.height;
    const drawY = player.y + (player.originalHeight - drawHeight);
    ctx.fillStyle = "blue";
    ctx.fillRect(player.x, drawY, player.width, drawHeight);
  }
  
  // 스턴 이펙트 표시
  if (playerStunned) {
    // 플레이어 주변에 스턴 이펙트 (노란색 원형 파티클)
    const stunTime = Date.now() / 100; // 빠른 깜빡임
    const stunAlpha = 0.5 + Math.sin(stunTime) * 0.3; // 0.2 ~ 0.8 사이 깜빡임
    
    // 플레이어 주변에 여러 개의 원형 이펙트
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const radius = 30 + Math.sin(stunTime + i) * 5;
      const x = player.x + player.width / 2 + Math.cos(angle) * radius;
      const y = player.y + player.originalHeight / 2 + Math.sin(angle) * radius;
      
      ctx.fillStyle = `rgba(255, 255, 0, ${stunAlpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // 플레이어 위에 "STUN!" 텍스트
    ctx.fillStyle = `rgba(255, 0, 0, ${stunAlpha})`;
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "center";
    ctx.fillText("STUN!", player.x + player.width / 2, player.y - 10);
    ctx.textAlign = "left";
  }
  
  // 차징 중일 때 차징 바 표시 (웅크리기 상태에서만 차징 가능하므로 isCrouching 조건 추가)
  // player.grounded 조건을 완화하여 충돌 검사 중 깜빡임 방지
  if (player.isCharging && (player.grounded || player.isCrouching)) {
    const barWidth = 60;
    const barHeight = 8;
    const barX = player.x + (player.width - barWidth) / 2;
    const barY = player.y - 20;
    
    // 배경
    ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    
    // 차징 바
    ctx.fillStyle = `hsl(${120 - player.chargePower * 120}, 100%, 50%)`; // 초록색에서 빨간색으로
    ctx.fillRect(barX, barY, barWidth * player.chargePower, barHeight);
    
    // 테두리
    ctx.strokeStyle = "black";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);
  }
}

// 플랫폼 그리기
function drawPlatforms() {
  // 펄스 애니메이션을 위한 시간 기반 값 (0~1 사이)
  const pulseTime = Date.now() / 800; // 0.8초 주기
  const pulseValue = (Math.sin(pulseTime) + 1) / 2; // 0~1 사이의 값
  
  platforms.forEach(p => {
    // 일반 플랫폼만 그리기 (목표 플랫폼 제거됨)
    {
      // 일반 플랫폼
      // Atest 장애물과 겹치는 부분 체크
      let isOverlappedByAtest = false;
      let overlapAlpha = 1.0;
      
      obstacles.forEach(obs => {
        if (obs.type === 'Atest') {
          // 발판과 Atest 장애물이 겹치는지 확인
          const overlapX = !(p.x + p.width <= obs.x || p.x >= obs.x + obs.width);
          const overlapY = !(p.y + p.height <= obs.y || p.y >= obs.y + obs.height);
          
          if (overlapX && overlapY) {
            isOverlappedByAtest = true;
            // 펄스 효과에 따라 투명도 조절: 연할 때 반투명, 진할 때 완전히 안 보임
            overlapAlpha = 1 - pulseValue; // 1.0 ~ 0 사이 (진할 때 0 = 완전히 안 보임)
          }
        }
      });
      
      // 발판 그리기 (이미지 사용)
      if (isOverlappedByAtest && overlapAlpha <= 0) {
        // 완전히 안 보일 때는 그리지 않음
        return; // 이 return은 forEach의 현재 반복만 종료
      }
      
      // 발판 타입에 따라 다른 이미지 선택
      let platformImage;
      if (p.platformType === 'start') {
        platformImage = startPlatformImage;  // 시작 발판: 1.png
      } else if (p.platformType === 'charged') {
        platformImage = chargedPlatformImage;  // 차징 발판: 3.png
      } else {
        platformImage = normalPlatformImage;  // 일반 발판: 2.png
      }
      
      // 이미지가 로드되었는지 확인
      const imageReady = platformImage && 
                        platformImage.complete && 
                        platformImage.naturalWidth > 0 && 
                        platformImage.naturalHeight > 0;
      
      if (imageReady) {
        // 이미지를 발판 영역에 꽉 차게 표시
        ctx.save();
        ctx.globalAlpha = overlapAlpha;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // 발판 영역을 클리핑하여 이미지가 영역을 벗어나지 않도록 함
        ctx.beginPath();
        ctx.rect(p.x, p.y, p.width, p.height);
        ctx.clip();
        
        // 이미지를 발판 크기에 정확히 맞춰서 그리기 (영역을 꽉 채움)
        ctx.drawImage(
          platformImage, 
          0, 0, platformImage.naturalWidth, platformImage.naturalHeight,  // 소스: 이미지 전체
          p.x, p.y, p.width, p.height  // 대상: 발판 크기 (영역을 꽉 채움)
        );
        
        ctx.restore();
      } else {
        // 이미지 로딩 중이거나 로드 실패 시 색상으로 표시
        let fallbackColor = 'rgba(0, 128, 0, ' + overlapAlpha + ')'; // 기본: 녹색
        if (p.platformType === 'start') {
          fallbackColor = 'rgba(255, 200, 0, ' + overlapAlpha + ')'; // 시작: 노란색
        } else if (p.platformType === 'charged') {
          fallbackColor = 'rgba(255, 150, 0, ' + overlapAlpha + ')'; // 차징: 주황색
        }
        ctx.fillStyle = fallbackColor;
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
      
      // 디버그: 발판 충돌 영역 표시 (반투명 빨간색)
      ctx.strokeStyle = `rgba(255, 0, 0, ${0.3 * overlapAlpha})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(p.x, p.y, p.width, p.height);
    }
  });
  
  // 별 그리기 (수집되지 않았을 때만)
  if (!star.collected) {
    const scale = 1.0 + Math.sin(Date.now() / 200) * 0.1; // 반짝임 효과
    ctx.save();
    ctx.translate(star.x, star.y);
    ctx.scale(scale, scale);
    ctx.font = `${star.size}px Arial`;
    ctx.fillStyle = "#FFD700";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("★", 0, 0);
    ctx.restore();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}

// 장애물 그리기
function drawObstacles() {
  // 펄스 애니메이션을 위한 시간 기반 값 (0~1 사이)
  const pulseTime = Date.now() / 800; // 0.8초 주기
  const pulseValue = (Math.sin(pulseTime) + 1) / 2; // 0~1 사이의 값
  
  obstacles.forEach(obs => {
    if (obs.type === 'Atest') {
      // Atest: 흐려지고 진해지는 장애물 (연할 때 반투명, 진할 때 완전히 안 보임)
      const alpha = 0.3 * (1 - pulseValue); // 0.3 ~ 0 사이 (진할 때 0 = 완전히 안 보임)
      const borderAlpha = 0.4 * (1 - pulseValue); // 0.4 ~ 0 사이
      const warningAlpha = 0.5 * (1 - pulseValue); // 0.5 ~ 0 사이
      
      ctx.fillStyle = `rgba(200, 50, 50, ${alpha})`; // 연한 빨간색
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      
      // 테두리 (펄스 효과)
      ctx.strokeStyle = `rgba(255, 100, 100, ${borderAlpha})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
      
      // 경고 표시 (펄스 효과)
      ctx.fillStyle = `rgba(255, 215, 0, ${warningAlpha})`;
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "center";
      ctx.fillText("⚠", obs.x + obs.width / 2, obs.y + obs.height / 2 + 5);
      ctx.textAlign = "left";
    } else if (obs.type === 'Btest') {
      // Btest: 좌우로 움직이며 플레이어를 밀어내는 장애물 (연한 주황색 + 펄스 효과)
      const baseAlpha = 0.4; // 기본 투명도 (연하게)
      const pulseAlpha = 0.3; // 펄스로 추가되는 투명도
      const alpha = baseAlpha + pulseAlpha * pulseValue; // 0.4 ~ 0.7 사이
      
      ctx.fillStyle = `rgba(255, 150, 100, ${alpha})`; // 연한 주황색
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      
      // 장애물 테두리 (펄스 효과)
      const borderAlpha = 0.5 + 0.3 * pulseValue; // 0.5 ~ 0.8 사이
      ctx.strokeStyle = `rgba(255, 100, 100, ${borderAlpha})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
      
      // 경고 표시 (펄스 효과)
      const warningAlpha = 0.7 + 0.3 * pulseValue; // 0.7 ~ 1.0 사이
      ctx.fillStyle = `rgba(255, 255, 255, ${warningAlpha})`;
      ctx.font = "bold 20px Arial";
      ctx.textAlign = "center";
      ctx.fillText("!", obs.x + obs.width / 2, obs.y + obs.height / 2 + 7);
      ctx.textAlign = "left";
    } else if (obs.type === 'Ctest') {
      // Ctest: 돌을 던지는 장애물 그리기 (회색)
      ctx.fillStyle = "rgba(100, 100, 100, 0.8)";
      ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
      
      // 테두리
      ctx.strokeStyle = "rgba(50, 50, 50, 0.9)";
      ctx.lineWidth = 2;
      ctx.strokeRect(obs.x, obs.y, obs.width, obs.height);
      
      // 돌 던지는 표시
      ctx.fillStyle = "rgba(150, 150, 150, 0.9)";
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "center";
      ctx.fillText("⚫", obs.x + obs.width / 2, obs.y + obs.height / 2 + 5);
      ctx.textAlign = "left";
    }
  });
}

// 돌 그리기
function drawRocks() {
  rocks.forEach(rock => {
    // 돌 그리기 (회색 원형)
    ctx.fillStyle = "rgba(80, 80, 80, 0.9)";
    ctx.beginPath();
    ctx.arc(rock.x + rock.width / 2, rock.y + rock.height / 2, rock.width / 2, 0, Math.PI * 2);
    ctx.fill();
    
    // 돌 테두리
    ctx.strokeStyle = "rgba(50, 50, 50, 1)";
    ctx.lineWidth = 1;
    ctx.stroke();
  });
}

// 장애물 업데이트 (이동하는 장애물 및 돌 던지기)
function updateObstacles() {
  const currentTime = Date.now();
  
  obstacles.forEach(obs => {
    if (obs.type === 'Btest') {
      // 좌우로 이동
      obs.x += obs.speed * obs.direction;
      
      // 경계에 도달하면 방향 전환
      if (obs.x <= obs.minX || obs.x >= obs.maxX) {
        obs.direction *= -1;
        obs.x = Math.max(obs.minX, Math.min(obs.x, obs.maxX));
      }
    } else if (obs.type === 'Ctest') {
      // 돌 던지기 장애물: 일정 간격으로 돌 던지기
      if (currentTime - obs.lastThrowTime >= obs.throwInterval) {
        // X축으로만 일직선으로 돌 던지기 (플레이어 방향이 아닌 수평으로만)
        const obstacleCenterX = obs.x + obs.width / 2;
        const obstacleCenterY = obs.y + obs.height / 2;
        
        // 속도 계산 (밸런스 조절)
        const baseSpeed = 3 + (currentStage - 3) * 0.2; // 스테이지가 높을수록 빠름
        
        // 왼쪽에서 스폰했으면 오른쪽으로, 오른쪽에서 스폰했으면 왼쪽으로
        const speedX = obs.spawnLeft ? baseSpeed : -baseSpeed;
        const speedY = 0; // Y축 이동 없음 (수평으로만)
        
        // 돌 생성
        rocks.push({
          x: obstacleCenterX - 8, // 돌 크기 16x16
          y: obstacleCenterY - 8,
          width: 16,
          height: 16,
          speedX: speedX,
          speedY: speedY,
          gravity: 0 // 중력 없음 (일직선으로 날아감)
        });
        
        obs.lastThrowTime = currentTime;
        obs.throwInterval = 2000 + Math.random() * 2000; // 다음 던지기 간격 랜덤
      }
    }
  });
  
  // 돌 업데이트
  rocks = rocks.filter(rock => {
    // 돌 이동 (일직선으로)
    rock.x += rock.speedX;
    rock.y += rock.speedY;
    // 중력 없음 (일직선으로 날아감)
    
    // 화면 밖으로 나가면 제거
    if (rock.x < -50 || rock.x > canvas.width + 50 || 
        rock.y < -50 || rock.y > canvas.height + 50) {
      return false;
    }
    
    return true;
  });
}

// UI 그리기
function drawUI() {
  ctx.fillStyle = "black";
  ctx.font = "bold 18px Arial";
  
  // 스테이지 정보
  ctx.fillText("스테이지: " + currentStage, 10, 25);
  
  // 시간 표시
  ctx.fillText("Time: " + elapsedTime + "초", 10, 50);
  
  // 목표까지 거리 표시 (별까지의 거리)
  if (!star.collected) {
    const distanceToStar = Math.sqrt(
      Math.pow(player.x + player.width / 2 - star.x, 2) + 
      Math.pow(player.y + player.originalHeight / 2 - star.y, 2)
    );
    ctx.fillText("목표까지: " + Math.ceil(distanceToStar) + "px", 10, 75);
  } else {
    ctx.fillText("목표까지: 0px", 10, 75);
  }
  
  // 진행도 표시 (별까지의 진행도)
  let progress;
  if (!star.collected) {
    const totalDistance = Math.sqrt(
      Math.pow(initialPlayerY - star.y, 2) + 
      Math.pow((canvas.width / 2) - star.x, 2)
    );
    const currentDistance = Math.sqrt(
      Math.pow(player.y + player.originalHeight / 2 - star.y, 2) + 
      Math.pow(player.x + player.width / 2 - star.x, 2)
    );
    progress = Math.max(0, Math.min(1, 1 - (currentDistance / totalDistance)));
  } else {
    progress = 1.0; // 별을 수집했으면 100%
  }
  const progressBarWidth = 200;
  const progressBarHeight = 10;
  const progressBarX = canvas.width - progressBarWidth - 10;
  const progressBarY = 20;
  
  // 진행도 바 배경
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.fillRect(progressBarX, progressBarY, progressBarWidth, progressBarHeight);
  
  // 진행도 바
  ctx.fillStyle = "#4CAF50";
  ctx.fillRect(progressBarX, progressBarY, progressBarWidth * progress, progressBarHeight);
  
  // 진행도 바 테두리
  ctx.strokeStyle = "black";
  ctx.lineWidth = 1;
  ctx.strokeRect(progressBarX, progressBarY, progressBarWidth, progressBarHeight);
}

// ========================================
// 게임 로직 함수
// ========================================

// 플레이어 이동 처리
function updatePlayerMovement() {
  // 스턴 상태 체크 및 해제
  const currentTime = Date.now();
  if (playerStunned) {
    if (currentTime >= stunEndTime) {
      playerStunned = false;
    } else {
      // 스턴 중에는 키 입력 무시 (넉백 효과는 계속 적용됨)
      // 좌우 이동만 막고, 중력과 넉백은 계속 적용
      // 이전 위치 저장 (충돌 해결용)
      const prevX = player.x;
      const prevY = player.y;
      
      // 스턴 중에는 좌우 이동 불가
      // 중력과 넉백 효과는 계속 적용
      // 위아래 이동 시 발판과 충돌 체크 (먼저 실행)
      checkPlatformCollisionY(prevY);
      
      // 좌우 이동 시 발판과 충돌 체크 (Y축 충돌 체크 후 실행)
      checkPlatformCollisionX(prevX);
      
      // 중력 적용 (발판 위에 서있지 않을 때만)
      if (!player.grounded) {
        player.ySpeed += player.gravity;
        player.y += player.ySpeed;
      } else {
        player.ySpeed = 0;
      }
      
      // 넉백 효과 적용 (xSpeed 감소)
      player.x += player.xSpeed;
      player.xSpeed *= 0.9; // 마찰 효과
      
      // 화면 경계 체크 (좌우)
      if (player.x < 0) player.x = 0;
      if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
      
      return; // 스턴 중에는 나머지 로직 실행 안 함
    }
  }
  
  // 이전 위치 저장 (충돌 해결용)
  const prevX = player.x;
  const prevY = player.y;
  
  // 좌우 이동
  if (keys["ArrowLeft"]) player.x -= 3;
  if (keys["ArrowRight"]) player.x += 3;
  
  // 화면 경계 체크 (좌우)
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  
  // 웅크리기 상태 저장 (충돌 검사 전)
  const wasCrouchingBeforeCollision = player.isCrouching;
  const wasChargingBeforeCollision = player.isCharging;
  const wasGroundedBeforeCollision = player.grounded;
  
  // C키 입력 상태 확인 (충돌 검사 전에 확인)
  const isCrouchKeyPressed = keys["c"] || keys["C"];
  
  // 웅크리기 처리 (충돌 검사 전에 먼저 처리하여 상태 유지)
  // 발판 위에 서있을 때만 웅크리기 가능
  if (player.grounded && isCrouchKeyPressed) {
    // 웅크리기 시작 또는 유지
    const crouchAmount = 0.3;
    const expectedHeight = player.originalHeight * (1 - crouchAmount);
    
    // 웅크리기 상태 강제 설정 및 유지 (매 프레임 무조건 설정)
    player.isCrouching = true;
    player.height = expectedHeight;
    
    // 웅크리기 시작 시에만 Y 좌표 조정
    if (!wasCrouchingBeforeCollision && wasGroundedBeforeCollision) {
      platforms.forEach(p => {
        if (player.x + player.width > p.x && 
            player.x < p.x + p.width) {
          const playerBottom = player.y + player.originalHeight;
          if (Math.abs(playerBottom - p.y) < 10) {
            player.y = p.y - player.originalHeight;
          }
        }
      });
    }
    
    // 웅크리기 상태에서 스페이스바를 누르면 차징 시작
    if (keys[" "] && !player.isCharging) {
      player.isCharging = true;
      player.chargePower = 0;
    }
    
    // 차징 처리 (웅크리기 상태에서 스페이스바를 누르고 있을 때)
    if (player.isCharging && keys[" "]) {
      // 차징 파워 증가 (최대 1.0)
      player.chargePower = Math.min(1.0, player.chargePower + player.chargeRate);
    }
  } else if (!isCrouchKeyPressed && player.isCrouching) {
    // C키를 누르지 않으면 웅크리기 해제
    player.isCrouching = false;
    player.height = player.originalHeight;
    
    // 웅크리기를 해제할 때 차징도 취소
    if (player.isCharging) {
      player.isCharging = false;
      player.chargePower = 0;
    }
  }
  
  // 위아래 이동 시 발판과 충돌 체크 (먼저 실행)
  checkPlatformCollisionY(prevY);
  
  // 좌우 이동 시 발판과 충돌 체크 (Y축 충돌 체크 후 실행)
  checkPlatformCollisionX(prevX);
  
  // 차징 점프 처리 (충돌 검사 후, 차징 점프 플래그가 설정되어 있고 조건을 만족할 때)
  if (shouldChargeJump) {
    if (player.grounded && player.isCrouching && player.isCharging) {
      // 차징된 파워로 점프
      const jumpPower = player.jumpPower + (player.maxJumpPower - player.jumpPower) * player.chargePower;
      player.ySpeed = jumpPower;
      player.grounded = false;
      player.isCharging = false;
      player.chargePower = 0;
      player.isCrouching = false;
      player.height = player.originalHeight;
      shouldChargeJump = false; // 차징 점프 처리 후 플래그 초기화
      spaceKeyJustPressed = false; // 차징 점프가 처리되었으므로 일반 점프 방지
      
      // 차징 점프 효과음 재생
      playJumpSound();
    } else if (!player.isCharging || !player.isCrouching) {
      // 차징 상태나 웅크리기 상태가 아니면 차징 점프 불가능 - 플래그 초기화
      shouldChargeJump = false;
    }
  }
  
  // 일반 점프 처리 (충돌 검사 후, 웅크리기 하지 않고 차징하지 않을 때만)
  if (spaceKeyJustPressed && player.grounded && !player.isCrouching && !player.isCharging && !shouldChargeJump) {
    // spaceKeyJustPressed가 true이면 점프 (중복 점프 방지)
    player.ySpeed = player.jumpPower;
    player.grounded = false;
    spaceKeyJustPressed = false; // 점프 처리 후 플래그 초기화
    
    // 점프 효과음 재생
    playJumpSound();
  }
  
  // ❤️ 중력 적용 (발판 위에 서있지 않을 때만)
  if (!player.grounded) {
    player.ySpeed += player.gravity;
    player.y += player.ySpeed;
    
    // 공중에 있을 때는 웅크리기 해제 (C키를 떼었을 때만)
    // C키를 누르고 있으면 웅크리기 상태 유지 (착지 시 다시 활성화)
    if (player.isCrouching && !isCrouchKeyPressed) {
      player.isCrouching = false;
      player.height = player.originalHeight;
    }
    // 공중에서는 차징 상태를 유지 (차징 점프를 위해)
    // C키를 떼었을 때만 차징 해제
    if (player.isCharging && !isCrouchKeyPressed) {
      player.isCharging = false;
      player.chargePower = 0;
    }
  } else {
    // 발판 위에 서있을 때 웅크리기 처리 (C키 상태 기반)
    if (isCrouchKeyPressed) {
      // C키를 누르고 있으면 웅크리기 상태 강제 유지
      const crouchAmount = 0.3;
      const expectedHeight = player.originalHeight * (1 - crouchAmount);
      
      player.isCrouching = true;
      player.height = expectedHeight;
      // 웅크리기 상태 유지: 중력과 속도 초기화 (떨림 방지)
      player.ySpeed = 0;
      
      // 웅크리기 시작 시에만 Y 좌표 조정
      if (!wasCrouchingBeforeCollision && wasGroundedBeforeCollision) {
        platforms.forEach(p => {
          if (player.x + player.width > p.x && 
              player.x < p.x + p.width) {
            const playerBottom = player.y + player.originalHeight;
            if (Math.abs(playerBottom - p.y) < 10) {
              player.y = p.y - player.originalHeight;
            }
          }
        });
      }
      
      // 웅크리기 상태에서 스페이스바를 누르면 차징 시작 및 유지
      if (keys[" "]) {
        // 스페이스바를 누르고 있으면 차징 상태 항상 유지
        player.isCharging = true;
        if (player.chargePower === 0 && !wasChargingBeforeCollision) {
          // 차징 시작 시에만 파워 초기화 (이전 프레임에 차징 중이 아니었을 때)
        player.chargePower = 0;
      }
        // 차징 파워 증가 (최대 1.0) - 매 프레임 증가
        player.chargePower = Math.min(1.0, player.chargePower + player.chargeRate);
      } else {
        // 스페이스바를 떼면 차징 상태는 유지 (keyup 이벤트에서 차징 점프 처리 후 해제)
        // 여기서는 차징 상태를 해제하지 않음
      }
    } else {
      // C키를 누르지 않으면 웅크리기 해제
      if (player.isCrouching) {
        player.isCrouching = false;
        player.height = player.originalHeight;
        if (player.isCharging) {
          player.isCharging = false;
          player.chargePower = 0;
        }
      }
    }
  }
  
  // 이전 프레임의 스페이스바 상태 저장
  wasSpacePressed = keys[" "];
  
  // 스페이스바가 눌려있지 않으면 spaceKeyJustPressed 플래그 초기화
  if (!keys[" "]) {
    spaceKeyJustPressed = false;
  }
}

// 플랫폼 충돌 검사 - X축 (좌우 이동)
function checkPlatformCollisionX(prevX) {
  // 웅크리기 상태에서는 충돌 검사 스킵 (C키가 눌려있고 발판 위에 있을 때)
  const isCrouchKeyPressed = keys["c"] || keys["C"];
  if (isCrouchKeyPressed && player.grounded) {
    return;
  }
  
  platforms.forEach(p => {
    // 플레이어와 발판의 위치 확인
    const playerTop = player.y;
    const playerBottom = player.y + player.originalHeight;
    const platformTop = p.y;
    const platformBottom = p.y + p.height;
    
    // 발판 위에 서있는지 확인
    const isOnTop = playerBottom > platformTop && playerBottom <= platformBottom + 1;
    const playerCenterX = player.x + player.width / 2;
    const isWithinX = playerCenterX >= p.x && playerCenterX <= p.x + p.width;
    const overlapLeft = Math.max(player.x, p.x);
    const overlapRight = Math.min(player.x + player.width, p.x + p.width);
    const overlapWidth = Math.max(0, overlapRight - overlapLeft);
    const hasEnoughOverlap = overlapWidth >= player.width * 0.3;
    const isStandingOnPlatform = isOnTop && isWithinX && hasEnoughOverlap && player.grounded;
    
    // 발판 위에 서있으면 옆으로 자유롭게 이동 가능 (발판 밖으로 나가면 자연스럽게 떨어짐)
    if (isStandingOnPlatform) {
      return; // 이 발판 위에서는 옆으로 자유롭게 이동 가능
    }
    
    // 플레이어가 발판의 높이 영역 내에 있는지 확인
    const isInPlatformHeight = playerTop < platformBottom && playerBottom > platformTop;
    
    // X축 충돌 확인
    const isCollidingX = player.x + player.width > p.x && player.x < p.x + p.width;
    
    // 발판의 높이 영역 내에 있고, X축으로 충돌하면 막음
    // 단, 플레이어가 발판 옆에 있거나 떨어지려고 할 때는 막지 않음
    if (isInPlatformHeight && isCollidingX) {
      const playerLeft = player.x;
      const playerRight = player.x + player.width;
      const platformLeft = p.x;
      const platformRight = p.x + p.width;
      
      // 발판과 플레이어가 겹치는 부분 계산
      const overlapLeft = Math.max(playerLeft, platformLeft);
      const overlapRight = Math.min(playerRight, platformRight);
      const overlapWidth = Math.max(0, overlapRight - overlapLeft);
      const playerWidth = player.width;
      const overlapRatio = overlapWidth / playerWidth;
      
      // 플레이어가 발판 옆에 있는지 확인 (겹치는 부분이 50% 미만이면 옆에 있는 것으로 판단)
      if (overlapRatio < 0.5) {
        // 플레이어가 발판 왼쪽에 있는지 오른쪽에 있는지 확인
        const isOnLeftSide = playerRight <= platformLeft + playerWidth * 0.3;
        const isOnRightSide = playerLeft >= platformRight - playerWidth * 0.3;
        
        // 발판 옆에 있으면 통과 허용 (점프 가능)
        if (isOnLeftSide || isOnRightSide) {
          return; // 발판 옆에 있으면 통과 허용
        }
      }
      
      // 발판 내부에 있을 때만 막음 (플레이어 중심이 발판 X 범위 내에 있고, 충분히 겹칠 때)
      if (playerCenterX >= platformLeft && playerCenterX <= platformRight && overlapRatio >= 0.5) {
        // 왼쪽으로 이동 중이면 오른쪽으로 밀어냄
        if (prevX > player.x) {
          player.x = p.x + p.width;
        }
        // 오른쪽으로 이동 중이면 왼쪽으로 밀어냄
        else if (prevX < player.x) {
          player.x = p.x - player.width;
        }
      }
    }
  });
}

// 플랫폼 충돌 검사 - Y축 (위아래 이동)
function checkPlatformCollisionY(prevY) {
  // 웅크리기 상태 저장 (충돌 검사 전) - C키 입력 상태도 확인
  const wasCrouching = player.isCrouching;
  const wasCharging = player.isCharging;
  const isCrouchKeyPressed = keys["c"] || keys["C"];
  
  // 펄스 애니메이션을 위한 시간 기반 값 (0~1 사이) - Atest 장애물 영향 체크용
  const pulseTime = Date.now() / 800; // 0.8초 주기
  const pulseValue = (Math.sin(pulseTime) + 1) / 2; // 0~1 사이의 값
  
  // 먼저 grounded를 false로 설정 (발판 위에 서있지 않으면 떨어짐)
  // 웅크리기 상태와 독립적으로 처리
  player.grounded = false;
  
  platforms.forEach(p => {
    // Atest 장애물의 영향을 받은 발판인지 확인
    let isOverlappedByAtest = false;
    let overlapAlpha = 1.0;
    
    obstacles.forEach(obs => {
      if (obs.type === 'Atest') {
        // 발판과 Atest 장애물이 겹치는지 확인
        const overlapX = !(p.x + p.width <= obs.x || p.x >= obs.x + obs.width);
        const overlapY = !(p.y + p.height <= obs.y || p.y >= obs.y + obs.height);
        
        if (overlapX && overlapY) {
          isOverlappedByAtest = true;
          // 펄스 효과에 따라 투명도 조절: 연할 때 반투명, 진할 때 완전히 안 보임
          overlapAlpha = 1 - pulseValue; // 1.0 ~ 0 사이 (진할 때 0 = 완전히 안 보임)
        }
      }
    });
    
    // Atest 장애물의 영향을 받은 발판이 반투명 상태일 때는 통과 가능 (충돌 무시)
    // overlapAlpha가 0.5 미만이면 반투명 상태로 간주
    if (isOverlappedByAtest && overlapAlpha < 0.5) {
      return; // 반투명 상태일 때는 충돌 무시 (플레이어가 떨어질 수 있음)
    }
    // AABB 충돌 검사
    const isXColliding = 
      player.x + player.width > p.x &&
      player.x < p.x + p.width;
    
    if (!isXColliding) {
      return; // X축에서 충돌하지 않으면 다음 플랫폼 체크
    }
    
    // Y축 충돌 체크
    const isYColliding = 
      player.y + player.originalHeight > p.y &&
      player.y < p.y + p.height;
    
    if (!isYColliding) {
      return; // Y축에서 충돌하지 않으면 다음 플랫폼 체크
    }
    
    // 아래로 떨어질 때: 발판 위에 착지
    if (player.ySpeed >= 0 || prevY + player.originalHeight <= p.y) {
      // 플레이어가 발판 위에 정확히 착지 (X축 범위도 정확히 체크)
      const playerBottom = player.y + player.originalHeight;
      const prevPlayerBottom = prevY + player.originalHeight;
      const playerLeft = player.x;
      const playerRight = player.x + player.width;
      const platformTop = p.y;
      const platformBottom = p.y + p.height;
      const platformLeft = p.x;
      const platformRight = p.x + p.width;
      
      // 플레이어 발이 발판 위쪽 면에 닿았는지 확인
      // 이전 프레임에서는 발판 위에 없었고, 현재 프레임에서는 발판을 통과했거나 발판 위에 있으면 착지
      // 빠르게 떨어질 때 발판을 통과하는 것을 방지하기 위해 이전 위치도 고려
      const wasAbovePlatform = prevPlayerBottom <= platformTop;
      const isOnOrThroughPlatform = playerBottom >= platformTop;
      const isPassingThrough = wasAbovePlatform && isOnOrThroughPlatform;
      const isCurrentlyOnTop = playerBottom > platformTop && playerBottom <= platformBottom + 5;
      const isOnTop = isPassingThrough || isCurrentlyOnTop;
      
      // 플레이어가 발판 X 범위 내에 있는지 확인 (플레이어의 중심이나 발이 발판 위에 있어야 함)
      // 플레이어의 중심점이 발판 위에 있거나, 플레이어의 발 일부가 발판 위에 있어야 함
      const playerCenterX = player.x + player.width / 2;
      const playerFootLeft = player.x;
      const playerFootRight = player.x + player.width;
      
      // 플레이어 중심이 발판 위에 있거나, 플레이어 발의 일부가 발판 위에 있어야 함
      const isWithinX = (playerCenterX >= platformLeft && playerCenterX <= platformRight) ||
                        (playerFootLeft < platformRight && playerFootRight > platformLeft);
      
      // 추가 체크: 플레이어가 발판 밖으로 너무 나가면 안 됨 (발의 대부분이 발판 위에 있어야 함)
      const overlapLeft = Math.max(playerFootLeft, platformLeft);
      const overlapRight = Math.min(playerFootRight, platformRight);
      const overlapWidth = Math.max(0, overlapRight - overlapLeft);
      const playerFootWidth = player.width;
      const minOverlapRatio = 0.3; // 플레이어 발의 최소 30%가 발판 위에 있어야 함
      
      const hasEnoughOverlap = overlapWidth >= playerFootWidth * minOverlapRatio;
      
      // 발판 위에 정확히 서있을 때만
      if (isOnTop && isWithinX && hasEnoughOverlap) {
        // 플레이어를 발판 위쪽 면에 정확히 배치
        // 웅크리기 상태에서는 원래 높이 기준으로 배치 (웅크리기는 시각적 효과만)
        player.y = platformTop - player.originalHeight;
        player.ySpeed = 0;
        player.grounded = true;
        
        // 새로운 발판에 올라갔는지 확인하고 동적 발판 생성
        const platformKey = `${p.x},${p.y}`;
        if (currentPlatformOn !== platformKey) {
          const previousPlatform = currentPlatformOn;
          currentPlatformOn = platformKey;
          
          // 이미 방문한 발판이 아니면 새 발판 생성
          if (!visitedPlatforms.has(platformKey)) {
            visitedPlatforms.add(platformKey);
            // 디버깅: 발판 생성 시도
            console.log("새 발판 생성 시도:", platformKey);
            generateNextPlatform(p);
            console.log("발판 생성 후 platforms.length:", platforms.length);
          }
        }
        
        // 웅크리기 상태 복원 (C키가 눌려있으면 웅크리기 상태 유지)
        // 차징 상태도 함께 복원하여 게이지 깜빡임 방지
        if (isCrouchKeyPressed) {
          player.isCrouching = true;
          const crouchAmount = 0.3;
          player.height = player.originalHeight * (1 - crouchAmount);
          
          // 차징 상태도 복원 (스페이스바가 눌려있고 차징 중이었으면)
          if (keys[" "] && wasCharging) {
            player.isCharging = true;
          }
        }
      }
    }
    
    // 위로 올라갈 때: 발판 아래에 머리를 부딪히면 막힘
    if (player.ySpeed < 0 || prevY >= p.y + p.height) {
      // 플레이어가 발판 아래에 머리를 부딪힘
      if (player.y < p.y + p.height && player.y > p.y - 5) {
        player.y = p.y + p.height;
        player.ySpeed = 0;
      }
    }
  });
  
  // 목표 플랫폼 관련 코드 제거됨 (별로 대체)
}

// 돌 충돌 검사
function checkRockCollision() {
  const currentTime = Date.now();
  
  rocks = rocks.filter(rock => {
    // AABB 충돌 검사
    const isColliding = 
      player.x + player.width > rock.x &&
      player.x < rock.x + rock.width &&
      player.y + player.originalHeight > rock.y &&
      player.y < rock.y + rock.height;
    
    if (isColliding) {
      // 돌에 맞았을 때: 넉백 + 스턴
      // 넉백 효과 (돌의 이동 방향과 같은 방향으로 밀려남 - 뒤로 밀려남)
      const knockbackPower = 3; // 밸런스 조절
      
      // 돌이 오른쪽으로 날아오면 (speedX > 0) 플레이어도 오른쪽으로 밀려남
      // 돌이 왼쪽으로 날아오면 (speedX < 0) 플레이어도 왼쪽으로 밀려남
      player.xSpeed = rock.speedX * knockbackPower;
      player.ySpeed = -2; // 위로 약간 튀어오름
      
      // 발판 위에 있을 때는 밀려나지 않도록 (안전하게 발판에 머물도록)
      if (!player.grounded) {
        // 공중에 있을 때만 넉백 적용
        // 스턴 효과 (1초간)
        playerStunned = true;
        stunEndTime = currentTime + 1000; // 1초 후 스턴 해제
      } else {
        // 발판 위에 있을 때는 스턴만 적용하고 넉백은 약하게
        player.xSpeed = rock.speedX * knockbackPower * 0.3; // 발판 위에서는 약한 넉백
        playerStunned = true;
        stunEndTime = currentTime + 1000;
      }
      
      // 돌 제거
      return false;
    }
    
    return true;
  });
}

// 장애물 충돌 검사
function checkObstacleCollision() {
  let gameOver = false;
  
  obstacles.forEach(obs => {
    // AABB 충돌 검사
    const isColliding = 
      player.x + player.width > obs.x &&
      player.x < obs.x + obs.width &&
      player.y + player.originalHeight > obs.y &&
      player.y < obs.y + obs.height;
    
    if (isColliding) {
      // Atest: 흐려지고 진해지는 장애물 (구름처럼 통과 가능, 게임 오버 없음)
      if (obs.type === 'Atest') {
        // 통과 가능한 장애물 (아무 동작 없음)
        return;
      }
      
      // Btest: 좌우로 움직이며 플레이어를 밀어내는 장애물
      if (obs.type === 'Btest') {
        // 장애물의 이동 방향으로 플레이어를 밀어냄
        const pushSpeed = obs.speed * 1.5; // 장애물보다 조금 더 빠르게 밀어냄
        
        if (obs.direction > 0) {
          // 장애물이 오른쪽으로 이동 중이면 플레이어를 오른쪽으로 밀어냄
          player.x += pushSpeed;
          // 화면 경계 체크
          if (player.x + player.width > canvas.width) {
            player.x = canvas.width - player.width;
          }
        } else {
          // 장애물이 왼쪽으로 이동 중이면 플레이어를 왼쪽으로 밀어냄
          player.x -= pushSpeed;
          // 화면 경계 체크
          if (player.x < 0) {
            player.x = 0;
          }
        }
        
        // 밀려나는 동안 약간의 Y축 이동도 추가 (더 자연스러운 효과)
        if (player.grounded) {
          player.ySpeed = -2; // 약간 위로 튀어오르는 효과
        }
        
        // 게임 오버가 아닌 밀어내기 (이 장애물은 gameOver를 설정하지 않음)
        // return으로 이 반복만 종료하고 다음 장애물 체크 계속
        return;
      } else {
        // 알 수 없는 타입의 장애물에 닿으면 게임 오버 (안전장치)
        gameOver = true;
      }
    }
  });
  
  return gameOver;
}

// 스테이지 클리어 체크 (별에 닿으면 클리어)
function checkStageClear() {
  // 이미 클리어 중이면 무시
  if (isStageClearing) return;
  
  // 별이 이미 수집되었으면 무시
  if (star.collected) return;
  
  // 플레이어 중심점
  const playerCenterX = player.x + player.width / 2;
  const playerCenterY = player.y + player.originalHeight / 2;
  
  // 플레이어와 별의 거리 계산
  const distanceX = Math.abs(playerCenterX - star.x);
  const distanceY = Math.abs(playerCenterY - star.y);
  const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
  
  // 별에 닿았는지 체크 (플레이어와 별의 거리가 반지름 합보다 작으면)
  const playerRadius = Math.max(player.width, player.originalHeight) / 2;
  const starRadius = star.size / 2;
  const collisionDistance = starRadius + playerRadius;
  
  if (distance < collisionDistance) {
    star.collected = true;
    isStageClearing = true;
    
    // 스테이지 클리어!
    const clearedStage = currentStage;
    const currentElapsedTime = ((Date.now() - startTime) / 1000).toFixed(1);
    
    // alert 표시 전에 키 상태 초기화 (방향키 버그 방지)
    keys = {};
    wasSpacePressed = false;
    spaceKeyJustPressed = false;
    shouldChargeJump = false;
    
    // 다음 스테이지로 이동
    currentStage++;
    
    // 스테이지 초기화
    initStage(currentStage);
    
    // 시간은 계속 이어서 측정 (startTime 초기화하지 않음)
    
    // 클리어 메시지 표시
        setTimeout(() => {
          alert(`스테이지 ${clearedStage} 클리어!\n총 경과 시간: ${currentElapsedTime}초\n\n스테이지 ${currentStage} 시작!`);
      // alert가 닫힌 후에도 키 상태 다시 초기화 (방향키 버그 방지)
      keys = {};
      wasSpacePressed = false;
      spaceKeyJustPressed = false;
      shouldChargeJump = false;
      isStageClearing = false;
    }, 100);
  }
}

// ========================================
// 게임 초기화 함수
// ========================================
function initGame() {
  // 스테이지 초기화
  currentStage = 1;
  
  // 게임 상태 초기화
  player = {
    x: 180,
    y: 500,
    width: 36,  // 조금 줄임
    height: 36,  // 조금 줄임
    originalHeight: 36,  // 조금 줄임
    xSpeed: 0,
    ySpeed: 0,
    jumpPower: -8.5,  // 조금 높임
    maxJumpPower: -12,  // 조금 높임
    gravity: 0.4,
    grounded: false,
    isCrouching: false,
    isCharging: false,
    chargePower: 0,
    chargeRate: 0.05
  };

  // 장애물 초기화
  obstacles = [];
  
  // 돌 초기화
  rocks = [];
  
  // 스턴 상태 초기화
  playerStunned = false;
  stunEndTime = 0;
  
  // 스테이지 플랫폼 생성
  generateStagePlatforms(currentStage);

  // 게임 시간 초기화
  startTime = Date.now();
  elapsedTime = 0;
  
  // 키 상태 초기화
  keys = {};
  wasSpacePressed = false;
  spaceKeyJustPressed = false;
  shouldChargeJump = false;
}

// 스테이지 초기화 (다음 스테이지로 이동할 때)
function initStage(stage) {
  currentStage = stage;
  isStageClearing = false; // 클리어 플래그 초기화
  
  // 플레이어 상태 초기화
  player.xSpeed = 0;
  player.ySpeed = 0;
  player.grounded = false;
  player.isCrouching = false;
  player.isCharging = false;
  player.chargePower = 0;
  player.height = player.originalHeight;
  
  // 스테이지 플랫폼 생성
  generateStagePlatforms(currentStage);
  
  // 돌 초기화 (스테이지 전환 시에도)
  rocks = [];
  
  // 스턴 상태 초기화
  playerStunned = false;
  stunEndTime = 0;
  
  // 별 초기화
  star.collected = false;
  
  // 키 상태 초기화
  keys = {};
  wasSpacePressed = false;
  spaceKeyJustPressed = false;
  shouldChargeJump = false;
}

// ========================================
// 게임 시작/중지 함수
// ========================================
function startGame() {
  if (gameRunning) return;
  gameRunning = true;
  
  // 배경음악 재생
  if (settings.bgMusic) {
    playBgMusic();
  }
  
  update();
}

function stopGame() {
  gameRunning = false;
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  
  // 배경음악 정지
  stopBgMusic();
}

// ========================================
// 게임 메인 루프 (수정)
// ========================================
function update() {
  if (!gameRunning || currentScreen !== "game") {
    return;
  }
  
  // 화면 지우기
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // 장애물 업데이트 (이동하는 장애물 및 돌 던지기)
  updateObstacles();
  
  // 플레이어 이동 처리 (내부에서 충돌 검사도 수행)
  updatePlayerMovement();
  
  // 돌 충돌 검사
  checkRockCollision();
  
  // 별 수집 체크
  checkStageClear();
  
  // 장애물 충돌 검사
  if (checkObstacleCollision()) {
    const finalElapsedTime = ((Date.now() - startTime) / 1000).toFixed(1);
    alert("Game Over! 장애물에 부딪혔습니다.\n\n스테이지: " + currentStage + "\n시간: " + finalElapsedTime + "초");
    stopGame();
    showScreen("main");
    return;
  }
  
  // 경과 시간 계산
  elapsedTime = ((Date.now() - startTime) / 1000).toFixed(1);
  
  // 게임 오버 체크
  if (checkGameOver()) {
    stopGame();
    showScreen("main");
    return;
  }
  
  // 게임 요소 그리기
  drawPlatforms();
  drawObstacles();
  drawRocks(); // 돌 그리기
  drawPlayer();
  drawUI();
  
  // 다음 프레임 예약
  animationFrameId = requestAnimationFrame(update);
}

// ========================================
// 게임 오버 체크
// ========================================
function checkGameOver() {
  if (player.y > canvas.height) {
    const finalElapsedTime = ((Date.now() - startTime) / 1000).toFixed(1);
    alert("Game Over! 화면 밖으로 떨어졌습니다.\n\n스테이지: " + currentStage + "\n시간: " + finalElapsedTime + "초");
    return true;
  }
  return false;
}
