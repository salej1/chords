# Chord Network Visualizer

An interactive force-directed graph that visualizes the harmonic relationships between the seven diatonic chords of the C Major scale, based on shared notes.

## What it does

Each chord in the C Major scale is displayed as a node. Edges between nodes represent shared notes:

- **Thick solid line** — 2 shared notes (strong harmonic relationship, diatonic 3rds)
- **Thin dashed line** — 1 shared note (mild harmonic relationship, diatonic 5ths)

Hover over any chord to highlight its connections and see its name and constituent notes.

### Chords visualized

| Chord | Name | Notes |
|-------|------|-------|
| C | C Major | C, E, G |
| Dm | D Minor | D, F, A |
| Em | E Minor | E, G, B |
| F | F Major | F, A, C |
| G | G Major | G, B, D |
| Am | A Minor | A, C, E |
| Bdim | B Diminished | B, D, F |

## Tech stack

- [React 18](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [lucide-react](https://lucide.dev/) — icons

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

## Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
