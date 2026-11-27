import { cache, onServerEvent, requestAnimDict } from "@aicore8/lib/client";
import { readId } from "@aicore8/lib/shared";
import { EVENTS } from "common/keys";

/** Lock feedback (kora_vehiclekeys client/feedback.lua, GPL-3.0): the fob's sound and press, lights for others. */
const SOUNDS = "PI_Menu_Sounds";
const FOB = { dict: "anim@mp_player_intmenu@key_fob@", clip: "fob_click" };

export function playLockSound(vehicle: number, locked: boolean): void {
  PlaySoundFromEntity(
    -1,
    locked ? "Remote_Control_Close" : "Remote_Control_Open",
    vehicle,
    SOUNDS,
    false,
    0,
  );
}

export async function playFob(): Promise<void> {
  try {
    await requestAnimDict(FOB.dict);
  } catch {
    return;
  }
  TaskPlayAnim(
    cache.ped,
    FOB.dict,
    FOB.clip,
    8,
    -8,
    1000,
    48,
    0,
    false,
    false,
    false,
  );
  RemoveAnimDict(FOB.dict);
}

function flash(vehicle: number, times: number): void {
  if (times <= 0 || !DoesEntityExist(vehicle)) return;
  SetVehicleIndicatorLights(vehicle, 0, true);
  SetVehicleIndicatorLights(vehicle, 1, true);
  setTimeout(() => {
    if (!DoesEntityExist(vehicle)) return;
    SetVehicleIndicatorLights(vehicle, 0, false);
    SetVehicleIndicatorLights(vehicle, 1, false);
    setTimeout(() => flash(vehicle, times - 1), 150);
  }, 200);
}

onServerEvent(
  EVENTS.lockFeedback,
  {
    args: ([netId, locked]) => {
      const id = readId(netId);
      return id === null ? null : ([id, locked === true] as const);
    },
  },
  (id, locked) => {
    if (!NetworkDoesNetworkIdExist(id)) return;
    const vehicle = NetworkGetEntityFromNetworkId(id);
    if (!DoesEntityExist(vehicle)) return;
    playLockSound(vehicle, locked);
    flash(vehicle, 2);
  },
);
