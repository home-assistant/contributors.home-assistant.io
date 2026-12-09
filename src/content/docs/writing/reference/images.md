---
title: Images and videos
description: How to add screenshots, diagrams, callouts, and YouTube videos to a page on home-assistant.io, and how to describe them for every reader.
order: 2
---

A good screenshot can save a paragraph of explanation. A video can show something words cannot. This page covers where images go, how to add them to a page, and how to embed a video.

## Where images live

Store every image in the documentation repository, under [`source/images`](https://github.com/home-assistant/home-assistant.io/tree/current/source/images). Pick the subfolder that matches the page:

- `source/images/integrations/<domain>/` for an integration, like `source/images/integrations/matter/`.
- `source/images/docs/<topic>/` for the general documentation.
- `source/images/dashboards/` for dashboards and cards.

Do not link to images hosted somewhere else, like your own GitHub repository or an image hosting service. External images disappear, change, or slow the page down.

On the page, refer to the image by its published path. That is the path without `source`, so `source/images/integrations/matter/matter_device-info.png` becomes `/images/integrations/matter/matter_device-info.png`.

> [!NOTE]
> The **Edit** button on GitHub does not let you upload images. To add an image, work on a fork, either on your own machine or by uploading the file to your fork on GitHub first. See [Preview the site locally](/writing/guides/local-preview/).

## Add an image

Use Markdown for images, wherever you can:

```markdown
![Screenshot of the tile card with a brightness slider](/images/dashboards/features/screenshot-tile-feature-grid.png)
```

An image can also illustrate a step. Indent it so it belongs to the list item:

```markdown
1. To adjust the brightness, move the slider:
   ![Screenshot of the tile card with a brightness slider](/images/dashboards/features/screenshot-tile-feature-grid.png)
2. Select **Save**.
```

## Add a caption

Markdown has no caption syntax. To show a caption below the image, wrap it in a paragraph with the `img` class, and put the caption text after the image:

```html
<p class='img'>
  <img
    src='/images/dashboards/features/screenshot-tile-feature-grid.png'
    alt='Screenshot of the tile card with a brightness slider'
  >
  The tile card with a brightness slider
</p>
```

The image and caption then get a framed, centered layout, with the caption in italics.

## Dark mode and invertDark

Add the `invertDark` class to an image whose colors should be inverted when the page is shown in dark mode. This is meant for simple diagrams and drawings with dark lines on a transparent or white background. Do not use it on screenshots or photos: inverting those makes them look wrong.

```html
<p class='img'>
  <img
    class='invertDark'
    src='/images/integrations/infrared/infrared-overview.png'
    alt='Diagram of how commands reach a device through an infrared adapter'
  >
  How commands reach an infrared device
</p>
```

> [!NOTE]
> [home-assistant.io](https://www.home-assistant.io/) does not have a dark mode right now, and its stylesheets do not define `invertDark` yet, so the class has no visible effect there today. A few pages use it already.

## The lightbox

On home-assistant.io, readers can select an image in a documentation page or blog post to open it full size in a lightbox. It also works with the keyboard. You do not have to do anything for this: an image gets the lightbox automatically, unless:

- It is small. Images shown smaller than 160 by 100 pixels, and that are also smaller than 300 pixels in their original size, are skipped. This keeps inline icons out.
- It is a link or sits inside a link or button.
- It is an SVG file.
- It looks like a logo. Brand logos are skipped, based on their class, a path containing words like `logo` or `brand`, or alt text that mentions a logo.
- It is opted out.

To opt an image out of the lightbox, add the `data-no-lightbox` attribute or the `no-lightbox` class. You can put either one on the image itself, or on an element around it to opt out a whole group of images:

```html
<img
  src="/images/example.png"
  alt="Description of the image"
  data-no-lightbox
>
```

```html
<img
  class="no-lightbox"
  src="/images/example.png"
  alt="Description of the image"
>
```

## Point out parts of an image

To explain the parts of an image, like the sidebar, toolbar, and cards of a dashboard, you can put callouts on it. Each callout outlines one part and shows a number or letter in a marker. Selecting a callout jumps to that part's description in a list below the image. The [Dashboards](https://www.home-assistant.io/dashboards/#sidebar-toolbar-and-dashboard-elements) page uses this.

The `docs/image_callouts.html` [include](/writing/reference/liquid/#reusable-text) draws the callouts over the image, so the image itself stays clean. Use an image without markers or outlines. It takes three steps, and a fourth when you add callouts to more than one image on the page.

1. In the front matter of the page, list the callouts. Give each one a `number`, a short `label`, the area to outline (`x`, `y`, `width`, and `height`), and the center of its marker (`marker_x` and `marker_y`). Despite its name, `number` can also be a letter. It's what the marker shows, and each callout needs its own. The position and size values are pixels of the image, counted from its top left corner. You can pick any name for the list.

   ```yaml
   interface_callouts:
     - number: 1
       label: "Sidebar header"
       x: 2
       y: 2
       width: 251
       height: 51
       marker_x: 240
       marker_y: 16
     - number: 2
       label: "Dashboards"
       x: 2
       y: 60
       width: 251
       height: 179
       marker_x: 240
       marker_y: 150
   ```

2. Where the image goes, add the include:

   ```liquid
   {% include docs/image_callouts.html
   id="parts"
   image="/images/dashboards/interface-parts.png"
   width=1120
   height=700
   alt="A dashboard with a sidebar on the left and cards on the right."
   callouts=page.interface_callouts
   caption="The parts of the interface."
   %}
   ```

   - `id`: A prefix for the links. Callout 3 links to `#<id>-3`, and callout B to `#<id>-B`. Use a different prefix for every image on the page.
   - `image`: The published path of the image, like a PNG file.
   - `width` and `height`: The size of the image in pixels.
   - `alt`: Describes the image. Do not list the callouts here, the list below the image does that.
   - `callouts`: The list from the front matter, as `page.<name>`.
   - `caption`: Optional text below the image. A **View full size** link to the image is always added after it.

3. Below the image, describe the callouts in a list. Use a numbered list for numbers. For letters, use a bulleted list and start each item with its letter, like `- B. `. Wrap the label of each item in a `span` with the `callout-target` class and the ID that its callout links to:

   ```markdown
   1. <span class="callout-target" id="parts-1">Sidebar header</span>:
      The top of the sidebar.
   2. <span class="callout-target" id="parts-2">Dashboards</span>:
      The dashboards you can open.
   ```

   Markdown cannot set an ID on a list item, so the `span` is what the callout links to. When a reader selects a callout, the matching item is highlighted. The label in the `span` gives screen readers something to read when the link takes them there.

   Don't leave blank lines between the items, and don't wrap the `span` in anything else, like bold. Otherwise the item isn't highlighted.

4. To put callouts on another image of the same page, repeat the previous steps for that image. Give it new names, so that each image gets its own markers and its links go to its own list:

   - In the front matter, add a second list with its own unique name, like `toolbar_callouts`. The numbers can start at 1 again.
   - In the include, set `callouts` to the new list, like `page.toolbar_callouts`, and give it its own unique `id`, like `toolbar`.
   - In the list below the image, use the new `id` in each `span`, like `toolbar-1`.

   If two images share the same list, they show the same markers. If they share the same `id`, the callouts of the second image link to the list of the first.

Screen readers don't read the picture itself or the numbers drawn in the markers. They announce the image as a group named by its `alt` text, and each callout as a link named by its `number` and its `label` from the front matter, like "1. Sidebar header" or "B. Sidebar header". The list below the image then reads each label again, so screen reader users hear every label twice: once as a link in the image, and once in the list. Use the same label in the front matter and in the list, so both say the same thing. Keyboard users can move through the callouts with Tab, and the callout in focus is outlined.

The include draws your image inside an SVG element, so [the lightbox](#the-lightbox) cannot enlarge it. That is why the **View full size** link is there. On narrow screens, the markers grow so that they stay readable and easy to tap.

## Write good alt text

Every image needs alt text. Screen readers read it out loud, and it shows when the image fails to load. Alt text is also what the lightbox announces when it opens the image.

- **Describe what the image shows,** and why it is there. "Screenshot of the integration settings, with the polling interval set to 30 seconds" helps. "Screenshot" does not.
- **Keep it short.** One sentence is usually enough.
- **Do not start with "Image of".** Screen readers already announce that it is an image. "Screenshot of" or "Diagram of" is fine, because it tells the reader what kind of image it is.
- **Do not repeat the caption word for word.** If the caption already says it all, the alt text can describe the visual details instead.
- **Do not put information only in the image.** Anything the reader needs to complete a step belongs in the text too.

## Keep screenshots useful

- Show the part of the screen that matters. Crop away the rest.
- Use the default [theme](/glossary/theme/) and language of Home Assistant, so the screenshot looks like what the reader sees.
- Remove or blur personal information, like names, addresses, tokens, and IP addresses.
- Replace screenshots that no longer match the interface. An outdated screenshot confuses more than no screenshot at all.

## Embed a YouTube video

Use the `lite-youtube` element to embed a YouTube video. It shows a lightweight preview first, and only loads the actual YouTube player when the reader starts the video. That keeps the page fast.

```html
<lite-youtube
  videoid="ZgoaoTpIhm8"
  videotitle="Introducing the Home Assistant Voice Preview Edition"
></lite-youtube>
```

- `videoid` is the part of the YouTube URL that comes after `watch?v=`. For `https://www.youtube.com/watch?v=ZgoaoTpIhm8`, that is `ZgoaoTpIhm8`.
- `videotitle` is the title of the video. Screen readers use it, so always add it.
- `videoStartAt` starts playback at a specific moment, in seconds from the start. Use it when only part of a long video is relevant.

For example, to start the video above at 1 hour, 5 minutes, and 7 seconds:

```html
<lite-youtube
  videoid="ZgoaoTpIhm8"
  videoStartAt="3907"
  videotitle="Introducing the Home Assistant Voice Preview Edition"
></lite-youtube>
```

To add a caption below a video, wrap it in a paragraph with the `img` class, the same way as an [image caption](#add-a-caption):

```html
<p class='img'>
  <lite-youtube
    videoid="ZgoaoTpIhm8"
    videoStartAt="3907"
    videotitle="Introducing the Home Assistant Voice Preview Edition"
  ></lite-youtube>
  Watch the Voice Preview Edition announcement
</p>
```

A video never replaces written steps. Not everyone can watch a video, and text is easier to scan and translate.
