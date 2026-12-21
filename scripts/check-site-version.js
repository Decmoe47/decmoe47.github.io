const version = Date.now()
const versionFile = 'site-version.txt'

hexo.extend.generator.register('site-version', () => ({
  path: versionFile,
  data: String(version)
}))

function checkSiteVersion(currentVersion, versionPath) {
  const url = new URL(location.href)
  const versionParam = '_site_version'

  if (url.searchParams.get(versionParam) === String(currentVersion)) {
    url.searchParams.delete(versionParam)
    history.replaceState(history.state, '', url)
  }

  window.addEventListener('pageshow', async () => {
    const endpoint = new URL(versionPath, location.origin)
    // A fresh URL also avoids serving a cached version file at the CDN.
    endpoint.searchParams.set('t', String(Date.now()))

    try {
      const response = await fetch(endpoint, { cache: 'no-store' })
      if (!response.ok) return

      const latestVersion = (await response.text()).trim()
      const currentUrl = new URL(location.href)
      if (!/^\d{13}$/.test(latestVersion) || Number(latestVersion) <= currentVersion) return
      if (currentUrl.searchParams.get(versionParam) === latestVersion) return

      currentUrl.searchParams.set(versionParam, latestVersion)
      location.replace(currentUrl)
    } catch {
      // Keep the current page available if the version check fails.
    }
  })
}

hexo.extend.injector.register('body_end',
  `<script>(${checkSiteVersion.toString()})(${version}, ${JSON.stringify(hexo.config.root + versionFile)})</script>`)
