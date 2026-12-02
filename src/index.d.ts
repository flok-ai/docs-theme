import type { StarlightPlugin } from '@astrojs/starlight/types'

export interface DocsThemeOptions {
  /**
   * Replace Starlight's sidebar with the flat, Scalar-like list.
   * @default true
   */
  flatSidebar?: boolean
}

/** Starlight plugin that applies the shared flok documentation theme. */
export default function docsTheme(options?: DocsThemeOptions): StarlightPlugin
