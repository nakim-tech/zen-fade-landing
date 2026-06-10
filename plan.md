# Plan - Fix Mobile "Disappearing" Bug During Reminder/Blinking

The user reports that the app "disappears" on mobile when reminders or the "blinking" feature starts. This usually implies a layout crash, a full-screen overlay that isn't transparent, or a CSS issue that hides the main content.

## Scope
- Investigate `src/components/HomeView.tsx` or wherever the "blinking" logic resides.
- Ensure the blinking animation/overlay doesn't set `display: none` on the main container or use a non-transparent full-screen background that covers everything.
- Fix any potential state-related unmounting of the main view during reminders.

## Assumptions & Open Questions
- **Assumption:** "Blinking feature" refers to the `.animate-blink-red` animation defined in `src/index.css`.
- **Assumption:** "Disappearing" means the UI goes blank or becomes invisible, likely due to a CSS overflow or height issue, or a component unmounting unexpectedly.

## Affected Areas
- `src/index.css`: To check the `blink-red` keyframes.
- `src/components/HomeView.tsx`: (or similar) where the blinking class is applied.
- `src/App.tsx`: If state changes for reminders are causing unmounts.

## Phases

### Phase 1: Debugging & UI Inspection
- Identify where `animate-blink-red` is used.
- Check if the reminder logic triggers a state change that swaps `currentView` to something empty or invalid.
- Verify if `z-index` or `position: absolute/fixed` on a "reminder" element is pushing the rest of the content out of view.

### Phase 2: Implementation
- Adjust the CSS to ensure the blink doesn't affect visibility (opacity 0) or layout.
- Ensure the reminder notification doesn't unmount the main container.
- Use `frontend_engineer` to handle the UI/UX fix.

## Execution Handoff

**Plan status:** ready

**Dispatch order:**
1. frontend_engineer — Fix the disappearing UI bug related to reminders and blinking.

**Per-agent instructions:**
### 1. frontend_engineer
- **Phases:** Phase 1 & 2
- **Scope:** 
    - Search for `animate-blink-red` in the codebase to see where it's applied.
    - Check for any "Reminder" components or logic in `src/App.tsx` or `src/components/HomeView.tsx`.
    - Fix the issue where the app becomes invisible/disappears on mobile during these events. 
    - Pay close attention to `z-index`, `position`, and `overflow` settings in `src/index.css` and the main layout in `src/App.tsx`.
- **Files:** `src/App.tsx`, `src/index.css`, `src/components/HomeView.tsx`
- **Depends on:** none
- **Acceptance criteria:**
    - The app UI remains visible and interactive while a reminder is active.
    - The "blinking" animation (red blink) occurs without hiding other elements.
    - No layout shift or "blank screen" on mobile-sized viewports during these triggers.
