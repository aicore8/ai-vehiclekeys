import {
  cache,
  EntityState,
  notify,
  onCache,
  stateBoolean,
} from "@aicore8/lib/client";
import { Locale } from "common";
import { BIKE_LOCK_BAG } from "common/keys";
import { seatKey } from "./give";

const bikeLock = new EntityState(BIKE_LOCK_BAG, stateBoolean);

/**
 * Locked bikes (kora_vehiclekeys, GPL-3.0): GTA cannot lock a bike, so the server keeps the lock in an entity bag and a
 * player without the key who gets on a locked bike is put off it (the key answer is the one the seat asks anyway).
 */
onCache("vehicle", (vehicle) => {
  if (vehicle === false) return;
  const model = GetEntityModel(vehicle);
  if (!IsThisModelABike(model) && !IsThisModelABicycle(model)) return;
  if (bikeLock.get(vehicle) !== true) return;
  void seatKey.ask(vehicle).then((held) => {
    if (held || cache.vehicle !== vehicle) return;
    TaskLeaveVehicle(cache.ped, vehicle, 16);
    notify(Locale("KEYS_BIKE_LOCKED"), "error");
  });
});
