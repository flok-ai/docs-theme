# docs-theme

Shared [Starlight](https://starlight.astro.build/) theme for flok documentation sites, packaged as a [Starlight plugin](https://starlight.astro.build/reference/plugins/). It gives every site the same look as the [Platform Services docs](https://flok-ai.github.io/platform-services/), which it was extracted from.

The design follows [Scalar](https://scalar.com/)'s API reference: neutral colors, a flat sidebar, and quiet constraint text.

![Platform Services API overview with the theme: flat sidebar with HTTP method badges, neutral colors and operation list](docs/preview.png)

## What it provides

| What | Where | Notes |
| --- | --- | --- |
| Tailwind setup and design tokens | `src/styles/theme.css` | Tailwind v4 through [Starlight's Tailwind support](https://starlight.astro.build/guides/css-and-tailwind/#tailwind-css). `@astrojs/starlight-tailwind` maps the `accent` and `gray` scales to Starlight's `--sl-*` variables. Also a smaller heading scale and HTTP method colors (`--color-method-*`) with dark-mode values. |
| Flat sidebar | `src/components/Sidebar.astro`, `SidebarEntries.astro` | Overrides Starlight's `Sidebar`; keeps scroll persistence and the mobile footer. Renders whatever sidebar Starlight builds. Opt out with `flatSidebar: false`. |
| HTTP API rows, types, constraints, method label | `src/components/openapi/` | Tailwind replacements for starlight-openapi's `Key`, `Tag`, `Tags`, `Type` and `OperationMethodBadge`, swapped in by `src/openapi-overrides.mjs`. Skipped when the site does not use starlight-openapi. |
| HTTP API panels, media type, object schemas | `src/styles/openapi.css` | `@apply` rules on starlight-openapi's class names. |

The plugin registers Tailwind's Vite plugin itself, so sites do not install or configure Tailwind.

What stays with each site: title, logo and favicon, social links, content, sidebar items, OpenAPI schema and sidebar options (for example `operations: { badges: true }`), and any route middleware that reshapes the sidebar (Platform Services groups its TypeDoc code reference this way).

## Usage

Install from a version tag; the package is not published to a registry:

```sh
npm install --save-dev github:flok-ai/docs-theme#v0.1.0
```

Add the plugin to Starlight in `astro.config.mjs`:

```js
import starlight from '@astrojs/starlight'
import docsTheme from '@flok-ai/docs-theme'
import { defineConfig } from 'astro/config'
import starlightOpenAPI, { openAPISidebarGroups } from 'starlight-openapi'

export default defineConfig({
  integrations: [
    starlight({
      title: 'My service',
      plugins: [
        docsTheme(),
        starlightOpenAPI([/* … */]),
      ],
      sidebar: [/* … */, ...openAPISidebarGroups],
    }),
  ],
})
```

Options:

| Option | Default | Description |
| --- | --- | --- |
| `flatSidebar` | `true` | Replace Starlight's sidebar with the flat list. |

A site's own `customCss` loads after the theme's styles, so it can override tokens. A site's own `components` overrides win over the theme's.

### Requirements

Peer dependencies, which the site installs:

| Package | Version | Why |
| --- | --- | --- |
| `@astrojs/starlight` | `^0.42.8` | |
| `astro` | `^7.4.13` | |
| `starlight-openapi` | `0.27.0` exactly (optional) | The component overrides depend on its internal file names and props. |

> [!IMPORTANT]
> starlight-openapi has no override API. The component swap and `openapi.css` depend on its internal file names, props and class names, which can change in any release. Upgrade it here first: bump the pinned peer version, compare the overridden files with `node_modules/starlight-openapi/components/`, and check the HTTP API pages of a site built against the new version. Then release a new theme version and update the sites.

## Development

Node.js 24.

```sh
npm ci
npm run lint    # ESLint, including .astro components
npm run check   # type-check the plugin
npm run build   # build the example site in example/
npm run dev     # serve the example site with live reload
```

[CI](.github/workflows/ci.yaml) runs lint, check and build on pull requests and pushes to `main`. The ESLint formatting rules match the other flok repositories.

`example/` is a minimal Starlight site that uses the theme like a consuming site does, with a small OpenAPI spec for the HTTP API pages. Its build fails if a starlight-openapi component the theme overrides no longer exists, which is the usual breakage when upgrading starlight-openapi.

The `.astro` components and CSS are shipped as source and compiled by the consuming site. To try a change in a real site without publishing, pack it and install the tarball there:

```sh
npm pack --pack-destination /tmp
npm install --prefix ../<site>/docs-site /tmp/flok-ai-docs-theme-<version>.tgz
```

Prefer the tarball over `npm link`: linked packages resolve dependencies from this checkout, not from the site.

Tailwind's automatic source detection skips `node_modules`, so `theme.css` registers this package's components with `@source`. Keep new components under `src/components/`.

## Releasing

Releases use [commit-and-tag-version](https://github.com/absolute-version/commit-and-tag-version). It derives the next version from the [Conventional Commits](https://www.conventionalcommits.org/) since the last tag, updates `CHANGELOG.md`, `package.json` and `package-lock.json`, commits, and creates a `v<version>` tag. Changelog sections are configured in `.versionrc.json`.

On an up-to-date `main`:

```sh
npm run release          # version from commits (see below)
npm run release:minor    # force a minor bump, for example for a new feature while below 1.0
git push --follow-tags origin main
```

From 1.0, `fix` bumps the patch, `feat` the minor and a breaking change the major version. Below 1.0 each bump is one level lower: `fix` and `feat` bump the patch, a breaking change the minor version.

Add `-- --dry-run` to preview the version and changelog without changing anything. `npm run release:manual` bumps the version and writes the changelog but skips the commit and tag, for editing before committing.

The first release tags the current `0.1.0` without bumping it: `npm run release -- --first-release`.

Then update each site's dependency to the new tag: `npm install --save-dev github:flok-ai/docs-theme#v<version>`.
