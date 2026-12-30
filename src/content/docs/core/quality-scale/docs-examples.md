---
title: Document automation examples
description: "Gold rule docs-examples: the documentation gives automation examples or blueprints."
sidebarLabel: docs-examples
sidebarGroup: Gold
order: 6
---

This is a Gold rule. In `quality_scale.yaml`, it is called `docs-examples`.

The integration page on [home-assistant.io](https://www.home-assistant.io/) shows a few common or useful ways to automate with the integration. Give them as YAML [automation](/glossary/automation/) examples, or link to a [blueprint](/glossary/blueprint/). Blueprints can live in the `source/blueprints/integrations` folder of the [home-assistant.io repository](https://github.com/home-assistant/home-assistant.io/tree/current/source/blueprints/integrations), or on the [blueprint exchange](https://community.home-assistant.io/c/blueprints-exchange) of the forum.

Keep it to a handful. The integration page is not a collection of every automation someone ever wrote.

## Why it matters

Examples get users from "it is set up" to "it does something useful". A good example also shows how the entities and actions of the integration fit together, which teaches more than a list of entities can.

## Example

The section is named after the integration, starts with a short introduction, and gives each automation the way the reader builds it in the UI, with the YAML in a collapsible section:

```liquid
## Example device automation examples

Use the status LEDs of your device to show what happens at home, or turn
them off when they are not needed. Create an automation in
{% my automations title="**Settings** > **Automations & scenes**" %}
using one of the following examples.

{% include docs/paste_yaml_tip.md %}

### Automation: Turn off the status LEDs at night

The status LEDs are bright. Turn them off when the sun goes down.

- **Trigger**: Sun: after sunset
- **Action**: Turn off light
  - **Target**: Device LEDs (`light.device_leds`)

{% details "YAML example for turning off the LEDs at night" %}

Replace `light.device_leds` with the entity ID of the LEDs of your device.

{% example %}
automation: |
  alias: "Turn off the LEDs at night"
  triggers:
    - trigger: sun
      event: sunset
  actions:
    - action: light.turn_off
      target:
        entity_id: light.device_leds
{% endexample %}

{% enddetails %}
```

See [Write integration documentation](/writing/guides/integration/) and [automation examples](/writing/reference/integration-page/#automation-examples) in the integration page structure for where this section goes and how to write it.

## How it is checked

Checked in review, usually on the documentation pull request.

## Exceptions

Integrations that do not create entities or provide actions, or that only extend a feature of core, like a backup location, are exempt from this rule.
