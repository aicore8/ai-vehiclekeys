import { bool, int, record, str } from "@aicore8/lib/shared";

/** ai-vehiclekeys' contracts. No natives. */

export const EVENTS = {
  /** Callback: (netId) -> boolean, whether the player holds a key to the vehicle (asked on taking the driver seat). */
  check: "ai-vehiclekeys:check",
  /** Server -> owner: (netId) a key to this vehicle was given while sitting in it: the engine may start. */
  granted: "ai-vehiclekeys:client:granted",
  /** Callback: (netId) -> { ok, locked? } toggle the lock of a vehicle the player has a key to. */
  toggleLock: "ai-vehiclekeys:toggleLock",
  /** Callback: (netId) -> { ok } give a copy of this vehicle's key to the nearest player (both get a notification). */
  giveNearest: "ai-vehiclekeys:giveNearest",
  /** Client -> server: (netId) a parked car the player tries to enter has GTA's "break in" lock: lock it plainly. */
  lockParked: "ai-vehiclekeys:lockParked",
  /** Server -> players near: (netId, locked) someone locked or unlocked this vehicle (lights, sound). */
  lockFeedback: "ai-vehiclekeys:client:lockFeedback",
} as const;

/** Entity bag (server-written): a bike or bicycle is locked. GTA cannot lock a bike's doors (kora_vehiclekeys). */
export const BIKE_LOCK_BAG = "ai-vehiclekeys:bikeLocked";
export const LOCKPICK = "lockpick";
export const ADVANCED_LOCKPICK = "advancedlockpick";

/** On-duty members of a job hold the key of these models (kora_vehiclekeys job vehicles). */
export interface JobVehicle {
  job: string;
  model: string;
}

export interface Settings {
  /** Metres from the vehicle for the lock key. */
  lockDistance: number;
  /** Players never smash a window to get into a locked parked car: GTA's break-in lock (7) becomes a plain lock (2). */
  noWindowSmash: boolean;
  /** Percent chance a lockpick opens a locked door. */
  unlockChance: number;
  unlockSeconds: number;
  /** Percent chance a lockpick starts the engine from the driver seat (the player gets a key). */
  hotwireChance: number;
  hotwireSeconds: number;
  /** Percent chance the lockpick breaks on a failed try. */
  breakChance: number;
  /** Played before the progress bar; a lockpick broken in it is spent. */
  minigame: "off" | "skillCheck" | "lockpick";
  minigameDifficulty: "easy" | "medium" | "hard";
  /** Percent chance the lockpick breaks on a successful try too (kora_vehiclekeys). */
  breakOnSuccess: number;
  /** Advanced lockpick: added to both chances, and its own break chance on a failed try. */
  advancedBonus: number;
  advancedBreakChance: number;
  jobVehicles: JobVehicle[];
}

const MINIGAMES = ["off", "skillCheck", "lockpick"] as const;
const DIFFICULTIES = ["easy", "medium", "hard"] as const;
const oneOf = <T extends string>(
  list: readonly T[],
  v: unknown,
  fallback: T,
): T => list.find((x) => x === v) ?? fallback;

export function readSettings(raw: unknown): Settings {
  const s = record(raw);
  return {
    lockDistance: int(s.lockDistance, 6, 2, 30),
    noWindowSmash: bool(s.noWindowSmash, true),
    unlockChance: int(s.unlockChance, 60, 0, 100),
    unlockSeconds: int(s.unlockSeconds, 5, 1, 60),
    hotwireChance: int(s.hotwireChance, 35, 0, 100),
    hotwireSeconds: int(s.hotwireSeconds, 10, 1, 120),
    breakChance: int(s.breakChance, 25, 0, 100),
    minigame: oneOf(MINIGAMES, s.minigame, "lockpick"),
    minigameDifficulty: oneOf(DIFFICULTIES, s.minigameDifficulty, "medium"),
    breakOnSuccess: int(s.breakOnSuccess, 0, 0, 100),
    advancedBonus: int(s.advancedBonus, 20, 0, 100),
    advancedBreakChance: int(s.advancedBreakChance, 10, 0, 100),
    jobVehicles: (Array.isArray(s.jobVehicles) ? s.jobVehicles : []).flatMap(
      (v) => {
        const r = record(v);
        const job = str(r.job, "", 32);
        const model = str(r.model, "", 32);
        return job && model ? [{ job, model }] : [];
      },
    ),
  };
}
