// starlight-openapi has no component override API: its route imports its own components with
// relative paths. This Vite plugin redirects selected imports to local Tailwind versions and leaves
// every other component untouched.
// IMPORTANT: Relies on the plugin's internal file names and props, which are not a public interface.
// starlight-openapi is a peer dependency pinned to an exact version; recheck the overridden files
// when upgrading.
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const overridesDir = fileURLToPath(new URL('./components/openapi/', import.meta.url))

/**
 * @param {string[]} files Paths relative to starlight-openapi's `components/` directory, mirrored
 *   under `src/components/openapi/`.
 * @param {URL} root The Astro project root. starlight-openapi is resolved from the site, not from
 *   this package, so a linked or nested install of the theme still finds the site's copy.
 * @returns {import('vite').Plugin | undefined} `undefined` when the site does not use starlight-openapi.
 */
export function openAPIComponentOverrides(files, root) {
  const componentsDir = resolveComponentsDir(root)
  if (!componentsDir) {
    return undefined
  }
  const overrides = new Map(files.map(file => [path.join(componentsDir, file), path.join(overridesDir, file)]))
  return {
    name: 'starlight-openapi-component-overrides',
    enforce: 'pre',
    resolveId(source, importer) {
      // Only plain relative imports from inside the plugin; Astro's `?astro&type=style` sub-requests
      // then resolve against the local file.
      if (!importer?.startsWith(componentsDir) || !source.startsWith('.') || source.includes('?')) {
        return null
      }
      return overrides.get(path.resolve(path.dirname(importer.split('?')[0]), source)) ?? null
    },
  }
}

/** @param {URL} root */
function resolveComponentsDir(root) {
  const require = createRequire(new URL('package.json', root))
  try {
    return path.join(path.dirname(require.resolve('starlight-openapi/package.json')), 'components')
  }
  catch {
    return undefined
  }
}
