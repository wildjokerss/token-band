# token-band

A Claude Code mod that keeps a token counter on screen, in a dim line just above the message box.

- **While Claude works:** `↓ 1.2k tokens`, climbing as the reply streams in.
- **When it finishes:** `Last prompt used ↓ 3.4k tokens`, which stays until your next message.

It counts output tokens (what Claude writes, the same "↓" the terminal shows). While a reply is still streaming the number is an estimate of about four characters per token; at the end of each request it is corrected to the exact count the API reports. Subagents' tokens are not included.

Works in the Claude Code terminal and the desktop app.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install token-band --marketplace wildjokerss/token-band
```

Answer `y` to add the marketplace, then pick a scope.

Or from a shell:

```bash
claude plugin install token-band --marketplace wildjokerss/token-band
```

New sessions load it when they start.

## License

MIT
