'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getDesktopBridge } from '@/services/desktopBridge';
import { generateOfflineDailySummary, generateOfflineReply } from '@/services/offlineCompanion';
import { computeTaskbarSnapPosition } from '@/services/petPositioning';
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
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [displays, setDisplays] = useState<MonitorDisplay[]>([]);
  const [petPosition, setPetPosition] = useState<PetCoordinates>({
    x: 1180,
    y: 680,
  });
  const [manualAnimation, setManualAnimation] =
    useState<PetAnimationState | null>(null);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [breakReminderOpen, setBreakReminderOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [dailySummary, setDailySummary] = useState<{
    text: string;
    source: 'gemini' | 'offline';
  } | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const reactionTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync Tailwind dark class with settings.theme
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Initial hydration from Electron IPC or browser storage
  useEffect(() => {
    let active = true;
    async function init() {
      const [loadedSettings, loadedTimer, loadedSessions, loadedChat, loadedDisplays] =
        await Promise.all([
          bridge.getSettings(),
          bridge.getTimerState(),
          bridge.getSessions(),
          bridge.getChatHistory(),
          bridge.getDisplays(),
        ]);

      if (!active) return;

      setSettings(loadedSettings);
      setTimer(loadedTimer);
      setSessions(loadedSessions);
      setChatHistory(loadedChat);
      setDisplays(loadedDisplays);

      const primaryDisplay =
        loadedDisplays.find((d) => d.id === loadedSettings.selectedMonitorId) ??
        loadedDisplays[0];
      if (loadedSettings.petPosition && !loadedSettings.taskbarSnap) {
        setPetPosition(loadedSettings.petPosition);
      } else if (primaryDisplay) {
        const size = Math.round(112 * loadedSettings.petScale);
        setPetPosition(
          computeTaskbarSnapPosition(primaryDisplay, size, size + 24, 28)
        );
      }
      setHydrated(true);
    }
    init();
    return () => {
      active = false;
    };
  }, [bridge]);

  // Update displays on window resize in browser mode
  useEffect(() => {
    if (bridge.isElectron || typeof window === 'undefined') return;
    const onResize = async () => {
      const nextDisplays = await bridge.getDisplays();
      setDisplays(nextDisplays);
      if (settings.taskbarSnap && nextDisplays[0]) {
        const size = Math.round(112 * settings.petScale);
        setPetPosition(
          computeTaskbarSnapPosition(nextDisplays[0], size, size + 24, 28)
        );
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [bridge, settings.taskbarSnap, settings.petScale]);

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

  // Derived pet animation state from timer phase when no transient reaction is active
  const petAnimation: PetAnimationState = useMemo(() => {
    if (manualAnimation) return manualAnimation;
    if (timer.status === 'running' || timer.status === 'snoozed') {
      return timer.phase === 'work' ? 'working' : 'idle';
    }
    if (timer.status === 'paused') {
      return 'sleeping';
    }
    return 'idle';
  }, [manualAnimation, timer.status, timer.phase]);

  // Timer 1-second tick loop + automatic phase transition handling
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
          triggerReaction('happy', 3200);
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
              ? `Break finished. Starting your ${settings.workMinutes}-minute focus cycle.`
              : `Break finished. Ready when you want to start your next focus block.`
          );
          triggerReaction('working', 2400);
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

      // Update idle timer durations immediately if timer is idle on the matching phase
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
    triggerReaction('happy', 1200);
  }, [bridge, triggerReaction]);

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
    const reactions: PetAnimationState[] = ['happy', 'surprised', 'happy'];
    const chosen = reactions[Math.floor(Math.random() * reactions.length)];
    triggerReaction(chosen, 1600);
    const messages = [
      `${settings.petName} leans into your hand with a warm wag.`,
      `Steady focus wins the day! ${settings.petName} is cheering beside your taskbar.`,
      `Remember to unclench your jaw and drop your shoulders.`,
    ];
    setSpeechBubble(messages[Math.floor(Math.random() * messages.length)]);
  }, [settings.petName, triggerReaction]);

  const handleMovePet = useCallback(
    (coords: PetCoordinates) => {
      setPetPosition(coords);
      bridge.movePetWindow(coords);
    },
    [bridge]
  );

  const handleSnapTaskbar = useCallback(
    async (monitorId?: string) => {
      const targetId = monitorId ?? settings.selectedMonitorId;
      const coords = await bridge.snapPetToTaskbar(targetId);
      setPetPosition(coords);
      await updateSettings({
        taskbarSnap: true,
        selectedMonitorId: targetId,
        petPosition: coords,
      });
      triggerReaction('happy', 1100);
    },
    [bridge, settings.selectedMonitorId, updateSettings, triggerReaction]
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

  const clearChat = useCallback(async () => {
    await bridge.clearChatHistory();
    setChatHistory([]);
    setAiError(null);
  }, [bridge]);

  // Listen for Electron tray timer commands
  useEffect(() => {
    if (!bridge.onTimerCommand) return;
    return bridge.onTimerCommand((cmd) => {
      if (cmd === 'toggle') {
        if (timer.status === 'running') {
          handlePause();
        } else {
          handleStart();
        }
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
    dailyStats,
    weeklyStats,
    chatHistory,
    displays,
    petPosition,
    petAnimation,
    setManualAnimation,
    facing,
    setFacing,
    speechBubble,
    setSpeechBubble,
    breakReminderOpen,
    setBreakReminderOpen,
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
    sendCompanionMessage,
    requestDailySummary,
    clearAllSessions,
    clearChat,
    notifyUser: bridge.notifyUser.bind(bridge),
    minimizeToTray: bridge.minimizeToTray.bind(bridge),
  };
}
