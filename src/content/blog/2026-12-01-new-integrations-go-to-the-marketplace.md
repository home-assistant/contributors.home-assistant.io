---
title: New integrations now go to the Home Assistant Marketplace
description: Home Assistant Core no longer accepts new integrations. New integrations go to the Marketplace, and new Core integrations come in through curation.
date: 2026-12-01
authors:
  - Franck Nijhof
areas:
  - announcements
  - core
  - marketplace
---

Starting today, we are no longer accepting new integrations into Home Assistant Core. New integrations only come into Core through our own curation. Building a new integration? Publish it in the [Home Assistant Marketplace](/marketplace/) instead.

This is only about _new_ integrations. If your integration is already in Core, nothing changes for you. Fixes, improvements, and new features are as welcome as ever.

## Why?

The simple truth is we can't keep up.

Most open pull requests in Core add a new integration. Each one needs a careful review, and far more come in than we can handle. So people wait weeks or months, and go through round after round of reviews. And our maintainers spend most of their time on that, instead of on Home Assistant itself.

That isn't fair to you, and we can't keep doing it.

At the same time, something changed. Since [Home Assistant 2026.11](https://www.home-assistant.io/blog/2026/11/04/release-202611/), the Marketplace is built into Home Assistant. Everyone has it, with nothing extra to install. That gives integrations a home outside of Core. You own your integration. You release when you want. A fix can reach users the same day you write it, without waiting for the next Home Assistant release.

## Is the Marketplace ready for this?

Not completely, and we won't pretend it is. Integrations in Core still get some things that Marketplace integrations don't. Discovery is the most obvious one: Home Assistant can suggest a Core integration when it finds a matching device on your network. We are working on closing gaps like that. We also want to make publishing better: improved tools to test your integration and check its quality, and a way to sign in and submit your integration directly, like other app stores.

Why now? Because the Marketplace is good enough to start with, and making it better takes time. At the moment, that time goes into reviewing new integrations for Core. By stopping that, we free up time to improve the Marketplace for every integration in it, not just one.

## So how do new integrations get into Core now?

Through curation. We pick the integrations we think belong in Core, and invite them in. For example, ones that a lot of our community uses, brands we want to support out of the box, or partners. It could also be an integration that grew big in the Marketplace first.

This curation happens from our end. You can't apply for it, and that is on purpose. A list of requests would just bring back the same waiting line we are trying to get rid of. If we think your integration belongs in Core, we will reach out to you.

Are you a brand that wants to partner with Home Assistant? Take a look at our [Works with Home Assistant](https://works-with.home-assistant.io) partner program, or email us at [partner@home-assistant.io](mailto:partner@home-assistant.io). We are always happy to talk about how your products can work well with Home Assistant.

## What happens to my open pull request?

We are going through every open pull request that adds a new integration. We may invite a few of them in. We will close the others, with a pointer to the Marketplace.

We know some of you have been waiting a long time, and some of you already went through several reviews. Thank you for your patience, and we're sorry it took this long. Closing your pull request is not a judgment of your work. The feedback you got made your integration better, and you take it with you to the Marketplace.

## Will existing integrations move out of Core?

Maybe, someday. We are looking into letting code owners move their integration to the Marketplace, so they get the same freedom as everyone else there. Nothing has been decided yet. If it happens, code owners will be part of that conversation. And we will make sure the switch is smooth, with plenty of warning, so nothing breaks for anyone after an update.

Thanks to everyone who has contributed an integration to Home Assistant over the years. You built something amazing together, and we can't wait to see what you publish next in the Marketplace. Ready to start? The [guide to publishing an integration in the Marketplace](/marketplace/guides/integrations/) has everything you need. Questions? Come find us in **#developers** on Discord.

../Frenck
