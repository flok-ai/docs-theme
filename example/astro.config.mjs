// Minimal site that uses the theme like a consuming site does. `npm run build` builds it in CI, so
// a broken plugin, component or starlight-openapi override fails the build.
import starlight from '@astrojs/starlight'
import docsTheme from '@flok-ai/docs-theme'
import { defineConfig } from 'astro/config'
import starlightOpenAPI, { openAPISidebarGroups } from 'starlight-openapi'

export default defineConfig({
  integrations: [
    starlight({
      title: 'docs-theme example',
      plugins: [
        docsTheme(),
        starlightOpenAPI([
          {
            base: 'http-api',
            schema: './openapi.json',
            sidebar: {
              label: 'HTTP API',
              collapsed: false,
              operations: { badges: true },
            },
          },
        ]),
      ],
      sidebar: [{ slug: 'index' }, ...openAPISidebarGroups],
    }),
  ],
})
