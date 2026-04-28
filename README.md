# Quality Posters

A Claude Code skill that generates beautiful posters across **23 distinct visual styles** using OpenAI's GPT Image 2 (via Fal). Auto-picks the right style from your brief, builds a templated prompt, and renders.

After generation, drop the PNG into **Canva → Magic / Smart Layers** to split foreground, background and text for editing.

## Quick start

```bash
git clone https://github.com/robonuggets/quality-posters
cd quality-posters
echo "FAL_KEY=your_fal_key_here" > .env
node generate.js --list
node generate.js "annual report cover for a green-energy holding company"
```

Then in Claude Code, in this folder, just say: **"make a poster for [brief]"**.

## What's included

```
quality-posters/
├── .claude/
│   └── skills/
│       └── quality-posters/
│           └── SKILL.md     # The skill — picker rules + style notes
├── styles.js                # 23 prompt templates + auto-picker
├── generate.js              # CLI: node generate.js "<brief>"
├── examples/                # One sample render per style (PNG)
├── CLAUDE.md                # Project instructions for Claude Code
└── README.md                # You are here
```

Wait — `styles.js` lives next to `SKILL.md` in `.claude/skills/quality-posters/`. The CLI imports it from there. The `generate.js` at the project root is the entry point so users don't have to dig into the skill folder.

## The 23 styles

| ID | Vibe | Best for |
|---|---|---|
| `cinematic-neonoir` | Rainy Tokyo, neon, distressed serif | Thrillers, crime, moody films |
| `vintage-travel` | 1950s WPA flat-color | Tourism, destinations |
| `swiss-minimal-typo` | One geometric shape, Helvetica stack | Design lectures, talks |
| `tech-conf-darkmode` | Charcoal, chrome sculpture, monospace footer | Dev events, agentic AI |
| `corporate-report` | Editorial photo, Didone serif, generous whitespace | Annual reports, executive |
| `indie-gig-riso` | Two-color risograph, hand-cut zine | Underground music, DIY events |
| `luxury-real-estate` | Photo top 2/3, forest-green serif (uses `--ref=<url>`) | Listings, open houses |
| `art-deco` | Gold sunburst on midnight, mirrored ornament | 1920s glam, theatre |
| `bauhaus-geometric` | Primary shapes, lowercase sans, hairline rules | Design school, exhibitions |
| `ukiyo-e` | Japanese woodblock, vertical kanji, hanko seal | Edo retrospectives, Japan tourism |
| `psychedelic-60s` | Fillmore-era melting bubble lettering | Sixties rock, hippie revival |
| `y2k-chrome` | Lavender-pink gradient, chrome bubbles, glossy bevel | Early-2000s pop nostalgia |
| `vaporwave-synth` | Sunset gradient, chrome floor grid, roman bust | Synthwave, retro futurism |
| `saul-bass-minimal` | Cut-paper graphic, two-pass screen print | Minimalist film, classic Hitchcock vibe |
| `memphis-80s` | Mint background, terrazzo and zigzag patterns | Postmodern 80s revival |
| `editorial-fashion` | Full-bleed portrait, tall serif masthead | Fashion magazine covers |
| `symmetric-storybook` | Pastel diorama, mustard Futura, deco border | Whimsical fables, indie film |
| `pop-art-comic` | Ben-Day dots, comic speech burst | Pop art, gallery shows |
| `pastel-mindful` | Dusty rose to sage gouache, ceramic teacup | Wellness, meditation, retreats |
| `sumi-e-zen` | Rice paper, single bamboo brushstroke | Zen calligraphy, tea ceremonies |
| `loteria-folk` | Mexican folk-art, papel-picado border | Día de los Muertos, festivals |
| `tarot-mystical` | Gothic arch, midnight indigo, gold leaf | Tarot decks, mystical, oracle |
| `surreal-dreamscape` | Painterly oil, raining apples, floating doorway | Surrealism, dreamlike art shows |

Browse `examples/` for one rendered sample per style.

## Usage examples

```bash
# Auto-pick (best style is chosen from keywords in the brief)
node generate.js "Día de los Muertos community festival"
# → loteria-folk

node generate.js "weekend silent retreat in the mountains"
# → pastel-mindful

# Force a style
node generate.js "an album drop" --style=y2k-chrome

# Three variations of the same brief (subtle colour and framing shifts)
node generate.js "tarot deck launch" --n=3

# Real estate uses a reference photo (any public URL)
node generate.js "open house, modern beach home" \
  --style=luxury-real-estate \
  --ref=https://example.com/listing-photo.jpg
```

## Settings (locked)

| Field | Value |
|---|---|
| Endpoint | `https://fal.run/openai/gpt-image-2` (and `/edit` for `--ref`) |
| `image_size` | `portrait_16_9` |
| `quality` | `medium` |
| `output_format` | `png` |
| Approx cost | ~$0.05 / image at medium quality |

GPT Image 2 is the strongest text-rendering model around — titles, billing blocks, masthead lockups all hold up. If a title runs more than ~6 words, expect typos; shorten and re-run.

## After you generate

1. Open the PNG in [Canva](https://canva.com).
2. Right-click → **Magic / Smart Layers** to split foreground, background and text into separately editable layers.
3. Edit text or swap the subject without re-rendering.

This skill deliberately does **not** ship a PSD-layering pipeline. Canva's Magic Layers does it better than anything we tried locally.

## Adding your own style

1. Open `.claude/skills/quality-posters/styles.js`.
2. Add an entry to the `styles` object:
   ```js
   'your-style-id': {
     label: 'Your Style Name',
     build: (i) => `Your prompt template, with ${f(i.title, 'DEFAULT TITLE')} interpolated...`,
   },
   ```
3. Add a row to the `PICK_RULES` array so auto-picker can find it from a brief.
4. Update the catalog table in `SKILL.md` so Claude knows about it.

## License

MIT.
