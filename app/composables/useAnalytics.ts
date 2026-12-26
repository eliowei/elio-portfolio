type ProjectAnalytics = {
  id: string,
  title: string
}

type ContactSource = 'navbar' | 'footer' | 'home' | 'product_page' | 'service_page' | 'pricing_page' | 'other'

export const useAnalytics = () => {

  // useConsent decides whether the event is sent, queued or dropped.
  const push = (
    event: string,
    params: Record<string, unknown> = {}
  ) => sendAnalytics({ event, ...params })

  const sendProjectEvent = (event: string, project: ProjectAnalytics) => {
    push(event, {
      project_id: project.id,
      project_name: project.title
    })
  }

  const sendContactEvent = (event: string, source: ContactSource, params: Record<string, unknown> = {}) => {
    push(event, {
      source,
      ...params
    })
  }

  const trackProjectView = (project: ProjectAnalytics) => sendProjectEvent('project_view', project)
  const trackProjectDemoClick = (project: ProjectAnalytics) => sendProjectEvent('project_demo_click', project)

  const trackSocialClick = (platform: string) => {
    push('social_click', {
      platform
    })
  }

  const trackContactClick = (source: ContactSource) => sendContactEvent('contact_click', source)
  const trackContactSubmit = (projectType: string, budget: string) => {
    push('contact_submit', {
      project_type: projectType,
      budget
    })
  }

  // One listener on the page frame covers every contact and social link, so a new button cannot be left untracked.
  const trackLinkClick = (event: MouseEvent, path: string) => {
    const link = (event.target as Element | null)?.closest?.('a')
    if (!link?.href) return
    const url = new URL(link.href, location.href)

    const social = { 'instagram.com': 'instagram', 'threads.com': 'threads' }[url.hostname.replace(/^www\./, '')]
    if (social) return trackSocialClick(social)

    if (url.origin !== location.origin || url.pathname !== '/contact' || path === '/contact') return
    trackContactClick(
      link.closest('header.masthead') ? 'navbar'
        : link.closest('footer') ? 'footer'
          : path === '/' ? 'home'
            : path.startsWith('/projects/') ? 'product_page'
              : path.startsWith('/services/') ? 'service_page'
                : path === '/pricing' ? 'pricing_page'
                  : 'other'
    )
  }

  return { trackLinkClick, trackProjectView, trackProjectDemoClick, trackContactClick, trackContactSubmit, trackSocialClick }
}