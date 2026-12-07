export const seoClientProjects = [
  {
    id: 'eastern-queens-boxing-club',
    name: 'Eastern Queens Boxing Club',
    website: 'https://www.eqbcny.com/',
    industries: ['Sports & Fitness'],
    tone: 'case-software',
    description: 'Search engine optimization for Eastern Queens Boxing Club, a boxing club in Queens, New York.',
    capture: {
      src: '/images/client-projects/eastern-queens-boxing-club-homepage.jpg',
      title: 'Eastern Queens Boxing Club homepage',
      caption: 'The Eastern Queens Boxing Club homepage introducing the club in Queens, New York.',
      url: 'https://www.eqbcny.com/',
    },
  },
  {
    id: 'krave-kratom',
    name: 'Krave Kratom',
    website: 'https://www.kravekratom.com/',
    industries: ['D2C / Lifestyle'],
    tone: 'case-fragrance',
    description: 'Search engine optimization for the Krave Kratom ecommerce website.',
    capture: {
      src: '/images/client-projects/krave-kratom-green-malay-product.jpg',
      title: 'Krave Kratom Green Malay Powder product page',
      caption: 'The Green Malay Powder product page showing the packaging and product details.',
      url: 'https://www.kravekratom.com/green-malay-powder/',
    },
  },
].map(({ capture, ...project }) => ({
  ...project,
  serviceTypes: ['SEO'],
  serviceIds: ['seo'],
  scope: ['Search Engine Optimization'],
  gallery: [capture],
}));
