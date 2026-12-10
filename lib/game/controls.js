import * as THREE from 'three';

const _raycasterCenter = new THREE.Vector2(0, 0);
const _playerChest = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _objWorldPos = new THREE.Vector3();
const _toObj = new THREE.Vector3();
const _camForwardXZ = new THREE.Vector3();

/**
 * Crea la textura del rostro sonriente estilo Roblox en Canvas 2D.
 */
function createSmilingFaceTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Tono piel amarillo cálido estilo Roblox
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, size, size);

  // Ojos ovalados expresivos con brillo
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.ellipse(88, 108, 13, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(168, 108, 13, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(92, 101, 4.5, 0, Math.PI * 2);
  ctx.arc(172, 101, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Sonrisa clásica amigable
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 126, 46, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crea la etiqueta flotante con el nombre "Josh".
 */
function createNameTagSprite(name = 'Josh') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.beginPath();
  ctx.roundRect(24, 14, 208, 52, 16);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = '800 32px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(name, 128, 41);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: true,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.35, 0.42, 1);
  return sprite;
}

/**
 * Construye un avatar articulado R6 estilo Roblox con pivotes en caderas y hombros.
 */
function buildRobloxAvatar() {
  const root = new THREE.Group();
  root.name = 'PlayerAvatar_Josh';

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.65,
    metalness: 0.02,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.58,
    metalness: 0.08,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.75,
  });
  const denimMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.78,
    metalness: 0.02,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.55,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.45,
    metalness: 0.1,
  });

  // Sombra de contacto en el suelo bajo el avatar
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 64;
  shadowCanvas.height = 64;
  const sCtx = shadowCanvas.getContext('2d');
  const radGrad = sCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  radGrad.addColorStop(0, 'rgba(0,0,0,0.42)');
  radGrad.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = radGrad;
  sCtx.fillRect(0, 0, 64, 64);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);

  const contactShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.58, 16),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.015;
  root.add(contactShadow);

  // Pivote visual del cuerpo para inclinar/animar suavemente
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  // Piernas azul mezclilla (pivote en la cadera y = 0.78)
  function createLeg(xOffset) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(xOffset, 0.78, 0);

    const legMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.66, 0.38),
      denimMat,
    );
    legMesh.position.y = -0.33;
    legMesh.castShadow = true;
    hipPivot.add(legMesh);

    const shoe = new THREE.Mesh(
      new THREE.BoxGeometry(0.37, 0.14, 0.42),
      shoeMat,
    );
    shoe.position.set(0, -0.71, 0.02);
    shoe.castShadow = true;
    hipPivot.add(shoe);

    return hipPivot;
  }

  const leftLeg = createLeg(-0.2);
  const rightLeg = createLeg(0.2);
  bodyRoot.add(leftLeg, rightLeg);

  // Torso con chaqueta negra y detalle interior blanco
  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.78, 0.44),
    jacketMat,
  );
  torso.position.set(0, 1.17, 0);
  torso.castShadow = true;
  bodyRoot.add(torso);

  const innerShirt = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.56, 0.04),
    shirtMat,
  );
  innerShirt.position.set(0, 1.24, 0.215);
  bodyRoot.add(innerShirt);

  // Brazos articulados (pivote en los hombros y = 1.48)
  function createArm(xOffset) {
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(xOffset, 1.48, 0);

    const sleeve = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.56, 0.36),
      jacketMat,
    );
    sleeve.position.y = -0.24;
    sleeve.castShadow = true;
    shoulderPivot.add(sleeve);

    const hand = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, 0.2, 0.32),
      skinMat,
    );
    hand.position.y = -0.6;
    hand.castShadow = true;
    shoulderPivot.add(hand);

    return shoulderPivot;
  }

  const leftArm = createArm(-0.58);
  const rightArm = createArm(0.58);
  bodyRoot.add(leftArm, rightArm);

  // Cabeza amarilla estilo Roblox con rostro sonriente en la cara frontal (+Z)
  const faceMat = new THREE.MeshStandardMaterial({
    map: createSmilingFaceTexture(),
    roughness: 0.6,
    metalness: 0.02,
  });

  // Orden de caras BoxGeometry: +X, -X, +Y, -Y, +Z (frente), -Z
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.54, 0.54),
    [skinMat, skinMat, skinMat, skinMat, faceMat, skinMat],
  );
  head.position.set(0, 1.86, 0);
  head.castShadow = true;
  bodyRoot.add(head);

  // Gorra negra
  const capCrown = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.2, 0.58),
    capMat,
  );
  capCrown.position.set(0, 2.16, 0);
  capCrown.castShadow = true;
  bodyRoot.add(capCrown);

  const capBrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.06, 0.28),
    capMat,
  );
  capBrim.position.set(0, 2.09, 0.38);
  capBrim.castShadow = true;
  bodyRoot.add(capBrim);

  // Etiqueta flotante con el nombre "Josh"
  const nameTag = createNameTagSprite('Josh');
  nameTag.position.set(0, 2.68, 0);
  root.add(nameTag);

  return {
    root,
    bodyRoot,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    nameTag,
  };
}

/**
 * Resuelve colisiones círculo vs AABB / THREE.Box3 en el plano XZ permitiendo deslizamiento suave.
 */
function resolveCollisions(x, z, radius, colliders, playerY = 0) {
  let outX = x;
  let outZ = z;
  const playerMinY = playerY + 0.12;
  const playerMaxY = playerY + 1.85;

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      if (box.isBox3) {
        if (box.max.y <= playerMinY || box.min.y >= playerMaxY) continue;
      }
      const minX = box.isBox3 ? box.min.x : box.minX;
      const maxX = box.isBox3 ? box.max.x : box.maxX;
      const minZ = box.isBox3 ? box.min.z : box.minZ;
      const maxZ = box.isBox3 ? box.max.z : box.maxZ;

      const closestX = Math.max(minX, Math.min(outX, maxX));
      const closestZ = Math.max(minZ, Math.min(outZ, maxZ));

      const dx = outX - closestX;
      const dz = outZ - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          outX += (dx / dist) * overlap;
          outZ += (dz / dist) * overlap;
        } else {
          const penLeft = outX - minX;
          const penRight = maxX - outX;
          const penTop = outZ - minZ;
          const penBottom = maxZ - outZ;
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);

          if (minPen === penLeft) outX = minX - radius;
          else if (minPen === penRight) outX = maxX + radius;
          else if (minPen === penTop) outZ = minZ - radius;
          else outZ = maxZ + radius;
        }
      }
    }
  }

  return { x: outX, z: outZ };
}

/**
 * Límite de seguridad secundario que respeta las ampliaciones dinámicas de la tienda y el 2º piso.
 */
function clampToWalkableMall(x, z, radius, storeBounds = null, playerY = 0) {
  const storeMaxX = storeBounds?.maxX ?? 25;
  const storeMinZ = storeBounds?.minZ ?? -8;
  const storeMaxZ = storeBounds?.maxZ ?? 8;

  if (playerY >= 2.2 && storeBounds?.hasSecondFloor && storeBounds?.floor2) {
    const f2 = storeBounds.floor2;
    return {
      x: Math.max(f2.minX + radius, Math.min(f2.maxX - radius, x)),
      z: Math.max(f2.minZ + radius, Math.min(f2.maxZ - radius, z)),
    };
  }

  let outX = Math.max(-11 + radius, x);
  let outZ = Math.max(-45 + radius, Math.min(45 - radius, z));

  const insideStore = outX > 11.2 - radius;
  const inStorePortalZ = outZ >= -8 + radius && outZ <= 8 - radius;
  const maxXAllowed = insideStore || inStorePortalZ ? storeMaxX - radius : 11 - radius;
  if (outX > maxXAllowed) outX = maxXAllowed;
  if (outX > 11.2 - radius) {
    outZ = Math.max(storeMinZ + radius, Math.min(storeMaxZ - radius, outZ));
  }

  return { x: outX, z: outZ };
}

/**
 * Controlador híbrido (PC + Móvil) del jugador, cámara 3ª/1ª persona y raycaster central.
 */
export class PlayerController {
  /**
   * @param {THREE.PerspectiveCamera} camera
   * @param {THREE.Scene} scene
   * @param {HTMLElement} domElement
   * @param {Array} colliders
   * @param {THREE.Object3D[]} interactiveObjects
   */
  constructor(camera, scene, domElement, colliders = [], interactiveObjects = []) {
    this.camera = camera;
    this.scene = scene;
    this.domElement = domElement;
    this.colliders = colliders;
    this.interactiveObjects = interactiveObjects;

    // Parámetros configurables
    this.moveSpeed = 6.2;
    this.playerRadius = 0.45;
    this.cameraDistance = 5.8;
    this.eyeHeight = 1.66;
    this.isFirstPerson = false;

    // Orientación de cámara (muestra pasillo completo, locales vecinos y hueco de tienda)
    this.yaw = -0.32;
    this.pitch = 0.22;
    this.avatarYaw = this.yaw + Math.PI;
    this.walkPhase = 0;

    // Avatar
    this.avatar = buildRobloxAvatar();
    this.position = this.avatar.root.position;
    this.carrySlot = new THREE.Group();
    this.carrySlot.position.set(0, 1.0, 0.56);
    this.avatar.bodyRoot.add(this.carrySlot);

    // Ranura de carga en 1ª persona (abajo a la derecha en la cámara)
    this.fpCarrySlot = new THREE.Group();
    this.fpCarrySlot.position.set(0.36, -0.32, -0.62);
    this.fpCarrySlot.rotation.set(0.08, -0.35, 0);
    this.fpCarrySlot.scale.setScalar(0.58);
    this.camera.add(this.fpCarrySlot);
    if (this.camera.parent !== this.scene) {
      this.scene.add(this.camera);
    }

    this.carriedObject = null;
    this.isCarrying = false;
    this.externalCameraActive = false;
    this.storeRef = null;
    this.scene.add(this.avatar.root);

    // Raycaster central (alcance 4m desde el jugador)
    this.raycaster = new THREE.Raycaster();
    this.clickRaycaster = new THREE.Raycaster();
    this.currentInteractTarget = null;
    this._interactHoldActive = false;
    this._unstockHoldActive = false;
    this._holdRepeatAccum = 0;
    this._mouseDownPos = null;

    // Entradas teclado, ratón y táctiles
    this.keys = new Set();
    this.isMouseDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;

    this.joystickInput = { x: 0, z: 0 };
    this.joystickPointerId = null;
    this.lookPointerId = null;
    this.lastTouchLookX = 0;
    this.lastTouchLookY = 0;

    // Elementos DOM de UI
    this.joystickZone = document.getElementById('joystick-zone');
    this.joystickKnob = document.getElementById('joystick-knob');
    this.btnInteract = document.getElementById('btn-interact');
    this.btnBoxOpen = document.getElementById('btn-box-open');
    this.btnUnstock = document.getElementById('btn-unstock');
    this.btnCameraToggle = document.getElementById('btn-camera-toggle');
    this.cameraLabel = document.getElementById('camera-mode-label');
    this.crosshair = document.getElementById('crosshair');

    // Cámara inicial suavizada
    this.currentCamPos = new THREE.Vector3();
    this.initializedCam = false;

    this._bindEvents();
    this._syncCameraUI();
  }

  setPosition(x, y, z) {
    this.position.set(x, y, z);
    this.initializedCam = false;
  }

  setExternalCameraActive(active) {
    this.externalCameraActive = Boolean(active);
    if (!this.externalCameraActive) {
      this.initializedCam = false;
    }
  }

  toggleCameraMode() {
    this.isFirstPerson = !this.isFirstPerson;
    this.avatar.root.visible = !this.isFirstPerson;
    this._attachCarriedToActiveSlot();
    this._syncCameraUI();
  }

  _syncCameraUI() {
    if (this.cameraLabel) {
      this.cameraLabel.textContent = this.isFirstPerson ? '1ª Persona' : '3ª Persona';
    }
    document.body.dataset.cameraMode = this.isFirstPerson ? 'first' : 'third';
  }

  _attachCarriedToActiveSlot() {
    if (!this.carriedObject) return;
    const obj = this.carriedObject;
    if (obj.parent) {
      obj.parent.remove(obj);
    }
    obj.visible = true;
    obj.rotation.set(0, 0, 0);
    if (this.isFirstPerson) {
      obj.position.set(0, -0.18, 0);
      this.fpCarrySlot.add(obj);
    } else {
      obj.position.set(0, -0.22, 0);
      this.carrySlot.add(obj);
    }
  }

  setCarriedObject(obj) {
    this.clearCarriedObject();
    if (!obj) return;
    this.carriedObject = obj;
    this.isCarrying = true;
    this._attachCarriedToActiveSlot();
    if (this.currentInteractTarget === obj) {
      this.currentInteractTarget = null;
      this.btnInteract?.classList.remove('is-ready');
      this.crosshair?.classList.remove('target-active');
      document.body.dataset.interactReady = 'false';
    }
  }

  clearCarriedObject() {
    while (this.carrySlot.children.length > 0) {
      this.carrySlot.remove(this.carrySlot.children[0]);
    }
    while (this.fpCarrySlot.children.length > 0) {
      this.fpCarrySlot.remove(this.fpCarrySlot.children[0]);
    }
    this.carriedObject = null;
    this.isCarrying = false;
  }

  _dispatchObjectEvent(eventName, target) {
    window.dispatchEvent(
      new CustomEvent(eventName, {
        detail: target
          ? {
              object: target,
              id: target.userData?.id || target.name || 'object',
              type: target.userData?.type || '',
              label: target.userData?.label || 'Objeto interactivo',
              userData: target.userData || {},
            }
          : {},
      }),
    );
  }

  triggerInteract() {
    if (!this.currentInteractTarget) return;
    this._dispatchObjectEvent('game:interact', this.currentInteractTarget);
  }

  triggerBoxOpen() {
    const target = this.currentInteractTarget;
    this._dispatchObjectEvent('game:box-open', target);
  }

  triggerUnstock() {
    const target = this.currentInteractTarget;
    this._dispatchObjectEvent('game:unstock', target);
  }

  _tryClickShelfPriceTag(clientX, clientY) {
    if (this.isCarrying || this.interactiveObjects.length === 0) return;
    const rect = this.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -(((clientY - rect.top) / rect.height) * 2 - 1),
    );
    this.clickRaycaster.setFromCamera(ndc, this.camera);
    this.clickRaycaster.far = this.isFirstPerson ? 5.2 : this.cameraDistance + 5.2;
    const hits = this.clickRaycaster.intersectObjects(this.interactiveObjects, true);
    for (let i = 0; i < hits.length; i++) {
      let vis = true;
      let cur = hits[i].object;
      while (cur) {
        if (!cur.visible) {
          vis = false;
          break;
        }
        cur = cur.parent;
      }
      if (!vis) continue;
      const root = hits[i].object.userData.interactiveRoot || hits[i].object;
      if (root?.userData?.type === 'shelf_price' && _playerChest.distanceTo(hits[i].point) <= 5.2) {
        this._dispatchObjectEvent('game:interact', root);
        return;
      }
    }
  }

  _bindEvents() {
    this._onKeyDown = (e) => {
      if (document.body.dataset.modalOpen === 'true') {
        return;
      }
      if (e.code === 'KeyV' && !e.repeat) {
        this.toggleCameraMode();
        return;
      }
      if (e.code === 'KeyE') {
        if (!e.repeat) {
          this._interactHoldActive = true;
          this._holdRepeatAccum = 0;
          this.triggerInteract();
        }
        return;
      }
      if (e.code === 'KeyF' && !e.repeat) {
        this.triggerBoxOpen();
        return;
      }
      if (e.code === 'KeyQ') {
        if (!e.repeat) {
          this._unstockHoldActive = true;
          this._holdRepeatAccum = 0;
          this.triggerUnstock();
        }
        return;
      }
      this.keys.add(e.code);
    };

    this._onKeyUp = (e) => {
      if (e.code === 'KeyE') {
        this._interactHoldActive = false;
      }
      if (e.code === 'KeyQ') {
        this._unstockHoldActive = false;
      }
      this.keys.delete(e.code);
    };

    this._onWindowBlur = () => {
      this.keys.clear();
      this._interactHoldActive = false;
      this._unstockHoldActive = false;
      this.isMouseDragging = false;
      this._mouseDownPos = null;
      this._resetJoystick();
      this.lookPointerId = null;
    };

    // Ratón en PC (arrastrar o PointerLock opcional con doble clic)
    this._onMouseDown = (e) => {
      if (e.button !== 0 && e.button !== 2) return;
      this.isMouseDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this._mouseDownPos = e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
    };

    this._onMouseMove = (e) => {
      if (document.pointerLockElement === this.domElement) {
        this._applyLookDelta(e.movementX, e.movementY, 0.0024);
        return;
      }
      if (!this.isMouseDragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      this._applyLookDelta(dx, dy, 0.0045);
    };

    this._onMouseUp = (e) => {
      if (
        e.button === 0 &&
        this._mouseDownPos &&
        document.body.dataset.modalOpen !== 'true' &&
        document.body.dataset.placementActive !== 'true'
      ) {
        const distMoved = Math.hypot(e.clientX - this._mouseDownPos.x, e.clientY - this._mouseDownPos.y);
        if (distMoved < 6) {
          this._tryClickShelfPriceTag(e.clientX, e.clientY);
        }
      }
      this.isMouseDragging = false;
      this._mouseDownPos = null;
    };

    this._onContextMenu = (e) => {
      e.preventDefault();
    };

    // Deslizamiento táctil en la mitad derecha de la pantalla
    this._onTouchPointerDown = (e) => {
      if (e.pointerType !== 'touch') return;
      if (e.clientX >= window.innerWidth * 0.45 && this.lookPointerId === null) {
        this.lookPointerId = e.pointerId;
        this.lastTouchLookX = e.clientX;
        this.lastTouchLookY = e.clientY;
      }
    };

    this._onTouchPointerMove = (e) => {
      if (e.pointerType !== 'touch' || e.pointerId !== this.lookPointerId) return;
      const dx = e.clientX - this.lastTouchLookX;
      const dy = e.clientY - this.lastTouchLookY;
      this.lastTouchLookX = e.clientX;
      this.lastTouchLookY = e.clientY;
      this._applyLookDelta(dx, dy, 0.0055);
    };

    this._onTouchPointerEnd = (e) => {
      if (e.pointerId === this.lookPointerId) {
        this.lookPointerId = null;
      }
    };

    // Joystick virtual táctil / puntero
    this._onJoystickDown = (e) => {
      e.stopPropagation();
      this.joystickPointerId = e.pointerId;
      this.joystickZone?.classList.add('active');
      this.joystickZone?.setPointerCapture?.(e.pointerId);
      this._updateJoystickFromPointer(e.clientX, e.clientY);
    };

    this._onJoystickMove = (e) => {
      if (e.pointerId !== this.joystickPointerId) return;
      this._updateJoystickFromPointer(e.clientX, e.clientY);
    };

    this._onJoystickUp = (e) => {
      if (e.pointerId !== this.joystickPointerId) return;
      this._resetJoystick();
    };

    this._onInteractDown = (e) => {
      e.stopPropagation();
      this._interactHoldActive = true;
      this._holdRepeatAccum = 0;
    };

    this._onInteractEnd = () => {
      this._interactHoldActive = false;
    };

    this._onInteractClick = (e) => {
      e.stopPropagation();
      this.triggerInteract();
      this.btnInteract?.blur();
    };

    this._onBoxOpenClick = (e) => {
      e.stopPropagation();
      this.triggerBoxOpen();
      this.btnBoxOpen?.blur();
    };

    this._onUnstockDown = (e) => {
      e.stopPropagation();
      this._unstockHoldActive = true;
      this._holdRepeatAccum = 0;
    };

    this._onUnstockEnd = () => {
      this._unstockHoldActive = false;
    };

    this._onUnstockClick = (e) => {
      e.stopPropagation();
      this.triggerUnstock();
      this.btnUnstock?.blur();
    };

    this._onCameraToggleClick = (e) => {
      e.stopPropagation();
      this.toggleCameraMode();
      this.btnCameraToggle?.blur();
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onWindowBlur);

    this.domElement.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);
    this.domElement.addEventListener('contextmenu', this._onContextMenu);

    this.domElement.addEventListener('pointerdown', this._onTouchPointerDown);
    window.addEventListener('pointermove', this._onTouchPointerMove);
    window.addEventListener('pointerup', this._onTouchPointerEnd);
    window.addEventListener('pointercancel', this._onTouchPointerEnd);

    if (this.joystickZone) {
      this.joystickZone.addEventListener('pointerdown', this._onJoystickDown);
      window.addEventListener('pointermove', this._onJoystickMove);
      window.addEventListener('pointerup', this._onJoystickUp);
      window.addEventListener('pointercancel', this._onJoystickUp);
    }

    if (this.btnInteract) {
      this.btnInteract.addEventListener('pointerdown', this._onInteractDown);
      window.addEventListener('pointerup', this._onInteractEnd);
      window.addEventListener('pointercancel', this._onInteractEnd);
      this.btnInteract.addEventListener('click', this._onInteractClick);
    }
    if (this.btnBoxOpen) {
      this.btnBoxOpen.addEventListener('click', this._onBoxOpenClick);
    }
    if (this.btnUnstock) {
      this.btnUnstock.addEventListener('pointerdown', this._onUnstockDown);
      window.addEventListener('pointerup', this._onUnstockEnd);
      window.addEventListener('pointercancel', this._onUnstockEnd);
      this.btnUnstock.addEventListener('click', this._onUnstockClick);
    }
    if (this.btnCameraToggle) {
      this.btnCameraToggle.addEventListener('click', this._onCameraToggleClick);
    }
  }

  _applyLookDelta(dx, dy, sensitivity) {
    this.yaw -= dx * sensitivity;
    const minPitch = this.isFirstPerson ? -1.15 : -0.15;
    const maxPitch = this.isFirstPerson ? 1.15 : 0.95;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy * sensitivity, minPitch, maxPitch);
  }

  _updateJoystickFromPointer(clientX, clientY) {
    if (!this.joystickZone) return;
    const rect = this.joystickZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);

    if (dist < 1e-4) {
      this.joystickInput.x = 0;
      this.joystickInput.z = 0;
      if (this.joystickKnob) this.joystickKnob.style.transform = 'translate3d(0px, 0px, 0)';
      return;
    }

    const clampedDist = Math.min(dist, maxRadius);
    const knobX = (dx / dist) * clampedDist;
    const knobY = (dy / dist) * clampedDist;

    if (this.joystickKnob) {
      this.joystickKnob.style.transform = `translate3d(${knobX.toFixed(1)}px, ${knobY.toFixed(1)}px, 0)`;
    }

    const normMag = clampedDist / maxRadius;
    const deadzone = 0.12;
    if (normMag < deadzone) {
      this.joystickInput.x = 0;
      this.joystickInput.z = 0;
      return;
    }

    const rescaled = (normMag - deadzone) / (1 - deadzone);
    this.joystickInput.x = (dx / dist) * rescaled;
    this.joystickInput.z = -(dy / dist) * rescaled;
  }

  _resetJoystick() {
    this.joystickPointerId = null;
    this.joystickInput.x = 0;
    this.joystickInput.z = 0;
    this.joystickZone?.classList.remove('active');
    if (this.joystickKnob) {
      this.joystickKnob.style.transform = 'translate3d(0px, 0px, 0)';
    }
  }

  update(delta) {
    const dt = Math.min(delta, 0.16);

    // 1. Calcular vector de entrada combinado (WASD / Flechas + Joystick)
    const modalOpen = document.body.dataset.modalOpen === 'true';
    let inputX = modalOpen ? 0 : this.joystickInput.x;
    let inputZ = modalOpen ? 0 : this.joystickInput.z;

    if (!modalOpen) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inputZ += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inputZ -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inputX += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inputX -= 1;
    }

    const mag = Math.hypot(inputX, inputZ);
    let isMoving = false;

    if (mag > 0.05) {
      isMoving = true;
      const nx = mag > 1 ? inputX / mag : inputX;
      const nz = mag > 1 ? inputZ / mag : inputZ;

      const forwardX = -Math.sin(this.yaw);
      const forwardZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      const worldMoveX = forwardX * nz + rightX * nx;
      const worldMoveZ = forwardZ * nz + rightZ * nx;

      const storeBounds = this.storeRef?.getStoreBounds?.() || null;
      const subSteps = Math.max(1, Math.ceil(dt / 0.04));
      const subDt = dt / subSteps;
      for (let s = 0; s < subSteps; s++) {
        const nextX = this.position.x + worldMoveX * this.moveSpeed * subDt;
        const nextZ = this.position.z + worldMoveZ * this.moveSpeed * subDt;
        const resolved = resolveCollisions(
          nextX,
          nextZ,
          this.playerRadius,
          this.colliders,
          this.position.y,
        );
        const clamped = clampToWalkableMall(
          resolved.x,
          resolved.z,
          this.playerRadius,
          storeBounds,
          this.position.y,
        );
        this.position.x = clamped.x;
        this.position.z = clamped.z;
        if (this.storeRef?.getFloorHeightAt) {
          const targetY = this.storeRef.getFloorHeightAt(
            this.position.x,
            this.position.z,
            this.position.y,
          );
          const elevSmooth = 1 - Math.exp(-18 * subDt);
          this.position.y = THREE.MathUtils.lerp(this.position.y, targetY, elevSmooth);
          if (Math.abs(this.position.y - targetY) < 0.01) this.position.y = targetY;
        }
      }

      // Rotación suave del avatar en dirección de marcha
      const targetYaw = Math.atan2(worldMoveX, worldMoveZ);
      let diff = targetYaw - this.avatarYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.avatarYaw += diff * (1 - Math.exp(-14 * dt));

      this.walkPhase += dt * 11 * Math.min(mag, 1);
    }

    // 2. Animar extremidades estilo R6
    this.avatar.root.rotation.y = this.avatarYaw;
    if (isMoving) {
      const swing = Math.sin(this.walkPhase) * 0.65;
      this.avatar.leftLeg.rotation.x = swing;
      this.avatar.rightLeg.rotation.x = -swing;
      if (this.isCarrying) {
        this.avatar.leftArm.rotation.x = -1.05;
        this.avatar.rightArm.rotation.x = -1.05;
      } else {
        this.avatar.leftArm.rotation.x = -swing * 0.85;
        this.avatar.rightArm.rotation.x = swing * 0.85;
      }
      this.avatar.bodyRoot.position.y = Math.abs(Math.cos(this.walkPhase)) * 0.055;
    } else {
      const relax = 1 - Math.exp(-12 * dt);
      const targetArmX = this.isCarrying ? -1.05 : 0;
      this.avatar.leftLeg.rotation.x = THREE.MathUtils.lerp(this.avatar.leftLeg.rotation.x, 0, relax);
      this.avatar.rightLeg.rotation.x = THREE.MathUtils.lerp(this.avatar.rightLeg.rotation.x, 0, relax);
      this.avatar.leftArm.rotation.x = THREE.MathUtils.lerp(this.avatar.leftArm.rotation.x, targetArmX, relax);
      this.avatar.rightArm.rotation.x = THREE.MathUtils.lerp(this.avatar.rightArm.rotation.x, targetArmX, relax);
      this.avatar.bodyRoot.position.y = THREE.MathUtils.lerp(this.avatar.bodyRoot.position.y, 0, relax);
    }

    // 3. Posicionar cámara (1ª o 3ª persona)
    if (!this.externalCameraActive) {
      if (this.isFirstPerson) {
        this.camera.position.set(this.position.x, this.position.y + this.eyeHeight, this.position.z);
        const lookX = this.camera.position.x - Math.sin(this.yaw) * Math.cos(this.pitch);
        const lookY = this.camera.position.y - Math.sin(this.pitch);
        const lookZ = this.camera.position.z - Math.cos(this.yaw) * Math.cos(this.pitch);
        this.camera.lookAt(lookX, lookY, lookZ);
      } else {
        const horizDist = this.cameraDistance * Math.cos(this.pitch);
        const vertOffset = this.cameraDistance * Math.sin(this.pitch);

        _lookTarget.set(this.position.x, this.position.y + 1.45, this.position.z);
        _desiredCamPos.set(
          _lookTarget.x + Math.sin(this.yaw) * horizDist,
          Math.max(0.45, _lookTarget.y + vertOffset),
          _lookTarget.z + Math.cos(this.yaw) * horizDist,
        );

        // Evitar que la cámara atraviese los muros o el techo del local (1º o 2º piso)
        const camBounds = this.storeRef?.getStoreBounds?.() || null;
        const maxCamX = (camBounds?.maxX ?? 25.0) - 0.5;
        _desiredCamPos.x = THREE.MathUtils.clamp(_desiredCamPos.x, -10.4, maxCamX);
        _desiredCamPos.z = THREE.MathUtils.clamp(_desiredCamPos.z, -44.2, 44.2);
        if (this.position.x > 10.6 || (_desiredCamPos.x > 10.7 && Math.abs(_desiredCamPos.z) <= (camBounds?.maxZ ?? 8.1) + 0.1)) {
          const maxCamY = this.position.y > 2.0 ? 8.55 : 4.15;
          _desiredCamPos.y = Math.min(_desiredCamPos.y, maxCamY);
        }

        if (!this.initializedCam) {
          this.currentCamPos.copy(_desiredCamPos);
          this.initializedCam = true;
        } else {
          const smooth = 1 - Math.exp(-16 * dt);
          this.currentCamPos.lerp(_desiredCamPos, smooth);
        }

        this.camera.position.copy(this.currentCamPos);
        this.camera.lookAt(_lookTarget);
      }
    }

    // 4. Raycaster central (alcance 4m desde el jugador)
    this._updateInteractRaycaster();

    // 5. Repetición continua al mantener presionado E (surtir) o Q (recoger a caja)
    if (!modalOpen && (this._interactHoldActive || this._unstockHoldActive)) {
      const targetType = this.currentInteractTarget?.userData?.type;
      if (
        this._interactHoldActive &&
        this.isCarrying &&
        targetType === 'shelf' &&
        this.carriedObject?.userData?.isOpen
      ) {
        this._holdRepeatAccum += dt;
        if (this._holdRepeatAccum >= 0.16) {
          this._holdRepeatAccum = 0;
          this.triggerInteract();
        }
      } else if (
        this._unstockHoldActive &&
        (targetType === 'shelf' || targetType === 'shelf_price')
      ) {
        this._holdRepeatAccum += dt;
        if (this._holdRepeatAccum >= 0.18) {
          this._holdRepeatAccum = 0;
          this.triggerUnstock();
        }
      } else {
        this._holdRepeatAccum = 0;
      }
    } else {
      this._holdRepeatAccum = 0;
    }
  }

  _updateInteractRaycaster() {
    this.raycaster.setFromCamera(_raycasterCenter, this.camera);
    this.raycaster.far = this.isFirstPerson ? 4.0 : this.cameraDistance + 4.2;

    let hitTarget = null;
    _playerChest.set(this.position.x, this.position.y + 1.2, this.position.z);

    if (this.interactiveObjects.length > 0) {
      const hits = this.raycaster.intersectObjects(this.interactiveObjects, true);
      if (hits.length > 0) {
        for (let i = 0; i < hits.length; i++) {
          let vis = true;
          let cur = hits[i].object;
          while (cur) {
            if (!cur.visible) {
              vis = false;
              break;
            }
            cur = cur.parent;
          }
          if (!vis) continue;
          const root = hits[i].object.userData.interactiveRoot || hits[i].object;
          if (this.isCarrying && root?.userData?.type === 'shelf_price') continue;
          if (_playerChest.distanceTo(hits[i].point) <= 4.0) {
            hitTarget = root;
            break;
          }
        }
      }

      // Respaldo de proximidad frontal para objetos altos (cartel) o bajos (caja en suelo) en 3ª persona
      if (!hitTarget) {
        _camForwardXZ.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)).normalize();
        let bestScore = Infinity;
        for (let i = 0; i < this.interactiveObjects.length; i++) {
          const obj = this.interactiveObjects[i];
          if (!obj.visible) continue;
          const root = obj.userData.interactiveRoot || obj;
          if (this.isCarrying && root?.userData?.type === 'shelf_price') continue;
          obj.getWorldPosition(_objWorldPos);
          const dx = _objWorldPos.x - _playerChest.x;
          const dz = _objWorldPos.z - _playerChest.z;
          const horizDist = Math.hypot(dx, dz);
          if (horizDist > 3.2 || horizDist < 0.05) continue;
          _toObj.set(dx / horizDist, 0, dz / horizDist);
          const dot = _camForwardXZ.dot(_toObj);
          if (dot >= 0.55) {
            const score = horizDist - dot * 0.6;
            if (score < bestScore) {
              bestScore = score;
              hitTarget = root;
            }
          }
        }
      }
    }

    if (hitTarget !== this.currentInteractTarget) {
      this.currentInteractTarget = hitTarget;
      const isReady = Boolean(hitTarget);
      this.btnInteract?.classList.toggle('is-ready', isReady);
      this.crosshair?.classList.toggle('target-active', isReady);
      document.body.dataset.interactReady = isReady ? 'true' : 'false';
    }

    const targetType = this.currentInteractTarget?.userData?.type;
    const boxReady = this.isCarrying || targetType === 'box';
    const unstockReady = targetType === 'shelf' || targetType === 'shelf_price';
    this.btnBoxOpen?.classList.toggle('is-ready', Boolean(boxReady));
    this.btnUnstock?.classList.toggle('is-ready', Boolean(unstockReady));
  }

  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onWindowBlur);
    this.domElement.removeEventListener('mousedown', this._onMouseDown);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('mouseup', this._onMouseUp);
    this.domElement.removeEventListener('contextmenu', this._onContextMenu);
    this.domElement.removeEventListener('pointerdown', this._onTouchPointerDown);
    window.removeEventListener('pointermove', this._onTouchPointerMove);
    window.removeEventListener('pointerup', this._onTouchPointerEnd);
    window.removeEventListener('pointercancel', this._onTouchPointerEnd);

    if (this.joystickZone) {
      this.joystickZone.removeEventListener('pointerdown', this._onJoystickDown);
      window.removeEventListener('pointermove', this._onJoystickMove);
      window.removeEventListener('pointerup', this._onJoystickUp);
      window.removeEventListener('pointercancel', this._onJoystickUp);
    }

    if (this.btnInteract) {
      this.btnInteract.removeEventListener('pointerdown', this._onInteractDown);
      window.removeEventListener('pointerup', this._onInteractEnd);
      window.removeEventListener('pointercancel', this._onInteractEnd);
      this.btnInteract.removeEventListener('click', this._onInteractClick);
    }
    this.btnBoxOpen?.removeEventListener('click', this._onBoxOpenClick);
    if (this.btnUnstock) {
      this.btnUnstock.removeEventListener('pointerdown', this._onUnstockDown);
      window.removeEventListener('pointerup', this._onUnstockEnd);
      window.removeEventListener('pointercancel', this._onUnstockEnd);
      this.btnUnstock.removeEventListener('click', this._onUnstockClick);
    }
    this.btnCameraToggle?.removeEventListener('click', this._onCameraToggleClick);
  }
}
