export const seoClientProjects = [
  {
    id: 'eastern-queens-boxing-club',
    name: 'Eastern Queens Boxing Club',
    website: 'https://www.eqbcny.com/',
    industries: ['Sports & Fitness'],
    tone: 'case-software',
    description: 'Search engine optimization for Eastern Queens Boxing Club, a boxing club in Queens, New York.',
  },
  {
    id: 'krave-kratom',
    name: 'Krave Kratom',
    website: 'https://www.kravekratom.com/',
    industries: ['D2C / Lifestyle'],
    tone: 'case-fragrance',
    description: 'Search engine optimization for the Krave Kratom ecommerce website.',
  },
].map((project) => ({
  ...project,
  serviceTypes: ['SEO'],
  serviceIds: ['seo'],
  scope: ['Search Engine Optimization'],
}));
