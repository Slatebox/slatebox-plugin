---
description: Plan a project on a Slatebox slate as a smart plan board, or a Gantt chart
argument-hint: <goal, length or deadline, and any phases>
---

Plan the project the person described after the command on a Slatebox slate.

Follow the `plan-project` skill: settle the goal, start date and length (ask only for what is missing), find a fitting plan board with `list_components` (launch plan, customer go-live, hiring plan or roadmap), add it with `edit_slate` and fill it with tasks, lengths and dependencies. Draw a Mermaid gantt with `import_mermaid` only when no board fits or a Gantt chart or Mermaid was asked for. Then summarize the dates and end with the slate link.

If the Slatebox tools are not available, tell the person to add the Slatebox connector in Claude (Settings, then Connectors). If it isn't listed there yet, choose "Add custom connector" and use the Slatebox server address shown on the Slatebox home page, then sign in (free). Then run this again.
