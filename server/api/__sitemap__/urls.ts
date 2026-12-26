import { services } from '../../../app/data/services'

// Contact, pricing and service pages: update when their content changes.
const PAGES_LASTMOD = '2026-12-25'

export default defineSitemapEventHandler(async (event) => {
  const projects = await queryCollection(event, 'projects').all()
  const latest = projects.map(p => p.updatedAt).filter(Boolean).sort().at(-1)

  return [
    {
      loc: '/',
      lastmod: latest
    },
    ...['/contact', '/pricing', ...services.map(service => `/services/${service.slug}`)].map(loc => ({
      loc,
      lastmod: PAGES_LASTMOD
    })),
    ...projects.map(project => ({
      loc: project.path,
      lastmod: project.updatedAt,
    }))
  ]
})