import { sight } from './config'
import type { SupplyId } from './kit'
import type { Trace, Trouble, Find } from './journey'
import { travelers, type Person, type Traveler } from './people'
import type { Stop } from './route'
import { atlas, called, leagues, starDay, type Mark, type Place, type Sky } from './sky'

export type VisitId = 'note' | 'cutting' | 'fall' | 'keeper' | 'beds' | 'glass' | 'stairs'
export type Line = [Person, string, 'alt'?]
// kept: everything they hoped for. done: what they came for. part: something else. back: gave up. lost: no word yet.
export type Grade = 'kept' | 'done' | 'part' | 'back' | 'lost'
export interface Outcome { id: VisitId; route: Stop[]; kit: SupplyId[]; trace: Trace; grade: Grade; wishes: boolean[]; finds: Find[] }
export interface Past { known: readonly Mark[]; results: Partial<Record<VisitId, Outcome>> }

export interface Wish { text: string; test: (t: Trace, sky: Sky) => boolean }
export interface Telling { how: 'post' | 'person'; lines: Line[]; letter?: string[]; keepsake?: string }
export interface Visitor {
  id: VisitId
  start: number // calendar day of the visit
  who: Traveler
  title: string
  dream: string
  wishes: Wish[] // the first is the reason for the journey
  reveals?: Mark[] // what the conversation itself puts on the chart
  talk: (past: Past) => Line[]
  send: string // said at the door
  tell: (o: Outcome, past: Past) => Telling
}

const been = (t: Trace, id: Place) => t.steps.some(s => s.id === id)
const nights = (t: Trace, id: Place) => t.steps.filter(s => s.id === id).length
const endsAt = (t: Trace, id: Place) => t.end === 'finished' && t.steps[t.steps.length - 1]?.id === id
const calm = (t: Trace) => t.steps.some(s => s.id !== 'home') && t.steps.every(s => !s.hop || (s.hop.storm !== 'yes' && s.hop.hawks !== 'yes'))
const drop = (t: Trace, n: number) => t.steps.some(s => s.hop && s.hop.fall >= n)
const titans = (t: Trace) => new Set(t.steps.filter(s => atlas[s.id].kind === 'titan').map(s => s.id)).size
const ok = (o?: Outcome) => o?.grade === 'kept' || o?.grade === 'done'

// How each traveler owns up to a bad day.
const owned: Record<'Sil' | 'Ernie' | 'Luna', Record<Trouble, string>> = {
  Sil: {
    storm: 'I went through the storm in my good coat. It isn’t a good coat any more.',
    hawks: 'The hawks followed me for most of a day. I had nothing to scare them with, so I shouted my sister’s name at them.',
    thin: 'You told me the air ran out up there. I thought you meant it got a bit thin.',
    hungry: 'I ran out of supper before I ran out of sky.',
    missed: 'There was one hop I couldn’t make. I could see it. I just couldn’t get there.',
    mist: 'I flew circles round the lamp in thick mist and never once saw it. A compass would have done it.',
    fault: 'The rig coughed twice and quit. I didn’t have so much as a screwdriver.',
    hard: 'I landed badly. My ankle says hello.',
    thrown: 'She went from under my feet and I fell for a long time.',
  },
  Ernie: {
    storm: 'I got rained on sideways. My socks are still on your stove, by the way.',
    hawks: 'A hawk had my hat. It can keep it. I didn’t like the way it looked at the rest of me.',
    thin: 'I went somewhere with no air in it. I don’t recommend it.',
    hungry: 'I ran out of food, Geo. Me.',
    missed: 'One of those hops was too far for my arms. I sat and waited and felt silly.',
    mist: 'I couldn’t find the lamp for the mist. Round and round I went.',
    fault: 'Your rig gave up. I had words with it.',
    hard: 'I came down harder than I meant to. Don’t look at my knee.',
    thrown: 'It wasn’t there in the morning! The whole Titan! I had my shoes off!',
  },
  Luna: {
    storm: 'The storm got in my ears. I can still hear it. It’s lovely.',
    hawks: 'Hawks! I had a fight with a hawk! I think I lost!',
    thin: 'I blacked out a bit near the top. Only a bit.',
    hungry: 'I ate my belt. I didn’t. I thought about it.',
    missed: 'I jumped for something that wasn’t there. Story of my life.',
    mist: 'Have you ever flown in mist? It’s like being a sock in a drawer.',
    fault: 'The rig died on me. I gave it a funeral.',
    hard: 'I hit the ground like a piano. Eight out of ten.',
    thrown: 'He dropped me! I hadn’t even let go yet!',
  },
}
const mishap = (o: Outcome, who: 'Sil' | 'Ernie' | 'Luna') => {
  const t = o.trace.log.find(e => e.trouble)?.trouble
  return t ? [owned[who][t]] : []
}
const thanks = (o: Outcome, id: SupplyId, text: string) => (o.kit.includes(id) ? [text] : [])
const say = (who: Person, lines: (string | undefined | false)[], mood?: 'alt'): Line[] =>
  lines.filter((l): l is string => !!l).map(l => (mood ? [who, l, mood] : [who, l]))

export const visitors: Visitor[] = [
  {
    id: 'note', start: 1, who: travelers.sil, title: 'The last note', dream: 'Hear how Bellwether’s song ends.',
    wishes: [
      { text: `Be in earshot on Day ${starDay}, when she turns`, test: (t, sky) => t.steps.some(s => s.day === starDay && leagues(s.at, sky.body('whale', starDay)) < sight.hearing) },
      { text: 'Hear it from the lamp', test: t => t.steps.some(s => s.day === starDay && s.id === 'lamp') },
      { text: 'Ride with her for a night', test: t => nights(t, 'whale') > 1 },
    ],
    talk: () => [
      ['Sil', 'That whale outside. Has she started to sing yet?'],
      ['Geo', 'Bellwether? A low note this morning. Rattled every bottle on that shelf.'],
      ['Sil', 'My sister used to press an ear to our floorboards to hear her. I promised I’d find out how the song ends.'],
      ['Geo', `Then you’ll want to be near Lantern Spire on Day ${starDay}. I got as far as the lamp once. Left before the last note.`],
      ['Sil', 'I’ve got 60 crowns. Can you get me close enough to hear it?'],
      ['Geo', 'I think so. She won’t wait for you, so we plan for where she’ll be. Here, let me show you.'],
    ],
    send: '“If she sings, Geo, I’ll write down the tune.”',
    tell(o) {
      const bad = mishap(o, 'Sil')
      if (ok(o)) return {
        how: 'post', lines: [], keepsake: 'A tune, written on the back of a ferry ticket',
        letter: [
          'Geo,', ...bad, o.wishes[1] ? 'I made the lamp. Wren had the kettle on, and we stood on the gallery with our mouths open.' : `I was at ${atlas[o.trace.steps.find(s => s.day === starDay)!.id].name} when she turned, so close I could feel it in my teeth.`,
          o.wishes[2] ? 'The night I spent on her back, she hummed the low part over and over. I think she was practising.' : '',
          'The last note went on long after she became a star. Three mornings later I heard it again, under a flight of stone steps in the clouds south of you. I’ve marked them on your chart. When you come, put your ear to the stone.',
          ...thanks(o, 'scope', 'I kept the spyglass on her until there was nothing left to look at. Thank you for that.'),
        ].filter(Boolean),
      }
      if (o.grade === 'lost') return { how: 'post', lines: [], letter: ['Geo,', 'Sorry for the wait. A ferry found me nine days late and rather thin.', ...bad, 'I didn’t hear how it ends. I saw the light, though, and I counted eleven seconds before the sky went quiet.', 'I’m not finished up here.'] }
      return { how: 'post', lines: [], letter: ['Geo,', ...bad, 'I saw her go. One long white line over the Spire. By the time the sound should have reached me there was only wind.', 'So I know what it looks like and I still don’t know how it ends. I’m staying up here until I do.'] }
    },
  },
  {
    id: 'cutting', start: 9, who: travelers.ernie, title: 'The pear tree', dream: 'A cutting from Old Briar, before he turns to stone.',
    wishes: [
      { text: 'Reach Old Briar and be home within the week', test: t => been(t, 'horn') && endsAt(t, 'home') },
      { text: 'Wake up there once', test: t => nights(t, 'horn') > 1 },
      { text: 'No storms and no birds', test: calm },
    ],
    talk: () => [
      ['Ernie', 'Buns. I ate the bigger one on the stairs.'],
      ['Geo', 'You could at least let me think it was a small batch.'],
      ['Ernie', 'The window looks wrong without her, doesn’t it? I keep looking up to say good morning.', 'alt'],
      ['Geo', 'So do I.'],
      ['Ernie', 'Briar’s slowing down, you know. Mum’s pear tree is on his back, and when he turns to stone the roots go with him.', 'alt'],
      ['Geo', 'You want a cutting.'],
      ['Ernie', 'One twig in a wet sock. I’ve got 45 crowns and my own wrench, and I’m not going near anything with a beak. Have me home by the end of the week?'],
    ],
    send: '“Water my window box. Not the left one, it’s sulking.”',
    tell(o) {
      const bad = mishap(o, 'Ernie')
      if (ok(o)) return { how: 'person', keepsake: 'A pear twig in a jam jar', lines: [
        ...say('Ernie', [bad[0], 'Look at it. It’s got a bud on it already.']),
        ['Geo', 'It’s a stick, Ernie.'],
        ...say('Ernie', ['It’s a stick with plans.', o.wishes[1] ? 'I slept under the tree. He breathes so slowly now that I counted to forty between one and the next.' : 'I wish I’d stayed the night. He was warm, and I was in such a hurry.',
          ...thanks(o, 'food', 'And I fed the crusts to his moss. He’d have liked that, I think.')]),
        ['Geo', 'His back feet are still moving. I’ll put it on the chart.'],
      ] }
      if (been(o.trace, 'horn')) return { how: 'person', lines: [
        ...say('Ernie', [bad[0], 'I got the cutting. I just couldn’t get it home. It dried out on me.', o.grade === 'lost' && 'The ferryman says I owe you an apology for the fright.'], 'alt'),
        ['Geo', 'The tree’s still up there.'],
        ['Ernie', 'So’s the stone, Geo. But I sat under it. That’s not nothing.'],
      ] }
      return { how: 'person', lines: [
        ...say('Ernie', [bad[0], 'I never got to him. I could see the tree and everything.'], 'alt'),
        ['Geo', 'I should have drawn you a better line.'],
        ['Ernie', 'You drew me a line. I’ve lived next door six years and that’s the first time you’ve sent me anywhere. Have a bun.'],
      ] }
    },
  },
  {
    id: 'fall', start: 16, who: travelers.luna, title: 'A proper fall', dream: 'Twenty leagues, top to bottom, in one go.', reveals: ['echo', 'shelf'],
    wishes: [
      { text: 'Fall twenty leagues in a single hop', test: t => drop(t, 20) },
      { text: 'Make it twenty-six', test: t => drop(t, 26) },
      { text: 'Get rained on', test: t => t.steps.some(s => s.hop && s.hop.storm === 'yes') },
    ],
    talk: past => [
      ['Luna', 'Geo! Number nine! I can feel it in my ears!'],
      ['Geo', 'You said that about number eight.'],
      ['Luna', 'And I was right about eight. Listen. I want to fall. A proper one. Twenty leagues, nothing in the way.'],
      ['Geo', 'Most people come in here to ask me how not to.'],
      ['Luna', 'Kitefin goes up past the air line once a week. I ride him up, I let go, and you tell me what I land on.', 'alt'],
      ['Luna', 'Oh, and that last storm left a shelf of cloud behind it. I walked on it! Firm as bread. It’ll hold for a day or two.'],
      ...(past.known.includes('echo') ? [] : [['Luna', 'There are stairs out there too. South of you, in the low cloud. They hum. Did you know they hum?'] as Line]),
      ['Luna', 'I’ve got 48 crowns, and if you hand me a raincoat I’ll throw it off the balcony.', 'alt'],
    ],
    send: '“If I’m not back in a week, I’m having a lovely time.”',
    tell(o) {
      const bad = mishap(o, 'Luna')
      if (ok(o)) return { how: 'post', lines: [], keepsake: 'One bent buckle, signed', letter: [
        'GEO', o.wishes[1] ? 'I counted! I got to thirty and I still had time to be bored and then get scared again!' : 'I fell so far I got used to it. Then I thought about that and got scared all over again. Perfect.',
        ...bad, 'You know the bit where your stomach stops arguing? That. I wish I could post you that.',
        o.wishes[2] ? 'I drank some of the storm. It tastes like pennies.' : 'No rain, though. Next time find me some rain.',
        ...thanks(o, 'cell', 'The cell’s empty, but I kept it. It makes a good cup.'), 'Your chart’s wrong at the top, by the way. It isn’t blank up there. Something glitters.', 'L.'] }
      if (o.grade === 'lost') return { how: 'post', lines: [], letter: ['GEO', 'I’m fine! I was asleep in a cloud and nobody could find me, including me!', ...bad, 'It wasn’t twenty leagues. It was a good twelve with a lot of shouting.', 'L.'] }
      return { how: 'post', lines: [], letter: ['GEO', 'That wasn’t a fall. That was a stumble.', ...bad, 'I’m not cross with you. I’m cross with down. It wasn’t far enough.', 'I’ll be back. Look at the top of your chart while you wait. It isn’t blank up there. Something glitters.', 'L.'] }
    },
  },
  {
    id: 'keeper', start: 24, who: { ...travelers.sil, budget: 64, capacity: 11, lungs: 1, traits: ['Three weeks in the sky. Can hold his breath for a day.', 'Boards nothing without a latch.', 'Would like a spyglass.'] },
    title: 'The dark lamp', dream: 'Find Wren, the keeper of Lantern Spire.',
    wishes: [
      { text: 'Reach Glassfall by Day 28', test: t => t.steps.some(s => s.id === 'crystal' && s.day <= 28) },
      { text: 'Have first aid and a ration left for her', test: t => been(t, 'crystal') && t.left.includes('med') && t.left.includes('food') },
      { text: 'See her home to the lamp', test: t => been(t, 'crystal') && endsAt(t, 'lamp') },
    ],
    talk: past => [
      ['Sil', 'The lamp’s out. Four nights now.'],
      ['Geo', 'I’d noticed. I told myself Wren had overslept.'],
      ['Sil', past.results.note?.wishes[1] ? 'Wren doesn’t oversleep. She lent me her good chair, and she was up before I was every single day.' : 'Everyone says she’s never missed a night. Thirty-one years.'],
      ['Sil', 'She went down to Glassfall for lens glass. A ferryman saw a red flare there, low in the east, and he didn’t stop.'],
      ['Geo', 'Four nights. She’ll be out of food, and she wouldn’t light a flare over a stubbed toe.'],
      ['Sil', 'I have 64 crowns. Whatever you’d pack for me, pack for two.'],
      ['Geo', 'It’s a long way east, and Briar turns to stone this week. That may help you. Come and look.'],
    ],
    send: '“Leave your window lit. Somebody ought to.”',
    tell(o) {
      const bad = mishap(o, 'Sil')
      if (o.wishes[0]) return { how: 'person', keepsake: 'The spare key to Lantern Spire', lines: [
        ...say('Sil', [bad[0], 'She was under the big crystal with a broken ankle, telling the hawks what she thought of them.']),
        ...say('Sil', [o.wishes[1] ? 'I had bandages and half a loaf. She looked at the bread for a long time before she took any.' : 'I’d nothing left to give her by then. We shared a scarf and waited for the ferry.']),
        ['Geo', o.wishes[2] ? 'I saw the lamp come on. I was closing up, and I had to sit down on the step.' : 'And the lamp?'],
        ...say('Sil', [o.wishes[2] ? 'She made me light it. She said her hands were cold. They weren’t cold.' : 'Still dark. She’s at the ferry house with her foot on a stool. It’ll be a while.'], o.wishes[2] ? 'alt' : undefined),
        ['Sil', 'She gave me a key for you. She says you left before the kettle boiled, eleven years ago, and it’s been bothering her.'],
      ] }
      return { how: 'person', lines: [
        ...say('Sil', [o.grade === 'lost' && 'I know. I’m sorry. I couldn’t get word to you.', bad[0], 'The ferry reached her before I did. She’s alive. It’s her ankle.']),
        ['Geo', 'Then she’s all right.'],
        ['Sil', 'She is. I wanted it to be me, Geo. I kept thinking about that flare, and somebody seeing it and not stopping.'],
        ['Geo', 'You didn’t not stop.'],
      ] }
    },
  },
  {
    id: 'beds', start: 31, who: { ...travelers.ernie, budget: 55 }, title: 'Three different beds', dream: 'A holiday. Nowhere high.', reveals: ['calf'],
    wishes: [
      { text: 'Sleep in three places, then home', test: t => endsAt(t, 'home') && new Set(t.steps.map(s => s.id).filter(id => id !== 'home')).size >= 3 },
      { text: 'Put an ear to Echo Steps', test: t => been(t, 'echo') },
      { text: 'Stay below the air line, out of the rain', test: t => calm(t) && t.steps.every(s => s.at.y >= 30) },
    ],
    talk: () => [
      ['Ernie', 'I’m on holiday. I’ve told the window boxes.'],
      ['Geo', 'Where are you going?'],
      ['Ernie', 'I don’t know, you’re the one with the chart. I’ve been up here eleven years and I’ve slept in one bed. I want three. Then I want mine back.'],
      ['Geo', 'Everyone who sits there wants to go up.'],
      ['Ernie', 'I know. I like this bit, though. I just thought I’d see the rest of the bit I like.'],
      ['Ernie', 'Geo, look. Window. There’s a little one.'],
      ['Geo', 'That’s a calf. She’s going round and round the Echo Steps.'],
      ['Ernie', '55 crowns. You could come, you know. It’s a shop. It’ll just sit here.'],
    ],
    send: '“Last chance. No? I’ll bring you a rock.”',
    tell(o) {
      const bad = mishap(o, 'Ernie')
      const slept = [...new Set(o.trace.steps.map(s => s.id).filter(id => id !== 'home'))].map(id => atlas[id].name)
      const list = slept.length > 1 ? slept.slice(0, -1).join(', ') + ' and ' + slept[slept.length - 1] : slept[0]
      if (ok(o)) return { how: 'person', keepsake: 'Three small rocks, labelled in pencil', lines: [
        ...say('Ernie', [bad[0], `Three beds! ${list}. I kept a rock from each.`]),
        ...say('Ernie', [o.wishes[1] ? 'I put my ear on the steps. It’s her, Geo. It’s so quiet. It’s like someone humming in the next room while they look for their keys.' : 'I didn’t get to the steps. I’ll save them.']),
        ['Geo', 'And your own bed?'],
        ['Ernie', 'Best one. By miles. I had to go and check, though.'],
        ['Ernie', 'Somebody told me once that staying is just being too scared to leave. I don’t think that’s right. I think you can tell. Can’t you tell?', 'alt'],
        ['Geo', 'Not always.'],
      ] }
      return { how: 'person', lines: [
        ...say('Ernie', [bad[0], slept.length ? `Well, I slept at ${list}. It wasn’t the holiday on the poster.` : 'I didn’t get as far as a bed.'], 'alt'),
        ['Geo', 'I’m sorry, Ernie.'],
        ['Ernie', 'Don’t be. I missed my kettle by the second night. That’s good to know about yourself.'],
        ['Ernie', 'Do you ever miss anything out there? Or do you just oil it every spring?'],
        ['Geo', '…The bun’s good today.'],
      ] }
    },
  },
  {
    id: 'glass', start: 38, who: { ...travelers.luna, capacity: 14, budget: 60, cargo: { name: 'Skyglass', kg: 3 }, traits: ['Has borrowed Ernie’s big pack. 3 kg of it is for the skyglass.', 'Boards Titans with her bare hands.', 'Good for a day without air. Won’t wear a raincoat.'] },
    title: 'Something glitters', dream: 'Skyglass from the reef, for Wren’s lamp.', reveals: ['reef'],
    wishes: [
      { text: 'Splinter Reef, then Lantern Spire', test: t => been(t, 'reef') && endsAt(t, 'lamp') && t.steps.findIndex(s => s.id === 'reef') < t.steps.findIndex(s => s.id === 'lamp') },
      { text: 'Deliver it by Day 43', test: t => been(t, 'reef') && t.steps.some(s => s.id === 'lamp' && s.day <= 43) },
      { text: 'Ride two Titans on the way', test: t => titans(t) > 1 },
    ],
    talk: past => [
      ['Luna', 'I need a favour, and before I say what it is, I want you to remember I’m charming.'],
      ['Geo', 'What did you break?'],
      ['Luna', 'Wren’s spare lens. I sat on it. It was on a chair! Who puts a lens on a chair?', 'alt'],
      ['Geo', 'Storm season’s two weeks off, Luna. If the main lens goes, there’s no lamp at all.'],
      ['Luna', 'I know. I know that. So. There’s skyglass at the top of the sky. A whole reef of it, right where your chart’s blank.'],
      ['Geo', past.known.includes('upper') ? 'And a current that runs under it, all the way east. I’ve got that marked.' : 'I can put the reef on. How you come down from it is another matter.'],
      ['Luna', '60 crowns. The glass weighs three kilos and I’m not dropping it. I drop myself. I don’t drop things for people.'],
    ],
    send: '“I’m going to be so careful. You won’t recognise me.”',
    tell(o) {
      const bad = mishap(o, 'Luna')
      if (ok(o)) return { how: 'person', keepsake: 'A chip of skyglass, wrapped in a sock', lines: [
        ...say('Luna', [bad[0], 'Not a scratch on it! I carried it like an egg!']),
        ...say('Luna', [o.wishes[1] ? 'Wren had it in before the mist came. She didn’t say anything. She just turned it on and stood there.' : 'I was late, so Wren had two nights with the old one tied up in string. She’s forgiven me. She’s told everyone, but she’s forgiven me.']),
        ...say('Luna', [o.wishes[2] && 'Two Titans! They don’t mind me. I think I’m about the size of a thought.']),
        ['Geo', 'Nine updrifts. What do you do when you get to the top?'],
        ['Luna', 'I’ve never been to the top. I always let go first. I thought you knew that. I thought that’s why you liked me.'],
      ] }
      if (been(o.trace, 'reef')) return { how: 'person', lines: [
        ...say('Luna', [o.grade === 'lost' && 'Sorry, sorry. I was in a cloud again.', bad[0], 'I got the glass. I’ve still got the glass! It’s just that I’m here and the lamp’s over there.'], 'alt'),
        ['Geo', 'The ferry goes out on Thursday. It can take a parcel.'],
        ['Luna', 'You’re not going to shout?'],
        ['Geo', 'You carried it all this way. I know what that costs you.'],
      ] }
      return { how: 'person', lines: [
        ...say('Luna', [o.grade === 'lost' && 'Sorry, sorry. I was in a cloud again.', bad[0], 'I couldn’t get up there. Nine times I’ve gone up for no reason, and the one time I had one!'], 'alt'),
        ['Geo', 'Wren’s ordered a lens from the ferry house. It’ll do for the season.'],
        ['Luna', 'I wanted it to be a nice one.'],
      ] }
    },
  },
  {
    id: 'stairs', start: 48, who: travelers.geo, title: 'The rig under the stairs', dream: 'Third Reach to Lantern Spire. Only a drawing.',
    wishes: [
      { text: 'Reach Lantern Spire', test: t => endsAt(t, 'lamp') },
      { text: 'Put an ear to Echo Steps', test: t => been(t, 'echo') },
      { text: 'See what became of Briar', test: t => been(t, 'horn') },
    ],
    talk: past => [
      ['Ernie', 'You’ve oiled it again.'],
      ['Geo', 'It’s spring.'],
      ['Ernie', 'It’s nearly winter, Geo.', 'alt'],
      ['Geo', 'It’s for the next person who needs one.'],
      ['Ernie', ok(past.results.keeper) ? 'Sil’s outside. He’s been sat on the grass an hour. He says there’s something due tonight and he won’t say what.' : 'Sil’s outside, sat on the grass. He says there’s something due tonight and he won’t say what.'],
      ['Ernie', 'You’ve drawn six of these now. I’ve watched you. You always stop a second at the lamp.', 'alt'],
      ['Geo', 'I’ve got a shop to run.'],
      ['Ernie', 'I didn’t say go. I said draw it. Drawing’s free.'],
    ],
    send: 'I haven’t written a name on it.',
    tell: () => ({ how: 'person', lines: [] }),
  },
]

export const closing = (past: Past, route: Stop[]): Line[] => {
  const o = past.results
  const end = route[route.length - 1].id
  const via = [...new Set(route.slice(1).map(s => s.id))].filter(id => id !== end && id !== 'home').map(called)
  return [
    ['Sil', 'You’re just in time. Is that for someone?'],
    ['Geo', (via.length ? `It goes by ${via.length > 1 ? via.slice(0, -1).join(', ') + ' and ' + via[via.length - 1] : via[0]}. ` : '') + (end === 'lamp' ? 'Then the lamp.' : end === 'home' ? 'Then it comes back here.' : `It stops at ${called(end)}. That’s as far as I’ve got.`)],
    ['Sil', 'That isn’t what I asked.', 'alt'],
    ['Geo', 'It’s mine.', 'alt'],
    ['Sil', 'When?'],
    ['Geo', 'Not this week. There’s the season coming, and people will need a shop.'],
    ['Sil', 'Shh. Look. Forty-two days round, near enough. I worked it out.'],
    ['Sil', ok(o.note) ? 'It’s quieter from here. But that’s her.' : 'I never heard how it ended. I thought, if I sat still long enough, she’d come round again.'],
    ['Geo', 'That’s the note. That’s the one I left before.', 'alt'],
    ['Ernie', 'Is that what it sounds like? All this time I thought that was my kettle.'],
    ['Geo', 'I thought it would sound finished.', 'alt'],
    ['Sil', 'No. It just goes on past where you can hear.', 'alt'],
  ]
}
