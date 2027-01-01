---
title: The hass object and contexts
description: How components get their data. The hass object that holds everything, and the Lit contexts that give a component only the part it needs.
order: 2
---

The frontend keeps the state of Home Assistant in one object, `hass`. It holds the registries, the configuration, the user, the translations, and the functions to call Core, and it gives access to the states of all entities. Whenever one of those changes, the frontend makes a new `hass` object with new versions of only the parts that changed.

That makes it cheap to check for a change: compare by reference.

```ts
const changed = newHass.areas !== oldHass.areas;
```

Entity states are the exception. They change many times a minute, so a state change does not make a new `hass`. The frontend keeps them in one store that changes in place, and a component follows only the entities it shows. See [Entity states](#entity-states).

## Three ways to get the data

**The `hass` property.** Panels, cards, and many components get `hass` set as a property, and pass it down to their children. It is simple, and it is the public API for [custom cards and panels](/frontend/custom-ui/). The downside: a new `hass` arrives on every change of the registries, the configuration, and the rest of its data, so a component that takes `hass` checks or rerenders more often than it needs to, and it hides what data the component actually depends on.

**Contexts.** The root element provides the same data as a set of [Lit contexts](https://lit.dev/docs/data/context/), split by topic. A component consumes only the contexts it reads, and updates only when those change.

**Entity states.** A component that shows entities follows them through the entity state store, with `@consumeEntityState`, `@consumeEntityStates`, or `@consumeStates`. It updates only when one of its entities changes. This is the main way to read entity states in the frontend.

For new code in the frontend: leaf components consume the narrowest context that covers what they read. Containers that own `hass` and pass it on may keep the property.

## The contexts

The contexts are defined in `src/data/context/index.ts`.

| Context | Contains | Replaces |
| --- | --- | --- |
| `statesContext` | The states of all entities, as one record. Lazy, and kept for compatibility: see [Entity states](#entity-states) | `hass.states` |
| `entitiesContext` | The entity registry, for display | `hass.entities` |
| `devicesContext` | The device registry | `hass.devices` |
| `areasContext` | The area registry | `hass.areas` |
| `floorsContext` | The floor registry | `hass.floors` |
| `registriesContext` | All four registries together | |
| `servicesContext` | The available actions | `hass.services` |
| `internationalizationContext` | Language, locale, `localize`, and translation loaders | `hass.localize`, `hass.locale`, `hass.language` |
| `formattersContext` | The entity formatters | `hass.formatEntityState` and the others |
| `configContext` | Core configuration, the user, and auth | `hass.config`, `hass.user`, `hass.auth`, `hass.userData` |
| `connectionContext` | The WebSocket connection and its state | `hass.connection`, `hass.connected` |
| `apiContext` | The functions to call Core | `hass.callService`, `hass.callWS`, `hass.callApi`, and others |
| `uiContext` | Themes, panels, sidebar, and other UI state | `hass.themes`, `hass.panels`, and others |
| `narrowViewportContext` | Whether the main view uses the narrow layout | |
| `reducedMotionContext` | Whether the user prefers reduced motion | |

Some contexts are lazy: they subscribe only when the first component consumes them, and unsubscribe after the last one goes away. These are `statesContext`, `labelsContext`, `fullEntitiesContext`, `mapEntitiesContext`, `configEntriesContext`, `manifestsContext`, `triggerDescriptionsContext`, and `conditionDescriptionsContext`. `mapEntitiesContext` follows only the registry entries of zones, persons, and device trackers, with [`subscribe_entries`](/core/internals/websocket-api/#subscribe-to-entity-registry-entries).

Older single-value contexts, like `localizeContext`, `themesContext`, and `userContext`, are deprecated. Use the grouped ones.

## Consume a context

Import `consume` from `src/common/decorators/consume`, not from `@lit/context`. The `@lit/context` version rerenders the component on every change of every consumed context. The frontend's version leaves that to the field, and ESLint blocks the other one.

```ts
@state()
@consume({ context: labelsContext, subscribe: true })
private _labels?: LabelRegistryEntry[];
```

How you combine the decorators decides when the component renders:

- `@state()` with `@consume`: the component rerenders when the context changes.
- `@state()` with `@consume` and `@transform`: the component rerenders only when the transformed value changes.
- `@consume` alone: the field stays current, but never triggers a render. Use this for values you only read in event handlers, like `apiContext`.

To take one value out of a grouped context, add `@transform` from `src/common/decorators/transform`:

```ts
@state()
@consume({ context: uiContext, subscribe: true })
@transform<HomeAssistantUI, Themes>({
  transformer: ({ themes }) => themes,
})
private _themes!: Themes;
```

### One entity

For a component that shows one entity, `src/common/decorators/consume-context-entry.ts` has helpers that follow an entity ID held on the component:

```ts
@state()
@consumeEntityState({ entityIdPath: ["_config", "entity"] })
private _stateObj?: HassEntity;

@state()
@consumeEntityRegistryEntry({ entityIdPath: ["_config", "entity"] })
private _entity?: EntityRegistryDisplayEntry;

@state() @consumeLocalize()
private _localize!: LocalizeFunc;
```

`consumeEntityStates` does the same for a list of entity IDs, and keeps the previous record when none of those entities changed. More on both in [Entity states](#entity-states).

The button card in `src/panels/lovelace/cards/hui-button-card.ts` is the reference example of a component that uses contexts instead of `hass`.

### In a reactive controller

A reactive controller extends `ContextController` and declares its fields with `consumeContext()`, both from `src/common/decorators/consume.ts`. `@state()` and `@transform` don't work on controllers: call `host.requestUpdate()` when the host needs to render. `src/data/service-info-controller.ts` is an example.

## Entity states

The states of all entities live in an `EntityStatesHub`, defined in `src/state/entity-states-hub.ts`. It wraps a store from `home-assistant-js-websocket` that holds one `Map` of entity ID to state. The store changes in place when a state changes, and it notifies only the components that follow a changed entity. Targeted subscriptions do not copy the full states record, so while no `statesContext` consumer or legacy custom element is active, the cost of a state change depends on how many entities changed, not on how many entities your home has.

The hub is provided as `entityStatesHubContext`. It offers `get(entityId)`, the read-only `states` map, `ready`, `subscribe()` for every change, and `subscribeEntities()` for the changes of a list of entities. Components don't consume it directly. They use the decorators from `src/common/decorators/consume-context-entry.ts`:

| Decorator | Gives the component |
| --- | --- |
| `@consumeEntityState` | The state of one entity ID held on the component. |
| `@consumeEntityStates` | The states of a list of entity IDs, in one record. Missing entities are left out. |
| `@consumeStates` | The states of every entity that passes a `filter`, like all entities of one domain. |

On incremental state changes, `filter` runs only for the entities that changed (initial subscriptions and full store replacements scan all entities). While `when` returns `false`, the component does not subscribe at all, for example while a dialog is closed. List the host properties that `filter` or `when` read in `watch`: when one of them changes, all entities are checked again.

```ts
@state()
@consumeStates({
  filter: (entityId) => computeDomain(entityId) === "configurator",
  when: (host: MyDialog) => host._open,
  watch: ["_open"],
})
private _configurators: HassEntityStates = {};
```

Two things to keep in mind:

- The map of the hub changes in place, so never memoize on its identity. Memoize on the states you read from it.
- A custom `shouldUpdate` must let changes of the entity ID properties through. Otherwise the component stays subscribed to the previous entity.

A component whose entity IDs depend on other states may take the hub with `ContextSubscriptionController` and call `subscribeEntities()` itself. `ha-map` does this to follow the zones its people are in.

### The statesContext

`statesContext` gives the states of all entities as one plain record, like `hass.states` did. It is lazy: its provider subscribes to the shared `entityStatesColl` when the first component consumes it, and tears down that subscription after an idle grace period once the last consumer leaves. Once torn down, state changes no longer build the record.

A component that consumes it as a state rerenders on every state change in the home. Prefer the decorators above, or the hub itself, in dashboard cards and in any component that is always on the page. Keep `statesContext` for code that needs every state as a record.

### hass.states

The `hass` object of the frontend itself does not change when a state changes. Its `states` property is a getter that builds the record when you read it:

- Use it for a single read at a moment you choose: a [strategy](/glossary/strategy/), `getStubConfig`, an action handler, or the console of your browser.
- It never triggers a render. `newHass.states !== oldHass.states` is no longer a way to detect a change on this object. Follow entities with the decorators instead.
- Don't copy `hass` with a spread, like `{ ...hass }`. That reads the getter and builds the record. Copy the property descriptors instead, or use `withHassStates(hass, states)` from `src/state/legacy-hass-states.ts`, which sets `states` without reading the getter of the source.

### Custom elements

Custom cards, badges, rows, features, panels, card editors, and legacy custom strategies still expect a new `hass` on every state change. Their host keeps that working: while it holds a custom element, it activates a `LegacyHassStatesController` from `src/state/legacy-hass-states.ts`. The controller subscribes to `statesContext`, and hands the element a new `hass` with a fixed `states` snapshot on every state change. In custom UI, `newHass.states[entityId] !== oldHass.states[entityId]` keeps working, as [the hass object reference](/frontend/reference/hass-object/) shows.

The host passes every `hass` it sets on the element through `apply()` of the controller, so the `states` of each `hass` stay fixed and the element can tell one `hass` from the next.

## Outside the frontend

Custom cards and panels can request contexts too, without importing anything from the frontend, by firing a `context-request` event. [Custom cards](/frontend/custom-ui/card/#get-only-the-data-you-need) shows how.

The methods and properties of `hass` itself are listed in [the hass object reference](/frontend/reference/hass-object/).
