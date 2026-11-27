import {
  onCharacter,
  online,
  plateOf,
  PlayerMap,
  vehicleOf,
} from "@aicore8/lib/server";
import { normalizePlate } from "@aicore8/lib/shared";
import { EVENTS } from "common/keys";
import { owners } from "./owners";

/**
 * Who may drive and lock what. Owned vehicles: their character owner, or members of their job / gang (owner from the
 * ai-vehicles mirror in `owners.ts`; the player's character, jobs and gangs from lib `online`). Other keys (given by
 * scripts, hotwired) live for the character's session. Clients ask when they take a driver seat; nothing is pushed.
 */
class Keys {
  private readonly extra = new PlayerMap<Set<string>>();
  /**
   * Plates of keys granted on trust (qb-vehiclekeys' AcquireVehicleKeys: an unowned fresh vehicle) and every copy
   * of them, with their holders. When such a plate turns out to be owned (an offline owner's stored car, whose plate
   * a cheater copied onto a fresh vehicle), those keys go.
   */
  private readonly trusted = new Map<string, Set<number>>();

  constructor() {
    owners.onOwned((plate) => this.revokeTrusted(plate));
  }

  load(source: number): void {
    this.extra.set(source, new Set());
  }

  drop(source: number): void {
    // A trusted holder always has the plate in its own set: only those are looked up, not every trusted plate.
    for (const plate of this.extra.get(source) ?? [])
      this.untrust(source, plate);
    this.extra.delete(source);
  }

  private untrust(source: number, plate: string): void {
    const holders = this.trusted.get(plate);
    if (!holders) return;
    holders.delete(source);
    if (holders.size === 0) this.trusted.delete(plate);
  }

  private revokeTrusted(plate: string): void {
    const holders = this.trusted.get(plate);
    if (!holders) return;
    this.trusted.delete(plate);
    for (const source of holders) this.extra.get(source)?.delete(plate);
  }

  /** Whether the player holds a key to the plate (given, hotwired, or the owned vehicle's owner / fleet member). */
  has(source: number, plate: string): boolean {
    const p = normalizePlate(plate);
    if (this.extra.get(source)?.has(p)) return true;
    const owner = owners.get(p);
    if (!owner) return false;
    const { type, id } = owner;
    if (type === "character") return String(online.charId(source) ?? "") === id;
    // A fleet vehicle: any member of its job / gang (any grade, on duty or not).
    return online.allows(source, {
      jobs: type === "job" ? [id] : [],
      gangs: type === "gang" ? [id] : [],
      grades: {},
      onDuty: false,
    });
  }

  /** Gives a session key; false when the player already had it (or is not loaded). */
  give(source: number, plate: string, onTrust = false): boolean {
    const set = this.extra.get(source);
    const p = normalizePlate(plate);
    if (!set || set.has(p)) return false;
    set.add(p);
    // A trusted grant, or a copy of one, is remembered so an owner showing up takes it back.
    if (onTrust || this.trusted.has(p)) {
      const holders = this.trusted.get(p) ?? new Set<number>();
      holders.add(source);
      this.trusted.set(p, holders);
    }
    // Sitting in that vehicle right now (hotwired, or a script handed the key): the engine may start.
    const vehicle = vehicleOf(source);
    if (vehicle && plateOf(vehicle) === p)
      emitNet(EVENTS.granted, source, NetworkGetNetworkIdFromEntity(vehicle));
    return true;
  }

  remove(source: number, plate: string): void {
    const p = normalizePlate(plate);
    this.extra.get(source)?.delete(p);
    this.untrust(source, p);
  }
}

export const keys = new Keys();

// Also the players already in the game after a restart of this resource.
onCharacter({
  loaded: (source) => keys.load(source),
  unloaded: (source) => keys.drop(source),
});
