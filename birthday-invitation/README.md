# The Soirée: a digital birthday invitation

A single-page, mobile-first invitation: a velvet envelope with a breakable wax seal, an editorial hero with a live countdown, the details, an evening timeline, a dress-code lookbook and an RSVP that ends in a confirmation ticket.

Built with React 19, Vite, Tailwind CSS 4, Framer Motion and Lucide icons. It is separate from the ALL IN site in the rest of this repository.

## Run it

```bash
cd birthday-invitation
npm install
npm run dev       # http://localhost:5173
npm run build     # type-checks, then writes the site to dist/
```

## Fill in the details

Everything lives in **`src/config.ts`**. Anything in `[square brackets]` is a placeholder: replace the whole thing, brackets included. The name is set once at the top (`const NAME`).

Three values are not bracketed because code has to read them. They hold sample values and are marked `SAMPLE`:

| Setting | What it does |
| --- | --- |
| `event.start` / `event.end` | ISO 8601 with the venue's UTC offset, e.g. `2027-10-23T20:00:00-04:00`. This drives the countdown, every date on the page and the calendar file. |
| `event.timeZone` | The venue's time zone, e.g. `America/New_York`, so every guest sees the venue's local time. |
| `site.url` | The address you'll text out. It's used for link previews. |

Other options:

- **Portrait.** Put a photo in `public/` (portrait 4:5 works best) and set `portrait.src` to `"/portrait.jpg"`. With `""` the arch shows the gold monogram artwork.
- **Music.** The floating vinyl plays a lounge loop that is generated in the browser, so there's no audio file or licence to worry about. To use your own track, put it in `public/audio/` and set `audio.src`. Music stays off until a guest taps the vinyl; set `audio.playOnOpen: true` to start it when the seal breaks.
- **Itinerary, dress code, palette, lookbook.** These are plain lists in the config. The timeline headline ("An Evening in Four Acts") counts the items for you.

## Personal links

Add `?guest=` to the link you send:

```
https://your-invitation-link.com/?guest=Eleanor%20Vance
```

The envelope then reads "Reserved for Eleanor Vance", and the RSVP form is pre-filled with that name.

## Getting the RSVPs

By default, a reply is saved **on the guest's phone** (localStorage) and shown back to them as a ticket. **You don't receive it automatically.** The ticket offers **Text my reply** and **Email my reply** buttons that open a pre-written message to `hosts.phone` / `hosts.email`.

To receive every reply yourself, set `rsvp.endpoint` to any URL that accepts a JSON `POST`:

- **Formspree** (no code): create a form, then paste `https://formspree.io/f/your-id`.
- **Google Sheets**: deploy a Google Apps Script web app that appends the JSON to a sheet, then paste its URL.

The ticket tells the guest whether the reply reached you.

## Deploy

It builds to static files in `dist/`, so any static host works.

- **Vercel / Netlify:** import the repository and set the project's **Root Directory** to `birthday-invitation`. The build command is `npm run build` and the output directory is `dist`.
- After deploying, set `site.url` to the live address and redeploy, so link previews in iMessage and WhatsApp show the gold-seal card (`public/og-image.jpg`).

## Notes

- Mobile first: tested at 375, 390 and 1440 px wide, with safe areas for notched phones and 16 px+ inputs so iOS doesn't zoom.
- `prefers-reduced-motion` is respected. The envelope opens with a simple fade, and confetti and drifting gold are reduced or turned off.
- Add `?skip` to the URL to jump straight past the envelope while you edit. The envelope also stays open for the rest of a browser session once it has been opened.
- The calendar menu offers an `.ics` file (Apple Calendar, Outlook), Google Calendar and Outlook.com.
