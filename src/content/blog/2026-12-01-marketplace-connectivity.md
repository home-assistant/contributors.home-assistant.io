---
title: "Filter the Marketplace on connectivity"
description: "Custom integrations can now say how they connect, like Zigbee, Bluetooth, or the cloud, and the Marketplace lets people filter on it."
date: 2026-12-01
authors:
  - Paulus Schoutsen
areas:
  - core
  - marketplace
---

Got a Zigbee stick, or a Bluetooth proxy? Then the first question you have about an integration is often: will it work with what I have?

Most integrations in core already answer that. Their manifest has a `connectivity` key, a list like `zigbee`, `bluetooth`, or `cloud`, and their documentation page shows it. Now custom integrations can join in.

## In the Marketplace

The Marketplace catalog now picks up the `connectivity` of custom integrations, and the Marketplace has a connectivity filter, next to the category filter. Pick Zigbee, and you see the integrations that talk Zigbee.

## Custom integrations

Add the key to your manifest:

```json title="manifest.json"
{
  "connectivity": ["bluetooth", "cloud"]
}
```

List every way your integration can reach its devices or service. Use the protocol, not the radio under it: a Matter device on Thread is `matter`, not `thread`. [Integration connectivity](/core/integrations/connectivity/) has all 22 values, and how to choose.

The key is optional. Hassfest warns about a value it doesn't know, the [HACS action](https://github.com/hacs/action) fails on it, and the catalog leaves it out. So check the list for the exact spelling. The [manifest reference](/core/integrations/manifest/#connectivity) has the details.

Add yours, and people looking for an integration that works with their setup can find it.
