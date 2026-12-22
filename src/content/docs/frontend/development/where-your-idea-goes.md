---
title: Where your idea goes
description: Where to take an idea for the frontend before you build it, from going straight to a pull request to starting with a discussion, a task, or custom UI.
order: 0
---

This page is about ideas for the frontend, and where to take one before you build it. It's advice that helps your pull request arrive ready to review and wanted. The parts that are the same in every repository are in [Pull requests and reviews](/start/pull-requests/).

## Pick a route

Pick the route that fits your change, and combine them when more than one applies.

### Straight to a pull request

Bug fixes and documentation improvements can go straight to a pull request.

### A standards fix

A change that brings the interface in line with a published standard counts as its own conversation, and can go straight to a pull request. That means [WCAG 2.2](https://www.w3.org/TR/WCAG22/), such as [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) or [Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), at the AA level that [accessibility](/design/foundations/accessibility/) describes. It also means [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) and its [Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for how widgets behave, and the [HTML Living Standard](https://html.spec.whatwg.org/) for how browsers behave.

Cite the criterion or clause in the pull request, and make sure the change doesn't break an established pattern. If it does, start a [UX design discussion](#a-ux-design-discussion).

### Show it's wanted

For an interface change, it helps to link a conversation that shows people want it. That can be a [feature request](https://github.com/orgs/home-assistant/discussions), which [Where we talk](/start/where-we-talk/#feature-requests) explains how to write well, or a conversation in one of the community channels that [Where we talk](/start/where-we-talk/#by-area) lists. An interface change without one is likely to be questioned in review.

### Custom UI first

For something new that custom UI can do, like a card, card feature, badge, strategy, view layout, or panel, it often works best to build it outside the frontend first. [What you can build](/frontend/custom-ui/#what-you-can-build) links to the page for each of them. [Share it](/frontend/custom-ui/#share-it) explains how to publish it. Once people use it, propose bringing it in, in **#frontend** or with a feature request.

If a UX design discussion or a task has already designed, planned, or built it, follow those routes instead. The same goes for a change to the frontend itself, like a more-info view or a state card: see [extend the frontend](/frontend/extending/).

### A UX design discussion

This route is for a new option, feature, or interaction in the interface, or a shared component. It includes an architectural change that is conceived as something visual. Start in the [UX design discussions](https://github.com/OpenHomeFoundation/ux-design/discussions). [How we design](/design/how-we-design/) explains how that works.

### An architecture discussion

Some frontend changes need an architecture discussion, like one that also changes how Core behaves, its data model, or authentication, or one that affects how everyone builds on Home Assistant. [How decisions are made](/architecture/decisions/#when-something-is-an-architecture-question) explains what counts, and the steps. Start in the [architecture discussions](https://github.com/home-assistant/architecture/discussions): the architecture meeting has to approve the change before it goes in.

### Check planned work first

Planned work is written as tasks. [From idea to release](/roadmap/how-it-works/#tasks) explains what they are, and how to take one. Read the conversation on the task and on its epic before you start:

- **Is it ready?** A task has no approval marker, milestone, or usually a date, so the conversation is what tells you. Some epics work in stages, like [stages 1 to 3](https://github.com/home-assistant/epics/issues/149), and a task whose stage hasn't been reached isn't ready yet.
- **Is someone on it?** An unassigned task is open to anyone, so say on the task that you want to take it before you start. An assigned task belongs to someone else. A passing "I'll look at this" in a comment goes stale, from maintainers as well as contributors: treat it as good for about a week. After that, ask on the task before you start.
- **Is a redesign coming?** The design team, the product team, or a frontend maintainer may have written that the area is going to be redesigned, in a past pull request, a discussion, an epic, a task, or an issue. If so, wait, or ask there or in a [community channel](/start/where-we-talk/#by-area) whether your change is still wanted.

## Start with the easier path

Sometimes a small, technical change is the better start, because it makes the bigger feature possible later. Think of a URL query parameter, an event or hook that custom developers can use, or a strategy hook. A change like that often goes in on code review alone. The bigger debate can follow in the pull request, an issue, a feature request, or a community channel.

This is how it went for a few changes:

- A maintainer's query parameters for Marketplace searches were merged in three days, in [frontend#54787](https://github.com/home-assistant/frontend/pull/54787). A direct link to the Marketplace from the dialog to add an integration was [left for a product decision](https://github.com/home-assistant/frontend/pull/56788#issuecomment-7701594142).
- Small hooks that follow an existing pattern, and change nothing users see, usually merge within days, from outside contributors too. For example, [frontend#55935](https://github.com/home-assistant/frontend/pull/55935) made color helpers available to custom cards, and [frontend#28399](https://github.com/home-assistant/frontend/pull/28399) gave badges a visibility event that cards already had.
- Maintainers may ask for another shape, like [an event instead of a method](https://github.com/home-assistant/frontend/pull/26613#issuecomment-3206111134).
- A hook is judged like any other feature when it adds something users see, [opens up a part of the interface that is being redesigned](https://github.com/home-assistant/frontend/pull/54435#issuecomment-5892625491), makes the frontend [wait for custom code](https://github.com/home-assistant/frontend/pull/54087#issuecomment-5606238824), or makes it [give way to custom code](https://github.com/home-assistant/frontend/pull/55752#issuecomment-6738423713).

Is it too early for an architecture discussion, because the shape of your idea isn't settled? Start with a [feature request](/start/where-we-talk/#feature-requests) or a conversation in a community channel. [Discord](/start/where-we-talk/#discord) is the quickest place to ask "is this a good idea?", but chat scrolls away. Link the conversation or sum it up somewhere people can find it, like a feature request. That gives you a written record that people want it, and if it gets traction, someone close to the project can gather the details.

Make your idea appeal to others, not only to yourself. And if you need something small and specific that custom UI or a Marketplace integration can't do on its own, like an event your app can trigger on, it's fair to ask for that directly.
