---
title: Where your idea goes
description: The kinds of change in the frontend, and where to take each one before you build it, like straight to a pull request, a discussion, or custom UI.
order: 0
---

You have an idea for the frontend. This page helps you work out what kind of change it is, and where to take it before you build it, so your pull request arrives wanted and ready to review. It's advice, not a set of rules. [Pull requests and reviews](/start/pull-requests/) covers what is the same in every repository.

## Kinds of change

Where to start depends on what your change does, not on how much code it takes. One line can add an option that everyone has to learn.

| Kind of change | What it is | Where to start |
| --- | --- | --- |
| Bug fix | Something doesn't work as it was meant to. Documentation fixes count too. | [Pull request](#straight-to-a-pull-request) |
| Standards fix | The interface doesn't follow a published web or accessibility standard. | [Pull request](#straight-to-a-pull-request) |
| Existing pattern in a new place | The interface already does this somewhere else, and you add it where it's missing. | [Pull request](#straight-to-a-pull-request) |
| Small technical change | Something for people who build on the frontend or link to it. Nothing changes for everyone else. | [Small technical changes](#small-technical-changes) |
| New feature | Something people can see or use that isn't there yet, like an option, a card, or a screen. | [Custom UI](#custom-ui-first) if it can do it, otherwise [talk about it first](#talk-about-it-first) |
| Backend change | Something behind the frontend has to change too. | [The backend](#when-it-changes-the-backend-too), then the row that fits the frontend part |

Does more than one fit? It's better to split your change up, so that each pull request does one thing. For example, send in the bug fix on its own, and [start a conversation](#talk-about-it-first) about the option you'd like to add.

A reviewer may point you here when your change turns out to be a different kind than you thought. That isn't a no to your idea. It means the next step is somewhere else.

The **Type of change** boxes in the pull request template are a different list, and you can only check one of them. An existing pattern in a new place is a **New feature** there, and so is a small technical change.

## Straight to a pull request

Bug fixes, standards fixes, and existing patterns in a new place don't need a conversation first. If there is an issue for it, link it. For an existing pattern, show where the interface already uses it. [Open a pull request](/frontend/development/pull-requests/) explains what else a reviewer needs from you.

For a standards fix, the standard already makes the case, so cite the criterion or clause. These standards count here:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for accessibility, at the AA level that [Accessibility](/design/foundations/accessibility/) describes. For example, [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) or [Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) and its [Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for how widgets behave.
- The [HTML Living Standard](https://html.spec.whatwg.org/) for how browsers behave.

If the fix would break an established pattern, [start with a design discussion](#start-with-a-design-discussion) instead.

## Small technical changes

A small technical change is often merged after a code review, without a conversation first. Think of a URL query parameter, a theme variable, or a hook for custom UI. A hook is a place where the frontend lets custom code join in, like an event that a custom card can send or listen to, or a function it can use. The [card helpers](/frontend/custom-ui/card/#card-helpers) are an example.

Are you building custom UI or an integration, and missing something that only the frontend can give you? Open a pull request for just that part. It's also a good first step when a bigger feature isn't moving: the small part can go in now, and the rest can follow once it's settled. Leave the bigger feature out of the pull request, and [talk about it](#talk-about-it-first) in its own place.

It's a new feature after all when it does one of these:

- It adds something people see.
- It opens up a part of the interface that is being redesigned.
- It makes the frontend wait for custom code before it shows anything.
- It lets custom code replace a built-in component.

## Is it already planned?

Someone may already be planning the feature you have in mind. Planned work is written as tasks, and [From idea to release](/roadmap/how-it-works/#tasks) explains what they are. Before you start, read the conversation on the task and on its epic to find out:

- **Is it ready?** Nothing on a task marks it as approved, and it usually has no date, so the conversation is what tells you. Some epics are delivered in stages, like [the new navigation](https://github.com/home-assistant/epics/issues/149). A task isn't ready until its stage is reached.
- **Is someone on it?** Check for an assignee or an open pull request. That doesn't have to stop you, and you don't need to claim the task before you start. You can both learn from how the other solves it, and sometimes the other person will ask you to finish the work.
- **Is a redesign coming?** Search the epics, tasks, issues, discussions, and earlier pull requests for the part of the interface you want to change. If the design, product, or frontend team has plans for it, hold off for now, or [ask](/start/where-we-talk/) if your change still makes sense.

## Custom UI first

Does your feature already have an [approved design](#start-with-a-design-discussion) or a [task](#is-it-already-planned)? Then you can skip this step. Otherwise, a new feature often does best outside the frontend at first. You gain experience with it, and you can improve it faster.

This goes for anything custom UI can be: a card, card feature, badge, strategy, view layout, or panel. A new option on a built-in card, or a change to a settings page or a more-info view, can't be custom UI, so [talk about it first](#talk-about-it-first).

1. Build it as custom UI. [What you can build](/frontend/custom-ui/#what-you-can-build) links to the page for each kind.
2. Publish it, so people can use it. [Share it](/frontend/custom-ui/#share-it) explains how.
3. Once people use it, propose bringing it into the frontend. The next section lists the places for that.

It isn't only for new ideas. Maybe an update changed a card or badge you use, or you'd like it to work in a very different way. You can build your own version, share it in the Marketplace, and find out if other people prefer it too. Keep in mind that it's yours to maintain. The frontend's own components aren't a public library, so they [can change in any release](/frontend/custom-ui/#which-tools-to-use).

## Talk about it first

For a new feature, the conversation comes before the pull request. By the time you open one, people agree that they want it, and they mostly agree on how it should work. What's left is the review: maintainers look at the code, and sometimes a designer looks at how it turned out.

A pull request is for questions about the code, not for working out what to build. Mostly technical people follow pull requests, while [the people we design for](/design/users/) are a much wider group. Pick a place where all of them can join in, and give your idea its own thread:

- **A [feature request](/start/where-we-talk/#feature-requests)** shows that people want it. Others can vote and tell you how they would use it, and it stays easy to find. The product team reviews popular requests, and may take your idea further.
- **A [design discussion](#start-with-a-design-discussion)** is for how it should look and work.
- **[Discord](/start/where-we-talk/#discord) and the [other places where the community meets](/community/reference/channels/)** are good for a first reaction. Chat scrolls away, so sum up what came out of it in a feature request.

Explain which problem your idea solves, and what other people get out of it. A rough idea is enough to start with. When people like it, someone who knows the project well can often help you work it out.

Then link the conversation in your pull request. Without one, a new feature is likely to be questioned in review.

## Start with a design discussion

How a new feature looks and works is a design question, so settle it before you write the code. A change to how a shared component looks or behaves starts the same way. A bug fix in one doesn't.

The [UX design discussions](https://github.com/OpenHomeFoundation/ux-design/discussions) are the place for it, and you don't need a finished design to start. Pick the category that fits what you have:

- **Ideation** is for early ideas and problems, before there is a concrete design.
- **Design review** is for feedback on a mockup or a prototype.
- **Design system** is for shared components.

[How we design](/design/how-we-design/) explains the other categories, and the steps from idea to decision.

Before you build it, check that the discussion has settled. That's when there is a decision, or when a designer or frontend maintainer agrees with the proposal and no big questions are left open. A quiet discussion isn't a yes. It usually means that it's not a priority right now.

## Show it with a proof of concept

Sometimes people need to see your idea working before they can tell whether it's right. That's what a proof of concept is for: a working version that you share in the discussion, not as a pull request. Two kinds work well:

- **A branch in your [fork](/glossary/fork/)** that others can run. Add screenshots or a short video from a real Home Assistant, and explain what it does and what to try. If you can host a preview, like the [demo](https://demo.home-assistant.io/), link that too.
- **Custom UI or an integration in the Marketplace** that people can install and use. A [live demo](/frontend/custom-ui/demo/) lets people try a card on a web page first.

A proof of concept helps the discussion along, but it isn't a go-ahead for a pull request. Expect to change it once the design has settled.

## When it changes the backend too

Some ideas for the frontend need a change in the backend: Core, the Supervisor, or another part that runs behind the interface. [Repositories](/architecture/repositories/) lists them. For example, a value that other cards, automations, and assistants could use too is better calculated in Core than in the frontend.

Most backend changes can go straight to a pull request in their own repository. Link it from the frontend one, which [waits until the backend change is merged](/frontend/development/review-and-release/#changes-that-need-the-backend).

A change that affects how everyone builds on Home Assistant, like a new type of entity or a big change to an existing one, needs an architecture discussion first. That is about how Home Assistant itself is built, not about the design of the interface, so your idea may need both conversations. [How decisions are made](/architecture/decisions/#when-something-is-an-architecture-question) explains which changes need one. If yours does, start in the [architecture discussions](https://github.com/home-assistant/architecture/discussions): the architecture meeting has to approve the change before it goes in.

## How it went for others

These are only a few examples, and what's right for one part of the interface changes over time. For your own change, look for newer ones among the [merged](https://github.com/home-assistant/frontend/pulls?q=is%3Apr+is%3Amerged+sort%3Aupdated-desc) and [closed](https://github.com/home-assistant/frontend/pulls?q=is%3Apr+is%3Aclosed+is%3Aunmerged+sort%3Aupdated-desc) pull requests for the same part of the interface.

### Ready for a pull request

These were merged within hours or a few days:

- **An existing pattern in a new place.** The Matter page got the number of offline devices that the Zigbee page already had, in [frontend#53949](https://github.com/home-assistant/frontend/pull/53949). Activity got the same date range presets as History, in [frontend#54273](https://github.com/home-assistant/frontend/pull/54273).
- **A theme variable.** Themes can set the background of the list in the media browser since [frontend#56456](https://github.com/home-assistant/frontend/pull/56456).
- **A hook for custom UI.** Custom cards can use the color helpers of the frontend since [frontend#55935](https://github.com/home-assistant/frontend/pull/55935), and badges respond to the same kind of visibility event as cards since [frontend#28399](https://github.com/home-assistant/frontend/pull/28399).
- **A hook, built a little differently.** For opening the automation editor from custom UI, the maintainers asked for an event, so that cards could use it too. The author changed it, and it was merged, in [frontend#26613](https://github.com/home-assistant/frontend/pull/26613).

### Better with a conversation first

These were closed within a few days, and each reply says why, or what would help:

- **The area was being redesigned.** [Dividers for the sidebar](https://github.com/home-assistant/frontend/pull/54094) came while the design team was working on new navigation.
- **It wasn't clear who needed it.** For [copying several entity IDs at once](https://github.com/home-assistant/frontend/pull/56538), the maintainer suggested a feature request.
- **It worked well as custom UI.** [A card feature that shows the state](https://github.com/home-assistant/frontend/pull/54051) would have shown the state twice on a card. A maintainer liked the custom version that the author already had.
- **It changed a type of entity.** [Playing recordings from a camera](https://github.com/home-assistant/frontend/pull/54927) needed an architecture discussion first, because it changed what a camera entity is.
- **It was a bug, not an option.** [An option to stop a chart from catching your scroll](https://github.com/home-assistant/frontend/pull/53926) was closed because the scrolling itself should be fixed.
