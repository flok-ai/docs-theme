// Starlight plugin that applies the shared flok documentation theme.
// https://starlight.astro.build/reference/plugins/
import tailwindcss from '@tailwindcss/vite'
import { openAPIComponentOverrides } from './openapi-overrides.mjs'

const packageName = '@flok-ai/docs-theme'

// starlight-openapi components replaced by Tailwind versions in src/components/openapi/.
const openAPIOverrides = [
  'Key.astro',
  'Tag.astro',
  'Tags.astro',
  'Type.astro',
  'operation/OperationMethodBadge.astro',
]

/**
 * @param {import('./index.d.ts').DocsThemeOptions} [options]
 * @returns {import('@astrojs/starlight/types').StarlightPlugin}
 */
export default function docsTheme(options = {}) {
  const { flatSidebar = true } = options
  return {
    name: packageName,
    hooks: {
      'config:setup'({
        config, updateConfig, addIntegration, logger,
      }) {
        // Tailwind base and design tokens must come first, as Starlight's Tailwind guide requires.
        // Site styles follow, so a site can override theme tokens.
        updateConfig({
          customCss: [
            `${packageName}/styles/theme.css`,
            `${packageName}/styles/openapi.css`,
            ...(config.customCss ?? []),
          ],
          components: {
            ...(flatSidebar ? { Sidebar: `${packageName}/components/Sidebar.astro` } : {}),
            // A site's own overrides win.
            ...config.components,
          },
        })

        addIntegration({
          name: `${packageName}/vite`,
          hooks: {
            'astro:config:setup'({ config: astroConfig, updateConfig: updateAstroConfig }) {
              const overrides = openAPIComponentOverrides(openAPIOverrides, astroConfig.root)
              if (!overrides) {
                logger.info('starlight-openapi is not installed; skipping its component overrides.')
              }
              updateAstroConfig({
                vite: {
                  plugins: [tailwindcss(), ...(overrides ? [overrides] : [])],
                },
              })
            },
          },
        })
      },
    },
  }
}
