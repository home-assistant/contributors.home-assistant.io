---
title: "Show action, trigger, and condition fields based on other fields"
description: As of Home Assistant Core 2027.1, fields in services.yaml, triggers.yaml, and conditions.yaml can show only while other fields have certain values.
date: 2026-12-18
authors:
  - Paul Bottein
areas:
  - core
---

As of Home Assistant Core 2027.1, fields and sections in `services.yaml` take the same `visible` condition as [config flows, options flows, and blueprints](/blog/2026/10/21/form-fields-visible). A field then only shows in the action editor while other fields of the action have certain values.

```yaml
record:
  target:
    entity:
      domain: camera
  fields:
    mode:
      required: true
      default: snapshot
      selector:
        select:
          options:
            - snapshot
            - clip
    duration:
      required: true
      visible:
        field: mode
        value: clip
      selector:
        duration:
```

**Duration** only shows while **Mode** is set to `clip`, so it stays hidden with the default `snapshot`. Put `visible` on a section to hide the whole section. A hidden field is not required, and when it gets hidden while the action is edited, its value is removed from the action data.

Unlike config flows and blueprints, this only changes the action editor: actions written in YAML can still pass a hidden field. Keep validating every call in the schema of your action, and reject combinations that make no sense.

Read [show fields only when they apply](/core/integrations/actions/#show-fields-only-when-they-apply) for the available conditions and what hassfest checks.

Fields in `triggers.yaml` and `conditions.yaml` take the same `visible` condition. Read [show a field based on another field](/core/integrations/triggers-and-conditions/#show-a-field-based-on-another-field) for an example.
