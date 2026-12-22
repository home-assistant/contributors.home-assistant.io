---
title: Pull requests and reviews
description: How to open a pull request that is easy to review, what happens after you open it, and how to help it get merged. For every repository.
sidebarLabel: Pull requests and reviews
order: 4
---

A [pull request](/glossary/pull-request/) is how a change gets into Home Assistant, whether it's code, documentation, or a design token. This page explains the parts that are the same in every repository. Each area adds its own details, like the [Core development guides](/core/development/) or [reviews in the frontend](/frontend/development/review-and-release/).

New to GitHub? Words like fork, branch, commit, and push are explained in [Use GitHub, without being a developer](/start/github/). It also walks you through a first pull request entirely in your browser, no software needed.

## Before you open it

### Check that it fits

A bug fix or a documentation improvement can go straight to a pull request, in every repository. So can most work on Core and its integrations: [how decisions are made](/architecture/decisions/) explains which changes there need a discussion first.

Changes to the interface, in the frontend and elsewhere, work a little differently. A new option, feature, or interaction is something everyone who uses Home Assistant has to learn, so the conversation comes first. That way your pull request is ready to review and wanted, and doesn't have to change course after you built it.

Opening a pull request doesn't decide that a change goes in: the maintainers do. All architecture decisions are recorded in the [architecture repository](https://github.com/home-assistant/architecture). Your change has to follow them.

### Where your idea goes

Pick the route that fits your change, and combine them when more than one applies:

- **Straight to a pull request.** Bug fixes and documentation improvements. In Core, a new feature in an integration, or a new integration that is ready for core, goes this way too: see [how decisions are made](/architecture/decisions/).
- **A standards fix.** A change that brings the interface in line with a published standard counts as its own conversation, and can go straight to a pull request. That means [WCAG 2.2](https://www.w3.org/TR/WCAG22/), such as [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) or [Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), at the AA level that [accessibility](/design/foundations/accessibility/) describes. It also means [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/) and its [Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) for how widgets behave, and the [HTML Living Standard](https://html.spec.whatwg.org/) for how browsers behave. Cite the criterion or clause in the pull request, and make sure the change doesn't break an established pattern. If it does, start a UX design discussion.
- **Show it's wanted.** For an interface change, it helps to link a conversation that shows people want it. That can be a [feature request](https://github.com/orgs/home-assistant/discussions), which [Where we talk](/start/where-we-talk/#feature-requests) explains how to write well, or a conversation in one of the community channels that [Where we talk](/start/where-we-talk/#by-area) lists. An interface change without one is likely to be questioned in review.
- **Custom UI first.** For something new that custom UI can do, like a card, card feature, badge, strategy, view layout, or panel, it often works best to build it outside the frontend first. [What you can build](/frontend/custom-ui/#what-you-can-build) links to the page for each of them. [Share it](/frontend/custom-ui/#share-it) explains how to publish it. Once people use it, propose bringing it in, in **#frontend** or with a feature request. If a UX design discussion or a task has already designed, planned, or built it, follow those routes instead. The same goes for a change to the frontend itself, like a more-info view or a state card: see [extend the frontend](/frontend/extending/).
- **A UX design discussion.** A new option, feature, or interaction in the interface, or a shared component. This includes an architectural frontend change that is conceived as something visual. Start in the [UX design discussions](https://github.com/OpenHomeFoundation/ux-design/discussions). [How we design](/design/how-we-design/) explains how that works.
- **An architecture discussion.** Required for a change to how Core behaves, to its data model, to authentication, or to anything else architectural, including a frontend change that needs one. Start in the [architecture discussions](https://github.com/home-assistant/architecture/discussions): the architecture meeting has to approve the change before it goes in. [How architecture decisions are made](/architecture/decisions/) explains the steps.
- **Check planned work first.** Planned work is written as [tasks](/roadmap/how-it-works/#tasks), issues in the repository where the work happens. Read the conversation on the task and on its epic before you start:
  - **Is it ready?** A task has no approval marker, milestone, or usually a date, so the conversation is what tells you. Some epics work in stages, like [stages 1 to 3](https://github.com/home-assistant/epics/issues/149), and a task whose stage hasn't been reached isn't ready yet.
  - **Is someone on it?** An unassigned task is open to anyone, so say on the task that you want to take it before you start. An assigned task belongs to someone else. A passing "I'll look at this" in a comment goes stale, from maintainers as well as contributors: treat it as good for about a week. After that, ask on the task before you start.
  - **Is a redesign coming?** The design team, the product team, or a frontend maintainer may have written that the area is going to be redesigned, in a past pull request, a discussion, an epic, a task, or an issue. If so, wait, or ask there or in a [community channel](/start/where-we-talk/#by-area) whether your change is still wanted.

### Start with the easier path

Sometimes a small, technical change is the better start, because it makes the bigger feature possible later. Think of a URL query parameter, an event or hook that custom developers can use, or a strategy hook. A change like that often goes in on code review alone. The bigger debate can follow in the pull request, an issue, a feature request, or a community channel.

This is how it went for a few changes in the frontend:

- A maintainer's query parameters for Marketplace searches were merged in three days, in [frontend#54787](https://github.com/home-assistant/frontend/pull/54787). A direct link to the Marketplace from the dialog to add an integration was [left for a product decision](https://github.com/home-assistant/frontend/pull/56788#issuecomment-7701594142).
- Small hooks that follow an existing pattern, and change nothing users see, usually merge within days, from outside contributors too. For example, [frontend#55935](https://github.com/home-assistant/frontend/pull/55935) made color helpers available to custom cards, and [frontend#28399](https://github.com/home-assistant/frontend/pull/28399) gave badges a visibility event that cards already had.
- Maintainers may ask for another shape, like [an event instead of a method](https://github.com/home-assistant/frontend/pull/26613#issuecomment-3206111134).
- A hook is judged like any other feature when it adds something users see, [opens up a part of the interface that is being redesigned](https://github.com/home-assistant/frontend/pull/54435#issuecomment-5892625491), makes the frontend [wait for custom code](https://github.com/home-assistant/frontend/pull/54087#issuecomment-5606238824), or makes it [give way to custom code](https://github.com/home-assistant/frontend/pull/55752#issuecomment-6738423713).

Is it too early for an architecture discussion, because the shape of your idea isn't settled? Start with a [feature request](/start/where-we-talk/#feature-requests) or a conversation in a community channel. [Discord](/start/where-we-talk/#discord) is the quickest place to ask "is this a good idea?", but chat scrolls away. Link the conversation or sum it up somewhere people can find it, like a feature request. That gives you a written record that people want it, and if it gets traction, someone close to the project can gather the details.

Make your idea appeal to others, not only to yourself. And if you need something small and specific that custom UI or a Marketplace integration can't do on its own, like an event your app can trigger on, it's fair to ask for that directly.

### Keep it small

A pull request should do one thing: fix one bug, add one feature, or update one page. Noticed something else along the way? Put it in a separate pull request.

Small pull requests get reviewed faster. More people can review them, they conflict less often, and a good review of a small change catches more than a quick look at a big one. Many small pull requests aren't less efficient. They're more efficient.

A dependency update goes in its own pull request too, with a link to the release notes or the changes between the two versions, so reviewers can check what changed.

### Test it

Run your change and check that it works, or for documentation, that it looks right. It sounds obvious, but it saves a whole review round when it doesn't.

### Start from the latest version

A [branch](/glossary/branch/) is a separate line of changes, so your work doesn't mix with anything else. Create a new one for every pull request, based on the latest version of the main branch of the repository. That's `dev` for Home Assistant Core and the frontend, for example, and `current` or `next` for the documentation. The guides of each area tell you which branch to use.

Your [fork](/glossary/fork/), your own copy of the repository, doesn't update by itself. If you made it a while ago, it may be behind: pull in the latest changes before you start.

### Fill out the template

Every repository has a pull request template. Use it, and don't remove its sections. Write a clear title, and a description that explains *why* you make this change, not only what it does. Link the issue it fixes. If you used AI tools, follow the [AI policy](/start/ai-policy/): you must be able to explain every change in your own words. Several templates ask about it with a checkbox. [What the pull request templates ask](/start/ai-policy/#what-the-pull-request-templates-ask) lists them.

## After you open it

### The bots go first

Within minutes, a few things happen automatically:

- **The CLA check.** In the code repositories, a bot asks you to sign the [Contributor License Agreement](/start/licensing/) the first time you contribute. Until you do, your pull request can't be merged.
- **Labels.** Bots label your pull request, for example by the type of change or the integration it touches. Labels help maintainers find the pull requests they can review.
- **Integration owners.** If you change an integration, GitHub asks its [integration owners](/glossary/integration-owner/) for a review. Other files can have owners too, listed in the `CODEOWNERS` file of the repository.
- **CI.** Automated checks build your change, run the tests, and check the style. A red cross means something failed. Open the details, fix what's related to your change, and push again: send your new commits to the branch of your pull request, and the checks run again. See [CI](/glossary/ci/). Can't make sense of a failure? Ask in a comment on the pull request.

If a check fails because of your change, mark your pull request as a draft while you fix it. That tells reviewers it isn't ready yet. If you're sure the failure has nothing to do with your change, leave it open and mention it.

### Waiting for a review

This is the hard part. Reviews take time, from hours to weeks, and nothing is guaranteed. There are always more pull requests than reviewers.

Some things are generally picked up sooner: bug fixes, small changes, and pull requests with tests. Big pull requests, or ones that need someone with specific knowledge, take longer.

While you wait:

- **Keep it up to date.** A merge conflict means someone else changed the same lines as you, and Git can't combine the two by itself. GitHub shows it on your pull request. Fix it, and update your branch with the latest changes if it's been a while. [When GitHub says there is a conflict](/start/github/#when-github-says-there-is-a-conflict) shows how, in the browser.
- **Look at it again.** A day later, you often spot something yourself.
- **Review someone else's work.** It's the best way to make the queue move, for everyone. Testing a pull request and commenting "I tried this with my device, and it works" is already a useful review.

Don't ping maintainers or integration owners to ask for a review, not in the pull request and not in private messages. The bots notify the right people. Asking for a review in the description is redundant too: opening the pull request already does that.

### Review comments

At some point, a reviewer comments on your work, or asks for changes. That isn't personal. Reviewers want the same thing you do: a better Home Assistant. Ask if you don't understand a comment. Push back, politely, if you think a reviewer is wrong. Explain why.

In many repositories, a bot turns your pull request into a draft when a reviewer requests changes. Once you've handled every comment and the checks pass, select **Ready for review**. The bot then lets the reviewers know you're done.

Some projects use AI tools to help with reviews. Treat their comments like any other review comment: if you think one is wrong, say so briefly. Maintainers have the final say.

### Stale and locked

A pull request or issue without activity for a while gets the `stale` label from a bot, with a comment. If nothing happens after that, the bot closes it. Any activity resets the clock: if you're still waiting for a review, a comment is enough. Some labels, like `no-stale`, keep a bot away.

Once something is closed, another bot locks the conversation after a while. After that, only people with write access to the repository can comment. Found the same problem again? Open a new issue, and link the old one.

The timings differ per repository:

| Repository | Issue goes stale after | Pull request goes stale after | Closed after the label | Locked after closing |
| --- | --- | --- | --- | --- |
| [core](https://github.com/home-assistant/core/blob/dev/.github/workflows/stale.yml) | 90 days | 60 days | 7 days | Issues 30 days, pull requests 1 day |
| [frontend](https://github.com/home-assistant/frontend/blob/dev/.github/workflows/stale.yaml) | 90 days | 60 days | 7 days | Issues 30 days, pull requests 1 day |
| [home-assistant.io](https://github.com/home-assistant/home-assistant.io/blob/current/.github/workflows/stale.yml) | 60 days | 60 days | 7 days | Issues 30 days, pull requests 1 day |
| [supervisor](https://github.com/home-assistant/supervisor/blob/main/.github/workflows/stale.yml) | 30 days (bugs only) | 30 days | 7 days | Issues 30 days, pull requests 1 day |
| [operating-system](https://github.com/home-assistant/operating-system/blob/dev/.github/workflows/stale.yml) | 90 days | 90 days | 7 days | Issues 30 days, pull requests 7 days |
| [addons](https://github.com/home-assistant/addons/blob/master/.github/workflows/stale.yml) | 30 days | Not set | 7 days | Not set |
| android | Not active | Not active | Not active | Not set |
| iOS | Not set | Not set | Not set | Not set |

The links go to the configuration of each repository, in its `.github` folder. The lock timings are in `lock.yml` (`lock.yaml` in the frontend), next to it. The android repository still has a [`stale.yml`](https://github.com/home-assistant/android/blob/main/.github/stale.yml) for an older bot (90 days for issues, 30 for pull requests), but that bot hasn't labeled anything there since 2021.

## Being a good neighbor

- Don't open more than five pull requests at a time. Wait until some are merged before you open more.
- Don't open pull requests that depend on other pull requests that aren't merged yet.
- Only open a pull request you plan to finish. If you can't continue, say so and close it. There's no shame in that. If you're stuck, ask for help on [Discord](/start/where-we-talk/).

## It's merged

Congratulations, and thank you. You made Home Assistant better for everyone who uses it.

Most changes reach users in the next release. A fix that needs to go into a patch release? Say so clearly in the description. The reviewer decides, and adds it to the milestone of the next patch release.

Then keep going: open another pull request, or help review. It gets easier every time.
