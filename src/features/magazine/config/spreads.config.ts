import type { TranslationKey } from '@shared/i18n';

/** v1.3 lifestyle format (brief-v1.3): eight spreads after the light cover. */
export type SpreadLayoutVariant =
  | 'contents-editor'
  | 'condolence'
  | 'sight'
  | 'dignity'
  | 'law'
  | 'timing'
  | 'coordinator'
  | 'back-cover';

export interface SpreadConfig {
  readonly id: string;
  readonly index: number;
  readonly layoutVariant: SpreadLayoutVariant;
  /** Chapter name for the contents page, the contents overlay and the running foot. */
  readonly pillKey: TranslationKey;
  /** Full title for screen readers and the contents overlay. */
  readonly titleKey: TranslationKey;
  /** Headline: thin lead words, then one bold word. */
  readonly headLeadKey?: TranslationKey;
  readonly headBoldKey?: TranslationKey;
  /** Thumbnail photo for the contents overlay. */
  readonly thumb: string;
}

export const MAGAZINE_SPREADS: readonly SpreadConfig[] = Object.freeze([
  {
    id: 'spread-01',
    index: 0,
    layoutVariant: 'contents-editor',
    pillKey: 'v13.contents.pill',
    titleKey: 'v13.editor.title',
    thumb: '07-referral',
  },
  {
    id: 'spread-02',
    index: 1,
    layoutVariant: 'condolence',
    pillKey: 'magazine.spread1.pill',
    titleKey: 'magazine.spread1.title',
    headLeadKey: 'v13.s1.lead',
    headBoldKey: 'v13.s1.bold',
    thumb: '01-condolence',
  },
  {
    id: 'spread-03',
    index: 2,
    layoutVariant: 'sight',
    pillKey: 'magazine.spread2.pill',
    titleKey: 'magazine.spread2.title',
    headLeadKey: 'v13.s2.lead',
    headBoldKey: 'v13.s2.bold',
    thumb: '02-sight',
  },
  {
    id: 'spread-04',
    index: 3,
    layoutVariant: 'dignity',
    pillKey: 'magazine.spread3.pill',
    titleKey: 'magazine.spread3.title',
    headLeadKey: 'v13.s3.lead',
    headBoldKey: 'v13.s3.bold',
    thumb: '03-dignity',
  },
  {
    id: 'spread-05',
    index: 4,
    layoutVariant: 'law',
    pillKey: 'magazine.spread4.pill',
    titleKey: 'magazine.spread4.title',
    headLeadKey: 'v13.s4.lead',
    headBoldKey: 'v13.s4.bold',
    thumb: '04-law',
  },
  {
    id: 'spread-06',
    index: 5,
    layoutVariant: 'timing',
    pillKey: 'magazine.spread5.pill',
    titleKey: 'magazine.spread5.title',
    headLeadKey: 'v13.s5.lead',
    headBoldKey: 'v13.s5.bold',
    thumb: '05-timing',
  },
  {
    id: 'spread-07',
    index: 6,
    layoutVariant: 'coordinator',
    pillKey: 'magazine.spread6.pill',
    titleKey: 'magazine.spread6.title',
    headLeadKey: 'v13.s6.lead',
    headBoldKey: 'v13.s6.bold',
    thumb: '06-coordinator',
  },
  {
    id: 'spread-08',
    index: 7,
    layoutVariant: 'back-cover',
    pillKey: 'v13.back.pill',
    titleKey: 'v13.back.title',
    thumb: '08-follow-up',
  },
]);
