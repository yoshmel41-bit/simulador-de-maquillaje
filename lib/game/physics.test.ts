import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  clampToMallBounds,
  computeCameraRelativeMove,
  computeJoystickVector,
  isWithinInteractReach,
  resolveCircleAABBCollisions,
} from './physics';

test('resolveCircleAABBCollisions pushes player out while preserving tangential slide', () => {
  const colliders = [{ minX: -12, maxX: -11, minZ: -45, maxZ: 45 }];
  const pos = resolveCircleAABBCollisions(-10.8, 4.0, 0.45, colliders);
  assert.ok(pos.x >= -10.55 - 1e-6);
  assert.equal(pos.z, 4.0);
});

test('resolveCircleAABBCollisions handles THREE.Box3 store facade walls while keeping central doorway open', () => {
  const leftFacade = new THREE.Box3(
    new THREE.Vector3(10.85, 0, -8),
    new THREE.Vector3(11.35, 4.6, -1.6),
  );
  const rightFacade = new THREE.Box3(
    new THREE.Vector3(10.85, 0, 1.6),
    new THREE.Vector3(11.35, 4.6, 8),
  );

  // Blocked at z = -4 (solid facade window)
  const blocked = resolveCircleAABBCollisions(10.7, -4, 0.45, [leftFacade, rightFacade]);
  assert.ok(blocked.x <= 10.4 + 1e-6);

  // Free passage through central doorway at z = 0
  const doorway = resolveCircleAABBCollisions(11.1, 0, 0.45, [leftFacade, rightFacade]);
  assert.equal(doorway.x, 11.1);
  assert.equal(doorway.z, 0);
});

test('clampToMallBounds allows walking into 16x14m reserved Makeup Store bay but prevents falling into void', () => {
  const insideBay = clampToMallBounds(18, 0, 0.45);
  assert.equal(insideBay.x, 18);
  assert.equal(insideBay.z, 0);

  const clampedBack = clampToMallBounds(28, 0, 0.45);
  assert.ok(clampedBack.x <= 24.55 + 1e-6);

  const corridorWall = clampToMallBounds(14, 12, 0.45);
  assert.ok(corridorWall.x <= 10.55 + 1e-6);
});

test('computeCameraRelativeMove maps forward input along camera yaw', () => {
  const forward = computeCameraRelativeMove(0, 1, 0);
  assert.ok(Math.abs(forward.x) < 1e-6);
  assert.ok(Math.abs(forward.z + 1) < 1e-6);

  const rightFacing = computeCameraRelativeMove(0, 1, -Math.PI / 2);
  assert.ok(Math.abs(rightFacing.x - 1) < 1e-6);
  assert.ok(Math.abs(rightFacing.z) < 1e-6);
});

test('computeJoystickVector applies deadzone and clamps knob within maxRadius', () => {
  const dead = computeJoystickVector(3, 0, 50, 0.15);
  assert.equal(dead.inputX, 0);
  assert.equal(dead.inputZ, 0);

  const fullUp = computeJoystickVector(0, -120, 50, 0.12);
  assert.equal(fullUp.knobY, -50);
  assert.ok(Math.abs(fullUp.inputZ - 1) < 1e-6);
});

test('isWithinInteractReach enforces 4m maximum interaction distance', () => {
  assert.equal(
    isWithinInteractReach({ x: 0, y: 1, z: 0 }, { x: 3.5, y: 1, z: 0 }, 4.0),
    true,
  );
  assert.equal(
    isWithinInteractReach({ x: 0, y: 1, z: 0 }, { x: 4.5, y: 1, z: 0 }, 4.0),
    false,
  );
});
