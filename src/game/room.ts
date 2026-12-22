import { field, finish, link, type Incident } from './model'
export const room: Incident = {
  title: 'The Room That Doesn’t Exist',
  date: '12 MAR 2012',
  time: '22:14',
  place: 'Meridian Apartments',
  host: 'Mara Vale',
  brief:
    'Two tenants vanished on the fourth floor. A third, Mara Vale, is still answering the intercom from a flat demolished in 1988. Find the way in and bring them home.',
  opening: [
    'Elektra',
    'Sixteen, I’m on the fourth floor. There’s a door here that isn’t on my plans. Can you check the other side of that wall?',
  ],
  feeds: [
    [
      'East corridor',
      'hall',
      [
        ['door', 68, 48],
        ['boots', 90, 84],
      ],
    ],
    [
      'West façade',
      'wall',
      [
        ['wall', 49, 45],
        ['window', 86, 42],
      ],
    ],
    [
      'Ground lobby',
      'lobby',
      [
        ['plan', 15, 39],
        ['letter', 89, 58],
      ],
    ],
    [
      'Inside 4B',
      'kitchen',
      [
        ['cup', 57, 68],
        ['woman', 32, 46],
      ],
      'map',
    ],
  ],
  clues: {
    door: [
      'Open door · 4B',
      'East corridor',
      'Warm air, lilies and a kettle whistling. Two tenants went in. The corridor camera never saw them come out.',
      'hall',
    ],
    boots: [
      'Small rain boots',
      'East corridor',
      'Red rubber, child size. “Nell” in marker. A woman on the intercom keeps asking if they’re dry yet.',
      'i0',
    ],
    wall: [
      'Unbroken brick',
      'West façade',
      'Behind the glowing door there should be a kitchen window. The masonry is continuous. There isn’t even room for a landing.',
      'wall',
    ],
    window: [
      'Lights in sequence',
      'West façade',
      'Three kitchens light up in turn. The same kettle whistles from each one. Is the room moving between flats?',
      'wall',
    ],
    plan: [
      'Demolition plan',
      'Ground lobby',
      'The kitchen of 4B was removed in 1988. An architect has drawn a straight line through the old door.',
      'i1',
    ],
    letter: [
      'Nell’s letter',
      'Ground lobby',
      '“Mum, I got the job. The train leaves at six. You can keep my little red boots. I’ll need the spare key when I visit.” Postmarked 1987. Returned unopened.',
      'i3',
    ],
    map: [
      'A folded kitchen',
      'Elektra · Blueprint',
      'The paper folds along a remembered wall. Every step inside returns to the sill. Only the keyhole stays fixed. I can hold that seam.',
      'i1',
    ],
    echo: [
      'The six o’clock train',
      'Adam · Resonance',
      'The bird has heard the kettle through a whole cycle. Under the whistle is a train pulling away. Someone inside keeps rewinding it.',
      'bird',
    ],
    safe: [
      'Tenants on a line',
      'Billy · Rescue',
      'Both tenants answer to Nell. A line tied to the stair rail gives them a way back to their own names.',
      'hall',
    ],
    cup: [
      'Two places set',
      'Inside 4B',
      'A child’s cup, then an adult’s, then a child’s again. The tea stays hot. A brass key taps the saucer with every change.',
      'kitchen',
    ],
    woman: [
      'Mara’s vigil',
      'Inside 4B',
      '“If I open the letter, she’ll go. Just give us one more breakfast.” Her hand covers a brass key.',
      'kitchen',
    ],
    past: [
      'A return ticket',
      'Billy · Interview',
      'Nell is alive. She left home twenty-five years ago. “She’d never let me say goodbye. I thought she didn’t want me back.”',
      'i7',
    ],
    key: [
      'The spare key',
      'Adam · Resonance',
      'Each time Mara turns the key, the train runs backwards. The room grows out of that one turn. The key is the Anchor.',
      'i2',
    ],
    record: [
      'A memory needs an exit',
      'Archive · Platform Nine',
      'A replay ended when the departing passenger made a return journey possible. Forcing a stop only lengthened the platform.',
      'i3',
    ],
    wrong: [
      'One kettle, three echoes',
      'Elektra · Trace',
      'The lights share one shadow. Only the doorway to 4B changes the floor plan. The rest are reflections.',
      'wall',
    ],
    ready: [
      'A way back',
      'Adam · Resonance',
      'My bird came back through the keyhole carrying a train ticket. It can take the shape of a sound. We can let Mara hear the return train.',
      'bird',
    ],
  },
  links: [
    link(
      'door',
      'wall plan wrong',
      'The doorway opens into space the building lost.',
      field(
        'Elektra',
        'Trace the missing room on blueprint paper',
        11,
        'map',
        'My pencil just went through the page. I can lay your sight along the crease. Try the new feed.',
        { scene: 'kitchen' },
      ),
      field(
        'Adam',
        'Let the bird listen at the threshold',
        10,
        'echo',
        'It’s doing the whistle! Wait. That last note goes on for miles.',
      ),
    ),
    link(
      'boots letter',
      'door map',
      'The room casts visitors as the child it remembers.',
      field(
        'Billy',
        'Tether both tenants to the stair rail',
        10,
        'safe',
        'They keep trying to put the little boots on. I’ve got them. Keep talking so they can hear a grown-up voice.',
      ),
    ),
    link(
      'boots letter',
      'letter boots woman cup echo',
      'Nell grew up. Her mother is still waiting for a child.',
      field(
        'Billy',
        'Call the forwarding number for Nell',
        10,
        'past',
        'Got her. She lives two stops away. Says she calls every Sunday and listens to the kettle.',
      ),
    ),
    link(
      'window',
      'wall door plan',
      'The whole flat may be moving from window to window.',
      field(
        'Elektra',
        'Track the lights across the building',
        9,
        'wrong',
        'Three identical shadows, down to a chip in the same cup. Reflections. We’re looking for a single seam.',
        { falseLead: true },
      ),
    ),
    link(
      'map echo cup',
      'cup woman',
      'Something at the breakfast table turns the room back.',
      field(
        'Adam',
        'Follow a full cycle from the table to the lock',
        13,
        'key',
        'Look at her fingers, Sixteen. She turns it just before the goodbye. I think she’s been doing it for years.',
        { scene: 'key' },
      ),
    ),
    link(
      'past',
      'record echo woman letter',
      'A goodbye might be safe if Mara knows Nell can return.',
      field(
        'Adam',
        'Teach the bird the sound of a return journey',
        12,
        'ready',
        'It grew a forked tail. Swallows come back to the same house, don’t they?',
        { scene: 'bird' },
      ),
    ),
    link(
      'key',
      'ready',
      'Let time pass through the lock in both directions.',
      finish(
        'Adam',
        'Pacifist',
        'Sound the return train and let Nell say goodbye',
        12,
        'I’ll hold the last note. Put her daughter through. Let them have as long as they need.',
      ),
    ),
    link(
      'key',
      'map plan',
      'The key can be lifted through the fold in the plan.',
      finish(
        'Elektra',
        'Containment',
        'Unfold the room and extract the key',
        10,
        'I can give Mara a real floor to land on. She will lose the kitchen for good.',
        'map',
      ),
    ),
    link(
      'key',
      'door safe wall',
      'Breaking the lock would tear the remembered flat apart.',
      finish(
        'Billy',
        'Destruction',
        'Break the lock from the stairwell',
        5,
        'I can stop this spreading. I can’t get Mara clear of that chair. You understand what that means?',
      ),
    ),
  ],
  witness: 'I only meant to put breakfast back on the table. I didn’t know other people could come in.',
  footage: [
    'key',
    'kitchen',
    'Kitchen audio · 1987 · A chair scrapes. The kettle boils for eleven seconds. A child says “Wait for me” in a grown woman’s voice. On repeat the chair is empty.',
  ],
  followup: {
    Pacifist: [
      'Adam',
      'Mara sent us a key. It opens the little cupboard in the break room. There are two cups in there now.',
    ],
    Containment: [
      'Elektra',
      'Nell called. Mara drew the kitchen from memory. She got every measurement right. I’ve put it with my plans.',
    ],
    Destruction: ['Billy', 'Nell asked who made the call. I gave her my name. Don’t carry that alone.'],
    Collapse: [
      'Billy',
      'The building search is still going. This time I want a way out before we make contact.',
    ],
  },
  hints: [
    [
      'map',
      'Compare the doorway with the outside of the building. Link two observations in Evidence and send someone to map the room.',
    ],
    ['key', 'Inspect the new feed. What stays fixed as the kitchen changes?'],
    ['past', 'Find out who left the boots behind. Check the lobby mail.'],
    ['ready', 'Research repeating memories in the Archive. What might Nell offer her mother?'],
    ['', 'Connect the Anchor to a way out. Review your options in Report.'],
  ],
  crises: [
    'The fourth floor repeats. The stairwell line is the only stable way down.',
    'The tenants forget their names. Every flat is answering to Nell.',
    'The return platform has vanished. Only a direct extraction or a break can reach Mara.',
  ],
  loss: 'One tenant stays behind in the memory. The other needs help remembering his name.',
  aftermath: {
    Pacifist: [
      'return',
      'Nell says goodbye. For once the train leaves. Mara turns the little key forward and her daughter walks in, forty years old, shaking rain from her hair. “Look at you,” Mara says. “You’ll need a bigger cup.” The key settles in her palm.',
    ],
    Containment: [
      'key',
      'Elektra lifts a brass key out of a pencil line. Mara wakes on bare tiles. She asks why the kitchen is so cold. Nell arrives with a flask and sits beside her on the floor until morning.',
    ],
    Destruction: [
      'ruin',
      'One blow and twenty-five years of mornings go dark. Billy brings out a pair of small boots. He waits with Nell for the last train.',
    ],
    Collapse: [
      'collapse',
      'Every door opens to breakfast. When the building comes back, the fourth floor is a solid slab of brick. The intercom keeps ringing.',
    ],
  },
  question: [
    'Is there time to listen?',
    ['Adam', 'Can we? She went to all this trouble to make somewhere warm.'],
    ['Billy', 'Listen, yes. But get me a way to bring those tenants back first.'],
  ],
  talks: [
    [
      'Adam',
      'Do you think she could hear you between the cameras? I could. It was like someone sitting next to me.',
    ],
    [
      'Elektra',
      'I spent years drawing a perfect building. I ended up with a rainforest. You can still go inside. I’ll show you sometime.',
    ],
    ['Billy', 'You waited for me to finish before you spoke. Good habit. I had a partner who did that.'],
  ],
  memory:
    'On the train home I try to picture a place I’d want to keep forever. All I can see is the dormitory ceiling. Adam saves me the window seat.',
}
