# Tetris Game — Canvas 2D

A fully-functional Tetris game built with vanilla JavaScript and HTML5 Canvas 2D API, version-controlled with **Nool** (semantic-agentic version control).

## Features

- **Classic Tetris Gameplay**: Full piece rotation, movement, and line clearing
- **Score System**: Points for soft drops, hard drops, and line clears with level multiplier
- **Level Progression**: Difficulty increases with lines cleared
- **Next Piece Preview**: Shows upcoming tetromino in a dedicated canvas
- **Responsive UI**: Cyan neon aesthetic with modern controls
- **Keyboard Controls**:
  - `← →` — Move piece left/right
  - `↑` — Rotate piece
  - `↓` — Soft drop
  - `Space` — Hard drop
  - **Buttons** — Start/Pause/Resume game

## Project Structure

```
tetris_nool/
├── index.html        # Game container and UI layout
├── style.css         # Neon-themed styling
├── tetris.js         # Core game logic (Canvas 2D rendering)
└── README.md         # This file
```

## Game Rules

- Standard Tetris rules with 7 tetromino types (I, O, T, S, Z, J, L)
- Lines clear when a row is completely filled
- **Scoring**:
  - Single line: 40 × level
  - Double line: 100 × level
  - Triple line: 300 × level
  - Tetris (4 lines): 1200 × level
  - Soft drop: 1 point per block
  - Hard drop: 2 points per block

## Running the Game

1. Open `index.html` in a modern web browser
2. Click **Start Game** to begin
3. Use keyboard controls to play
4. Click **Pause** to pause/resume

## Technical Details

- **Canvas Rendering**: Optimized 2D drawing with grid system
- **Game Loop**: RequestAnimationFrame-based with delta time
- **Collision Detection**: Grid-based validation
- **Piece Rotation**: Matrix rotation algorithm
- **Board State**: 20×10 grid representation

## Version Control with Nool

This project uses **Nool** instead of Git for semantic version control. Key advantages:

- **Semantic Mutations (Knots)**: Changes tracked by meaning, not line diffs
- **Intent Threads**: Grouped features (e.g., "Core Game", "Polish UI")
- **Causal History**: Full DAG of why changes exist
- **Stable Node IDs**: Survive refactors and comment changes

### Nool Commands

```bash
# Check repository status
nool status

# View commit history
nool log

# Propose a new change
nool propose --path src/file.js --intent "Add feature" --thread "Feature Name"

# Solidify (commit) a proposal
nool solidify

# View all threads
nool thread list

# Search history by meaning
nool search "game loop"
```

## Future Enhancements

- Sound effects and background music
- Difficulty presets (Easy, Normal, Hard)
- High score persistence (LocalStorage)
- Mobile touch controls
- Ghost piece preview
- Piece hold mechanism
- Multiplayer modes

---

**Built with**: HTML5, CSS3, Vanilla JavaScript, Canvas 2D API, Nool VCS
