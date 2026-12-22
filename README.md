# heddohon-site

The site at [heddohon.app](https://heddohon.app) for
[Heddohon](https://github.com/zorcerer/heddohon), a self-hosted music player.

Static HTML, CSS and one script, served by GitHub Pages from the root of
`main`. There is no build step. To preview it, serve the directory with any
static file server, for example `docker run --rm -p 8080:80 -v "$PWD":/usr/share/nginx/html:ro nginx:alpine`.

It follows the application's [design notes](https://github.com/zorcerer/heddohon/wiki/Design-notes):
a colourless ground, and every hue taken from artwork. `site.js` samples the
screenshot nearest the middle of the viewport and writes `--art-h/s/l` on the
root, so the page changes colour as it scrolls. The page opens in Liquid, the
application's default theme, and the top bar switches to Terminal and to Paper;
the choice is stored in `localStorage`.

The radii (`--r-sm` to `--r-xl`), the typefaces and the motion tokens
(`--dur-press` 120ms, `--dur-hover` 220ms, `--dur-state` 340ms, `--dur-travel`
480ms, `--dur-colour` 900ms, and the out, exit and spring curves) are copied
from the application's `src/lib/styles/app.css`, with Terminal's own values
(14px panels, 12px cards, 8px controls, `--dur-hover` 140ms and the dot grid)
from `terminal.css`. Terminal uses Geist for interface and display type, with
JetBrains Mono for figures, paths and command-line details. The animations
built on these tokens are copied too: the heading sweep, the list rise, the
press ripple, the playing bars, the badge swap, the reactions and the aurora.
A change to those in the application is copied here by hand.

The page is whole without the script: the screens are four figures down the
page and nothing is hidden. Under `prefers-reduced-motion` nothing loops, types
or follows the scroll.

## Files

| Path | Contents |
| --- | --- |
| `index.html` | The page |
| `style.css` | Tokens from the app's `app.css` and `terminal.css`, and the page's layout |
| `site.js` | Artwork tint, theme switch, sleeve tilt, what arrives on scroll, the scenes in the cards, the screens, the terminal, copy button |
| `assets/fonts/` | Geist, Manrope and JetBrains Mono (latin subset, variable), SIL OFL 1.1 |
| `assets/shots/` | Screenshots in Terminal, in Liquid (`-liquid`) and in Paper (`-paper`), made by `screenshots/run.sh` |
| `assets/social-preview.png` | The link card, rendered from the Terminal album and phone captures |
| `screenshots/` | The scripts that make the captures |
| `CNAME` | The custom domain for GitHub Pages |

## Screenshots

`screenshots/run.sh` makes every image in `assets/shots/`. It needs Docker
and nothing else:

```sh
screenshots/run.sh                                           # the latest release
HEDDOHON_IMAGE=ghcr.io/zorcerer/heddohon:dev screenshots/run.sh
HEDDOHON_IMAGE=heddohon:local screenshots/run.sh              # an image built on this machine
```

It downloads a library into the Docker volume `hh-shots-library` (5.8 GB, kept
for the next run), starts a Navidrome and a Heddohon on a network of their own,
scans the library, and captures five desktop pages at 1440x960 and two phone
pages at 393x852 with Playwright. Each is taken three times: `name.jpg` in Terminal,
`name-liquid.jpg` in Liquid and `name-paper.jpg` in Paper, the same page a
second later with the theme changed. The mock total advances between those
captures, so the page calls it about 520 plays rather than an exact total.
The site shows the one that matches its own theme. The plays behind `listening.jpg` are mock:
`capture.mjs` writes about 2,700 of them, spread over 150 days, into
Heddohon's database. The servers, their data and the network are
removed at the end. Each shot names its album and track in `capture.mjs`;
change them there. On a failure, `assets/shots/failed.png` shows the page as
it was.

The library is freely licensed music:

- Josh Woodward, every song on [joshwoodward.com](https://www.joshwoodward.com/),
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Songs and covers
  shown are credited on the page, as the license asks.
- Kimiko Ishizaka, J.S. Bach: The Art of the Fugue, 24-bit FLAC from the
  [Internet Archive](https://archive.org/details/pandacd-715-js-bach-the-art-of-the-fugue-kunst-der-fuge-bwv-1080),
  [CC0](https://creativecommons.org/publicdomain/zero/1.0/).
- From the Internet Archive, chosen for their covers, each CC BY under its
  own metadata: Stellardrone, [Light Years](https://archive.org/details/Stellardrone-LightYears)
  and [Invent the Universe](https://archive.org/details/Stellardrone-InventTheUniverse-CC-BY);
  Lezet, [Accumulation](https://archive.org/details/bof066); Grove of Whispers,
  [The Sheltering Sky](https://archive.org/details/bof060) and [Vast](https://archive.org/details/bof056);
  Tale Twist, [Wry Way](https://archive.org/details/tranz060TaleTwist-WryWay);
  Chump Change, [Footage / East](https://archive.org/details/yarn014);
  [happy in novi sad](https://archive.org/details/unfound88) (unfound88); in
  FLAC, and Broke For Free, [Slam Funk](https://archive.org/details/Slam_Funk-7603),
  in MP3. Tale Twist and Chump Change come untagged, and `library.sh` tags
  them from their file names. Where an item has no front cover, the cover is
  the artwork in its first file.

Lyrics come from LRCLIB through Heddohon's `HEDDOHON_LYRICS_LRCLIB`.

## License

[MIT](LICENSE). The fonts are under the SIL Open Font License 1.1; see
`assets/fonts/`.
