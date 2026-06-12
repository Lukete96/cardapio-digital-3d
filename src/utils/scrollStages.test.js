import { describe, it, expect } from "vitest";
import {
  clamp01,
  lerp,
  easeOutCubic,
  easeOutBounce,
  layerProgress,
  stageOpacity,
  stageIn,
} from "./scrollStages.js";

describe("clamp01", () => {
  it("limita a faixa 0..1", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.5)).toBe(0.5);
    expect(clamp01(1.5)).toBe(1);
  });
});

describe("lerp", () => {
  it("interpola linearmente", () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(lerp(2, 4, 0)).toBe(2);
    expect(lerp(2, 4, 1)).toBe(4);
  });
});

describe("easeOutCubic", () => {
  it("começa em 0 e termina em 1", () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
  });
  it("desacelera no fim (t=0.5 -> 0.875)", () => {
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875, 6);
  });
});

describe("easeOutBounce", () => {
  it("começa em 0 e termina em 1", () => {
    expect(easeOutBounce(0)).toBe(0);
    expect(easeOutBounce(1)).toBeCloseTo(1, 6);
  });
  it("primeira parábola: t=0.2 -> 7.5625*0.04", () => {
    expect(easeOutBounce(0.2)).toBeCloseTo(0.3025, 6);
  });
  it("segunda parábola: t=0.5", () => {
    // t' = 0.5 - 1.5/2.75 = -0.045454...; 7.5625*t'^2 + 0.75 = 0.765625
    expect(easeOutBounce(0.5)).toBeCloseTo(0.765625, 6);
  });
  it("terceira parábola: t=0.8", () => {
    // t' = 0.8 - 2.25/2.75 = -0.018181...; 7.5625*t'^2 + 0.9375 = 0.94
    expect(easeOutBounce(0.8)).toBeCloseTo(0.94, 6);
  });
});

describe("layerProgress", () => {
  it("camada 0 começa imediatamente", () => {
    expect(layerProgress(0, 0, 5)).toBe(0);
    expect(layerProgress(0.275, 0, 5)).toBeCloseTo(0.5, 6); // janela 0.55
    expect(layerProgress(0.55, 0, 5)).toBe(1);
  });
  it("última camada começa depois e termina antes de 1", () => {
    // start da camada 4 de 5 = (4/5) * (1 - 0.55) = 0.36
    expect(layerProgress(0.36, 4, 5)).toBe(0);
    expect(layerProgress(0.91, 4, 5)).toBe(1);
  });
  it("nunca sai da faixa 0..1", () => {
    expect(layerProgress(-1, 2, 5)).toBe(0);
    expect(layerProgress(2, 2, 5)).toBe(1);
  });
  it("camada única (Plano B) monta nos primeiros 80%", () => {
    expect(layerProgress(0, 0, 1)).toBe(0);
    expect(layerProgress(0.4, 0, 1)).toBeCloseTo(0.5, 6);
    expect(layerProgress(0.8, 0, 1)).toBe(1);
    expect(layerProgress(0.95, 0, 1)).toBe(1);
  });
});

describe("stageOpacity", () => {
  it("zero fora da janela", () => {
    expect(stageOpacity(0.1, 0.2, 0.8)).toBe(0);
    expect(stageOpacity(0.9, 0.2, 0.8)).toBe(0);
    expect(stageOpacity(0.2, 0.2, 0.8)).toBe(0); // borda inclusive
  });
  it("um no platô central", () => {
    expect(stageOpacity(0.5, 0.2, 0.8)).toBe(1);
  });
  it("rampas de fade nas bordas (fade=0.08)", () => {
    expect(stageOpacity(0.24, 0.2, 0.8)).toBeCloseTo(0.5, 6);
    expect(stageOpacity(0.76, 0.2, 0.8)).toBeCloseTo(0.5, 6);
  });
});

describe("stageIn", () => {
  it("rampa só de entrada, sem fade-out", () => {
    expect(stageIn(0.7, 0.8)).toBe(0);
    expect(stageIn(0.86, 0.8, 0.12)).toBeCloseTo(0.5, 6);
    expect(stageIn(1, 0.8, 0.12)).toBe(1);
  });
});
