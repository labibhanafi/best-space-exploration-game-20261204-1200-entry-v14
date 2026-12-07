// CHOIRLIGHT — the season's branching priced decisions.
//
// An event freezes the chart mid-crisis and offers three priced choices,
// each with its consequence inked on the card before the player commits.
// world.js applies the choice by id; render.js draws the card from this
// table, so the fiction and the numbers never drift apart.

export const EVENTS = {
  // Fires the first day the Hush front comes within reach of Litany
  // Garden: the garden is the Reach's best listening ground, and the
  // silence is coming for it.
  hushGarden: {
    id: 'hushGarden',
    title: 'THE HUSH REACHES THE GARDEN',
    sub: 'The silence closes on Litany Garden.',
    choices: [
      {
        key: '1', label: 'Posts around the Garden', price: '60 cr',
        note: 'Posts rise at the Garden and Antiphon Spire; the Garden never goes deaf.',
        fx: 'ringGarden',
      },
      {
        key: '2', label: 'Sing back at the silence', price: '3 DAYS',
        note: 'The crew holds a counter-hymn; the Hush stalls where it stands for 3 days.',
        fx: 'singBack',
      },
      {
        key: '3', label: 'Let it fall silent', price: '+120 cr',
        note: 'Strip the Garden bare before the front lands; its petals sell dear in Aulos.',
        fx: 'stripGarden',
      },
    ],
  },
  // Fires on the first arrival at Responsory Wreck after two bearings:
  // something in the wreck is singing harmony with the Chorus.
  wreckVoice: {
    id: 'wreckVoice',
    title: 'A VOICE IN THE WRECK',
    sub: 'The Responsory answers the Chorus, note for note.',
    choices: [
      {
        key: '1', label: 'Record the harmony', price: '1 DAY',
        note: 'A full day’s take: every bearing you own sharpens as if a post stood here.',
        fx: 'recordHarmony',
      },
      {
        key: '2', label: 'Pry the voice-box free', price: '40 cr',
        note: 'Salvage crews cut it out: +3 wreck salvage in the hold, the voice goes quiet.',
        fx: 'pryVoice',
      },
      {
        key: '3', label: 'Leave it singing', price: 'FREE',
        note: 'The wreck keeps its voice; the Chorus drifts 20 px closer to it, and to you.',
        fx: 'leaveVoice',
      },
    ],
  },
};
