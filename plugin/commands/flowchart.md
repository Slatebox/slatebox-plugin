---
description: Turn steps or Mermaid into an editable flowchart on a Slatebox slate
argument-hint: <steps, a process, or Mermaid code>
---

Make an editable Slatebox flowchart from the steps, process or Mermaid the person typed after the command.

Follow the `make-flowchart` skill: if this is Mermaid, pass it to `import_mermaid` as it is; if it is a plain chain of steps, call `create_slate` with `kind: "diagram"` and the steps joined by arrows; if it has decisions or branches, write a Mermaid flowchart and call `import_mermaid`. End with the slate link. If nothing was given, ask for the steps first.

If the Slatebox tools are not available, tell the person to add the Slatebox connector in Claude (Settings, then Connectors). If it isn't listed there yet, choose "Add custom connector" and use the Slatebox server address shown on the Slatebox home page, then sign in (free). Then run this again.
