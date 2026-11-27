# flowers-that-never-die
Invitation website with bouquet that blooms when you say yes
# Flowers That Never Die 🌸

An interactive digital bouquet built with HTML5 Canvas, CSS, and vanilla JavaScript that blooms on screen and reveals a side-by-side date invitation for **Doomsday — 18th of December**.

## Live Demo
[View Live Site](https://<your-username>.github.io/<repo-name>/)

## Features
- **Animated Blooming Bouquet:** Procedural HTML5 Canvas flowers that grow, sway, and bloom with floating ambient sparkles.
- **Side-by-Side Invitation Reveal:** Once the bouquet finishes blooming, it shifts smoothly to frame a glassmorphism invitation card asking *"Do you want to go out?"*
- **Playful "No" Button:** Clicking **No** triggers lighthearted prompts while the **No** button gradually shrinks and fades away until only **Yes** remains.
- **Event Confirmation & Teasing:** Clicking **Yes** triggers a celebration burst and reveals a compact confirmation for **Doomsday — 18th of December**, with personalized teasing based on how many times **No** was clicked.
- **Admire Flowers Mode:** Hides the confirmation banner so the bouquet can be viewed clearly while flirty messages, compliments, and love notes pop up around the screen without overlapping.
- **Built-In Controls:** Includes one-click **Replay**, **Fullscreen** toggle, and **WebM Video Recording** (`MediaRecorder`) to save a video clip of the animation.

## Project Structure
```text
FlowersThatNeverDie/
├── index.html   # Page layout, invitation card, confirmation banner, and controls
├── styles.css   # Responsive styling, glassmorphism cards, and popup animations
├── bouquet.js   # HTML5 Canvas bouquet renderer, bloom easing, and particle effects
├── script.js    # Interactive button logic, Admire Mode popups, and video recording
└── README.md    # Project overview and setup instructions
