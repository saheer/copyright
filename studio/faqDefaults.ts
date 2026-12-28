// Single source of truth for the starter content of the
// "Copyright & Account Suspension FAQs" page. It is used in two places:
//  1. as the pre-filled values when the document is first created in Studio
//  2. as the fallback on the website until the document is published
// Wording of answers 2 and 3 is a draft: replace it with approved copy in Studio.

export const DEFAULT_FAQ_HERO_TITLE =
  'Copyright & Account Suspension Frequently Asked Questions (FAQs)'

export const DEFAULT_FAQS: {question: string; answer: string; defaultOpen?: boolean}[] = [
  {
    question: 'Why was my content removed or my account suspended?',
    answer:
      'You shared, streamed, or uploaded broadcasts, clips, or other media without permission from the copyright owner or authorised broadcaster. Under copyright law and social media platform rules, rights holders can have unauthorised content removed and accounts restricted.',
    defaultOpen: true,
  },
  {
    question: 'Why did this happen again if I deleted the post?',
    answer:
      'Deleting a post does not cancel a report that has already been made. If the same material is still online elsewhere, or is shared again, rights holders can report it again, and platforms may count each report against your account.',
  },
  {
    question: 'Can I get my social media account back after multiple strikes?',
    answer:
      'Reinstatement is decided by the platform, not by the rights holder. Most platforms have an appeals process and a repeat-infringer policy, so the outcome depends on the platform’s rules and the circumstances of the strikes. Check the notice you received for the appeal steps.',
  },
]
