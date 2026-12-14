---
title: Energy preferences WebSocket API changes
description: Home Assistant 2027.1 updates the Energy WebSocket API to a resource-based format and deprecates the legacy preference keys until 2028.1.
date: 2026-12-14
authors:
  - Petar Petrov
areas:
  - core
  - frontend
---

Home Assistant 2027.1 updates the Energy preferences format used by the WebSocket API (`energy/get_prefs`, `energy/save_prefs`, and `energy/validate`) and the frontend energy data collection. The legacy preference keys remain supported for backwards compatibility and are scheduled for removal in Home Assistant 2028.1.

If you maintain a custom dashboard card, custom frontend, or external WebSocket client that reads or writes Energy preferences, update it to use the new keys.

<!--truncate-->

## Background

Previously, each new resource type added its own top-level device list (`device_consumption`, `device_consumption_water`, `device_consumption_gas`, `device_consumption_heat`), and fixed costs used `"grid"` instead of `"electricity"`. As the Energy dashboard expands to support more resource types, storing all sources, devices, and fixed costs in three tagged lists avoids changing the schema whenever a new resource is added.

This change is implemented in [core PR #198252](https://github.com/home-assistant/core/pull/198252) (stacked on [core PR #198249](https://github.com/home-assistant/core/pull/198249)) and adopted by the frontend in [frontend PR #56891](https://github.com/home-assistant/frontend/pull/56891).

## What changed

### `energy/get_prefs` and `energy/save_prefs`

Energy preferences now use three top-level keys, where entries in each list carry a `resource` key (`"electricity"`, `"gas"`, `"water"`, or `"heat"` in 2027.1, with additional resource keys possible in later releases):

- `sources` replaces `energy_sources`. Each source carries `resource` and a role in `type` (`"meter"`, `"production"`, `"storage"`, or `"home"`), and bidirectional rate transforms use `rate_config` instead of `power_config`:
  - Legacy `"grid"` becomes `{ "resource": "electricity", "type": "meter" }` (with `rate_config`).
  - Legacy `"solar"` becomes `{ "resource": "electricity", "type": "production" }`.
  - Legacy `"battery"` becomes `{ "resource": "electricity", "type": "storage" }` (with `rate_config`).
  - Legacy `"home"` becomes `{ "resource": "electricity", "type": "home" }`.
  - Legacy `"gas"`, `"water"`, and `"heat"` become `{ "resource": "<name>", "type": "meter" }`.
- `devices` replaces `device_consumption`, `device_consumption_water`, `device_consumption_gas`, and `device_consumption_heat`.
- `fixed_costs` entries use `resource` instead of `type`, with `"electricity"` replacing `"grid"`.

New format:

```json
{
  "sources": [
    {
      "resource": "electricity",
      "type": "meter",
      "stat_energy_from": "sensor.grid_import"
    },
    {
      "resource": "electricity",
      "type": "production",
      "stat_energy_from": "sensor.solar_production"
    },
    {
      "resource": "electricity",
      "type": "storage",
      "stat_energy_from": "sensor.battery_discharge",
      "stat_energy_to": "sensor.battery_charge",
      "rate_config": {
        "stat_rate_inverted": "sensor.battery_power"
      }
    },
    {
      "resource": "water",
      "type": "meter",
      "stat_energy_from": "sensor.water_meter"
    }
  ],
  "devices": [
    {
      "resource": "electricity",
      "stat_consumption": "sensor.fridge_energy"
    },
    {
      "resource": "water",
      "stat_consumption": "sensor.shower_water"
    }
  ],
  "fixed_costs": [
    {
      "id": "standing_charge",
      "resource": "electricity",
      "name": "Standing charge",
      "number_amount": 0.62,
      "entity_amount": null,
      "period": "day"
    }
  ]
}
```

### `energy/validate`

Validation results now use `sources`, `devices`, and `fixed_costs`, matching the indices of the new preference lists.

### Frontend `EnergyData`

In the official frontend's energy collection (`hass.connection._energy_dashboard` / `EnergyData`), `waterUnit` and `gasUnit` are replaced by `units`, keyed by resource name (such as `units.electricity`, `units.gas`, `units.water`, `units.heat`).

## Backwards compatibility and deprecation

To give custom cards and external clients time to migrate, the WebSocket API serves both formats until Home Assistant 2028.1:

- `energy/get_prefs` returns `sources` (with `resource`, role `type`, and `rate_config`), `devices`, and `fixed_costs` alongside derived `energy_sources` (using the legacy `type` values and `power_config`), `device_consumption`, `device_consumption_gas`, `device_consumption_water`, `device_consumption_heat`, and `fixed_costs[].type`.
- `energy/validate` returns `sources`, `devices`, and `fixed_costs` alongside derived `energy_sources` and per-resource `device_consumption*` arrays.
- `energy/save_prefs` accepts either the new keys or the deprecated keys, logs a deprecation warning when deprecated keys are sent, and rejects requests that send conflicting updates for both a new key and its deprecated counterpart.

## Updating your client

Read `sources`, `devices`, and `fixed_costs[].resource`, with a fallback to the deprecated keys if you support Home Assistant releases before 2027.1:

```ts
const gridSources = prefs.sources
  ? prefs.sources.filter(
      (s) => s.resource === "electricity" && s.type === "meter"
    )
  : (prefs.energy_sources ?? []).filter((s) => s.type === "grid");

const waterDevices = prefs.devices
  ? prefs.devices.filter((d) => d.resource === "water")
  : (prefs.device_consumption_water ?? []);

const fixedCostResource = (cost) =>
  cost.resource ?? (cost.type === "grid" ? "electricity" : cost.type);

const waterUnit = energyData.units?.water ?? energyData.waterUnit;
```

When calling `energy/save_prefs` on Home Assistant 2027.1 or newer, send only `sources`, `devices`, and `fixed_costs` (with `resource`, without `type`).

## Timeline

1. Home Assistant 2027.1 adds `sources`, `devices`, and `fixed_costs[].resource` and deprecates `energy_sources`, `device_consumption*`, and `fixed_costs[].type`.
2. Home Assistant 2028.1 removes the deprecated WebSocket keys.
