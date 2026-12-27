import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, Check, Layers, Plus } from 'lucide-react';

/** Shown when nothing is due: says what Daily Review is and how cards get here. */
const CaughtUp = () => (
  <div className="app-panel mx-auto max-w-xl p-8 text-center sm:p-10">
    <span className="pop mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-emerald-500 text-[#022C22]">
      <Check className="h-8 w-8" strokeWidth={3} />
    </span>
    <h2 className="text-xl font-semibold text-foreground">You're all caught up</h2>
    <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
      No cards are due right now. Daily Review collects flashcards from all your decks on the day you're likely to forget them.
    </p>
    <ul className="mx-auto mt-6 grid max-w-sm gap-3 text-left text-sm text-muted-foreground">
      <li className="flex gap-3"><Plus className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> Make flashcards from any document to add them here.</li>
      <li className="flex gap-3"><CalendarCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> After you rate a card, it comes back in a day, a week or longer.</li>
      <li className="flex gap-3"><Layers className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" /> You can still practise any deck whenever you like.</li>
    </ul>
    <div className="mt-7 flex flex-wrap justify-center gap-3">
      <Link to="/flashcards" className="press app-secondary-action h-11">Browse your decks</Link>
      <Link to="/documents" className="press app-secondary-action h-11">Make flashcards</Link>
    </div>
  </div>
);

export default CaughtUp;
