import { bookingSteps, notice, pageHead, row } from '../lib/ui.mjs';

// The calendar framed quietly, as a practice page frames its sessions: the consent message
// within a hairline rule, then how to book all five, then the practicalities under plain labels.
// The words are in site.copy.json (section "book"); the Calendly link is site.config.json's.
export default {
  slug: 'book',
  name: 'Book a free session',
  title: ({ C }) => C.plain('book.title'),
  description: ({ C }) => C.plain('book.description'),
  main: (ctx) => {
    const { C, F } = ctx;
    const demo = F.isPlaceholder('calendly.url')
      ? notice(
          'demo',
          'Demonstration calendar',
          `<p>Until DeepRest’s own booking link is added, this page shows <span class="ph" data-ph="calendly.url">Calendly’s own demo scheduling page</span>, not DeepRest’s calendar. Please don’t use it to book.</p>`,
        )
      : '';
    return `
${pageHead({
  title: C.text('book.heading'),
  lead: C('book.lead'),
})}

<section class="section-tight" aria-labelledby="calendar-title">
  <div class="container">
    <h2 id="calendar-title" class="visually-hidden">Booking calendar</h2>
    ${demo}
    <div class="booking-frame" id="booking-frame" data-calendly-inline>
      <div class="booking-gate">
        <div class="booking-gate-inner">
          <h3>${C.text('book.gate.title')}</h3>
          <p class="booking-gate-text">${C('book.gate.text')}</p>
          <p class="booking-gate-js"><button class="btn" type="button" data-calendly-consent>${C.text('book.gate.button')}</button></p>
          <p class="booking-gate-nojs">${C('book.gate.nojs')}</p>
          <p class="booking-gate-alt">${C('book.gate.alt')}</p>
        </div>
        <p class="booking-loading" role="status">${C.text('book.loading')}</p>
      </div>
    </div>
    <div class="booking-next" data-booking-next>
      <p data-booking-next-text role="status">${C('book.next.text')}</p>
      <button class="btn btn-secondary" type="button" data-calendly-restart>${C.text('book.next.button')}</button>
    </div>
  </div>
</section>

<div class="container rows booking-rows">
${row({
  id: 'all-five-title',
  anchor: 'all-five',
  title: C.text('book.steps.title'),
  body: bookingSteps(ctx),
})}
${row({
  id: 'before-title',
  anchor: 'before-you-book',
  title: C.text('book.s2.title'),
  body: `<div class="labelled">
      <div>
        <h3>${C.text('book.cancel.title')}</h3>
        <p>${C('book.cancel.text')}</p>
      </div>
      <div>
        <h3>${C.text('book.notime.title')}</h3>
        <p>${C('book.notime.text')}</p>
      </div>
    </div>`,
})}
</div>`;
  },
};
