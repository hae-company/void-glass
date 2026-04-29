export interface SceneConfig {
  cameraPosition: [number, number, number];
  cameraLookAt: [number, number, number];
  particleSpread: number;
  particleShape: "galaxy" | "sphere" | "torus" | "wave" | "scatter";
  noiseStrength: number;
  rotationSpeed: number;
}

export const scenes: SceneConfig[] = [
  {
    // Scene 0: Galaxy - wide field
    cameraPosition: [0, 0, 18],
    cameraLookAt: [0, 0, 0],
    particleSpread: 14,
    particleShape: "galaxy",
    noiseStrength: 0.003,
    rotationSpeed: 0.1,
  },
  {
    // Scene 1: Converge into sphere
    cameraPosition: [0, 2, 12],
    cameraLookAt: [0, 0, 0],
    particleSpread: 5,
    particleShape: "sphere",
    noiseStrength: 0.001,
    rotationSpeed: 0.2,
  },
  {
    // Scene 2: Torus formation
    cameraPosition: [5, 5, 10],
    cameraLookAt: [0, 0, 0],
    particleSpread: 8,
    particleShape: "torus",
    noiseStrength: 0.002,
    rotationSpeed: 0.3,
  },
  {
    // Scene 3: Wave / ribbon
    cameraPosition: [-3, 0, 14],
    cameraLookAt: [0, 0, 0],
    particleSpread: 10,
    particleShape: "wave",
    noiseStrength: 0.004,
    rotationSpeed: 0.15,
  },
  {
    // Scene 4: Scatter into void
    cameraPosition: [0, 0, 20],
    cameraLookAt: [0, 0, 0],
    particleSpread: 18,
    particleShape: "scatter",
    noiseStrength: 0.005,
    rotationSpeed: 0.05,
  },
];

// Get target position for a particle in a given shape
export function getShapeTarget(
  index: number,
  total: number,
  shape: SceneConfig["particleShape"],
  spread: number,
  time: number
): [number, number, number] {
  const t = index / total;
  const angle = t * Math.PI * 2 * 20; // golden ratio spiral

  switch (shape) {
    case "galaxy": {
      const r = Math.sqrt(t) * spread;
      const spiral = angle + t * 10;
      return [
        Math.cos(spiral) * r,
        (Math.random() - 0.5) * 1.5,
        Math.sin(spiral) * r,
      ];
    }
    case "sphere": {
      const phi = Math.acos(2 * t - 1);
      const theta = angle;
      return [
        Math.sin(phi) * Math.cos(theta) * spread,
        Math.sin(phi) * Math.sin(theta) * spread,
        Math.cos(phi) * spread,
      ];
    }
    case "torus": {
      const majorR = spread * 0.7;
      const minorR = spread * 0.3;
      const u = t * Math.PI * 2 * 5;
      const v = angle;
      return [
        (majorR + minorR * Math.cos(v)) * Math.cos(u),
        minorR * Math.sin(v),
        (majorR + minorR * Math.cos(v)) * Math.sin(u),
      ];
    }
    case "wave": {
      const x = (t - 0.5) * spread * 2;
      const y = Math.sin(x * 0.8 + time) * 3;
      const z = Math.cos(x * 0.6 + time * 0.7) * 3;
      return [x, y, z];
    }
    case "scatter": {
      const phi2 = Math.acos(2 * t - 1);
      const theta2 = angle;
      const r2 = Math.pow(t, 0.2) * spread;
      return [
        Math.sin(phi2) * Math.cos(theta2) * r2,
        Math.sin(phi2) * Math.sin(theta2) * r2,
        Math.cos(phi2) * r2,
      ];
    }
  }
}
