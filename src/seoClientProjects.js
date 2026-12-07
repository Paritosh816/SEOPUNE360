export const seoClientProjects = [
  {
    id: 'eastern-queens-boxing-club',
    name: 'Eastern Queens Boxing Club',
    website: 'https://www.eqbcny.com/',
    industries: ['Sports & Fitness'],
    tone: 'case-software',
    description: 'Search engine optimization for Eastern Queens Boxing Club, a boxing club in Queens, New York.',
    homepageCaption: 'The Eastern Queens Boxing Club homepage introducing the club in Queens, New York.',
  },
  {
    id: 'krave-kratom',
    name: 'Krave Kratom',
    website: 'https://www.kravekratom.com/',
    industries: ['D2C / Lifestyle'],
    tone: 'case-fragrance',
    description: 'Search engine optimization for the Krave Kratom ecommerce website.',
    homepageCaption: 'The Krave Kratom homepage with its age verification prompt for new visitors.',
  },
].map(({ homepageCaption, ...project }) => ({
  ...project,
  serviceTypes: ['SEO'],
  serviceIds: ['seo'],
  scope: ['Search Engine Optimization'],
  gallery: [{
    src: `/images/client-projects/${project.id}-homepage.jpg`,
    title: `${project.name} homepage`,
    caption: homepageCaption,
    url: project.website,
  }],
}));
