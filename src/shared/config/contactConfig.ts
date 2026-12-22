export interface ContactConfig {
  readonly brandName: string;
  readonly organizationName: string;
  readonly cityRegion: string;
  readonly hotlineDisplay: string;
  readonly hotlineFormatted: string;
  readonly hotlineIntl: string;
  readonly hotlineHref: string;
}

export const CONTACT_CONFIG: ContactConfig = Object.freeze({
  brandName: 'SHARE Eye Donation',
  organizationName: 'SHARE',
  cityRegion: 'Davao City, Philippines',
  hotlineDisplay: '09496836024',
  hotlineFormatted: '0949 683 6024',
  hotlineIntl: '+63 949 683 6024',
  hotlineHref: 'tel:09496836024',
});
