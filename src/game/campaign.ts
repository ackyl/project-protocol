import { field, finish, link, type Incident } from './model'
export const campaign: Incident = {
  title: 'The Last Campaign',
  date: '21 JUL 2012',
  time: '23:48',
  place: 'Crown Street',
  host: 'Ellis Reed',
  brief:
    'Crown Street is a kingdom. The town’s residents wake as knights, merchants and monsters with no memory of their lives. At midnight one army will reach the gate. According to the traffic cameras it already has, eleven times.',
  opening: [
    'Adam',
    'Sixteen! There’s a man in the sky. He’s moving the buses like little horses. Can you see his other hand from the shop?',
  ],
  feeds: [
    [
      'Crown Street',
      'street',
      [
        ['knights', 34, 69],
        ['castle', 63, 32],
      ],
    ],
    [
      'The game shop',
      'shop',
      [
        ['model', 48, 63],
        ['chairs', 74, 47],
      ],
    ],
    [
      'North tower',
      'giant',
      [
        ['hand', 39, 47],
        ['gate', 73, 57],
      ],
    ],
    [
      'Beneath the keep',
      'vault',
      [
        ['blade', 52, 57],
        ['kneel', 21, 76],
      ],
      'key',
    ],
  ],
  clues: {
    knights: [
      'The same cavalry',
      'Crown Street',
      'A rider with a bus conductor’s satchel crosses the same line every turn. His passengers follow, carrying lances. No one knows the way home.',
      'street',
    ],
    castle: [
      'A fortress over town',
      'Crown Street',
      'The keep stands on top of the modern street grid. Every lane ends at the drawbridge. Its shadow extends far below street level.',
      'street',
    ],
    model: [
      'Scale model',
      'The game shop',
      'The bridges match the streets outside. A worn groove under the model keep is shaped like a sword. One knight is missing.',
      'shop',
    ],
    chairs: [
      'Empty chairs',
      'The game shop',
      'A photograph under a chair shows Ellis and four friends around this table. Someone wrote “Last session next Friday” on the back. The date is six years ago.',
      'i7',
    ],
    hand: [
      'The defending hand',
      'North tower',
      'A spectral giant defends the fortress. His fingers pick up a piece that looks exactly like the conductor. He waits for someone else to move.',
      'giant',
    ],
    gate: [
      'A reset at the gate',
      'North tower',
      'When the invaders reach the gate the giant moves both armies back. For an instant something bright shines beneath the keep.',
      'giant',
    ],
    record: [
      'A genuine opponent',
      'Archive · Second chair',
      'A game run by one player may never finish. A second player must take the other side and accept a real possibility of loss.',
      'i6',
    ],
    safe: [
      'A passage for pawns',
      'Billy · Rescue',
      'I gave the riders a new role. They’re escorting the villagers to shelter now. Even the monsters are carrying children.',
      'street',
    ],
    past: [
      'The last invitation',
      'Billy · Interview',
      'One friend married, another moved for work. They meant to come back for the last session. Ellis keeps the shop open every Friday in case they do.',
      'i7',
    ],
    key: [
      'Excalibur',
      'Adam · Resonance',
      'My bird followed the light through two turns. The whole town is balanced on Excalibur, the Anchor under the castle. You can see through its eyes now.',
      'i8',
    ],
    blade: [
      'Two sets of rules',
      'Beneath the keep',
      'The sword records moves. Gold letters for attackers, green for defenders. Both sets are in the same hand. A new turn will need a different hand.',
      'vault',
    ],
    kneel: [
      'The waiting army',
      'Beneath the keep',
      'The invaders kneel to an empty seat. When a defender tries to sit there, the pieces spring back to the start.',
      'vault',
    ],
    wrong: [
      'A spare knight',
      'Elektra · Recon',
      'Moving the conductor off the board simply gives his lance to the next passenger. The role survives the person.',
      'i6',
    ],
    map: [
      'A complete fortress',
      'Elektra · Blueprint',
      'With the sword as a datum the impossible depth resolves. The vaulted ceiling is the underside of the board. I can unfold all nine levels without cutting a street.',
      'i1',
    ],
    role: [
      'A second Dungeon Master',
      'Adam · Resonance',
      'The bird stayed by the sword for a full round. It can copy the giant now. If I take the invading army he won’t have to play against himself.',
      'bird',
    ],
    ending: [
      'Friday’s final session',
      'Adam · Contact',
      'He’s afraid that when the story ends there’ll be no reason to see his friends again. He asked if he could lose. I said I’d do my best.',
      'ending',
    ],
  },
  links: [
    link(
      'hand model',
      'knights',
      'The townspeople occupy the roles of moving pieces.',
      field(
        'Billy',
        'Lead the riders out as a civilian escort',
        9,
        'safe',
        'The conductor still knows how to count heads. Everyone’s following him. No one had to drop a lance.',
      ),
      field(
        'Elektra',
        'Remove a single rider from the street grid',
        9,
        'wrong',
        'Billy’s clear of the grid with one knight. Another took his place before my pencil left the page.',
        { falseLead: true },
      ),
    ),
    link(
      'chairs',
      'hand gate model',
      'Someone has been saving a seat for missing players.',
      field(
        'Billy',
        'Reach the friends in the shop photograph',
        10,
        'past',
        'They were kids when they started playing. The last one to leave said “See you next week.” None of them knew it was goodbye.',
      ),
    ),
    link(
      'model gate',
      'castle gate hand',
      'The same point under the keep survives every reset.',
      field(
        'Adam',
        'Keep the bird near the reset and follow the light',
        12,
        'key',
        'I counted two whole midnights. There’s a sword down there! Everything moves around it, even the stars.',
        { scene: 'vault' },
      ),
    ),
    link(
      'key',
      'castle model gate',
      'The sword fixes the geometry of the castle to the board.',
      field(
        'Elektra',
        'Survey every level from Excalibur to the gate',
        14,
        'map',
        'Nine levels. I’ve mapped every stone and every cellar beneath them. I can lift the blade without lifting the town.',
        { scene: 'vault' },
      ),
    ),
    link(
      'blade kneel',
      'record hand kneel blade',
      'The giant is waiting for an independent opponent.',
      field(
        'Adam',
        'Observe a complete round from the sword',
        12,
        'role',
        'My bird grew a little hood. I think that makes two Dungeon Masters. Which army do I get?',
        { scene: 'bird' },
      ),
    ),
    link(
      'role',
      'past chairs record',
      'Ellis needs a last session with someone who will stay.',
      field(
        'Adam',
        'Offer Ellis a real final game',
        10,
        'ending',
        'He’s setting out snacks. Sixteen, do you think he knows how long he’s been waiting?',
        { needs: ['past'], scene: 'shop' },
      ),
    ),
    link(
      'ending',
      'key role record',
      'An honest ending can release the town from its roles.',
      finish(
        'Adam',
        'Pacifist',
        'Become the rival Dungeon Master and play to the end',
        15,
        'I’ll command the invaders. He might win. That’s what makes it a game, right?',
        'role',
        'past',
      ),
    ),
    link(
      'map',
      'key blade',
      'The fortress can be opened around Excalibur.',
      finish(
        'Elektra',
        'Containment',
        'Restructure the fortress and extract Excalibur',
        11,
        'I can save Ellis. He won’t remember what it felt like to hold an entire kingdom.',
        'key',
      ),
    ),
    link(
      'key',
      'knights safe hand kneel',
      'The sword has authority over both armies.',
      finish(
        'Billy',
        'Destruction',
        'Seize Excalibur and erase both armies and the castle',
        5,
        'I can clear the Zone in one sweep. Ellis is part of it. He will die.',
      ),
    ),
  ],
  witness: 'If nobody rolls the last die, they’ll have to come back next Friday. You understand, don’t you?',
  footage: [
    'past',
    'shop',
    'Shop security · Six years earlier · Four adults stack the chairs. Ellis sets them out again. A child at the window watches until he turns off the light.',
  ],
  followup: {
    Pacifist: [
      'Adam',
      'Ellis asked if we could all come next Friday. I told him to set out four chairs. Yes, four.',
    ],
    Containment: [
      'Elektra',
      'Ellis left the table in the shop. He wants to use it for something new. He asked if I knew anything about model trains.',
    ],
    Destruction: [
      'Billy',
      'One of the old players came to the shop. We sat down. Neither of us knew the rules anymore.',
    ],
    Collapse: [
      'Billy',
      'I drew the missing street in my notebook. Somebody should know what used to be there.',
    ],
  },
  hints: [
    ['key', 'Compare the model with the castle. Where does the light come from at each reset?'],
    ['safe', 'The riders follow a hand. Can Billy use their roles to protect them?'],
    ['past', 'Link the empty chairs to the person still playing.'],
    ['role', 'Inspect the new feed beneath the keep. Look for a game in the Archive.'],
    ['ending', 'Connect Adam’s new role to what Ellis’s friends told Billy.'],
    ['', 'Choose how to end the campaign. Link the final session to the sword.'],
  ],
  crises: [
    'The castle annexes the station. Everyone on the last train receives a role.',
    'The siege begins. The residents can no longer tell armour from skin.',
    'The giant closes his fist around the table. There is no longer a seat for an opponent.',
  ],
  loss: 'The unescorted riders do not all return. Three families find suits of armour at their doors.',
  aftermath: {
    Pacifist: [
      'rival',
      'Adam rises above the roofs, a second giant of gold. He leads the invading army across the bridge. Ellis wins by sacrificing his last knight. For the first time, dawn comes. Excalibur settles into his palm, small enough to play with. “Good game,” says Adam. Ellis laughs. Then he has to sit down.',
    ],
    Containment: [
      'lift',
      'The keep opens like a paper flower. Elektra draws Excalibur through nine floors and lays it beyond the edge of the board. Ellis survives, utterly ordinary. On Friday he unlocks the shop and starts packing the figures away.',
    ],
    Destruction: [
      'strike',
      'Billy takes Excalibur. One stroke erases both armies, then the castle, then the sky above it. The shopkeeper dies with his kingdom. Billy puts four chairs back around the empty table.',
    ],
    Collapse: [
      'collapse',
      'A final turn begins without a player. The board splits. At dawn Crown Street ends at the edge of a map. No one can find the shop.',
    ],
  },
  question: [
    'Do we let him play?',
    ['Elektra', 'A real game has no fixed duration. Let me map an exit before he starts.'],
    ['Adam', 'What if he wins? I mean, what if that’s allowed?'],
  ],
  talks: [
    [
      'Adam',
      'I made you a little figure. It looks like a bird because I don’t know how to carve a headset. Can you teach me?',
    ],
    [
      'Elektra',
      'The report asks how many people were inside the Zone. I wrote your number down too. They sent it back twice.',
    ],
    [
      'Billy',
      'I used to think the one giving orders got to go home clean. You carried every name back with you. Hand me a few.',
    ],
  ],
  memory:
    'They argue about who would be the best Dungeon Master. I want to be someone special just once. When I reach for the microphone, all three of them fall quiet to listen.',
}
