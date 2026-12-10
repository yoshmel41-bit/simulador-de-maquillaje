export interface AABBCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label?: string;
}

export interface Box3LikeCollider {
  isBox3?: boolean;
  min: { x: number; y?: number; z: number };
  max: { x: number; y?: number; z: number };
}

export type AnyCollider = AABBCollider | Box3LikeCollider;

export interface Point2D {
  x: number;
  z: number;
}

export interface Point3D {
  x: number;
  y: number;
  z: number;
}

function extractBounds(box: AnyCollider): AABBCollider {
  if ('min' in box && 'max' in box) {
    return {
      minX: box.min.x,
      maxX: box.max.x,
      minZ: box.min.z,
      maxZ: box.max.z,
    };
  }
  return box;
}

/**
 * Resolves 2D circle-vs-AABB / Box3 collisions on the XZ ground plane,
 * allowing smooth wall sliding without getting stuck.
 */
export function resolveCircleAABBCollisions(
  x: number,
  z: number,
  radius: number,
  colliders: readonly AnyCollider[],
): Point2D {
  let outX = x;
  let outZ = z;

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const box = extractBounds(colliders[i]);
      const closestX = Math.max(box.minX, Math.min(outX, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(outZ, box.maxZ));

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
          const penLeft = outX - box.minX;
          const penRight = box.maxX - outX;
          const penTop = outZ - box.minZ;
          const penBottom = box.maxZ - outZ;
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);

          if (minPen === penLeft) outX = box.minX - radius;
          else if (minPen === penRight) outX = box.maxX + radius;
          else if (minPen === penTop) outZ = box.minZ - radius;
          else outZ = box.maxZ + radius;
        }
      }
    }
  }

  return { x: outX, z: outZ };
}

/**
 * Keeps the player safely inside either the main corridor (x in [-11, 11], z in [-45, 45])
 * or the reserved 16m x 14m Makeup Store bay (x in [11, 25], z in [-8, 8]).
 */
export function clampToMallBounds(x: number, z: number, radius = 0.45): Point2D {
  const minZCorridor = -45 + radius;
  const maxZCorridor = 45 - radius;
  const minXCorridor = -11 + radius;

  let outX = Math.max(minXCorridor, x);
  let outZ = Math.max(minZCorridor, Math.min(maxZCorridor, z));

  const inStorePortalZ = outZ >= -8 + radius && outZ <= 8 - radius;
  const maxXAllowed = inStorePortalZ ? 25 - radius : 11 - radius;

  if (outX > maxXAllowed) {
    outX = maxXAllowed;
  }

  if (outX > 11 - radius) {
    outZ = Math.max(-8 + radius, Math.min(8 - radius, outZ));
  }

  return { x: outX, z: outZ };
}

export function computeCameraRelativeMove(
  inputX: number,
  inputZ: number,
  yaw: number,
): Point2D {
  const magSq = inputX * inputX + inputZ * inputZ;
  if (magSq < 1e-6) {
    return { x: 0, z: 0 };
  }

  const mag = Math.sqrt(magSq);
  const nx = mag > 1 ? inputX / mag : inputX;
  const nz = mag > 1 ? inputZ / mag : inputZ;

  const forwardX = -Math.sin(yaw);
  const forwardZ = -Math.cos(yaw);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  return {
    x: forwardX * nz + rightX * nx,
    z: forwardZ * nz + rightZ * nx,
  };
}

export function computeJoystickVector(
  dx: number,
  dy: number,
  maxRadius: number,
  deadzone = 0.12,
): { inputX: number; inputZ: number; knobX: number; knobY: number } {
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-5 || maxRadius <= 0) {
    return { inputX: 0, inputZ: 0, knobX: 0, knobY: 0 };
  }

  const clampedDist = Math.min(dist, maxRadius);
  const nx = (dx / dist) * (clampedDist / maxRadius);
  const ny = (dy / dist) * (clampedDist / maxRadius);
  const normMag = Math.hypot(nx, ny);

  const knobX = (dx / dist) * clampedDist;
  const knobY = (dy / dist) * clampedDist;

  if (normMag < deadzone) {
    return { inputX: 0, inputZ: 0, knobX, knobY };
  }

  const rescaled = (normMag - deadzone) / (1 - deadzone);
  const factor = rescaled / normMag;

  return {
    inputX: nx * factor,
    inputZ: -ny * factor,
    knobX,
    knobY,
  };
}

export function isWithinInteractReach(
  playerPos: Point3D,
  hitPoint: Point3D,
  maxDistance = 4.0,
): boolean {
  const dx = hitPoint.x - playerPos.x;
  const dy = hitPoint.y - playerPos.y;
  const dz = hitPoint.z - playerPos.z;
  return dx * dx + dy * dy + dz * dz <= maxDistance * maxDistance;
}
