# Changelog

All notable user-visible changes are recorded here.

## Unreleased

### The Thirteenth Stroke

- Defend twelve towns against a rising inland sea. Each wave lets the crew finish another
  pump stroke. The report shows what changed at the scene and the next tactical objective.
- Eleven illustrated journeys and a closing panorama follow the crew from the schoolhouse to
  Common Head. Read the complete calls and local records again from the captain’s log.
- Quick Play tells a self-contained story at Harker’s Brace. The five waves use the same
  defense controls as the campaign.
- The title poster, illustrated crew and field guide, working carriage cutaways and
  paper logbook share the waterworks setting.
- “The Penny Pump,” a new Voltaflora tune, follows the crew from the menu into planning.
- The production build loads from a subdirectory and keeps all game assets local.

### Tower defense

- Campaign waves split a fixed Matter reward across kills. At departure, site towers return
  salvage and hull towers travel with the ship. A site supplies a shortfall when cash and the
  dismantling value of carried defenses fall below 70% of its starting budget.
- Hull grafts now show the next site's budget and Core before purchase. A utility pod adds ten
  percentage points to site tower recovery. A process chamber boosts upgraded hull tower damage
  by 25%. A reservoir stack repairs up to 12 Core on docking. Each service applies once.
- Grafting preserves site salvage through save and reload. Hull edits protect installed mounts,
  and expanded hulls dock across a short horizontal passage.
- Redlungs absorb pressure, Anchors resist corrosion and Glowbags shed almost all caustic spray.
  The forecast lists effective and resisted weapons per approach and direct damage per hit.
  Revised late waves split attacks across entrances and tighten the timing of reinforcements.
- The defense panel explains priorities and shows output before placement. Each wave reports
  its own tower activity, highlighting unused guns and breach routes.
- Hydrogen raises Carbon Burner heat from 22 to 55 per target. Gas pipes fill faster and draw
  equipment output before room air. Burner controls show fuel, shot cost and the next supply action.
- Quick Play marks shared charge coverage in gold, previews which route segments a field speeds up
  or slows, and explains stalled discharges and harmful field directions in the wave report.
- Select an entrance in the forecast to trace its path and check tower reach. Ground and air
  counts update with placement, aim and upgrades. Starting the assault restores all routes.
- The campaign camera fits the site and its approaches at planning time. Manual zoom and pan
  carry through launch.
- Wave reports identify the busiest breach route and the last attacker. Replay from launch
  before advancing or editing the hull to try another defense. Replaying restores the launch
  inventory and Core, reversing the wave reward and all mid-wave changes.
- Kettleblack previews its air rush a wave early. Cordon 41 tests the short gallery route,
  Junction L-6 delays a lower convoy and Pell Cut converges four columns. Station 14 sends
  a concentrated air attack while Vasker Store presses the inner approach under a shared field.
- Campaign saves use schema 32 and content pack 24. Earlier campaign saves require a fresh start.

- Added Quick Play to the main menu. Defend Harker’s Brace through five waves with a separate
  local save. Review breaches, Matter and weapon output beside the battlefield, then retry or advance.
- Reworked Harker’s five waves around converging columns, fast stragglers, armored targets and
  flyers. Inspect each route’s incoming creatures for health, Core damage and vulnerabilities.
  Crew reports follow the brine contract through the final wave.
- Harker weapons can specialize in reach and impact or faster short-range fire. Placement and
  upgrade previews count the route cells within reach. Dismantling before an assault refunds the
  full investment. Surviving pays the full wave reward even if enemies breach the Core.
- Added distinct weapon and catalyst artwork, hit and breach sounds, and an original Voltaflora
  battle score for Harker’s Brace. Retained and rebuilt defenses start each wave equally ready.
- Both modes mark open mounts and trace the current wave from ingress to Core. Solid lines show
  ground paths and dashed lines show flyers. Blue squares show where the selected weapon can
  target the incoming column with its current aim and line of sight.

- Keep exercise guidance, wave controls, the map and the wave report in separate
  rows so guidance stays readable and Start assault remains clickable.
- Route pipe drags through installed equipment and outlet overlays to their rooms.
- Added an isolated five-wave catalyst exercise with capped charge, attraction/repulsion fields,
  charge-consuming chains, physical projectile impacts, source attribution after dismantling,
  separate saves, wave retry, and a shared campaign/exercise map and tower controls.
- Corrected cone and splash target eligibility, primary-target retention, wall occlusion, and
  fractional firing cadence. Dismantling a firing tower now clears its completed visual attacks so
  the resulting save remains loadable.
- Reject invalid tower costs, recovery ratios, ranges, rates, damage, supply species, and cyclic
  upgrades during content compilation.
- Rebuilt ordinary combat around seven direct tower chassis with free grid-snapped floor, wall,
  and ceiling placement. Towers expose mount-specific arcs, range, cadence, target capacity,
  targeting policy, upgrades, attack state, damage contribution, and recovery value.
- Added authored ingress and route graphs to the side-view maps. Enemies traverse multiple vertical
  paths while first and last targeting compare route progress across lanes.
- Added placement previews, route coverage, tower rendering, projectiles, damage feedback, target
  controls, movement, rotation, upgrades, and dismantling to the map and defense panel.

### Campaign and construction

- Replaced the campaign's combat sites with twelve fixed five-wave tower-defense operations while
  preserving the Deep Shear vessel, three-act route, dialogue, reports, travel, and Pell ending.
- Added save-backed operation checkpoints and retries. Hull-mounted towers and upgrades travel with
  the vessel; site-mounted defenses return their authored recovery value at departure.
- Reworked room grafts as rare persistent hull purchases attached through authored graft slots.
  Grafted rooms add vertical tower surfaces and retain their purpose-specific process-equipment
  sockets.

### Chemistry and environment

- Dismantling returns stored tower gases and liquids to the installation's room.
- Recast the seven tower chassis as Flash Chamber, Caustic Jet, Carbon Burner, Acid Pot, Quench
  Coil, Wash Head, and Carbonyl Marker, each with chemical damage, apparatus rendering, attack
  effects, and process-specific upgrades.
- Added the optional Acid-Caustic neutralization reaction. Opposing target coatings consume each
  other and release one separately attributed heat burst.
- Kept conserved chemistry, finite inventories, process equipment, gas and liquid routing,
  temperature, pressure, and room atmospheres as deterministic world systems while direct towers
  supply the campaign's ordinary damage.
- Added explicit tower-supply and environmental-field contracts. Later operations can route a
  prepared gas to a compatible tower mode or apply a bounded atmospheric movement field without
  making chemical synthesis a prerequisite for defense.

### Guidance and verification

- Construction tools now clear conflicting modes, map controls retain their own click handling,
  and placement feedback displays rejection reasons. Pipe completion callbacks run outside React
  state updaters.
- Wave forecasts show composition and arrival windows per ingress. Completed guide observations
  persist across selection changes, retries, and reloads; replay resets the active guide's evidence.
- Advanced authored content to version 22, simulation schema to 30, and standalone snapshots to 2.
  The browser save-slot envelope remains version 3. Durable state includes catalyst accounting,
  frozen attacks, ordered command cursors, and campaign settlement receipts.
- Added a standalone encounter runtime with exact integer ticks, validated snapshots, command
  rejection records, and explicit completion, defeat, and timeout results. Campaign combat uses
  the same runtime. Browser pause, speed, and fractional time accumulation live in the application.
- Save slots identify incompatible and damaged records, with explicit replacement through the
  existing overwrite flow. Tower presentation follows the active runtime's definitions.
- Separated fast tests from campaign integration and corrected the performance fixture to advance
  and verify 80 actual ticks before timing.
- Added local encounter and exercise command-stream runners with bounded traces, validated
  snapshots, per-wave reports, and exact continuation. Exercise retry/restart records discarded
  charge in bounded diagnostic reports.
- Re-authored the opening guidance around Flash Chamber pressure fire, Carbon Burner wall and
  ceiling geometry, and a non-gating Twelve-Cask coating-reaction demonstration.
- Added tower placement, route coverage, wall and ceiling geometry, targeting, upgrades, and graft
  guidance. The field manual now includes the complete tower
  catalog, and the control panel switches between defenses and room systems.
- Added deterministic tower, route, campaign carryover, checkpoint, graft, chemistry-bridge,
  portfolio, and browser coverage plus a continuous save-backed reference run through all twelve
  sites.
- Advanced saves to schema 28 and authored content to version 20. Current pre-release saves accept
  this format only.

## pre-tower-defense-rework - 2026-08-17

### Chemistry and construction

- Reworked chemistry legibility around duty vessels, site palettes, and depth-one hazards.
  Engineered reactions now run inside four new vessels — Catalytic Reactor, Packed Bed, Catalytic
  Burner, and Absorber Column — whose loaded medium selects the duty shown on their spec plate,
  while spontaneous chemistry stays ambient. Every site scopes its supplies, seeds, and build
  catalog to a palette of one to three process families, hull hazard reservoirs sell direct
  feedstock packets so each offensive family damages from one visible step, iron is the labeled
  support family, and the Kettleblack lesson now teaches bed-vessel operation.

### Campaign and narrative

- Replaced the per-site tutorial opt-out with a campaign-wide field guidance choice, made when a
  save is created and checked by default. Every run now plays every site, its dialogue, layouts,
  and waves; clearing the choice runs them with the coaching, task rail, and step gates stood down.
- Added the captain's log: a full-screen campaign surface with acts as expandable headers and their
  sites as entries, replacing the stack of briefing modals that used to open over the plant. Act
  overviews, contract briefings, after-action records, the contract route map, and the hangar all
  read from one page, and play starts from the current filing.
- Moved hull grafting into the log's hangar, reachable from the same page as the route.

### Presentation

- The menu, assault, and boss themes now sometimes play as a full-length recorded version instead
  of the chip stems. Each track rolls once on entry; the recorded version takes over on the same
  bar boundary and with the same fades the chip stems use, and the mood mix continues to follow the
  fight. Tracks without a recording, and rolls whose recording is still downloading, play the chip
  stems.
- Consolidated the between-level flow into two coherent surfaces: a shared wave report (round
  result, site completion, and campaign outcome now use one stats card and seal) and the captain's
  log for everything between sites.
- Tutorial field stories open as a modal on the play surface, where the chambers they name are
  visible behind them.
- Reworked narrative conversations into an accumulating channel transcript: each advance reveals
  the next line while the full conversation stays visible, and briefing dialogue no longer gates
  the begin action.
- Travel now plays as a timed transit that docks at the next site automatically; clicking the
  transit docks immediately.

## v0.1.0 - 2026-07-19

### Campaign and narrative

- Added a twelve-site, three-act campaign set in the Glass Frontier with localized briefings,
  talking-head conversations, debriefs, and a complete Pell Cordon finale.
- Added authored enemy levels, five-wave sites, visible forecasts, and multiple viable defense
  portfolios across the campaign.

### Chemistry and combat

- Added thirty balanced reactions spanning chlorine, carbon-steam, nitrogen-oxide, iron, nickel,
  fluorine, and uranium process families.
- Added eight Cthonic enemy types with flying, ladder-running, staged armor, shared protection, and
  finite reagent-emission behavior.
- Added mathematical first-order and transient second-order balance tooling tied directly to the
  compiled campaign and deterministic runtime.
- Added saturating species dose-response bounds and tutorial failure controls to keep accumulated
  reagents and earlier partial builds inside their authored combat roles.

### World and construction

- Rebuilt sites as validated side-view maps with physical rooms, passages, ladders, doors, process
  lines, and generated exteriors.
- Added a persistent mobile hull, between-site grafting, room modules, site travel, and conserved
  plant state across the run.
- Added player-routed gas and liquid lines with preview, length-scaled cost, binary operation, and
  whole-mixture finite-volume transport.

### Presentation

- Added refined animated 2D sprites for enemies and machines plus unified cutaway art for the Core,
  rooms, portals, walkways, and ladders.
- Added an in-world Encyclopedia, bestiary, process manual, localized tutorial system, and adaptive
  stem-based music.
- Added live reaction-engine change and homeostasis feedback during Prime plus first-order conduit
  response estimates that show rough target-room effectiveness arrows on direct map hover and
  before process telemetry.

### Bug fixes

- Reinforced Make the Reagent's acid-line waves so raw chlorine handles the opening lessons while
  the Thermal Coil, Gas Agitator, and downstream HCl line decide the later assaults.
- Fixed authored pipe direction so every newly installed process line follows its declared source
  and destination.
- Fixed room and portal presentation so passages read as open cutaways and hull rooms remain
  visually distinct from disposable site structures.
