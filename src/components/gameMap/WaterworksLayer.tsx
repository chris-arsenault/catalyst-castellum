import { type Sprite, Texture } from "pixi.js";
import { useLayoutEffect, useRef } from "react";
import type { WorldMap } from "../../game/world/map";
import { mapViewFor, type MapRect } from "./mapGeometry";
import { Engraving } from "./waterworksMetal";
import { drawSection } from "./waterworksRooms";
import { bogies, crown, intake, roofWorks } from "./waterworksCarriage";

type Section = MapRect & { hull: boolean; core: boolean };
interface Cutaway {
  width: number;
  height: number;
  rooms: Section[];
  inletY: number | null;
}

const layout = (map: WorldMap): Cutaway => {
  const view = mapViewFor(map);
  const { left, top, width, height } = view.battlefieldBounds;
  const rooms = Object.values(map.rooms)
    .map((room) => {
      const rect = view.roomMapRect(room.id);
      return {
        left: rect.left - left,
        top: rect.top - top,
        width: rect.width,
        height: rect.height,
        hull: room.provenance === "hull",
        core: room.structure === "core",
      };
    })
    .sort((a, b) => a.left - b.left || a.top - b.top);
  const entry = view.gridCellMapRect(map.entryCell);
  const inletY = entry.left === left ? entry.top + entry.height / 2 - top : null;
  return { width, height, rooms, inletY };
};

const paint = (art: Engraving, { width, height, rooms, inletY }: Cutaway) => {
  bogies(art, width, height);
  if (inletY !== null) intake(art, inletY);
  let index = 0;
  for (const room of rooms) {
    const { left, top, width: w } = room;
    if (room.core) {
      crown(art, left, top, w);
      continue;
    }
    const above = rooms.filter((r) => r.top < top && r.left < left + w && r.left + r.width > left);
    const clearance = Math.min(105, ...above.map((r) => top - r.top - r.height));
    if (clearance > 72 && w >= 90) roofWorks(art, left, top, w, index++, clearance - 10);
  }
  for (const [i, room] of rooms.entries()) {
    if (room.core) continue;
    art.c.save();
    art.c.translate(room.left, room.top);
    drawSection(art, room.width, room.height, room.hull, i);
    art.c.restore();
  }
};

const topBleed = 180;
const leftBleed = 32;
const createPlate = (model: Cutaway) => {
  const width = model.width + 2 * leftBleed;
  const height = model.height + topBleed + 90;
  const density = Math.min(2, 4096 / width, 4096 / height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * density);
  canvas.height = Math.ceil(height * density);
  const c = canvas.getContext("2d")!;
  c.scale(density, density);
  c.translate(leftBleed, topBleed);
  paint(new Engraving(c), model);
  return { texture: Texture.from(canvas), width, height };
};

/** One high-resolution plate per layout. Wave snapshots clone the map, so
 * rebuild only when a room actually moves or a graft changes the silhouette. */
export const WaterworksLayer = ({ map }: { map: WorldMap }) => {
  const signature = JSON.stringify(layout(map));
  const bounds = mapViewFor(map).battlefieldBounds;
  const sprite = useRef<Sprite | null>(null);
  useLayoutEffect(() => {
    const target = sprite.current;
    if (!target) return;
    const plate = createPlate(JSON.parse(signature) as Cutaway);
    target.texture = plate.texture;
    target.width = plate.width;
    target.height = plate.height;
    return () => {
      target.texture = Texture.EMPTY;
      plate.texture.destroy(true);
    };
  }, [signature]);
  return (
    <pixiSprite
      ref={sprite}
      x={bounds.left - leftBleed}
      y={bounds.top - topBleed}
      eventMode="none"
    />
  );
};
