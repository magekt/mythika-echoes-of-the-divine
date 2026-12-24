---
name: canvas-ui-visual-audit
description: Capture 393x852 (DPR=3) visual captures across Title, Character Create (Path/Hero/Confirm), Intro, Ashram, Travel Map, and secondary scenes; check for blank CTAs, right-edge 0..400 overflow, dock overlap, and console/errorReporter loops.
---

# Canvas UI Visual Audit

Perform a read-only visual audit of the canvas UI at 393x852 (DPR=3) resolution. Capture key scenes and inspect for visual defects.

## Usage

Invoke as `canvas-ui-visual-audit`. This skill drives a local Chrome/Chromium instance at DPR=3 and checks each scene for visual defects.

## Scenes to Capture

Capture the following scenes at 393x852 (DPR=3):

1. **Title** - MYTHIKA wordmark, ECHOES OF THE DIVINE subtitle, NEW GAME/CONTINUE buttons
2. **Character Create - Path** - Path cards (Kshatriya, Rishi, Yogi), Next: Choose Hero button
3. **Character Create - Hero** - Hero cards, role pills, stat lines (HP/MP/STR/AGI/MAG)
4. **Character Create - Confirm** - Begin Journey CTA, summary panel
5. **Intro/Welcome** - Welcome screen
6. **Ashram** - Navigation dock, building cards, rate panel
7. **Travel Map** - Zone cards, connector lines, completion bar
8. **Secondary Scenes** - Cultivation, Alchemy, Forge, Party, Fishing, Journeys

## Checks

For each capture, verify:

### 1. Blank CTAs
- No button renders with empty text or missing label
- Every button has visible text or icon
- `ensureLabel()` fallback returns non-empty string

### 2. Right-Edge Overflow (0..400)
- No element extends beyond x=400 logical pixels
- Hero cards clamped to x=12..388 (w=376)
- Path cards clamped to x=12..372 (w=360)
- All text clamped with ellipsis when exceeding available width

### 3. Dock Overlap
- Floating controls do not overlap the bottom navigation dock (navBarHeight: 44)
- FluidNav pill at G.H - 100 clear of nav bar at G.H - 44
- Auto-saved toast positioned below top HUD, not overlapping dock

### 4. Console Errors
- Zero console.errors in browser console
- Zero pageErrors in smoke test
- Zero sceneMisses

### 5. ErrorReporter Loops
- errorReporter.js does not log repeated errors
- No infinite error reporting loops

## Output

Report findings as:
- `PASS` - No defects found
- `WARN` - Minor visual issues that don't block gameplay
- `FAIL` - Defects requiring code changes

If FAIL, create a follow-up task to fix the specific defect.
