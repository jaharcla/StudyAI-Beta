# Relay usage log — CourseHub remodel (branch `remodel/relay`)

Five **real** calls to the live relay service at `http://127.0.0.1:8898`
(backend `/home/owner/uil/checkpoints/relay-v5`). Every response came back
`ui_only: true`, `violations: []`. Briefs and responses below are verbatim.

## Summary: token → code decision

| Call | Goal | Tokens that drove code | Code change |
|---|---|---|---|
| 1 | feedback | DATA:empty, STATE:loading, FEEDBACK:inline, A11Y:role, TONE:warning badge, TONE:surface text, primary button during loading | Replaced the single generic loading paragraph with a role=status inline panel plus a progress badge; added an explicit empty-state panel with a real Reload overview button; errors became a role=alert banner with a retry action. |
| 2 | hierarchy | RANK:1, ORDER:first, PRIMARY:1, EMP:high, SPACE:lg | Promoted the title to the single first focal element; demoted the eyebrow; consolidated to exactly one primary header action; more generous section spacing. |
| 3 | density (mobile) | A11Y:tap-44, BOUND:wrap, DATA:many, SPACE:xl | All controls at least 44px touch targets, wrapping action rows, bounded scrollable result lists, single-column stacking on mobile. |
| 4 | accessibility | GATES:query, FEEDBACK:inline, A11Y:label | Search submit is gated by an explicit query-length condition with inline hint text and aria-describedby; refresh is a labelled button; Open buttons carry the topic name in their accessible label. |
| 5 | error-prevention | STATE:error, FEEDBACK:banner, RECOVER:confirm, RISK:reversible, LATENCY:short | Errors render as a banner with an explicit retry/recovery button; exam and search failures preserve the student's input and offer a safe retry, never a dead end.

## Call 1

**Brief (verbatim):**

```json
{
  "feature": "CourseHub",
  "problem": "Loading, empty and error states are indistinguishable: a plain paragraph shows loading, no dates falls back to generic gray text, and errors are a red line with no recovery action, so students cannot tell what happened or what to do next.",
  "viewport": "desktop",
  "goals": [
    "feedback",
    "hierarchy",
    "error-prevention"
  ],
  "constraints": {
    "action": "restyle",
    "target": "section",
    "state": "loading",
    "a11y": "role",
    "data": "empty",
    "risk": "none",
    "feedback": "inline"
  }
}
```

**Response (verbatim):**

```json
{
  "uil": "[RELAY][VP:desktop][GOAL:feedback][NODE root][NODE main][NODE section][NODE button][DATA:empty][RISK:none][FEEDBACK:inline][ACT:restyle:section][EMP:high][STATE:loading][A11Y:role][ACT:add:button][INTENT:primary][SPACE:md][TONE:brand][STATE:loading][A11Y:role][ACT:restyle:text][TONE:surface][EMP:medium][STATE:loading][A11Y:role][ACT:add:badge][INTENT:feedback][TONE:warning][EMP:high][STATE:loading][A11Y:role][CONF:0.62][/RELAY]",
  "ui_only": true,
  "violations": [],
  "structured": {
    "viewport": "desktop",
    "goal": "feedback",
    "nodes": [
      "root",
      "main",
      "section",
      "button"
    ],
    "groups": [],
    "actions": [
      {
        "action": "restyle",
        "target": "section",
        "emp": "high",
        "state": "loading",
        "a11y": "role",
        "feedback": "inline",
        "risk": "none",
        "data": "empty"
      },
      {
        "action": "add",
        "target": "button",
        "intent": "primary",
        "space": "md",
        "tone": "brand",
        "state": "loading",
        "a11y": "role",
        "feedback": "inline",
        "risk": "none",
        "data": "empty"
      },
      {
        "action": "restyle",
        "target": "text",
        "tone": "surface",
        "emp": "medium",
        "state": "loading",
        "a11y": "role",
        "feedback": "inline",
        "risk": "none",
        "data": "empty"
      },
      {
        "action": "add",
        "target": "badge",
        "intent": "feedback",
        "tone": "warning",
        "emp": "high",
        "state": "loading",
        "a11y": "role",
        "feedback": "inline",
        "risk": "none",
        "data": "empty"
      }
    ],
    "notes": [],
    "confidence": 0.62,
    "serves": [],
    "locked": [],
    "data": "empty",
    "risk": "none",
    "feedback": "inline",
    "verdict": "ship-with-flag"
  }
}
```

## Call 2

**Brief (verbatim):**

```json
{
  "feature": "CourseHub",
  "problem": "The header eyebrow, H2 and paragraph compete with two unlabeled action buttons; the three summary counters and the Next up list have no clear focal point, so the eye does not know where to land first.",
  "viewport": "desktop",
  "goals": [
    "hierarchy",
    "focus"
  ],
  "constraints": {
    "action": "reorder",
    "target": "heading",
    "rank": 1,
    "order": "first",
    "state": "idle",
    "a11y": "label",
    "primary": "1"
  }
}
```

**Response (verbatim):**

```json
{
  "uil": "[RELAY][VP:desktop][GOAL:hierarchy][NODE root][NODE main][NODE section][NODE button][PRIMARY:1][ACT:reorder:heading][EMP:high][STATE:idle][RANK:1][ORDER:first][A11Y:label][ACT:restyle:heading][INTENT:navigation][SPACE:lg][TONE:brand][EMP:high][STATE:idle][RANK:1][ORDER:first][A11Y:label][ACT:add:button][INTENT:primary][SPACE:md][TONE:brand][STATE:idle][RANK:1][ORDER:first][A11Y:label][CONF:0.62][/RELAY]",
  "ui_only": true,
  "violations": [],
  "structured": {
    "viewport": "desktop",
    "goal": "hierarchy",
    "nodes": [
      "root",
      "main",
      "section",
      "button"
    ],
    "groups": [],
    "actions": [
      {
        "action": "reorder",
        "target": "heading",
        "emp": "high",
        "state": "idle",
        "a11y": "label",
        "order": "first",
        "rank": 1
      },
      {
        "action": "restyle",
        "target": "heading",
        "intent": "navigation",
        "space": "lg",
        "tone": "brand",
        "emp": "high",
        "state": "idle",
        "a11y": "label",
        "order": "first",
        "rank": 1
      },
      {
        "action": "add",
        "target": "button",
        "intent": "primary",
        "space": "md",
        "tone": "brand",
        "state": "idle",
        "a11y": "label",
        "order": "first",
        "rank": 1
      }
    ],
    "notes": [],
    "confidence": 0.62,
    "serves": [],
    "locked": [],
    "primary": "1",
    "verdict": "ship-with-flag"
  }
}
```

## Call 3

**Brief (verbatim):**

```json
{
  "feature": "CourseHub",
  "problem": "On mobile the CourseHub content is cramped: the two-column tools grid collapses without rhythm and long exam/search result lists push actions off screen; some controls are smaller than a comfortable touch target.",
  "viewport": "mobile",
  "goals": [
    "density",
    "accessibility"
  ],
  "constraints": {
    "action": "restyle",
    "target": "card",
    "state": "idle",
    "a11y": "tap-44",
    "bound": "wrap",
    "data": "many"
  }
}
```

**Response (verbatim):**

```json
{
  "uil": "[RELAY][VP:mobile][GOAL:density][NODE root][NODE main][NODE section][NODE button][DATA:many][ACT:restyle:card][EMP:medium][STATE:idle][A11Y:tap-44][BOUND:wrap][ACT:add:button][INTENT:primary][SPACE:md][TONE:brand][STATE:idle][A11Y:tap-44][BOUND:wrap][ACT:reorder:section][SPACE:xl][STATE:idle][A11Y:tap-44][BOUND:wrap][CONF:0.62][/RELAY]",
  "ui_only": true,
  "violations": [],
  "structured": {
    "viewport": "mobile",
    "goal": "density",
    "nodes": [
      "root",
      "main",
      "section",
      "button"
    ],
    "groups": [],
    "actions": [
      {
        "action": "restyle",
        "target": "card",
        "emp": "medium",
        "state": "idle",
        "a11y": "tap-44",
        "bound": "wrap",
        "data": "many"
      },
      {
        "action": "add",
        "target": "button",
        "intent": "primary",
        "space": "md",
        "tone": "brand",
        "state": "idle",
        "a11y": "tap-44",
        "bound": "wrap",
        "data": "many"
      },
      {
        "action": "reorder",
        "target": "section",
        "space": "xl",
        "state": "idle",
        "a11y": "tap-44",
        "bound": "wrap",
        "data": "many"
      }
    ],
    "notes": [],
    "confidence": 0.62,
    "serves": [],
    "locked": [],
    "data": "many",
    "verdict": "ship-with-flag"
  }
}
```

## Call 4

**Brief (verbatim):**

```json
{
  "feature": "CourseHub",
  "problem": "Search and exam results are exposed as bare buttons with generic Open labels; the form input lacks visible validation guidance and icon-only refresh has no accessible name, so keyboard and screen-reader users cannot tell what each action does.",
  "viewport": "desktop",
  "goals": [
    "accessibility",
    "error-prevention"
  ],
  "constraints": {
    "action": "relabel",
    "target": "button",
    "state": "idle",
    "a11y": "label",
    "feedback": "inline",
    "gates": "query"
  }
}
```

**Response (verbatim):**

```json
{
  "uil": "[RELAY][VP:desktop][GOAL:accessibility][NODE root][NODE main][NODE section][NODE button][GATES:query][FEEDBACK:inline][ACT:restyle:button][EMP:medium][STATE:idle][A11Y:label][ACT:add:button][INTENT:primary][SPACE:md][TONE:brand][STATE:idle][A11Y:label][ACT:restyle:text][TONE:surface][EMP:medium][STATE:idle][A11Y:label][CONF:0.62][/RELAY]",
  "ui_only": true,
  "violations": [],
  "structured": {
    "viewport": "desktop",
    "goal": "accessibility",
    "nodes": [
      "root",
      "main",
      "section",
      "button"
    ],
    "groups": [],
    "actions": [
      {
        "action": "restyle",
        "target": "button",
        "emp": "medium",
        "state": "idle",
        "a11y": "label",
        "gates": "query",
        "feedback": "inline"
      },
      {
        "action": "add",
        "target": "button",
        "intent": "primary",
        "space": "md",
        "tone": "brand",
        "state": "idle",
        "a11y": "label",
        "gates": "query",
        "feedback": "inline"
      },
      {
        "action": "restyle",
        "target": "text",
        "tone": "surface",
        "emp": "medium",
        "state": "idle",
        "a11y": "label",
        "gates": "query",
        "feedback": "inline"
      }
    ],
    "notes": [],
    "confidence": 0.62,
    "serves": [],
    "locked": [],
    "gates": "query",
    "feedback": "inline",
    "verdict": "ship-with-flag"
  }
}
```

## Call 5

**Brief (verbatim):**

```json
{
  "feature": "CourseHub",
  "problem": "Course overview and search failures show only a red error paragraph with no reason, no retry path and no indication which source failed; the student is left in a dead end.",
  "viewport": "desktop",
  "goals": [
    "error-prevention",
    "feedback"
  ],
  "constraints": {
    "action": "add",
    "target": "button",
    "state": "error",
    "a11y": "role",
    "risk": "reversible",
    "recover": "confirm",
    "feedback": "banner",
    "latency": "short"
  }
}
```

**Response (verbatim):**

```json
{
  "uil": "[RELAY][VP:desktop][GOAL:error-prevention][NODE root][NODE main][NODE section][NODE button][RISK:reversible][LATENCY:short][FEEDBACK:banner][ACT:add:button][EMP:high][STATE:error][A11Y:role][RECOVER:confirm][ACT:add:badge][INTENT:feedback][TONE:warning][EMP:high][STATE:error][A11Y:role][RECOVER:confirm][CONF:0.62][/RELAY]",
  "ui_only": true,
  "violations": [],
  "structured": {
    "viewport": "desktop",
    "goal": "error-prevention",
    "nodes": [
      "root",
      "main",
      "section",
      "button"
    ],
    "groups": [],
    "actions": [
      {
        "action": "add",
        "target": "button",
        "emp": "high",
        "state": "error",
        "a11y": "role",
        "recover": "confirm",
        "feedback": "banner",
        "latency": "short",
        "risk": "reversible"
      },
      {
        "action": "add",
        "target": "badge",
        "intent": "feedback",
        "tone": "warning",
        "emp": "high",
        "state": "error",
        "a11y": "role",
        "recover": "confirm",
        "feedback": "banner",
        "latency": "short",
        "risk": "reversible"
      }
    ],
    "notes": [],
    "confidence": 0.62,
    "serves": [],
    "locked": [],
    "risk": "reversible",
    "latency": "short",
    "feedback": "banner",
    "verdict": "ship-with-flag"
  }
}
```
