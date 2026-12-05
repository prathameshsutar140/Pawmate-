'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SPECIES_INFO } from '@/animations/petSprites';
import { resolveAnimationFromFSM } from '@/pet-engine/animationController';
import { pickNextBehaviour } from '@/pet-engine/behaviourScheduler';
import { ClickBurstDetector } from '@/pet-engine/cursorTracker';
import {
  pickAutonomousTarget,
  stepMovementTowardTarget,
} from '@/pet-engine/movementController';
import {
  createInitialFSM,
  isFSMStateExpired,
  type PetFSMContext,
  stepFSM,
} from '@/pet-engine/stateMachine';
import { getDesktopBridge } from '@/services/desktopBridge';
import { generateOfflineDailySummary, generateOfflineReply } from '@/services/offlineCompanion';
import { computeTaskbarSnapPosition } from '@/services/petPositioning';
import { playPawSound } from '@/services/soundEngine';
import { computeDailyStats, computeWeeklyStats } from '@/services/statsEngine';
import {
  createInitialTimerState,
  DEFAULT_SETTINGS,
  getBreakActivityById,
  pauseTimer,
  resetTimer,
  resumeTimer,
  skipCurrentPhase,
  snoozeBreak,
  startTimer,
  tickTimer,
} from '@/services/timerEngine';
import type {
  ChatMessage,
  CustomPetProfile,
  EntertainmentProp,
  MonitorDisplay,
  PawMateSettings,
  PersistedTimerState,
  PetAnimationState,
  PetCoordinates,
  ProductivitySession,
} from '@/types/pawmate';

export function usePawMate() {
  const bridge = useMemo(() => getDesktopBridge(), []);
  const [hydrated, setHydrated] = useState(false);
  const [settings, setSettings] = useState<PawMateSettings>(DEFAULT_SETTINGS);
  const [timer, setTimer] = useState<PersistedTimerState>(() =>
    createInitialTimerState(DEFAULT_SETTINGS)
  );
  const [sessions, setSessions] = useState<ProductivitySession[]>([]);
  const [customPets, setCustomPets] = useState<CustomPetProfile[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [displays, setDisplays] = useState<MonitorDisplay[]>([]);
  const [petPosition, setPetPosition] = useState<PetCoordinates>({
    x: 1180,
    y: 680,
  });
  const [fsm, setFsm] = useState<PetFSMContext>(() => createInitialFSM());
  const [behaviourLog, setBehaviourLog] = useState<
    Array<{ id: string; state: string; caption: string; at: string }>
  >([]);
  const [manualAnimation, setManualAnimation] =
    useState<PetAnimationState | null>(null);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [breakReminderOpen, setBreakReminderOpen] = useState(false);
  const [entertainmentProp, setEntertainmentProp] =
    useState<EntertainmentProp | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [dailySummary, setDailySummary] = useState<{
    text: string;
    source: 'gemini' | 'offline';
  } | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const reactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickDetectorRef = useRef<ClickBurstDetector>(new ClickBurstDetector());
  const targetPosRef = useRef<PetCoordinates>(petPosition);
  const currentPosRef = useRef<PetCoordinates>(petPosition);

  useEffect(() => {
    currentPosRef.current = petPosition;
  }, [petPosition]);

  // Sync Tailwind dark class
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Hydrate initial persisted data
  useEffect(() => {
    let active = true;
    async function init() {
      const [
        loadedSettings,
        loadedTimer,
        loadedSessions,
        loadedPets,
        loadedChat,
        loadedDisplays,
      ] = await Promise.all([
        bridge.getSettings(),
        bridge.getTimerState(),
        bridge.getSessions(),
        bridge.getCustomPets(),
        bridge.getChatHistory(),
        bridge.getDisplays(),
      ]);

      if (!active) return;

      setSettings(loadedSettings);
      setTimer(loadedTimer);
      setSessions(loadedSessions);
      setCustomPets(loadedPets);
      setChatHistory(loadedChat);
      setDisplays(loadedDisplays);

      const primaryDisplay =
        loadedDisplays.find((d) => d.id === loadedSettings.selectedMonitorId) ??
        loadedDisplays[0];
      if (loadedSettings.petPosition && !loadedSettings.taskbarSnap) {
        setPetPosition(loadedSettings.petPosition);
        targetPosRef.current = loadedSettings.petPosition;
      } else if (primaryDisplay) {
        const size = Math.round(112 * loadedSettings.petScale);
        const snapped = computeTaskbarSnapPosition(
          primaryDisplay,
          size,
          size + 24,
          28
        );
        setPetPosition(snapped);
        targetPosRef.current = snapped;
      }
      setHydrated(true);
    }
    init();
    return () => {
      active = false;
    };
  }, [bridge]);

  // Resize display sync in web mode
  useEffect(() => {
    if (bridge.isElectron || typeof window === 'undefined') return;
    const onResize = async () => {
      const nextDisplays = await bridge.getDisplays();
      setDisplays(nextDisplays);
      if (settings.taskbarSnap && nextDisplays[0]) {
        const size = Math.round(112 * settings.petScale);
        const snapped = computeTaskbarSnapPosition(
          nextDisplays[0],
          size,
          size + 24,
          28
        );
        setPetPosition(snapped);
        targetPosRef.current = snapped;
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [bridge, settings.taskbarSnap, settings.petScale]);

  const activeCustomPet = useMemo(
    () => customPets.find((p) => p.id === settings.activePetId) ?? null,
    [customPets, settings.activePetId]
  );

  const primaryDisplay = useMemo(
    () =>
      displays.find((d) => d.id === settings.selectedMonitorId) ??
      displays[0] ?? {
        id: 'primary',
        label: 'Primary Display',
        bounds: { x: 0, y: 0, width: 1440, height: 900 },
        workArea: { x: 0, y: 0, width: 1440, height: 852 },
        taskbarEdge: 'bottom' as const,
        taskbarThickness: 48,
        isPrimary: true,
        scaleFactor: 1,
      },
    [displays, settings.selectedMonitorId]
  );

  const pushBehaviourLog = useCallback((state: string, caption: string) => {
    setBehaviourLog((prev) => [
      {
        id: `beh_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        state,
        caption,
        at: new Date().toLocaleTimeString(),
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const triggerReaction = useCallback(
    (anim: PetAnimationState, durationMs: number = 1800) => {
      if (reactionTimeoutRef.current) {
        clearTimeout(reactionTimeoutRef.current);
      }
      setManualAnimation(anim);
      reactionTimeoutRef.current = setTimeout(() => {
        setManualAnimation(null);
      }, durationMs);
    },
    []
  );

  // Autonomous Behaviour FSM & Scheduler Loop
  useEffect(() => {
    if (!hydrated || !settings.petVisible || !settings.autonomousMode) return;

    const interval = setInterval(() => {
      const now = Date.now();
      setFsm((prev) => {
        const ticked = stepFSM(prev, { type: 'TICK', now });
        if (ticked.state !== prev.state) {
          return ticked;
        }
        if (isFSMStateExpired(ticked, now)) {
          const nextBeh = pickNextBehaviour(settings.petPersonality, ticked);
          pushBehaviourLog(nextBeh.state, nextBeh.caption);

          if (
            nextBeh.state === 'WALKING' ||
            nextBeh.state === 'RUNNING' ||
            nextBeh.state === 'PLAYING'
          ) {
            const size = Math.round(112 * settings.petScale);
            targetPosRef.current = pickAutonomousTarget(
              currentPosRef.current,
              primaryDisplay,
              settings.positionMode,
              size,
              size + 24
            );
          }

          if (nextBeh.state === 'SLEEPING') {
            playPawSound('sleep', settings.soundEnabled, settings.soundVolume);
          }
          return stepFSM(ticked, {
            type: 'SCHEDULE_STATE',
            next: nextBeh.state,
            durationMs: nextBeh.durationMs,
            now,
          });
        }
        return ticked;
      });
    }, 900);

    return () => clearInterval(interval);
  }, [
    hydrated,
    settings.petVisible,
    settings.autonomousMode,
    settings.petPersonality,
    settings.petScale,
    settings.positionMode,
    settings.soundEnabled,
    settings.soundVolume,
    primaryDisplay,
    pushBehaviourLog,
  ]);

  // Smooth autonomous movement stepper (paused when followCursor is on or pet hidden)
  useEffect(() => {
    if (
      !hydrated ||
      !settings.petVisible ||
      !settings.autonomousMode ||
      settings.followCursor ||
      settings.positionMode === 'fixed'
    ) {
      return;
    }

    const size = Math.round(112 * settings.petScale);
    const interval = setInterval(() => {
      const step = stepMovementTowardTarget(
        currentPosRef.current,
        targetPosRef.current,
        fsm.state,
        settings.petSpeed,
        primaryDisplay,
        size,
        size + 24
      );
      if (!step.arrived) {
        setFacing(step.facing);
        setPetPosition(step.next);
      }
    }, 36);

    return () => clearInterval(interval);
  }, [
    hydrated,
    settings.petVisible,
    settings.autonomousMode,
    settings.followCursor,
    settings.positionMode,
    settings.petScale,
    settings.petSpeed,
    fsm.state,
    primaryDisplay,
  ]);

  // Resolved animation from FSM + timer + manual override
  const petAnimation: PetAnimationState = useMemo(
    () =>
      resolveAnimationFromFSM({
        fsmState: fsm.state,
        facing,
        timerPhase: timer.phase,
        timerStatus: timer.status,
        manualOverride: manualAnimation,
      }),
    [fsm.state, facing, timer.phase, timer.status, manualAnimation]
  );

  // Productivity Timer 1s tick loop
  useEffect(() => {
    if (!hydrated) return;
    if (timer.status !== 'running' && timer.status !== 'snoozed') return;

    const interval = setInterval(() => {
      setTimer((prev) => {
        const result = tickTimer(prev, settings, Date.now());
        if (result.completedSession) {
          bridge.recordSession(result.completedSession).then(setSessions);
        }
        if (result.transitionedTo === 'break') {
          const activity = getBreakActivityById(
            result.nextState.activeBreakActivity
          );
          setBreakReminderOpen(true);
          setSpeechBubble(
            `Great focus block! Take ${settings.breakMinutes}m for: ${activity.title}.`
          );
          setFsm((f) => stepFSM(f, { type: 'BREAK_START', now: Date.now() }));
          triggerReaction('begging', 3400);
          playPawSound('notification', settings.soundEnabled, settings.soundVolume);
          if (settings.notificationsEnabled) {
            bridge.notifyUser(
              `${settings.petName}: Time for a ${settings.breakMinutes}-minute break`,
              `${activity.title} — ${activity.subtitle}`
            );
          }
        } else if (result.transitionedTo === 'work') {
          setBreakReminderOpen(false);
          setSpeechBubble(
            settings.autoStartSessions
              ? `Break finished! Starting your ${settings.workMinutes}-minute focus session.`
              : `Break complete. Ready whenever you want to start focusing.`
          );
          setFsm((f) => stepFSM(f, { type: 'WAKE_UP', now: Date.now() }));
          triggerReaction('working', 2400);
          playPawSound('notification', settings.soundEnabled, settings.soundVolume);
          if (settings.notificationsEnabled) {
            bridge.notifyUser(
              `${settings.petName}: Break complete`,
              `Ready for your ${settings.workMinutes}-minute focus session.`
            );
          }
        }
        bridge.saveTimerState(result.nextState);
        return result.nextState;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    hydrated,
    timer.status,
    settings,
    bridge,
    triggerReaction,
  ]);

  const updateSettings = useCallback(
    async (patch: Partial<PawMateSettings>) => {
      const updated = await bridge.saveSettings(patch);
      setSettings(updated);

      setTimer((prev) => {
        if (prev.status !== 'idle') return prev;
        const targetMins =
          prev.phase === 'work' ? updated.workMinutes : updated.breakMinutes;
        const nextTotal = Math.max(1, targetMins) * 60;
        if (nextTotal === prev.totalSeconds) return prev;
        const nextState: PersistedTimerState = {
          ...prev,
          remainingSeconds: nextTotal,
          totalSeconds: nextTotal,
        };
        bridge.saveTimerState(nextState);
        return nextState;
      });

      return updated;
    },
    [bridge]
  );

  const handleStart = useCallback(() => {
    setBreakReminderOpen(false);
    setTimer((prev) => {
      const next = startTimer(prev, Date.now());
      bridge.saveTimerState(next);
      return next;
    });
    setFsm((f) => stepFSM(f, { type: 'WORK_START', now: Date.now() }));
    triggerReaction('happy', 1200);
    playPawSound('happy', settings.soundEnabled, settings.soundVolume);
  }, [bridge, settings.soundEnabled, settings.soundVolume, triggerReaction]);

  const handlePause = useCallback(() => {
    setTimer((prev) => {
      const next = pauseTimer(prev, Date.now());
      bridge.saveTimerState(next);
      return next;
    });
  }, [bridge]);

  const handleResume = useCallback(() => {
    setTimer((prev) => {
      const next = resumeTimer(prev, Date.now());
      bridge.saveTimerState(next);
      return next;
    });
    triggerReaction('happy', 1000);
  }, [bridge, triggerReaction]);

  const handleReset = useCallback(() => {
    setBreakReminderOpen(false);
    setTimer((prev) => {
      const next = resetTimer(prev, settings, Date.now());
      bridge.saveTimerState(next);
      return next;
    });
    triggerReaction('surprised', 900);
  }, [bridge, settings, triggerReaction]);

  const handleSkip = useCallback(() => {
    setBreakReminderOpen(false);
    setTimer((prev) => {
      const result = skipCurrentPhase(prev, settings, Date.now());
      if (result.completedSession) {
        bridge.recordSession(result.completedSession).then(setSessions);
      }
      if (result.transitionedTo === 'break') {
        const activity = getBreakActivityById(
          result.nextState.activeBreakActivity
        );
        setBreakReminderOpen(true);
        setSpeechBubble(`Break started: ${activity.title}.`);
      } else {
        setSpeechBubble(null);
      }
      bridge.saveTimerState(result.nextState);
      return result.nextState;
    });
    triggerReaction('surprised', 1000);
  }, [bridge, settings, triggerReaction]);

  const handleSnooze = useCallback(
    (minutes: number = 5) => {
      setBreakReminderOpen(false);
      setTimer((prev) => {
        const next = snoozeBreak(prev, minutes, Date.now());
        bridge.saveTimerState(next);
        return next;
      });
      setSpeechBubble(
        `Snoozed break for ${minutes} minutes. ${settings.petName} will remind you gently.`
      );
      triggerReaction('idle', 1000);
    },
    [bridge, settings.petName, triggerReaction]
  );

  const selectBreakActivity = useCallback(
    (activityId: PersistedTimerState['activeBreakActivity']) => {
      setTimer((prev) => {
        const next: PersistedTimerState = {
          ...prev,
          activeBreakActivity: activityId,
        };
        bridge.saveTimerState(next);
        return next;
      });
    },
    [bridge]
  );

  const handlePetClick = useCallback(() => {
    const now = Date.now();
    const clickType = clickDetectorRef.current.registerClick(now);

    if (clickType === 'rapid') {
      setFsm((f) => stepFSM(f, { type: 'RAPID_CLICK', now }));
      triggerReaction('dancing', 2800);
      playPawSound('playful', settings.soundEnabled, settings.soundVolume);
      setSpeechBubble(`${settings.petName} bursts into a joyful dance!`);
      pushBehaviourLog('DANCING', 'Rapid click dance celebration');
      return;
    }

    setFsm((f) => stepFSM(f, { type: 'CLICK', now }));
    triggerReaction('happy', 1800);
    playPawSound('happy', settings.soundEnabled, settings.soundVolume);
    const messages = [
      `${settings.petName} leans into your hand with a warm wag.`,
      `Steady focus wins the day! ${settings.petName} is cheering beside your taskbar.`,
      `Remember to unclench your jaw and drop your shoulders.`,
    ];
    setSpeechBubble(messages[Math.floor(Math.random() * messages.length)]);
  }, [
    settings.petName,
    settings.soundEnabled,
    settings.soundVolume,
    triggerReaction,
    pushBehaviourLog,
  ]);

  // Entertainment System Actions (100% local, zero AI required)
  const triggerEntertainment = useCallback(
    (action: 'treat' | 'fetch' | 'dance' | 'trick' | 'sleep' | 'wake') => {
      const now = Date.now();
      const speciesMeta = SPECIES_INFO[settings.petSpecies];

      switch (action) {
        case 'treat':
          setFsm((f) => stepFSM(f, { type: 'GIVE_TREAT', now }));
          triggerReaction('happy', 2600);
          playPawSound('happy', settings.soundEnabled, settings.soundVolume);
          setEntertainmentProp({
            id: `prop_${now}`,
            type: 'treat',
            x: currentPosRef.current.x + 28,
            y: currentPosRef.current.y - 24,
            vx: 0,
            vy: 0,
            active: true,
          });
          setSpeechBubble(`${settings.petName} happily munches the treat!`);
          setTimeout(() => setEntertainmentProp(null), 2200);
          break;

        case 'fetch': {
          setFsm((f) => stepFSM(f, { type: 'PLAY_BALL', now }));
          triggerReaction('playing', 3500);
          playPawSound('playful', settings.soundEnabled, settings.soundVolume);
          const tossX = Math.max(
            40,
            Math.min(
              primaryDisplay.workArea.width - 140,
              currentPosRef.current.x + (currentPosRef.current.x > 600 ? -240 : 240)
            )
          );
          targetPosRef.current = { x: tossX, y: currentPosRef.current.y };
          setEntertainmentProp({
            id: `prop_${now}`,
            type: 'ball',
            x: tossX,
            y: currentPosRef.current.y + 40,
            vx: 0,
            vy: 0,
            active: true,
          });
          setSpeechBubble(`${settings.petName} sprints after the bouncing ball!`);
          setTimeout(() => setEntertainmentProp(null), 3500);
          break;
        }

        case 'dance':
          setFsm((f) => stepFSM(f, { type: 'DANCE_TRIGGER', now }));
          triggerReaction('dancing', 3800);
          playPawSound('playful', settings.soundEnabled, settings.soundVolume);
          setSpeechBubble(`${settings.petName} performs a celebratory desktop dance!`);
          break;

        case 'trick':
          setFsm((f) => stepFSM(f, { type: 'PLAY_BALL', now }));
          triggerReaction('jumping', 2600);
          playPawSound('playful', settings.soundEnabled, settings.soundVolume);
          setSpeechBubble(
            `${settings.petName} performs ${speciesMeta?.trickLabel ?? 'a cute trick'}!`
          );
          break;

        case 'sleep':
          setFsm((f) =>
            stepFSM(f, {
              type: 'SCHEDULE_STATE',
              next: 'SLEEPING',
              durationMs: 18000,
              now,
            })
          );
          triggerReaction('sleeping', 6000);
          playPawSound('sleep', settings.soundEnabled, settings.soundVolume);
          setSpeechBubble(`${settings.petName} curls up for a cozy nap.`);
          break;

        case 'wake':
          setFsm((f) => stepFSM(f, { type: 'WAKE_UP', now }));
          triggerReaction('surprised', 1400);
          playPawSound('happy', settings.soundEnabled, settings.soundVolume);
          setSpeechBubble(`${settings.petName} stretches and wakes right up!`);
          break;
      }
    },
    [
      settings.petName,
      settings.petSpecies,
      settings.soundEnabled,
      settings.soundVolume,
      primaryDisplay.workArea.width,
      triggerReaction,
    ]
  );

  const handleMovePet = useCallback(
    (coords: PetCoordinates) => {
      setPetPosition(coords);
      targetPosRef.current = coords;
      bridge.movePetWindow(coords);
    },
    [bridge]
  );

  const handleSnapTaskbar = useCallback(
    async (monitorId?: string) => {
      const targetId = monitorId ?? settings.selectedMonitorId;
      const coords = await bridge.snapPetToTaskbar(targetId);
      setPetPosition(coords);
      targetPosRef.current = coords;
      await updateSettings({
        taskbarSnap: true,
        positionMode: 'taskbar',
        selectedMonitorId: targetId,
        petPosition: coords,
      });
      triggerReaction('happy', 1100);
    },
    [bridge, settings.selectedMonitorId, updateSettings, triggerReaction]
  );

  // Custom & Built-in Pet Management
  const saveCustomPetProfile = useCallback(
    async (pet: CustomPetProfile, activateNow: boolean = true) => {
      const updatedList = await bridge.saveCustomPet(pet);
      setCustomPets(updatedList);
      if (activateNow) {
        await updateSettings({
          activePetId: pet.id,
          petName: pet.name,
          petSpecies: pet.species,
          petStyle: pet.style,
          petPersonality: pet.personality,
          petPalette: pet.palette,
          petAccessory: pet.accessory,
          petVisible: true,
        });
        triggerReaction('happy', 2000);
      }
      return updatedList;
    },
    [bridge, updateSettings, triggerReaction]
  );

  const deleteCustomPetProfile = useCallback(
    async (id: string) => {
      const updated = await bridge.deleteCustomPet(id);
      setCustomPets(updated);
      if (settings.activePetId === id) {
        if (updated[0]) {
          const nextPet = updated[0];
          await updateSettings({
            activePetId: nextPet.id,
            petName: nextPet.name,
            petSpecies: nextPet.species,
            petStyle: nextPet.style,
            petPersonality: nextPet.personality,
            petPalette: nextPet.palette,
            petAccessory: nextPet.accessory,
          });
        } else {
          const fallbackSpecies =
            settings.petSpecies === 'custom' ? 'puppy' : settings.petSpecies;
          await updateSettings({
            activePetId: `builtin_${fallbackSpecies}`,
            petSpecies: fallbackSpecies,
          });
        }
      }
    },
    [bridge, settings.activePetId, settings.petSpecies, updateSettings]
  );

  const activatePetProfile = useCallback(
    async (pet: CustomPetProfile) => {
      await updateSettings({
        activePetId: pet.id,
        petName: pet.name,
        petSpecies: pet.species,
        petStyle: pet.style,
        petPersonality: pet.personality,
        petPalette: pet.palette,
        petAccessory: pet.accessory,
        petVisible: true,
      });
      triggerReaction('happy', 1800);
      setSpeechBubble(`${pet.name} hopped onto your desktop!`);
    },
    [updateSettings, triggerReaction]
  );

  const dailyStats = useMemo(() => computeDailyStats(sessions), [sessions]);
  const weeklyStats = useMemo(() => computeWeeklyStats(sessions), [sessions]);

  const sendCompanionMessage = useCallback(
    async (text: string, forceOffline: boolean = false) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setAiError(null);

      const userMsg: ChatMessage = {
        id: `msg_${Date.now()}_u`,
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
        source: 'offline',
      };
      const afterUser = await bridge.appendChatMessage(userMsg);
      setChatHistory(afterUser);

      const payload = {
        message: trimmed,
        personality: settings.aiPersonality,
        petPersonality: settings.petPersonality,
        petName: settings.petName,
        petSpecies: settings.petSpecies,
        timerPhase: timer.phase,
        timerStatus: timer.status,
        remainingSeconds: timer.remainingSeconds,
        todayFocusMinutes: dailyStats.focusMinutes,
        completedCyclesToday: timer.completedCyclesToday,
        history: afterUser.slice(-6).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      };

      if (!settings.aiEnabled || forceOffline) {
        const reply = generateOfflineReply(payload);
        const assistantMsg: ChatMessage = {
          id: `msg_${Date.now()}_a`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
          source: 'offline',
        };
        const afterBot = await bridge.appendChatMessage(assistantMsg);
        setChatHistory(afterBot);
        triggerReaction('happy', 1400);
        return;
      }

      setAiLoading(true);
      try {
        const res = await bridge.askCompanion(payload);
        if (res.error) {
          setAiError(res.error);
          return;
        }
        const assistantMsg: ChatMessage = {
          id: `msg_${Date.now()}_a`,
          role: 'assistant',
          content: res.reply,
          timestamp: new Date().toISOString(),
          source: res.source,
        };
        const afterBot = await bridge.appendChatMessage(assistantMsg);
        setChatHistory(afterBot);
        triggerReaction('happy', 1400);
      } catch (err) {
        setAiError(
          err instanceof Error ? err.message : 'Unable to reach AI companion.'
        );
      } finally {
        setAiLoading(false);
      }
    },
    [
      bridge,
      settings.aiEnabled,
      settings.aiPersonality,
      settings.petPersonality,
      settings.petName,
      settings.petSpecies,
      timer.phase,
      timer.status,
      timer.remainingSeconds,
      timer.completedCyclesToday,
      dailyStats.focusMinutes,
      triggerReaction,
    ]
  );

  const requestDailySummary = useCallback(
    async (forceOffline: boolean = false) => {
      setAiError(null);
      const payload = {
        personality: settings.aiPersonality,
        petName: settings.petName,
        dailyStats,
        weeklyTotalFocusMinutes: weeklyStats.totalFocusMinutes,
        streakDays: weeklyStats.streakDays,
      };

      if (!settings.aiEnabled || forceOffline) {
        setDailySummary({
          text: generateOfflineDailySummary(payload),
          source: 'offline',
        });
        return;
      }

      setSummaryLoading(true);
      try {
        const res = await bridge.generateDailySummary(payload);
        if (res.error) {
          setAiError(res.error);
          return;
        }
        setDailySummary({ text: res.summary, source: res.source });
      } catch (err) {
        setAiError(
          err instanceof Error ? err.message : 'Unable to generate summary.'
        );
      } finally {
        setSummaryLoading(false);
      }
    },
    [
      bridge,
      settings.aiEnabled,
      settings.aiPersonality,
      settings.petName,
      dailyStats,
      weeklyStats.totalFocusMinutes,
      weeklyStats.streakDays,
    ]
  );

  const clearAllSessions = useCallback(async () => {
    await bridge.clearSessions();
    setSessions([]);
    setTimer(createInitialTimerState(settings, Date.now()));
  }, [bridge, settings]);

  useEffect(() => {
    if (!bridge.onTimerCommand) return;
    return bridge.onTimerCommand((cmd) => {
      if (cmd === 'toggle') {
        if (timer.status === 'running') handlePause();
        else handleStart();
      } else if (cmd === 'skip') {
        handleSkip();
      } else if (cmd === 'reset') {
        handleReset();
      }
    });
  }, [bridge, timer.status, handlePause, handleStart, handleSkip, handleReset]);

  return {
    hydrated,
    isElectron: bridge.isElectron,
    settings,
    updateSettings,
    timer,
    sessions,
    customPets,
    activeCustomPet,
    dailyStats,
    weeklyStats,
    chatHistory,
    displays,
    primaryDisplay,
    petPosition,
    fsm,
    behaviourLog,
    petAnimation,
    setManualAnimation,
    facing,
    setFacing,
    speechBubble,
    setSpeechBubble,
    breakReminderOpen,
    setBreakReminderOpen,
    entertainmentProp,
    aiLoading,
    aiError,
    setAiError,
    dailySummary,
    summaryLoading,
    handleStart,
    handlePause,
    handleResume,
    handleReset,
    handleSkip,
    handleSnooze,
    selectBreakActivity,
    handlePetClick,
    handleMovePet,
    handleSnapTaskbar,
    triggerEntertainment,
    saveCustomPetProfile,
    deleteCustomPetProfile,
    activatePetProfile,
    sendCompanionMessage,
    requestDailySummary,
    analyzePetPhoto: bridge.analyzePetPhoto?.bind(bridge),
    clearAllSessions,
    notifyUser: bridge.notifyUser.bind(bridge),
    minimizeToTray: bridge.minimizeToTray.bind(bridge),
  };
}
