# 0001: Stack Choice

## Context
The requirement is to build a Password Generator application. According to `AGENTS.md`, the repository must follow strict guidelines for stack selection, prioritizing the simplest stack that can handle the requirements cleanly. The requirements describe a single-page application that handles local generation of passwords, clipboard API interactions, and basic state management for UI controls (sliders, checkboxes).

## Decision
We will use **Plain HTML, Vanilla CSS, and Vanilla JavaScript**.

## Options Considered
1. **Plain HTML/CSS/JS (Chosen):** The simplest possible stack. Perfectly suited for a lightweight, single-view utility with basic DOM manipulation and event handling. Requires no build step.
2. **Vite + Vanilla JS:** Offers a modern dev server and bundler. However, since the app has no dependencies and only one module, a build step adds unnecessary complexity.
3. **React + Vite:** Powerful for complex state and component reuse, but severe overkill for a simple password generator form.

## Consequences
- Fast load times and zero build configuration.
- Easy to deploy as a static site on GitHub Pages.
- State management will be handled manually via DOM events and variables, which is manageable for this scope but would become cumbersome if the app grows significantly.

## Requirements Touched
- BRQ-04: Minimization of costs (uses basic free tools).
- NFR-01: Performance (instant load).
- NFR-02: Security (client-side only).
