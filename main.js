import * as THREE from 'three';

// ==========================================
// 1. 基本場景、相機與渲染器初始化
// ==========================================
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // 天空藍背景
scene.fog = new THREE.Fog(0x87ceeb, 25, 65); // 遠景霧氣增加空間感

// 透視相機：視角 60 度
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);

// WebGL 渲染器
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

// 讓畫布可聚焦，點擊畫面任何地方就自動聚焦，確保方向鍵有反應
renderer.domElement.tabIndex = 0;
renderer.domElement.style.outline = 'none';
renderer.domElement.focus();
window.addEventListener('pointerdown', () => {
  if (gameState !== 'IN_GAME') {
    renderer.domElement.focus();
  }
});

// 環境光與太陽光（平行光）
const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
dirLight.position.set(15, 25, 15);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 60;
const d = 22;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

// ==========================================
// 2. 地面（40x40 草地）與十字道路
// ==========================================
const TOWN_SIZE = 40;
const HALF_TOWN = TOWN_SIZE / 2 - 1; // 邊界限制，避免走出小鎮

// 40x40 綠色草地
const grassGeo = new THREE.PlaneGeometry(TOWN_SIZE, TOWN_SIZE);
const grassMat = new THREE.MeshLambertMaterial({ color: 0x5cb85c });
const grass = new THREE.Mesh(grassGeo, grassMat);
grass.rotation.x = -Math.PI / 2;
grass.receiveShadow = true;
scene.add(grass);

// 十字柏油道路
const roadMat = new THREE.MeshLambertMaterial({ color: 0x444444 });
const roadNS = new THREE.Mesh(new THREE.PlaneGeometry(4, TOWN_SIZE), roadMat);
roadNS.rotation.x = -Math.PI / 2;
roadNS.position.y = 0.01;
roadNS.receiveShadow = true;
scene.add(roadNS);

const roadEW = new THREE.Mesh(new THREE.PlaneGeometry(TOWN_SIZE, 4), roadMat);
roadEW.rotation.x = -Math.PI / 2;
roadEW.position.y = 0.01;
roadEW.receiveShadow = true;
scene.add(roadEW);

// 道路白色虛線標線
const stripeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
for (let i = -18; i <= 18; i += 3) {
  if (Math.abs(i) < 2) continue;
  const stripeV = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 1.5), stripeMat);
  stripeV.rotation.x = -Math.PI / 2;
  stripeV.position.set(0, 0.02, i);
  scene.add(stripeV);

  const stripeH = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.2), stripeMat);
  stripeH.rotation.x = -Math.PI / 2;
  stripeH.position.set(i, 0.02, 0);
  scene.add(stripeH);
}

// 碰撞箱陣列：儲存所有建築物與樹木的邊界 { minX, maxX, minZ, maxZ }
const colliders = [];

// ==========================================
// 3. 建立一般房子（4 棟不同顏色：方塊 + 四角錐屋頂）
// ==========================================
function createHouse(x, z, width, height, depth, wallColor, roofColor) {
  const houseGroup = new THREE.Group();
  houseGroup.position.set(x, 0, z);

  // 房子主體（方塊）
  const wallGeo = new THREE.BoxGeometry(width, height, depth);
  const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
  const wall = new THREE.Mesh(wallGeo, wallMat);
  wall.position.y = height / 2;
  wall.castShadow = true;
  wall.receiveShadow = true;
  houseGroup.add(wall);

  // 四角錐屋頂（ConeGeometry 4 邊形）
  const roofRadius = Math.max(width, depth) * 0.78;
  const roofHeight = height * 0.65;
  const roofGeo = new THREE.ConeGeometry(roofRadius, roofHeight, 4);
  const roofMat = new THREE.MeshLambertMaterial({ color: roofColor });
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = height + roofHeight / 2;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  houseGroup.add(roof);

  scene.add(houseGroup);

  // 加入碰撞箱（含主角半徑緩衝 0.45）
  const pad = 0.45;
  colliders.push({
    minX: x - width / 2 - pad,
    maxX: x + width / 2 + pad,
    minZ: z - depth / 2 - pad,
    maxZ: z + depth / 2 + pad
  });
}

// 放置 4 棟顏色不同的民宅
createHouse(-8, -8, 4.5, 3.2, 4.5, 0xf4a261, 0xe76f51); // 橘黃屋
createHouse(-8, 8, 4.2, 3.0, 4.2, 0x90be6d, 0x43aa8b);  // 淺綠屋
createHouse(8, 8, 4.8, 3.5, 4.4, 0x6ec1e4, 0x3a86ff);  // 天藍屋
createHouse(-14, 5, 4.0, 2.8, 4.0, 0xf9c74f, 0xf8961e); // 鵝黃屋

// ==========================================
// 4. 建立「電玩店」（深紫色大房子 + 霓虹招牌 + 可旋轉的門）
// ==========================================
const arcadePos = { x: 8, z: -8 };
const arcadeSize = { w: 6, h: 4.5, d: 5.5 };
const arcadeGroup = new THREE.Group();
arcadeGroup.position.set(arcadePos.x, 0, arcadePos.z);

// 電玩店深紫色主體
const arcadeWall = new THREE.Mesh(
  new THREE.BoxGeometry(arcadeSize.w, arcadeSize.h, arcadeSize.d),
  new THREE.MeshLambertMaterial({ color: 0x2d1458 })
);
arcadeWall.position.y = arcadeSize.h / 2;
arcadeWall.castShadow = true;
arcadeWall.receiveShadow = true;
arcadeGroup.add(arcadeWall);

// 屋頂裝飾邊框
const arcadeRoof = new THREE.Mesh(
  new THREE.BoxGeometry(arcadeSize.w + 0.4, 0.4, arcadeSize.d + 0.4),
  new THREE.MeshLambertMaterial({ color: 0x1b0938 })
);
arcadeRoof.position.y = arcadeSize.h + 0.2;
arcadeGroup.add(arcadeRoof);

// 使用 CanvasTexture 繪製「GAME 電玩店」霓虹粉紅字招牌（無外部圖片）
function createArcadeSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  // 深黑紫底色與霓虹邊框
  ctx.fillStyle = '#120428';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#ff2a85';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // 霓虹粉紅發光文字
  ctx.font = 'bold 54px "Microsoft JhengHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#ff2a85';
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#ff77b7';
  ctx.fillText('GAME 電玩店', canvas.width / 2, canvas.height / 2);

  return new THREE.CanvasTexture(canvas);
}

const signBoard = new THREE.Mesh(
  new THREE.BoxGeometry(4.6, 1.4, 0.3),
  new THREE.MeshBasicMaterial({ map: createArcadeSignTexture() })
);
// 招牌朝向南側道路（+Z 方向）
signBoard.position.set(0, arcadeSize.h + 1.0, arcadeSize.d / 2 - 0.1);
arcadeGroup.add(signBoard);

// 門口門框（黑色門洞背景）
const doorWidth = 1.4;
const doorHeight = 2.4;
const doorZ = arcadeSize.d / 2 + 0.02;

const doorHole = new THREE.Mesh(
  new THREE.PlaneGeometry(doorWidth, doorHeight),
  new THREE.MeshBasicMaterial({ color: 0x090214 })
);
doorHole.position.set(0, doorHeight / 2, doorZ);
arcadeGroup.add(doorHole);

// 可旋轉的門（軸心在門的左側邊緣）
const doorPivot = new THREE.Group();
doorPivot.position.set(-doorWidth / 2, 0, doorZ + 0.03);

const doorMesh = new THREE.Mesh(
  new THREE.BoxGeometry(doorWidth, doorHeight, 0.12),
  new THREE.MeshLambertMaterial({ color: 0xff2a85 })
);
doorMesh.position.set(doorWidth / 2, doorHeight / 2, 0);

// 門把（黃色小球）
const knob = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 12, 12),
  new THREE.MeshLambertMaterial({ color: 0xffe066 })
);
knob.position.set(doorWidth - 0.2, doorHeight / 2, 0.08);
doorMesh.add(knob);

doorPivot.add(doorMesh);
arcadeGroup.add(doorPivot);
scene.add(arcadeGroup);

// 電玩店建築主體碰撞箱
const padArcade = 0.45;
colliders.push({
  minX: arcadePos.x - arcadeSize.w / 2 - padArcade,
  maxX: arcadePos.x + arcadeSize.w / 2 + padArcade,
  minZ: arcadePos.z - arcadeSize.d / 2 - padArcade,
  maxZ: arcadePos.z + arcadeSize.d / 2 + padArcade
});

// 電玩店門口世界座標（位於電玩店正前方 +Z 側）
const arcadeDoorWorldPos = new THREE.Vector3(
  arcadePos.x,
  0,
  arcadePos.z + arcadeSize.d / 2 + 0.9
);

// ==========================================
// 5. 建立 8 棵樹（圓柱樹幹 + 圓錐樹冠）
// ==========================================
function createTree(x, z) {
  const treeGroup = new THREE.Group();
  treeGroup.position.set(x, 0, z);

  // 樹幹
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25, 0.32, 1.4, 10),
    new THREE.MeshLambertMaterial({ color: 0x8d5524 })
  );
  trunk.position.y = 0.7;
  trunk.castShadow = true;
  treeGroup.add(trunk);

  // 兩層圓錐樹冠
  const crown1 = new THREE.Mesh(
    new THREE.ConeGeometry(1.2, 2.0, 10),
    new THREE.MeshLambertMaterial({ color: 0x2d6a4f })
  );
  crown1.position.y = 2.1;
  crown1.castShadow = true;
  treeGroup.add(crown1);

  const crown2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.9, 1.6, 10),
    new THREE.MeshLambertMaterial({ color: 0x40916c })
  );
  crown2.position.y = 3.1;
  crown2.castShadow = true;
  treeGroup.add(crown2);

  scene.add(treeGroup);

  // 樹幹碰撞箱
  colliders.push({
    minX: x - 0.55,
    maxX: x + 0.55,
    minZ: z - 0.55,
    maxZ: z + 0.55
  });
}

// 放置 8 棵樹在小鎮各處
const treeCoords = [
  [-14, -13], [-3.5, -13], [-14, -3.5], [14, -13],
  [14, -3.5], [-14, 13], [3.5, 13], [14, 13]
];
treeCoords.forEach(([tx, tz]) => createTree(tx, tz));

// ==========================================
// 6. 建立主角（方塊身體、球形頭、圓柱手腳、紅色帽子）
// ==========================================
const player = new THREE.Group();
// 初始位置在十字路口中央偏南，面朝北方（看得到電玩店）
player.position.set(0, 0, 4);
player.rotation.y = Math.PI; // 面朝 -Z（北方）

// 身體（方塊）
const bodyMesh = new THREE.Mesh(
  new THREE.BoxGeometry(0.65, 0.85, 0.4),
  new THREE.MeshLambertMaterial({ color: 0x3a86ff })
);
bodyMesh.position.y = 1.05;
bodyMesh.castShadow = true;
player.add(bodyMesh);

// 頭部（球形）
const headMesh = new THREE.Mesh(
  new THREE.SphereGeometry(0.34, 16, 16),
  new THREE.MeshLambertMaterial({ color: 0xffddb3 })
);
headMesh.position.y = 1.82;
headMesh.castShadow = true;
player.add(headMesh);

// 紅色帽子（帽冠 + 帽簷）
const hatCrown = new THREE.Mesh(
  new THREE.CylinderGeometry(0.28, 0.34, 0.25, 16),
  new THREE.MeshLambertMaterial({ color: 0xe63946 })
);
hatCrown.position.y = 2.12;
player.add(hatCrown);

const hatBrim = new THREE.Mesh(
  new THREE.CylinderGeometry(0.45, 0.45, 0.05, 16),
  new THREE.MeshLambertMaterial({ color: 0xd62828 })
);
hatBrim.position.y = 2.02;
player.add(hatBrim);

// 建立四肢（旋轉中心設在肩膀與髖關節）
function createLimb(x, y, height, radius, color) {
  const pivot = new THREE.Group();
  pivot.position.set(x, y, 0);
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 10),
    new THREE.MeshLambertMaterial({ color })
  );
  mesh.position.y = -height / 2;
  mesh.castShadow = true;
  pivot.add(mesh);
  return pivot;
}

const leftArm = createLimb(-0.45, 1.42, 0.65, 0.11, 0xffddb3);
const rightArm = createLimb(0.45, 1.42, 0.65, 0.11, 0xffddb3);
const leftLeg = createLimb(-0.18, 0.65, 0.65, 0.13, 0x1d3557);
const rightLeg = createLimb(0.18, 0.65, 0.65, 0.13, 0x1d3557);

player.add(leftArm, rightArm, leftLeg, rightLeg);
scene.add(player);

// ==========================================
// 7. 鍵盤與手機觸控輸入控制（使用 e.code 避免中文輸入法干擾）
// ==========================================
const keysDown = new Set();

// 狀態機：'ROAMING'（自由探索）、'ENTERING'（開門進店）、'IN_GAME'（遊玩 p5.js）、'EXITING'（過關跑出）
let gameState = 'ROAMING';
let animTimer = 0;
let walkCycle = 0;

// 鍵盤按下事件（同時監聽 window 與 document）
function handleKeyDown(e) {
  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
    e.preventDefault(); // 防止方向鍵捲動網頁
  }
  keysDown.add(code);

  if (code === 'KeyE') {
    tryEnterArcade();
  }
}

function handleKeyUp(e) {
  keysDown.delete(e.code);
}

window.addEventListener('keydown', handleKeyDown, { passive: false });
window.addEventListener('keyup', handleKeyUp);
window.addEventListener('blur', () => keysDown.clear()); // 切換視窗時清空按鍵狀態

// 綁定手機虛擬按鈕（對應到相同的 keysDown 集合）
function bindTouchButton(btnId, keyCode) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const press = (e) => {
    e.preventDefault();
    keysDown.add(keyCode);
  };
  const release = (e) => {
    e.preventDefault();
    keysDown.delete(keyCode);
  };
  btn.addEventListener('touchstart', press, { passive: false });
  btn.addEventListener('touchend', release, { passive: false });
  btn.addEventListener('touchcancel', release, { passive: false });
  btn.addEventListener('mousedown', press);
  btn.addEventListener('mouseup', release);
  btn.addEventListener('mouseleave', release);
}

bindTouchButton('btn-up', 'ArrowUp');
bindTouchButton('btn-down', 'ArrowDown');
bindTouchButton('btn-left', 'ArrowLeft');
bindTouchButton('btn-right', 'ArrowRight');

const btnAction = document.getElementById('btn-action');
if (btnAction) {
  btnAction.addEventListener('touchstart', (e) => {
    e.preventDefault();
    tryEnterArcade();
  }, { passive: false });
  btnAction.addEventListener('click', () => tryEnterArcade());
}

// ==========================================
// 8. 互動邏輯：進入電玩店與接收 p5.js 遊戲過關訊息
// ==========================================
const promptBox = document.getElementById('prompt-box');
const gameOverlay = document.getElementById('game-overlay');
const gameFrame = document.getElementById('game-frame');
const scoreBanner = document.getElementById('score-banner');
const finalScoreSpan = document.getElementById('final-score');

// 檢查主角是否靠近電玩店門口（2.2 公尺內）
function isNearArcadeDoor() {
  return player.position.distanceTo(arcadeDoorWorldPos) <= 2.2;
}

// 觸發開門進店動畫
function tryEnterArcade() {
  if (gameState !== 'ROAMING') return;
  if (!isNearArcadeDoor()) return;

  keysDown.clear();
  gameState = 'ENTERING';
  animTimer = 0;
  promptBox.classList.add('hidden');
  player.rotation.y = Math.PI; // 面向電玩店門內（-Z 方向）
}

// 監聽來自 game/index.html 的 postMessage 過關通知
window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data) return;

  const isFinished =
    data === 'GAME_COMPLETE' ||
    data === 'gameComplete' ||
    data.type === 'GAME_COMPLETE' ||
    data.type === 'gameComplete' ||
    data.status === 'completed' ||
    data.done === true;

  if (isFinished && gameState === 'IN_GAME') {
    const score = data.score ?? data.points ?? 100;
    exitArcadeWithScore(score);
  }
});

// 從 p5.js 遊戲回到 3D 小鎮並播放主角跑出來的動畫
function exitArcadeWithScore(score) {
  gameOverlay.classList.add('hidden');
  gameFrame.src = '';

  finalScoreSpan.textContent = score;
  scoreBanner.classList.remove('hidden');

  player.position.set(arcadePos.x, 0, arcadePos.z + arcadeSize.d / 2 - 0.3);
  player.rotation.y = 0;
  doorPivot.rotation.y = -Math.PI * 0.55;

  gameState = 'EXITING';
  animTimer = 0;
  renderer.domElement.focus();
}

// ==========================================
// 9. 碰撞偵測與更新迴圈
// ==========================================
function checkCollision(nextX, nextZ) {
  if (Math.abs(nextX) > HALF_TOWN || Math.abs(nextZ) > HALF_TOWN) {
    return true;
  }
  for (const box of colliders) {
    if (
      nextX > box.minX &&
      nextX < box.maxX &&
      nextZ > box.minZ &&
      nextZ < box.maxZ
    ) {
      return true;
    }
  }
  return false;
}

// 更新四肢擺動動畫
function updateLimbSwing(isMoving, speedMultiplier = 1) {
  if (isMoving) {
    walkCycle += 0.16 * speedMultiplier;
    const angle = Math.sin(walkCycle) * 0.65;
    leftLeg.rotation.x = angle;
    rightLeg.rotation.x = -angle;
    leftArm.rotation.x = -angle * 0.8;
    rightArm.rotation.x = angle * 0.8;
  } else {
    leftLeg.rotation.x *= 0.8;
    rightLeg.rotation.x *= 0.8;
    leftArm.rotation.x *= 0.8;
    rightArm.rotation.x *= 0.8;
  }
}

// 更新第三人稱跟隨相機（位於主角後上方）
function updateCamera() {
  const offset = new THREE.Vector3(0, 3.6, -5.5);
  offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotation.y);
  const targetCamPos = player.position.clone().add(offset);

  camera.position.lerp(targetCamPos, 0.12);
  const lookTarget = player.position.clone().add(new THREE.Vector3(0, 1.4, 0));
  camera.lookAt(lookTarget);
}

// 主動畫迴圈
function animate() {
  requestAnimationFrame(animate);

  if (gameState === 'ROAMING') {
    const moveSpeed = 0.12;
    const turnSpeed = 0.05;
    let isMoving = false;

    const isUp = keysDown.has('ArrowUp') || keysDown.has('KeyW');
    const isDown = keysDown.has('ArrowDown') || keysDown.has('KeyS');
    const isLeft = keysDown.has('ArrowLeft') || keysDown.has('KeyA');
    const isRight = keysDown.has('ArrowRight') || keysDown.has('KeyD');

    // 左右轉向
    if (isLeft) player.rotation.y += turnSpeed;
    if (isRight) player.rotation.y -= turnSpeed;

    // 前進與後退
    let moveStep = 0;
    if (isUp) moveStep += moveSpeed;
    if (isDown) moveStep -= moveSpeed * 0.7;

    if (moveStep !== 0) {
      const nextX = player.position.x + Math.sin(player.rotation.y) * moveStep;
      const nextZ = player.position.z + Math.cos(player.rotation.y) * moveStep;

      if (!checkCollision(nextX, player.position.z)) {
        player.position.x = nextX;
      }
      if (!checkCollision(player.position.x, nextZ)) {
        player.position.z = nextZ;
      }
      isMoving = true;
    }

    updateLimbSwing(isMoving);

    // 靠近電玩店門口 2 公尺內顯示開門提示
    if (isNearArcadeDoor()) {
      promptBox.classList.remove('hidden');
    } else {
      promptBox.classList.add('hidden');
    }

  } else if (gameState === 'ENTERING') {
    animTimer += 0.016;
    if (animTimer < 0.6) {
      const progress = animTimer / 0.6;
      doorPivot.rotation.y = -Math.PI * 0.55 * progress;
      updateLimbSwing(false);
    } else if (animTimer < 1.3) {
      player.position.z -= 0.06;
      updateLimbSwing(true, 1.1);
    } else {
      gameState = 'IN_GAME';
      doorPivot.rotation.y = 0;
      gameFrame.src = 'game/index.html';
      gameOverlay.classList.remove('hidden');
    }

  } else if (gameState === 'EXITING') {
    animTimer += 0.016;
    if (animTimer < 0.9) {
      player.position.z += 0.08;
      updateLimbSwing(true, 1.5);
    } else if (animTimer < 1.4) {
      const closeProgress = 1 - (animTimer - 0.9) / 0.5;
      doorPivot.rotation.y = -Math.PI * 0.55 * Math.max(0, closeProgress);
      updateLimbSwing(false);
    } else {
      doorPivot.rotation.y = 0;
      gameState = 'ROAMING';
    }
  }

  updateCamera();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();