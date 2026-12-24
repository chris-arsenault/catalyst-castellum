# The Thirteenth Stroke · Route and reveals

Each of the twelve defenses has five waves. Each town has an opening call, four short progress
beats, a closing call, one local record and an illustrated exchange. The first eleven exchanges
run in transit. The last belongs to the victory screen. The player controls arrival and can
reread completed towns in the logbook.

| Stop                | Job                                    | Discovery or consequence                                                                      |
| ------------------- | -------------------------------------- | --------------------------------------------------------------------------------------------- |
| 1 · Eightpenny Well | Pump the school cellar dry.            | A blue arch rises. A boy saves a fish in his boot.                                            |
| 2 · Harker’s Brace  | Divert the surge uphill.               | The Surveyor calls. The animals are escaping together.                                        |
| 3 · Barrel Ford     | Hold the whirlpool open.               | The Collector hears surf. A gear knocks back.                                                 |
| 4 · Morrow Mill     | Help Kit’s sister brake the wheel.     | Four arches rise. The crew find eight more sockets and an old song with a gap.                |
| 5 · Kettle Bend     | Vent the ridge through the Core.       | A living shell and a moving vibration. The Surveyor gives her name.                           |
| 6 · Bell Ladder     | Lift Nell off the underground beach.   | The beams converge. The printer identifies the Collector.                                     |
| 7 · Freight Fork    | Free the passenger train.              | The white rail reaches into the sky. The Castellum fits.                                      |
| 8 · Four Gates      | Open four spillways to buy a crossing. | A girl calls through a hose. The whale opens its eye.                                         |
| 9 · Ferry Steps     | Get the far bank aboard.               | Pip names the Long Yard. A stair in the well leads into the salt.                             |
| 10 · Salt Cellar    | Expose the carving.                    | Twelve arches lift the sea. The train is its pilot.                                           |
| 11 · Washday        | Rig the sail.                          | Cutting away the wheels means a one-way voyage. Ada takes Asa’s watch.                        |
| 12 · Common Head    | Hold the launch rail.                  | The Core gives the missing beat. Those on the ground see the calf. The boy releases his fish. |

## Reveal rules

Keep the Surveyor and Collector on separate channels. Nell’s portrait opens at Bell Ladder,
Asa’s at Freight Fork. The girl at Four Gates is heard through Kit. Pip introduces the Long Yard
at Ferry Steps. Ada first speaks at Washday. Earlier calls retain their concealed portraits.

Keep the pilot carving out of the route chart and the launch off the title screen. Quick Play
ends with the Harker’s arch lifting a drummer into the air. It stands alone.

## Sources

The [route definition](../../src/game/content/narrativeCampaign.ts) owns speaker order, stable IDs,
map positions and combat baselines. The [calls](../../src/localization/locales/en/narrative.ts),
[progress](../../src/localization/locales/en/strokes.ts) and
[illustrated scenes](../../src/localization/locales/en/passages.ts) supply localized text.
The [passage view](../../src/components/logbook/Passage.tsx) selects the departing town’s art.
The campaign state already identifies each moment. A save restores its scene from town, phase
and wave.
