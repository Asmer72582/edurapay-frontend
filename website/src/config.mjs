// Contact details and links. Change them here, then run: node src/build.mjs
export const site = {
  phone: '+91 75587 24597',
  email: 'support@edurapay.com',
  /** WhatsApp number with country code and no spaces, for example 917558724597. Empty: the WhatsApp button is hidden. */
  siteUrl: 'https://www.edurapay.in', // web address of these pages, such as https://www.edurapay.in. Needed for the picture in shared links
  whatsapp: '',
  payLogin: 'https://www.edurapay.in/login',
  /** Web address of the ERP login. Empty: the button is hidden. */
  erpLogin: '',
  policies: [['Privacy', 'https://www.edurapay.in/privacy'], ['Terms', 'https://www.edurapay.in/terms'], ['Refunds', 'https://www.edurapay.in/refund']],
  company: 'Rasvik Software Solutions Private Limited',
  address: 'Pratilab Nivas, Shreeram Nagar, Bhingloli, Mandangad, Ratnagiri 415203, Maharashtra, India',
  /** Set to true when it has been tried on a real machine and in a real Tally. Until then the pages say "Coming soon". */
  ready: { machines: false, tally: false },
}
