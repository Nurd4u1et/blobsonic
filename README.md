# 🫧 Blobsonic

**Build a beat. Raise a creature. Don’t let it get bored.**

## Project idea
Blobsonic is a tiny music toy meets virtual pet. You program a 16-step beat on a 4-track sequencer (kick, snare, hat, bloop) using real Web Audio synthesis (no samples, no libraries). A creature lives on top of the sequencer and reacts to what you play:

- Its **color** is mixed from the tracks you use (pink kicks, yellow snares, teal hats, purple bloops).
- Its **mood** depends on beat density: sleeping, chill, happy, hyped, or **bored** if you leave the same loop running too long.
- It **bounces** on every kick and snare, in time with the music.
- It **evolves** with XP earned from every loop you play: Mystery Egg → Blobling → Groovelet (antennae) → Funkzilla (crown + sunglasses).
- Tap it to **boop** it: random note, floating hearts, bonus XP.
- Name and XP are saved in localStorage.

Includes presets (Four on the floor, Breakbeat, Dreamy, Chaos), tempo control, and a responsive layout for phone and desktop.

## Stack
React 18 + Vite, Web Audio API, SVG, plain CSS.

## Run locally
```
npm install
npm run dev
```
Deploy: import the repo into Vercel/Netlify (build `npm run build`, output `dist`).

## Exact prompt used
> Generate completely new React application with AI.
> Requirements: Project idea has to be original, fun and as non-basic as possible. The application must be fully functional, interactive, visually appealing, responsive and deployed.
> Submission: 1. Deployed application link 2. Github link with your project code and a Readme file with your project idea description and your exact prompt.
>
> сделай фулл интересный проект и отправь сюда
