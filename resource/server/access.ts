import { online, plateOf } from "@aicore8/lib/server";
import { BIKE_LOCK_BAG } from "common/keys";
import { settings } from "./content";
import { keys } from "./keys";

/**
 * Key access to a vehicle entity: a key to its plate, or an on-duty member of a job listed for its model
 * (kora_vehiclekeys job vehicles, GPL-3.0).
 */
export function hasAccess(source: number, vehicle: number): boolean {
  if (keys.has(source, plateOf(vehicle))) return true;
  const rows = settings.value.jobVehicles;
  if (rows.length === 0) return false;
  const model = GetEntityModel(vehicle) >>> 0;
  return rows.some(
    (r) =>
      GetHashKey(r.model) >>> 0 === model &&
      online.allows(source, {
        jobs: [r.job],
        gangs: [],
        grades: {},
        onDuty: true,
      }),
  );
}

/** Bikes and bicycles: GTA cannot lock their doors, so the lock is the entity bag. */
export const isBike = (vehicle: number) => GetVehicleType(vehicle) === "bike";

export function isLocked(vehicle: number): boolean {
  return isBike(vehicle)
    ? Entity(vehicle).state[BIKE_LOCK_BAG] === true
    : GetVehicleDoorLockStatus(vehicle) >= 2;
}

export function setLocked(vehicle: number, locked: boolean): void {
  if (isBike(vehicle)) Entity(vehicle).state.set(BIKE_LOCK_BAG, locked, true);
  else SetVehicleDoorsLocked(vehicle, locked ? 2 : 1);
}
