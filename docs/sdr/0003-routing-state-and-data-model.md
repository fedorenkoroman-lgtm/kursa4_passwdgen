# 0003: Routing, State, and Data Model

## Context
The application needs to track user inputs (length, toggles) and display outputs (generated password, strength meter, history list). 

## Decision
- **Routing:** None. This is a single-page, single-view application (`index.html`).
- **State:** 
  - `settings`: Object containing `length` (Number), `uppercase` (Boolean), `lowercase` (Boolean), `numbers` (Boolean), `symbols` (Boolean), `excludeSimilar` (Boolean).
  - `history`: Array of strings (passwords), maximum length 5.
  - `currentPassword`: String.
- **Data Model:** No complex relational data. The core domain logic is the string generation function that takes the `settings` object as input and returns a secure random string using `window.crypto.getRandomValues`.

## Options Considered
- **Client-side Router (e.g., Hash router):** Unnecessary as there is only one view.
- **Complex State Management Library (e.g., Redux):** Unnecessary for a few independent UI controls.

## Consequences
- The application logic will be centralized in `app.js`.
- Updates to the UI will be handled via direct DOM manipulation based on state changes.
- The Reset Flow (FR-10) simply resets the `settings` object to default and triggers a re-render/re-generation.

## Requirements Touched
- All Functional Requirements (FR-01 to FR-10).
