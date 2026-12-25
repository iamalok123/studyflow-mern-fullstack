import React from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

const CaughtUp = () => (
  <div className="app-panel mx-auto max-w-xl p-10 text-center">
    <span className="pop mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-emerald-600 text-white">
      <Check className="h-8 w-8" strokeWidth={3} />
    </span>
    <h2 className="text-xl font-black text-slate-950">You're all caught up</h2>
    <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
      No cards are due right now. Cards come back here on their own just before you're likely to forget them.
    </p>
    <Link to="/flashcards" className="press app-secondary-action mt-6 h-11">
      Browse your decks
    </Link>
  </div>
);

export default CaughtUp;
