# Hushaway

A Claude plugin that plans a weekend away for two and keeps it a surprise. It also handles anniversaries, proposals, and honeymoons. It searches live flights and hotels, plans each day, and gives your partner a sealed envelope that shows only what you approve.

```bash
claude plugin marketplace add subzone/hushaway
```

```bash
claude plugin install hushaway@hushaway
```

See the [plugin README](plugin/README.md) for what it does, sends, and stores, and the [privacy policy](PRIVACY.md).

There is also a [light edition](directory/README.md) in `directory/`, made for the Claude directory. It has no local program: only instructions and the Kiwi.com and trivago connectors. Install one edition, not both.

## Development

The page that opens envelope links is `envelope/index.html`. Its published copy is on the `gh-pages` branch, so copy it there after a change.

Requires Node.js 22.18 or newer. The plugin is in `plugin/`: source in `plugin/src/`, built into `plugin/server.mjs`. Commit both after a change.

```bash
npm install
```

```bash
npm test
```

To try your changes without installing:

```bash
claude --plugin-dir ./plugin
```

## License

[MIT](LICENSE)
