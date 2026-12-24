# Catalyst Castellum

Salt water erupts from a school well three hundred miles inland. Captain Kit Bell has a
traveling waterworks, a crew of river hands and a very short time to
get twenty-six children off a roof.

Mount weapons on floors, walls and ceilings. Keep the beasts out of the Core while the
pump works. Each wave you hold buys another stroke. Play Harker’s Brace in five waves
or follow the rising sea through all twelve towns in _The Thirteenth Stroke_.

## Quickstart

```bash
pnpm install
pnpm dev
```

The Vite development server binds `0.0.0.0:26007`. Open `http://127.0.0.1:26007` locally.

Run the normal local verification gate with:

```bash
make quick-ci
```

Use `make ci` for the complete repository gate. Run `pnpm exec playwright install chromium` once,
then `pnpm test:e2e` to build and run the browser suite. To test an existing build, use
`pnpm test:browser`. Playwright previews `dist/` at `http://127.0.0.1:26008/catalyst-castellum/`.

## Publishing on Frontier Arcana

[CI](.github/workflows/ci.yml) runs `make ci` and Chromium against the production build.
On a successful push to `main`, the [shared publisher](https://github.com/chris-arsenault/frontier-arcana/blob/main/INTEGRATION.md#publish-an-existing-build)
receives `dist/` as the `site` artifact and publishes it at
[frontierarcana.com/catalyst-castellum/](https://frontierarcana.com/catalyst-castellum/).
Pull requests and manual checks stop after verification. Only the publish job requests an identity token.

The hub reads the title and description from `index.html`. Shared links use the cover in
`public/works/cover.webp` via `og:image:url` and `twitter:image`. The plain `og:image` tag
currently makes Main-Town push the description and Enter link below the storefront.
Keep game asset paths relative to the page and every browser storage key under `catalyst-castellum:`.
The build includes the game bundle, manifest and runtime assets selected in `vite.config.ts`.
Private studies, source scores and local exports stay outside the public build.

After publication, check [app.json](https://frontierarcana.com/catalyst-castellum/app.json)
for the repository and publication time. The hub can return its home page with HTTP 200 for
a missing file.

## Documentation

| Topic                               | Link                                                               |
| ----------------------------------- | ------------------------------------------------------------------ |
| Tower-defense implementation record | [TOWER-DEFENSE-REWORK-PLAN.md](TOWER-DEFENSE-REWORK-PLAN.md)       |
| Documentation index                 | [docs/README.md](docs/README.md)                                   |
| Architecture                        | [docs/architecture.md](docs/architecture.md)                       |
| Campaign defense design             | [docs/campaign-defense-design.md](docs/campaign-defense-design.md) |
| Tutorial campaign                   | [docs/tutorial-campaign.md](docs/tutorial-campaign.md)             |
| Combat balance                      | [docs/combat-balance-model.md](docs/combat-balance-model.md)       |
| Narrative canon                     | [docs/narrative/lore-bible.md](docs/narrative/lore-bible.md)       |
| Architecture decisions              | [docs/adr/README.md](docs/adr/README.md)                           |
| Backlog                             | [BACKLOG.md](BACKLOG.md)                                           |
| Changelog                           | [CHANGELOG.md](CHANGELOG.md)                                       |
| Agent guide                         | [AGENTS.md](AGENTS.md)                                             |

## License

Catalyst Castellum is available under the [MIT License](LICENSE).
