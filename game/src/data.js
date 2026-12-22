// data.js — every countable thing in the room: 49 hotspots, 18 clues, 12 items.
export const ITEMS = {
  brassKey:{name:'Brass key',icon:'key',color:'#d9a441'},
  gear:{name:'Loose gear',icon:'gear',color:'#c9973f'},
  silverKey:{name:'Silver key',icon:'key',color:'#cfd6dd'},
  lens:{name:'Magnifying lens',icon:'lens',color:'#9fd8e8'},
  goldKey:{name:'Gold key',icon:'key',color:'#ffd75e'},
  spoon:{name:'Bent spoon',icon:'spoon',color:'#b9c2cc'},
  string:{name:'Ball of string',icon:'string',color:'#d8c9a3'},
  magnet:{name:'Horseshoe magnet',icon:'magnet',color:'#c94f4f'},
  magnetString:{name:'Magnet on string',icon:'magnet',color:'#e08a5a'},
  candle:{name:'Candle stub',icon:'candle',color:'#f2e3b6'},
  oilCan:{name:'Oil can',icon:'oil',color:'#7fae7a'},
  pocketWatch:{name:'Pocket watch',icon:'watch',color:'#e6c87a'},
};
// 12 inventory item types (magnet+string combine into one of the twelve slots' forms).
export const ITEM_COUNT = 12;

export const CLUES = {
  note:'Note: "Time stopped when I left. Set my desk clock to the hour I vanished."',
  bigClock:'The great wall clock stopped at 11:47 — the vanishing hour.',
  deskClock:'The desk clock drawer only opens at one exact time.',
  sheet:'Sheet music: the safe melody is 3 - 1 - 4 - 2 - 5.',
  inscription:'Door inscription (through the lens): "When three clocks chime as one at twelve, the cuckoo pays the gold."',
  portrait:'Portrait plaque: "Elias Vane, clockmaker. Every clock here lies differently."',
  book:'Repair ledger: "Drawer: brass. Music safe: silver. Door: gold. In that order, always."',
  gears:'Wall gears: one tooth is painted red — a gear is missing from the music cabinet.',
  window:'Window: dawn is coming. The street below is empty and locked away.',
  lamp:'Oil lamp: it burns for exactly one hour. So does your chance.',
  rug:'Rug: worn in a path from desk to music cabinet to door. Someone paced this route.',
  coat:'Coat pocket: a pocket watch, still ticking — the only honest clock?',
  painting:'Painting: behind the frame, something small and round is taped.',
  vase:'Vase: it rattles when shaken. Something coin-shaped inside.',
  boot:'Boot: heavier than its pair. Something is wedged in the toe.',
  floorboard:'Floorboard: one board is loose, with a gap a spoon could pry.',
  cabinetGap:'Under the cabinet: a coin glints, too far for fingers. Magnet + string?',
  secretBox:'Secret box: five coin slots on its lid. It is not part of the door locks.',
};
export const CLUE_COUNT = Object.keys(CLUES).length; // 18

const clockNames=['Ash clock','Birch clock','Cedar clock','Dusk clock','Ember clock','Frost clock','Gilt clock','Harbor clock','Ivory clock','Juniper clock','Kite clock','Lantern clock','Marble clock','Night clock'];
const lies=['runs ten minutes fast','runs backwards on Tuesdays','chimes at half past nothing','shows yesterday','ticks only when watched','is five hours proud','sleeps at noon','counts heartbeats','is always nearly twelve','remembers a storm','ticks in threes','shows the tide','is politely wrong','hums instead of ticking'];
export const WALL_CLOCKS = clockNames.map((name,i)=>({
  id:'wallclock'+i, name, x:70+(i%7)*78, y:118+Math.floor(i/7)*86, r:30,
  hour:(i*5+3)%12, minute:(i*17+9)%60, lie:lies[i],
}));

// 49 hotspots. Main puzzle objects come last so they win click priority.
export const HOTSPOTS = [
  ...WALL_CLOCKS.map(c=>({id:c.id,name:c.name,x:c.x-c.r,y:c.y-c.r,w:c.r*2,h:c.r*2,
    text:`${c.name}: it says ${String(c.hour||12)}:${String(c.minute).padStart(2,'0')} and ${c.lie}. Every clock here keeps a different lie.`})),
  {id:'bigClock',name:'Great stopped clock',x:596,y:92,w:110,h:110,clue:'bigClock',text:'The great clock stopped at 11:47. Its hands have not moved since Elias vanished.'},
  {id:'window',name:'Window',x:36,y:300,w:104,h:150,clue:'window',text:'Barred window. Dawn light is coming; the street is far below.'},
  {id:'painting',name:'Painting',x:170,y:300,w:96,h:76,clue:'painting',text:'A painting of a harbor at dusk. The frame is loose on one side.'},
  {id:'bookshelf',name:'Bookshelf',x:150,y:392,w:120,h:150,text:'Shelves of horology books, all dog-eared at the chapter on escapements.'},
  {id:'book',name:'Repair ledger',x:196,y:420,w:44,h:58,clue:'book',text:'The repair ledger lists the locks in order: brass, silver, gold.'},
  {id:'vase',name:'Vase',x:292,y:398,w:44,h:66,clue:'vase',text:'A tall vase. Something rattles inside when you tilt it.'},
  {id:'basket',name:'Basket',x:292,y:486,w:58,h:48,text:'A basket of twine, rags and clock hands.'},
  {id:'coat',name:'Coat',x:352,y:300,w:52,h:120,clue:'coat',text:'Elias\u2019s coat still hangs by the desk. A pocket ticks faintly.'},
  {id:'boot',name:'Boots',x:352,y:500,w:64,h:44,clue:'boot',text:'A pair of boots. One is oddly heavy in the toe.'},
  {id:'lamp',name:'Oil lamp',x:742,y:392,w:46,h:70,clue:'lamp',text:'The oil lamp is the room\u2019s warm heart. It will burn one hour.'},
  {id:'gears',name:'Wall gears',x:720,y:118,w:120,h:96,clue:'gears',text:'Brass wall gears turn slowly. One painted tooth marks a missing gear elsewhere.'},
  {id:'portrait',name:'Portrait',x:852,y:104,w:76,h:96,clue:'portrait',text:'Elias Vane glares from his portrait, as if daring you to read his clocks.'},
  {id:'sheet',name:'Sheet music',x:694,y:238,w:96,h:64,clue:'sheet',text:'Sheet music pinned above the music cabinet. Five notes are circled.'},
  {id:'rug',name:'Rug',x:470,y:548,w:300,h:52,clue:'rug',text:'The rug is worn along one path: desk, music cabinet, door.'},
  {id:'floorboard',name:'Loose floorboard',x:430,y:566,w:96,h:30,clue:'floorboard',text:'One floorboard lifts at the corner. A spoon could pry it.'},
  {id:'cabinetGap',name:'Under the cabinet',x:800,y:512,w:110,h:34,clue:'cabinetGap',text:'Under the music cabinet, a coin glints beyond finger reach.'},
  {id:'secretBox',name:'Secret box',x:560,y:512,w:74,h:44,clue:'secretBox',text:'A small iron box with five coin slots. Not a door lock — a secret.'},
  {id:'desk',name:'Work desk',x:420,y:420,w:250,h:120,text:'The work desk: gears, screws, a bent spoon, an oil can, a candle stub.'},
  {id:'note',name:'Note',x:452,y:428,w:64,h:44,clue:'note',text:'A note in shaky handwriting: "Time stopped when I left."'},
  {id:'spoon',name:'Bent spoon',x:532,y:452,w:44,h:22,text:'A bent spoon, used as a pry tool more than cutlery.'},
  {id:'oilCan',name:'Oil can',x:588,y:430,w:36,h:48,text:'A small oil can, still half full.'},
  {id:'candle',name:'Candle stub',x:632,y:438,w:30,h:42,text:'A candle stub with a good wick.'},
  {id:'magnet',name:'Magnet shelf',x:690,y:300,w:54,h:40,text:'A shelf of magnets for retrieving dropped screws.'},
  {id:'string',name:'Ball of string',x:300,y:492,w:40,h:36,text:'A ball of strong string in the basket.'},
  {id:'drawer',name:'Desk drawer',x:452,y:492,w:150,h:42,clue:'deskClock',text:'The desk drawer is locked by the desk clock mechanism.'},
  {id:'deskClock',name:'Desk clock (Lock 1)',x:430,y:330,w:104,h:92,text:'The desk clock. Its dial can be set by hand; the drawer listens.'},
  {id:'crank',name:'Music crank',x:912,y:372,w:44,h:54,text:'A crank handle on the music cabinet. It turns stiffly without its gear.'},
  {id:'safeDial',name:'Safe dial',x:838,y:300,w:64,h:64,text:'A round safe dial with five piano keys beneath it. A music lock.'},
  {id:'musicCabinet',name:'Music cabinet (Lock 2)',x:800,y:286,w:150,h:230,text:'The music cabinet: a brass-locked panel, a crank, and a five-key piano safe.'},
  {id:'hangA',name:'Hanging clock A',x:944,y:118,w:62,h:86,text:'Hanging clock A. Its hands can be set by hand.'},
  {id:'hangB',name:'Hanging clock B',x:1014,y:118,w:62,h:86,text:'Hanging clock B. Its hands can be set by hand.'},
  {id:'hangC',name:'Hanging clock C',x:1084,y:118,w:62,h:86,text:'Hanging clock C. Its hands can be set by hand.'},
  {id:'cuckoo',name:'Cuckoo clock',x:1014,y:216,w:72,h:76,text:'A cuckoo clock with a tiny door. Something gold might drop from it.'},
  {id:'inscription',name:'Door inscription',x:1044,y:318,w:104,h:44,text:'Faint carving on the door, too small to read with bare eyes.'},
  {id:'door',name:'Door (Lock 3)',x:1030,y:300,w:150,h:262,text:'The only door. A silver padlock, and a gold keyhole beneath it.'},
];
export const HOTSPOT_COUNT = HOTSPOTS.length; // 49
export const MELODY = [3,1,4,2,5];
export const ENDINGS = ['Dawn Sprinter (fast escape)','Clockmaker\u2019s Heir (escape)','One Hour, Gone (time out)','The Five-Coin Secret (secret ending)'];
