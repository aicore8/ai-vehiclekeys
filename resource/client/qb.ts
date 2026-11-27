import {
  cache,
  nearestVehicle,
  onServerEvent,
  provideExport,
  triggerServerCallback,
  vehicleKeys,
} from "@aicore8/lib/client";
import { normalizePlate, readText, sleep } from "@aicore8/lib/shared";
import { EVENTS } from "common/keys";
import { seatKey } from "./give";

/**
 * qb-vehiclekeys' client API. `SetOwner` / `AddKeys` (fired by a script after it spawned a vehicle) only ask the
 * server (`server/qb.ts` decides); a vehicle that is new on the server may not be known yet, so the ask is repeated
 * every 400 ms for about 3 s until the server says the key is held. One loop per plate. Idea from kora_vehiclekeys'
 * `client/compat.lua` (GPL-3.0).
 */

const ATTEMPTS = 8;
const pending = new Set<string>();
const plateOfVehicle = (vehicle: number) =>
  normalizePlate(GetVehicleNumberPlateText(vehicle));

function vehicleWith(plate: string): number {
  if (cache.vehicle !== false && plateOfVehicle(cache.vehicle) === plate)
    return cache.vehicle;
  return nearestVehicle(15, {
    networked: true,
    filter: (v) => plateOfVehicle(v) === plate,
  });
}

async function askKey(value: unknown): Promise<void> {
  const text = readText(value, 16);
  if (!text) return;
  const plate = normalizePlate(text);
  if (pending.has(plate)) return;
  pending.add(plate);
  try {
    for (let i = 0; i < ATTEMPTS; i++) {
      const vehicle = vehicleWith(plate);
      if (vehicle && NetworkGetEntityIsNetworked(vehicle)) {
        const netId = NetworkGetNetworkIdFromEntity(vehicle);
        emitNet("qb-vehiclekeys:server:AcquireVehicleKeys", netId);
        await sleep(400);
        const held = await triggerServerCallback(EVENTS.check, [netId]).catch(
          () => false,
        );
        if (held === true) return;
      } else await sleep(400);
    }
  } finally {
    pending.delete(plate);
  }
}

const removeKey = (value: unknown) => {
  const plate = readText(value, 16);
  if (plate) emitNet("qb-vehiclekeys:server:RemoveOwnKeys", plate);
};
const plateArg = (raw: unknown[]) => [raw[0]] as const;

// Fired locally by client scripts and from the server by server scripts; a second fire while asking is ignored.
for (const name of ["vehiclekeys:client:SetOwner", "qb-vehiclekeys:client:AddKeys"]) {
  on(name, (plate: unknown) => void askKey(plate));
  onServerEvent(name, { args: plateArg }, (plate) => askKey(plate));
}
on("qb-vehiclekeys:client:RemoveKeys", removeKey);
onServerEvent("qb-vehiclekeys:client:RemoveKeys", { args: plateArg }, removeKey);

/** `exports['qb-vehiclekeys']:HasKeys(plate)`: the seat's answer for the vehicle the player sits in, else ai-core's mirror. */
provideExport("qb-vehiclekeys", "HasKeys", (value: unknown) => {
  const text = readText(value, 16);
  if (!text) return false;
  const plate = normalizePlate(text);
  if (cache.vehicle !== false && plateOfVehicle(cache.vehicle) === plate)
    return seatKey.held;
  return vehicleKeys.has(plate);
});
