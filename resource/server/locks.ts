import {
  notify,
  onClientCallback,
  onClientEvent,
  playersNear,
  vehicleNearPlayer,
} from "@aicore8/lib/server";
import { fail, oneArg, readId } from "@aicore8/lib/shared";
import { Locale } from "common";
import { EVENTS } from "common/keys";
import { settings } from "./content";
import { hasAccess, isLocked, setLocked } from "./access";

onClientCallback(EVENTS.check, { args: oneArg(readId) }, (source, netId) => {
  const vehicle = vehicleNearPlayer(source, netId, { metres: 6 });
  return vehicle !== 0 && hasAccess(source, vehicle);
});

onClientCallback(
  EVENTS.toggleLock,
  // Each toggle reaches everyone within 30 m: two a second at most.
  { args: oneArg(readId), lock: true, rate: { count: 2, windowMs: 1000 } },
  (source, netId) => {
    const vehicle = vehicleNearPlayer(source, netId, {
      metres: settings.value.lockDistance,
    });
    if (!vehicle) return fail("KEYS_ERR_FAR");
    if (!hasAccess(source, vehicle)) return fail("KEYS_ERR_NO_KEY");
    const locked = isLocked(vehicle);
    setLocked(vehicle, !locked);
    // Lights and sound for the players around (kora_vehiclekeys feedback); the holder plays their own.
    for (const player of playersNear(source, 30))
      if (player !== source)
        emitNet(EVENTS.lockFeedback, player, netId, !locked);
    notify(
      source,
      Locale(locked ? "KEYS_UNLOCKED" : "KEYS_LOCKED"),
      "success",
      2000,
    );
    return { ok: true, locked: !locked };
  },
);

/** GTA's "locked but can be damaged" (parked cars): the ped smashes a window to get in. */
const BREAK_IN_LOCK = 7;

onClientEvent(
  EVENTS.lockParked,
  { args: oneArg(readId), rate: { count: 2, windowMs: 1000 } },
  (source, netId) => {
    if (!settings.value.noWindowSmash) return;
    const vehicle = vehicleNearPlayer(source, netId, { metres: 10 });
    if (vehicle && GetVehicleDoorLockStatus(vehicle) === BREAK_IN_LOCK)
      SetVehicleDoorsLocked(vehicle, 2);
  },
);
