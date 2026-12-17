// A Light Beyond the Ford. A chamber arrangement of the original game air.
// Each bar is six eighth notes. The D–D–A–F–E refrain returns every eight bars
// on either side of a contrasting middle section.
const fordScore = (() => {
 const harmony={
  d:[38,57,53,62], b:[46,53,58,62], f:[41,57,60,65],
  c:[43,55,60,64], g:[43,55,58,62], x:[41,57,62,65],
  s:[45,52,57,62], a:[45,52,57,61], e:[40,55,60,64]
 }
 // [chord, pitch, length in eighth notes, ...]. Zero is a breath or rest.
 const refrain=[
  ['d',62,1,62,1,69,2,65,1,64,1], ['b',62,4,60,1,58,1],
  ['f',60,1,60,1,67,2,65,1,64,1], ['c',67,4.5,0,1.5],
  ['g',65,1,67,1,70,2.5,69,1.5], ['x',69,3,67,1,65,1,64,1],
  ['s',62,2,64,1,65,1.5,64,1.5], ['d',62,4.5,0,1.5]
 ]
 const answer=[
  ['f',65,1,65,1,72,2,69,1,65,1], ['c',67,3,64,2,60,1],
  ['b',62,2,65,1,70,2,69,1], ['g',67,4.5,0,1.5],
  ['d',69,3,65,2,64,1], ['e',67,2,64,2,60,2],
  ['s',62,2,64,2,57,2], ['a',61,2,64,2,0,2]
 ]
 // Air and answer stay in D minor. The last return settles into a longer tonic.
 const bars=[...refrain,...refrain,...answer,...refrain.slice(0,7),['d',62,5.5,0,.5]]
 // Lower strings, stable lead clarinet, harp, horn.
 const regions={
  'Thornwall Gate':   [1,1,.82,.70],
  'Milkweed Road':    [.96,1,.94,.60],
  'The Old Weald':    [1.04,1,.78,.71],
  'Cinder Quarry':    [1.07,1,.70,.86],
  'The Floodlands':   [1.02,1,.80,.68],
  Reedwater:         [.99,1,.91,.65],
  'The Bellworks':    [1.06,1,.73,.82],
  Applecross:        [.95,1,.97,.61],
  Willowbrook:       [.98,1,.96,.64],
  Briarwood:         [1.03,1,.81,.71],
  'The Crooked Parish':[1.03,1,.78,.75],
  'Drowned Archive': [1.06,1,.71,.80]
 }
 return {harmony,bars,regions}
})()
