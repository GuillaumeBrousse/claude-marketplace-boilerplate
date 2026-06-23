---
description: Greet someone by name, with an optional language.
argument-hint: "[name] [language]"
allowed-tools: []
---

Greet **$1** warmly and briefly.

If a second argument is given, greet them in that language (`$2`); otherwise use English.

Keep it to a single friendly sentence. If no name was provided (`$ARGUMENTS` is empty),
ask who they'd like to greet.
