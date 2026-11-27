import {
  isOnline,
  notify,
  onClientEvent,
  online,
  plateOf,
  provideExport,
  RateLimit,
  vehicleNearPlayer,
} from "@aicore8/lib/server";
import { normalizePlate, oneArg, readId, readText } from "@aicore8/lib/shared";
import { Locale } from "common";
import { hasAccess, isLocked, setLocked } from "./access";
import { keys } from "./keys";
import { owners } from "./owners";

/**
 * qb-vehiclekeys' API (`provide 'qb-vehiclekeys'`). Its client events (`vehiclekeys:client:SetOwner`,
 * `qb-vehiclekeys:client:AddKeys`) only ask the server here (`client/qb.ts`); a client never grants itself a key.
 * The server grants one when the vehicle is not owned, not locked, its plate is on no other vehicle, and the asker
 * created it in the last 15 s (or drives it when the server created it), at most 5 grants a minute. Trusted grant
 * from Kora's kora_vehiclekeys (`trustedBasis`, GPL-3.0).
 */

const SPAWN_WINDOW_MS = 15_000;
/** GTA population type of a vehicle made by a script (server or client). */
const POP_MISSION = 7;
/** Script-made vehicles: when, and the client that made it (0 = the server). */
const spawned = new Map<number, { at: number; creator: number }>();
const grants = new RateLimit(5, 60_000);

on("entityCreated", (entity: number) => {
  if (!DoesEntityExist(entity) || GetEntityType(entity) !== 2) return;
  if (GetEntityPopulationType(entity) !== POP_MISSION) return;
  spawned.set(entity, {
    at: GetGameTimer(),
    creator: Math.max(0, NetworkGetFirstEntityOwner(entity)),
  });
});
on("entityRemoved", (entity: number) => spawned.delete(entity));
on("playerDropped", () => grants.release(Number(globalThis.source)));

function plateOnOther(vehicle: number, plate: string): boolean {
  for (const other of GetAllVehicles() as number[])
    if (other !== vehicle && plateOf(other) === plate) return true;
  return false;
}

/** The cheap half of a trusted grant: unowned, unlocked, made by the asker (or the server with the asker driving) in the window. */
function trustedFresh(source: number, vehicle: number, plate: string): boolean {
  if (owners.get(plate) || isLocked(vehicle)) return false;
  const made = spawned.get(vehicle);
  if (!made || GetGameTimer() - made.at > SPAWN_WINDOW_MS) return false;
  return (
    made.creator === source ||
    (made.creator === 0 &&
      GetPedInVehicleSeat(vehicle, -1) === GetPlayerPed(String(source)))
  );
}

onClientEvent(
  "qb-vehiclekeys:server:AcquireVehicleKeys",
  { args: oneArg(readId), rate: { count: 3, windowMs: 1000 } },
  (source, netId) => {
    if (!online.character(source)) return;
    const vehicle = vehicleNearPlayer(source, netId, { metres: 8 });
    if (!vehicle) return;
    const plate = plateOf(vehicle);
    if (keys.has(source, plate) || !trustedFresh(source, vehicle, plate))
      return;
    // The token is taken right before the walk over every vehicle: the client's early asks (before the server sees
    // the driver) cost nothing, and the walk runs at most 5 times a minute per player.
    if (!grants.take(source) || plateOnOther(vehicle, plate)) return;
    keys.give(source, plate, true);
  },
);

/** (receiver | receivers, plate): copies of a key the giver holds, to players within 5 m. */
onClientEvent(
  "qb-vehiclekeys:server:GiveVehicleKeys",
  {
    args: (raw) => [raw[0], readText(raw[1], 16)] as const,
    rate: { count: 2, windowMs: 1000 },
  },
  (source, receiver, text) => {
    if (!text) return;
    const plate = normalizePlate(text);
    if (!keys.has(source, plate)) return;
    const list = (Array.isArray(receiver) ? receiver : [receiver]).slice(0, 8);
    const ped = GetPlayerPed(String(source));
    const [x = 0, y = 0, z = 0] = GetEntityCoords(ped);
    let given = false;
    for (const target of new Set(list)) {
      if (typeof target !== "number" || target === source || !isOnline(target))
        continue;
      if (!online.character(target)) continue;
      const [tx = 0, ty = 0, tz = 0] = GetEntityCoords(
        GetPlayerPed(String(target)),
      );
      if (Math.hypot(tx - x, ty - y, tz - z) > 5) continue;
      // Only a key the receiver did not hold yet is told (no notification spam).
      if (!keys.give(target, plate)) continue;
      notify(target, Locale("KEYS_RECEIVED", plate), "success");
      given = true;
    }
    if (given) notify(source, Locale("KEYS_GAVE", plate), "success");
  },
);

/** (netId, state): lock (2+) or unlock a vehicle the player holds the key of, within 10 m. */
onClientEvent(
  "qb-vehiclekeys:server:setVehLockState",
  {
    args: (raw) => {
      const netId = readId(raw[0]);
      return netId !== null && typeof raw[1] === "number"
        ? ([netId, raw[1]] as const)
        : null;
    },
  },
  (source, netId, state) => {
    const vehicle = vehicleNearPlayer(source, netId, { metres: 10 });
    if (vehicle && hasAccess(source, vehicle)) setLocked(vehicle, state >= 2);
  },
);

for (const name of [
  "qb-vehiclekeys:server:RemoveOwnKeys",
  "qb-vehiclekeys:server:RemoveVehicleKeys",
])
  onClientEvent(name, { args: oneArg((v) => readText(v, 16)) }, (source, p) =>
    keys.remove(source, p),
  );

// Server exports by plate, as qb-vehiclekeys.
provideExport(
  "qb-vehiclekeys",
  "GiveKeys",
  (source: unknown, plate: unknown) => {
    if (typeof source === "number" && typeof plate === "string")
      keys.give(source, plate);
  },
);
provideExport(
  "qb-vehiclekeys",
  "RemoveKeys",
  (source: unknown, plate: unknown) => {
    if (typeof source === "number" && typeof plate === "string")
      keys.remove(source, plate);
  },
);
provideExport(
  "qb-vehiclekeys",
  "HasKeys",
  (source: unknown, plate: unknown) =>
    typeof source === "number" &&
    typeof plate === "string" &&
    keys.has(source, plate),
);
