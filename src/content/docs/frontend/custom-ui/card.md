---
title: Custom cards
description: Build your own dashboard card. The element, its configuration, sizing in the sections and masonry views, and the helpers the frontend offers.
order: 2
source: https://github.com/home-assistant/frontend/blob/dev/src/panels/lovelace/custom-card-helpers.ts
lastVerified: 2026-12-03
---

A custom card is a custom element that Home Assistant puts on a dashboard, just like a built-in card. It gets its configuration and the state of Home Assistant, and renders whatever you want.

## A first card

Create `www/state-card-example.js` in your configuration folder:

```js
class StateCardExample extends HTMLElement {
  // Called with the YAML configuration of the card. Throw an
  // error and Home Assistant shows it instead of the card.
  setConfig(config) {
    if (!config.entity) {
      throw new Error("You need to define an entity");
    }
    this._config = config;
    this._render();
  }

  // Called with a new hass object on every change in the home.
  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _render() {
    if (!this._config || !this._hass) {
      return;
    }

    const stateObj = this._hass.states[this._config.entity];
    const state = stateObj
      ? this._hass.formatEntityState(stateObj)
      : "not found";

    if (!this._content) {
      this.innerHTML = `<ha-card><div class="content"></div></ha-card>`;
      this._content = this.querySelector(".content");
      this._content.style.padding = "16px";
    }
    this._content.textContent = `${this._config.entity} is ${state}`;
  }

  // Height in the masonry view, in units of 50 pixels.
  getCardSize() {
    return 1;
  }

  // Size in the grid of the sections view.
  getGridOptions() {
    return { columns: 6, rows: 1, min_rows: 1 };
  }
}

customElements.define("state-card-example", StateCardExample);
```

[Register it as a resource](/frontend/custom-ui/resources/) with the URL `/local/state-card-example.js` and the type **JavaScript module**. Then add it to a dashboard in YAML:

```yaml
type: custom:state-card-example
entity: light.living_room
```

The tag name you register, `state-card-example`, becomes the type `custom:state-card-example`.

`ha-card` is the element the built-in cards use for their background, border, and shadow. Use it, so your card looks like the others and follows the theme. Like every `ha-*` element, it is not a promised API, see [which tools to use](/frontend/custom-ui/#which-tools-to-use).

## The card API

| Member | Required | What it does |
| --- | --- | --- |
| `setConfig(config)` | Yes | Receives the configuration. Called rarely: when the card is created, and when the configuration changes. Throw an `Error` for an invalid configuration. |
| `hass` | | Set with a new `hass` object whenever the state of Home Assistant changes. That is often. Only update what changed. |
| `getCardSize()` | | The height of the card in the masonry view, as a number or a promise of a number. 1 is 50 pixels. Defaults to 1. |
| `getGridOptions()` | | The size of the card in the sections view. |
| `preview` | | Set to `true` when the card is shown in the card editor. |

The `hass` object is described in the [hass object reference](/frontend/reference/hass-object/). Its formatters, like `hass.formatEntityState()` and `hass.formatEntityName()`, turn states and names into text in the language and units of the user. Use them instead of showing raw states.

## Sizing in the sections view

A section is a grid of 12 columns. Rows are 56 pixels high, with 8 pixels between them. `getGridOptions()` tells the grid how big your card is by default, and how far users can resize it:

| Option | Default | Meaning |
| --- | --- | --- |
| `columns` | `12` | Number of columns, or `"full"` for the full width. |
| `rows` | `"auto"` | Number of rows. With `"auto"`, the card is as high as its content and can't be resized in height. |
| `min_columns`, `max_columns` | | Limits for the width. |
| `min_rows`, `max_rows` | | Limits for the height. |

Without `getGridOptions()`, the card takes the full width of the section, and its height follows its content.

Use multiples of 3 for `columns`, like 3, 6, 9, or 12. Those line up with the other cards. A card of `rows: 2` is 120 pixels high: two rows of 56 pixels and one gap of 8.

```js
getGridOptions() {
  return { columns: 6, rows: 2, min_rows: 2 };
}
```

## Sizing in the masonry view

The masonry view places cards in columns, and uses `getCardSize()` to spread them evenly. When you ask another element for its size, wait until it is defined, because cards are loaded lazily:

```js
await customElements.whenDefined(element.localName);
return element.getCardSize();
```

## Get only the data you need

`hass` changes on every state change in the home, even when nothing your card shows changed. A card can ask for just a part of the data instead, by requesting a [context](/frontend/architecture/hass-and-contexts/). Fire a `context-request` event when the card is added to the page:

```js
connectedCallback() {
  const event = new CustomEvent("context-request", {
    bubbles: true,
    composed: true,
  });
  event.context = "states";
  event.subscribe = true;
  event.callback = (states, unsubscribe) => {
    this._unsubscribe = unsubscribe;
    this._states = states;
    this._render();
  };
  this.dispatchEvent(event);
}

disconnectedCallback() {
  this._unsubscribe?.();
  this._unsubscribe = undefined;
}
```

The callback gets the value of the context, and with `subscribe` set, it is called again on every change. Always unsubscribe when the card is removed. The keys of the contexts, like `states`, `entities`, `hassApi`, and `hassInternationalization`, are defined in [`src/data/context/index.ts`](https://github.com/home-assistant/frontend/blob/dev/src/data/context/index.ts).

### Find entities and devices

The [registries](/glossary/registry/) are in `hass` too, as `hass.entities`, `hass.devices`, `hass.areas`, and `hass.floors`, and in the contexts of the same names. To find the entities of a device, filter `hass.entities`, which leaves disabled entities out:

```js
const entityIds = Object.values(hass.entities)
  .filter((entity) => entity.device_id === deviceId)
  .map((entity) => entity.entity_id);
```

The device of an entity is `hass.devices[hass.entities[entityId]?.device_id]`. When an entity in `hass.entities` is added, removed, or changed, `hass.entities` becomes a new object, so compare it with `!==` to know when to look again.

`hass.entities` only has the fields the interface needs. When your card needs more, like the `unique_id`, `config_entry_id`, or `options` of an entity, ask for just the entities you need:

```js
const entries = await hass.callWS({
  type: "config/entity_registry/get_entries",
  entity_ids: entityIds,
});
```

The result is keyed by entity ID, with `null` for an ID that is not in the registry.

Avoid `config/entity_registry/list` in a card, and the `extendedEntities` context, which loads the same list. That list has every entity in the registry, disabled ones included, with more fields for each than `hass.entities` has, and the dashboard has to download and parse all of it on top of what it already loaded.

On one Home Assistant 2026.12 installation with 4,523 registry entries, 2,800 of them disabled, the list was 2.8 MB of JSON, compared with 261 KB for [`config/entity_registry/list_for_display`](/core/internals/websocket-api/#list-entities-for-display), which `hass.entities` is built from. On a 1 GB Android tablet connected to it, fetching and parsing the full list took 1.4 to 1.7 seconds over 3 runs.

To check your own installation, run this in the browser console on a dashboard. It prints the number of entries, the size of the JSON in characters, and the time it took in milliseconds:

```js
const hass = document.querySelector("home-assistant").hass;
const start = performance.now();
const list = await hass.callWS({ type: "config/entity_registry/list" });
const ms = performance.now() - start;
console.log(list.length, JSON.stringify(list).length, ms);
```

To keep the entries from `get_entries` current, subscribe with `config/entity_registry/subscribe_entries` instead of calling it again. The command is available since Home Assistant 2027.1, and older versions reject it with `unknown_command`. The first event has the entries of all the IDs you named, and later events only the ones that changed, so merge each event into what you have. A `null` entry is an entity that is not in the registry.

`subscribeMessage()` resolves only after Home Assistant Core answers. Keep its promise instead of awaiting it, so a card that is removed before then can still unsubscribe. Here, `this._entityIds` holds the IDs to follow, like `entityIds` above:

```js
connectedCallback() {
  this._subscribeEntries();
}

set hass(hass) {
  this._hass = hass;
  this._subscribeEntries();
}

_subscribeEntries() {
  if (this._subscription || !this._hass || !this.isConnected) {
    return;
  }
  const { connection } = this._hass;
  this._entries = {};
  // After a reconnect, start again from an empty map
  this._onReady = () => {
    this._entries = {};
  };
  connection.addEventListener("ready", this._onReady);
  this._subscription = connection.subscribeMessage(
    (changes) => {
      this._entries = { ...this._entries, ...changes };
      this._render();
    },
    {
      type: "config/entity_registry/subscribe_entries",
      entity_ids: this._entityIds,
    }
  );
}

disconnectedCallback() {
  this._subscription?.then((unsubscribe) => unsubscribe());
  this._subscription = undefined;
  this._hass?.connection.removeEventListener("ready", this._onReady);
}
```

To follow every entity in some domains instead, disabled ones included, pass `domains: ["light", "switch"]` in place of `entity_ids`.

The sample empties the entries on the [`ready` event](https://github.com/home-assistant/home-assistant-js-websocket#events), because the first event after a reconnect doesn't say which ones were removed meanwhile. [Subscribe to entity registry entries](/core/internals/websocket-api/#subscribe-to-entity-registry-entries) has what the events hold.

## Card helpers

The frontend offers a few helpers to custom cards, for example to create a built-in card inside yours:

```js
const helpers = await window.loadCardHelpers();
const card = helpers.createCardElement({
  type: "tile",
  entity: "light.living_room",
});
card.hass = this._hass;
```

`loadCardHelpers()` is available once the dashboard panel is loaded. It returns:

- `createCardElement`, `createBadgeElement`, `createRowElement`, `createHeaderFooterElement`, and `createHuiElement`, to create built-in elements. An element created this way needs `hass` set, just like yours.
- `showAlertDialog`, `showConfirmationDialog`, `showPromptDialog`, and `showEnterCodeDialog`, to open the standard dialogs.
- `importMoreInfoControl`, to load the controls of the more-info dialog.
- `computeCssColor` and `computeCssVariableName`, to turn a theme color name into CSS, the way the built-in cards do. `computeCssColor("red")` returns `var(--red-color)`, and `computeCssVariableName("red")` returns `--red-color`. A value that isn't a theme color name, like `#ff0000`, comes back unchanged.
- `subscribeVisibility`, to follow [visibility conditions](#follow-visibility-conditions).

Newer helpers are missing in older versions of Home Assistant. The color helpers are there from Home Assistant 2026.12, and `subscribeVisibility` is newer still. Check that a helper exists before you use it, and keep working without it.

### Follow visibility conditions

A card that shows or hides its own parts, like the rows of a list, can use the same conditions as the **Visibility** tab of the card editor. `subscribeVisibility(hass, conditions, onChange, context)` evaluates them and calls `onChange` with `"visible"`, `"hidden"`, or `"unknown"`, every time the result changes. It reports `"unknown"` until Home Assistant has answered.

It returns an object with two functions. Call `update(hass)` with every new `hass`, so the conditions the browser checks itself are checked again. Call `unsubscribe()` when the card is removed.

Subscribe only once the card is on the page and has its first `hass`, which often arrives after `connectedCallback()`. The helpers load asynchronously, so check again after they have loaded, in case the card was removed in the meantime:

```js
connectedCallback() {
  this._subscribeVisibility();
}

set hass(hass) {
  this._hass = hass;
  if (this._visibility) {
    this._visibility.update(hass);
  } else {
    this._subscribeVisibility();
  }
  this._render();
}

disconnectedCallback() {
  this._visibility?.unsubscribe();
  this._visibility = undefined;
}

async _subscribeVisibility() {
  if (this._visibility || !this._hass || !this.isConnected) {
    return;
  }
  const helpers = await window.loadCardHelpers();
  if (this._visibility || !this.isConnected || !helpers.subscribeVisibility) {
    return;
  }
  this._visibility = helpers.subscribeVisibility(
    this._hass,
    [{ condition: "state", entity: "sun.sun", state: "above_horizon" }],
    (result) => {
      this._sunUp = result === "visible";
      this._render();
    }
  );
}
```

The optional `context` can hold an `entity_id`, for `state` and `numeric_state` conditions that leave out their entity.

## Make it accessible

People use dashboards with a screen reader, with only a keyboard, or on a phone with large text. [Accessibility](/design/foundations/accessibility/), in the Design area, has the requirements and frontend patterns to follow. For a custom card, most of it comes down to this:

- Use native elements for controls, like `<button>` and `<input>`. They work with a keyboard and tell screen readers what they are. A `<div>` with a `click` listener does neither.
- Give every control an accessible name. A button with visible text has one. A button with only an icon needs an `aria-label`.
- Keep a visible focus ring. When you change the look of a control, give it a `:focus-visible` style in place of the one you remove.
- Check every color pair for contrast in both light and dark themes. Prefer the theme variables so your card adapts to each theme.

The same goes for [card features](/frontend/custom-ui/card-feature/), badges, and the editor of your card.

The built-in cards in the frontend do all of this, so they are the best example to follow. Look at a card close to yours in [`src/panels/lovelace/cards/`](https://github.com/home-assistant/frontend/tree/dev/src/panels/lovelace/cards), and its features in [`src/panels/lovelace/card-features/`](https://github.com/home-assistant/frontend/tree/dev/src/panels/lovelace/card-features), to see how they name their controls and handle focus.

## Next steps

- Add a visual editor, and put your card in the card picker: [Card editor and picker](/frontend/custom-ui/card-editor/).
- Add quick controls to the tile card: [Custom card features](/frontend/custom-ui/card-feature/).
