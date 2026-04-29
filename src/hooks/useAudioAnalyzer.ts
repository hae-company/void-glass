"use client";

import { useRef, useCallback, useEffect } from "react";

export type AudioSourceType = "builtin" | "mic" | "file";

interface AudioAnalyzerReturn {
  start: (type: AudioSourceType, file?: File) => Promise<void>;
  stop: () => void;
  getFrequencyData: () => Uint8Array;
  isPlaying: boolean;
}

export function useAudioAnalyzer(dataRef: React.RefObject<Uint8Array>): AudioAnalyzerReturn {
  const ctxRef = useRef<AudioContext | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<AudioNode | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isPlayingRef = useRef(false);
  const rafRef = useRef<number>(0);

  const cleanup = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = "";
      audioElRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    isPlayingRef.current = false;
  }, []);

  const updateLoop = useCallback(() => {
    if (!analyzerRef.current || !isPlayingRef.current) return;
    analyzerRef.current.getByteFrequencyData(dataRef.current as Uint8Array<ArrayBuffer>);
    rafRef.current = requestAnimationFrame(updateLoop);
  }, [dataRef]);

  const start = useCallback(
    async (type: AudioSourceType, file?: File) => {
      cleanup();

      if (!ctxRef.current) {
        ctxRef.current = new AudioContext();
      }
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") await ctx.resume();

      if (!analyzerRef.current) {
        analyzerRef.current = ctx.createAnalyser();
        analyzerRef.current.fftSize = 256;
        analyzerRef.current.smoothingTimeConstant = 0.8;
      }

      if (type === "mic") {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        sourceRef.current = ctx.createMediaStreamSource(stream);
      } else {
        const audio = new Audio();
        audio.crossOrigin = "anonymous";
        audio.loop = true;

        if (type === "file" && file) {
          audio.src = URL.createObjectURL(file);
        } else {
          // Built-in: use a generated tone as fallback
          // Create oscillator-based ambient sound
          const osc = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = 120;
          osc2.type = "sine";
          osc2.frequency.value = 180;
          gain.gain.value = 0.3;
          osc.connect(gain);
          osc2.connect(gain);
          gain.connect(analyzerRef.current);
          gain.connect(ctx.destination);
          osc.start();
          osc2.start();
          sourceRef.current = gain;
          isPlayingRef.current = true;
          updateLoop();
          return;
        }

        audioElRef.current = audio;
        sourceRef.current = ctx.createMediaElementSource(audio);
        await audio.play();
      }

      sourceRef.current.connect(analyzerRef.current);
      analyzerRef.current.connect(ctx.destination);
      isPlayingRef.current = true;
      updateLoop();
    },
    [cleanup, updateLoop]
  );

  const stop = useCallback(() => {
    cleanup();
    // Zero out the data
    dataRef.current.fill(0);
  }, [cleanup, dataRef]);

  const getFrequencyData = useCallback(() => {
    return dataRef.current;
  }, [dataRef]);

  useEffect(() => {
    return () => {
      cleanup();
      if (ctxRef.current) {
        ctxRef.current.close();
        ctxRef.current = null;
      }
    };
  }, [cleanup]);

  return { start, stop, getFrequencyData, isPlaying: isPlayingRef.current };
}
