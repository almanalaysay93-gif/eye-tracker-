# Shot plan: SHARE Eye Donation v2

Frames at scene progress 0, 0.5 and 1 for each scene.
Progress 0 is the trigger start. Progress 1 is the trigger end: `--motion-pin-end` for S1 to S6 at ≥ `--breakpoint-pin`, `--motion-trigger-end-phone` otherwise and for S7.
Reverse scroll shows the same frames in reverse order.
Dove and petal appear in every frame at the position their scroll mapping gives.

| Scene | Progress 0 | Progress 0.5 | Progress 1 |
|---|---|---|---|
| S1 Hero eye | Newsprint ground only; eye layers at the edges, spread in Z; title plate, CTAs and tape offset and transparent | Eye layers near center, iris mid-turn, pupil sun half risen; title plate landing; tape still off | Eye assembled, sun risen; title plate, sub-headline and both CTAs set; tape on corners |
| S2 Why it matters | Ground; morning view folded up (rotateX); labels off | View half folded down; first label pinning | View flat; both gold labels pinned; tape set |
| S3 How it works | Cards in one stack; arrow mask at 0 | Two cards dealt; arrow half drawn | All step cards in place; arrow complete |
| S4 Myths | Card slots offset and transparent | Half the pairs placed | All pairs placed, fronts shown; flip waits for click |
| S5 Stories | Ground; family plate and sampaguita offset | Plates layered; quote plate landing | Quote plate taped; all layers set |
| S6 Refer | Form in place and still; frame pieces offset | Frame half built | Frame complete; call button gold tab set; form unchanged |
| S7 Back page | Doves and seals offset; colophon lines hidden | Seals settled; half the colophon printed | All settled; colophon complete |

## Companion frames

| Companion | Progress 0 | Progress 0.5 | Progress 1 |
|---|---|---|---|
| Dove | Path start, wing phase from scroll distance | Path midpoint | Path end; wings 0deg once scroll stops |
| Sampaguita | Drift 0, rotate 0 | Half of `--motion-petal-drift-max` | Full `--motion-petal-drift-max`, rotation within ±`--motion-petal-rotate-max` |

## Reduced motion frame

One frame per scene equal to progress 1, with the hero poster in place of the WebGL eye.
