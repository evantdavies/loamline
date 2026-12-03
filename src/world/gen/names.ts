/** Original two-word trail names, picked from a seed. */
import { Rng } from './rng';

const FIRST = [
  'Copper', 'Bramble', 'Juniper', 'Kestrel', 'Ember', 'Thistle', 'Larch', 'Granite', 'Heron', 'Cinder',
  'Rowan', 'Flint', 'Bracken', 'Sorrel', 'Gorse', 'Alder', 'Badger', 'Hazel', 'Pebble', 'Rook',
  'Saffron', 'Tansy', 'Umber', 'Wren', 'Yarrow', 'Lichen', 'Marten', 'Bilberry', 'Sloe', 'Otter',
  'Basalt', 'Clover', 'Dunlin', 'Fable', 'Gravel', 'Hornet', 'Ivy', 'Jackdaw', 'Kindle', 'Lark',
  'Mallow', 'Nettle', 'Osprey', 'Puffin', 'Quartz', 'Rushes', 'Sedge', 'Teal', 'Vole', 'Willow',
  'Ash', 'Birch', 'Cedar', 'Dusk', 'Elder', 'Falcon', 'Gannet', 'Hare', 'Iron', 'Jasper',
];

const SECOND = [
  'Run', 'Line', 'Ridge', 'Chute', 'Gully', 'Spur', 'Traverse', 'Switchback', 'Flow', 'Notch',
  'Bench', 'Ramble', 'Descent', 'Track', 'Draw', 'Rake', 'Steps', 'Glade', 'Fall', 'Ghyll',
  'Tumble', 'Scramble', 'Slide', 'Dash', 'Coombe', 'Edge', 'Hollow', 'Scar', 'Brow', 'Combe',
  'Furrow', 'Lane', 'Ladder', 'Rattle', 'Shelf', 'Spill', 'Sweep', 'Trace', 'Twist', 'Wash',
];

export function trailName(seed: number): string {
  const r = new Rng(seed ^ 0x51ed270b);
  const a = r.pick(FIRST);
  const b = r.pick(SECOND);
  return `${a} ${b}`.toUpperCase();
}
