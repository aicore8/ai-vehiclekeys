import {
  EntityState,
  online,
  plateOf,
  stateBoolean,
} from "@aicore8/lib/server";
import { BIKE_LOCK_BAG } from "common/keys";
import { settings } from "./content";
import { keys } from "./keys";
import { owners } from "./owners";

/** Model hash -> jobs whose on-duty members hold its key, built again when the panel changes. */
let jobModels = new Map<number, string[]>();
let builtFrom: unknown = null;

function jobsFor(model: number): string[] | undefined {
  const rows = settings.value.jobVehicles;
  if (rows !== builtFrom) {
    builtFrom = rows;
    jobModels = new Map();
    for (const r of rows) {
      const hash = GetHashKey(r.model) >>> 0;
      jobModels.set(hash, [...(jobModels.get(hash) ?? []), r.job]);
    }
  }
  return jobModels.get(model);
}

/**
 * Key access to a vehicle entity: a key to its plate, or, for a vehicle nobody owns, an on-duty member of a job listed
 * for its model (kora_vehiclekeys job vehicles, GPL-3.0). An owned car of a listed model stays its owner's.
 */
export function hasAccess(source: number, vehicle: number): boolean {
  const plate = plateOf(vehicle);
  if (keys.has(source, plate)) return true;
  const jobs = jobsFor(GetEntityModel(vehicle) >>> 0);
  if (!jobs || owners.get(plate)) return false;
  return online.allows(source, { jobs, gangs: [], grades: {}, onDuty: true });
}

/** Bikes and bicycles: GTA cannot lock their doors, so the lock is the entity bag (only the server writes it). */
const bikeLock = new EntityState(BIKE_LOCK_BAG, stateBoolean);
export const isBike = (vehicle: number) => GetVehicleType(vehicle) === "bike";

export function isLocked(vehicle: number): boolean {
  return isBike(vehicle)
    ? bikeLock.get(vehicle) === true
    : GetVehicleDoorLockStatus(vehicle) >= 2;
}

export function setLocked(vehicle: number, locked: boolean): void {
  if (isBike(vehicle)) bikeLock.set(vehicle, locked);
  else SetVehicleDoorsLocked(vehicle, locked ? 2 : 1);
}
