# 0002: Client Storage Choice

## Context
The application needs to handle two types of data:
1. User preferences for password generation (length, character types included, exclusion settings).
2. A session history of the 3-5 most recently generated passwords.
Crucially, BRQ-03 states: "generated passwords are not stored and not transmitted to the server". FR-09 specifically requests "session history... without saving to DB".

## Decision
- We will use **`localStorage`** to persist *user preferences* (settings only, NOT passwords).
- We will use **In-memory arrays** (or `sessionStorage`) for the *session history* of passwords.

## Options Considered
1. **localStorage for everything:** Rejected because storing generated passwords in `localStorage` persists them across sessions, which violates the strict privacy/security intent of not storing passwords.
2. **sessionStorage for everything:** Good for passwords, but settings would be lost when the tab is closed, which is bad UX.
3. **IndexedDB:** Massive overkill for storing a few boolean settings and a tiny history list.
4. **No storage (In-memory only):** Simple, but users would have to re-configure their preferred password length and character sets every time they visit.

## Consequences
- Better UX: Users keep their preferred settings across visits.
- Strong Security: Passwords are only kept in memory and are lost when the tab closes or the page reloads.
- Simple implementation.

## Requirements Touched
- FR-09: Session history.
- FR-10: Reset settings.
- BRQ-03: Data privacy.
