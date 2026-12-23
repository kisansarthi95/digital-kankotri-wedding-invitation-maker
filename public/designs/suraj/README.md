# Gujarati "Shubh Vivah" invitation (door, envelope, carousel)

Open `index.html` through any static server. Nothing is loaded from outside except the Google Maps frame.

- All text, dates, venue, events and media paths: the `wedding-config` JSON block in `index.html`.
- `css/tailwind.css` is compiled from the classes used in `index.html`. If you add a new Tailwind class, recompile with Tailwind 3 and `art-source/tailwind.config.js`, or write the rule in `css/invitation.css`.
- Still fixed in the HTML/JS, not in the config: section headings, button labels, hints, the Sanskrit lines, the paragraph above the map, colours.
- `art-source/`: the Python that drew the pictures (`art.py`) and generated the two tunes (`music.py`).

## Licences
- Code: MIT, (c) 2026 Suraj Kumar. Keep `LICENSE-original.txt` (or the comment in `index.html`) with every copy, exported invitations included. It does not have to be visible on the page.
- The original demo's photos, video, music, names and details are excluded from that licence and are not in this folder.
- Pictures and music here were newly made for this project.
- Fonts: Baloo Bhai 2, Mukta Vaani, Rasa, all SIL OFL 1.1.
