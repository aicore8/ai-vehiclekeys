import type { PanelSchema } from "@aicore8/shared";

const pct = { type: "number", min: 0, max: 100, integer: true } as const;
const secs = { type: "number", min: 1, max: 120, integer: true } as const;

/** ai-vehiclekeys' panel: lock reach and lockpicking odds. */
export const keysSchema: PanelSchema = {
  title: "ADMIN_TITLE",
  icon: "key",
  files: {
    settings: {
      kind: "settings",
      sync: "all",
      sections: {
        lockDistance: { type: "number", min: 2, max: 30, integer: true },
        noWindowSmash: { type: "bool" },
        unlockChance: pct,
        unlockSeconds: secs,
        hotwireChance: pct,
        hotwireSeconds: secs,
        breakChance: pct,
        minigame: { type: "enum", values: ["off", "skillCheck", "lockpick"] },
        minigameDifficulty: {
          type: "enum",
          values: ["easy", "medium", "hard"],
        },
        breakOnSuccess: { ...pct, optional: true },
        advancedBonus: { ...pct, optional: true },
        advancedBreakChance: { ...pct, optional: true },
        jobVehicles: {
          type: "list",
          max: 200,
          optional: true,
          of: {
            type: "object",
            fields: {
              job: { type: "text", min: 1, max: 32 },
              model: { type: "text", min: 1, max: 32 },
            },
          },
        },
      },
    },
  },
  tabs: [
    {
      id: "settings",
      file: "settings",
      icon: "key",
      label: "ADMIN_TAB_SETTINGS",
      desc: "ADMIN_TAB_SETTINGS_DESC",
      cards: [
        {
          icon: "lock",
          title: "ADMIN_C_LOCK",
          desc: "ADMIN_C_LOCK_DESC",
          fields: [
            {
              widget: "number",
              path: "lockDistance",
              label: "ADMIN_F_LOCK_DISTANCE",
              hint: "ADMIN_H_LOCK_DISTANCE",
              min: 2,
              max: 30,
              unit: "m",
            },
            {
              widget: "switch",
              path: "noWindowSmash",
              label: "ADMIN_F_NO_WINDOW_SMASH",
              hint: "ADMIN_H_NO_WINDOW_SMASH",
            },
          ],
        },
        {
          icon: "screwdriver-wrench",
          title: "ADMIN_C_LOCKPICK",
          desc: "ADMIN_C_LOCKPICK_DESC",
          fields: [
            {
              widget: "number",
              path: "unlockChance",
              label: "ADMIN_F_UNLOCK_CHANCE",
              hint: "ADMIN_H_UNLOCK_CHANCE",
              min: 0,
              max: 100,
              unit: "%",
            },
            {
              widget: "number",
              path: "unlockSeconds",
              label: "ADMIN_F_UNLOCK_SECONDS",
              min: 1,
              max: 60,
              unit: "s",
            },
            {
              widget: "number",
              path: "hotwireChance",
              label: "ADMIN_F_HOTWIRE_CHANCE",
              hint: "ADMIN_H_HOTWIRE_CHANCE",
              min: 0,
              max: 100,
              unit: "%",
            },
            {
              widget: "number",
              path: "hotwireSeconds",
              label: "ADMIN_F_HOTWIRE_SECONDS",
              min: 1,
              max: 120,
              unit: "s",
            },
            {
              widget: "number",
              path: "breakChance",
              label: "ADMIN_F_BREAK_CHANCE",
              hint: "ADMIN_H_BREAK_CHANCE",
              min: 0,
              max: 100,
              unit: "%",
            },
            {
              widget: "number",
              path: "breakOnSuccess",
              label: "ADMIN_F_BREAK_ON_SUCCESS",
              hint: "ADMIN_H_BREAK_ON_SUCCESS",
              min: 0,
              max: 100,
              unit: "%",
            },
            {
              widget: "number",
              path: "advancedBonus",
              label: "ADMIN_F_ADVANCED_BONUS",
              hint: "ADMIN_H_ADVANCED_BONUS",
              min: 0,
              max: 100,
              unit: "%",
            },
            {
              widget: "number",
              path: "advancedBreakChance",
              label: "ADMIN_F_ADVANCED_BREAK",
              min: 0,
              max: 100,
              unit: "%",
            },
            {
              widget: "select",
              path: "minigame",
              label: "ADMIN_F_MINIGAME",
              hint: "ADMIN_H_MINIGAME",
              options: [
                { value: "off", label: "ADMIN_O_MINIGAME_OFF" },
                { value: "skillCheck", label: "ADMIN_O_MINIGAME_SKILL" },
                { value: "lockpick", label: "ADMIN_O_MINIGAME_LOCKPICK" },
              ],
            },
            {
              widget: "select",
              path: "minigameDifficulty",
              label: "ADMIN_F_MINIGAME_DIFFICULTY",
              showIf: { path: "minigame", values: ["skillCheck", "lockpick"] },
              options: [
                { value: "easy", label: "ADMIN_O_EASY" },
                { value: "medium", label: "ADMIN_O_MEDIUM" },
                { value: "hard", label: "ADMIN_O_HARD" },
              ],
            },
          ],
        },
        {
          icon: "car",
          title: "ADMIN_C_JOB_VEHICLES",
          desc: "ADMIN_C_JOB_VEHICLES_DESC",
          fields: [
            {
              widget: "list",
              path: "jobVehicles",
              label: "ADMIN_F_JOB_VEHICLES",
              addLabel: "ADMIN_ADD_JOB_VEHICLE",
              max: 200,
              newRow: { job: "police", model: "police" },
              rows: [
                { widget: "text", path: "job", label: "ADMIN_F_JOB" },
                { widget: "text", path: "model", label: "ADMIN_F_MODEL" },
              ],
            },
          ],
        },
      ],
    },
  ],
};
