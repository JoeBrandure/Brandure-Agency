/**
 * The case studies, in the order /case-studies lists them.
 *
 * The index cards and llms.txt both read this, so a card and an entry cannot
 * describe the page differently — the same reason guide titles come from the
 * content collection rather than being retyped. `headline` is each page's H1,
 * word for word.
 */
export const CASE_STUDIES = [
  {
    slug: 'little-lockets-london',
    /** The name llms.txt uses for the link; the chip is shouty for a page. */
    chipName: 'Little Lockets London',
    chip: 'Case study · Little Lockets London',
    headline:
      'Google AI Overviews named Little Lockets in 38 of 70 answers, UK, November 2026.',
    image: '/images/case-studies/ll-bouquet-charms.webp',
    imageAlt:
      "The client's Bouquet Charms page: a bridal bouquet of cream roses and freesia tied with pink ribbon, a silver heart locket and a blue crystal charm hanging from it, under the heading Bouquet Charms",
    width: 1280,
    height: 720,
  },
  {
    slug: 'moneyvs',
    chipName: 'MoneyVS (our own site)',
    chip: 'Case study · MoneyVS · our own site',
    headline:
      'From Day 0 to December 2026, MoneyVS nearly doubled its share of AI answers: 2.9% to 5.4%.',
    image: '/images/case-studies/mvs-home.webp',
    imageAlt:
      'The MoneyVS homepage on a blue background, headed "Find the credit card that pays you back", with the card finder asking for a monthly salary and credit cards arranged around it',
    width: 1280,
    height: 660,
  },
] as const;
