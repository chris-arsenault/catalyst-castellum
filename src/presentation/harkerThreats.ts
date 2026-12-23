import type { EnemyType } from "../game/types";

export const traitKey = (type: EnemyType) => {
  switch (type) {
    case "clatter":
    case "deckmouth":
    case "flintjack":
    case "splitback":
    case "shear_jelly":
      return `catalyst.trait.${type}` as const;
    default:
      return "catalyst.trait.other";
  }
};
