---
description: Draw a mind map on a new Slatebox slate and return its link
argument-hint: <topic or list of ideas>
---

Make a Slatebox mind map of the topic or ideas the person typed after the command.

Follow the `make-mind-map` skill: draft the root and 3 to 7 branches (use the ideas above if there are any), write it as a Mermaid mindmap, call `import_mermaid` with a short slate name, and end with the slate link. If no topic was given, ask for one first.

If the Slatebox tools are not available, tell the person to add the Slatebox connector in Claude (Settings, then Connectors). If it isn't listed there yet, choose "Add custom connector" and use the Slatebox server address shown on the Slatebox home page, then sign in (free). Then run this again.
