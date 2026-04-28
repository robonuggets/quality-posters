# Quality Posters

This project gives Claude Code a poster generator backed by 23 hand-tuned visual styles. Reads a brief, picks the matching style, fills the prompt template, and renders via OpenAI's GPT Image 2 (through Fal).

The skill itself lives at `.claude/skills/quality-posters/SKILL.md`. The generator is `generate.js` at the project root.

## Setup

1. Drop your Fal API key into `.env` at the project root:

   ```
   FAL_KEY=your_fal_key_here
   ```

2. Install Node.js 18+ if you don't have it.

3. From a Claude Code session in this folder, ask: **"make a poster for [your brief]"**. Claude will pick a style, generate, and write the PNG to `./out/`.

## Manual usage

```bash
node generate.js "boutique wellness retreat in the redwoods"
node generate.js "underground techno gig at the warehouse" --style=indie-gig-riso
node generate.js "tarot deck launch" --n=3
node generate.js --list
```

## After generation

These posters render as flat PNGs. To split text, foreground and background for editing, open the PNG in **Canva** and run **Magic Layers / Smart Layers**. That's the recommended editing path — this skill does not produce layered PSDs.

## Style catalog

23 styles, indexed in `examples/` for visual reference. See `.claude/skills/quality-posters/SKILL.md` for the full picker rules and per-style notes.
