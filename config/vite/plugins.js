'use strict'

const path = require('path')
const fs = require('fs')

// Custom plugin to handle rels-assets serving
function relsAssetsPlugin() {
  return {
    name: 'rels-assets',
    configureServer(server) {
      const assetsPath = path.resolve(process.cwd(), 'node_modules/rels-assets/assets')
      if (fs.existsSync(assetsPath)) {
        server.middlewares.use('/rels-assets', (req, res, next) => {
          req.url = req.url.replace('/rels-assets', '')
          next()
        })
      }
    },
  }
}

// Custom plugin to handle HTML interpolation (like InterpolateHtmlPlugin)
function htmlInterpolationPlugin(env) {
  return {
    name: 'html-interpolation',
    transformIndexHtml(html) {
      return html.replace(/%PUBLIC_URL%/g, env.PUBLIC_URL || '')
    },
  }
}

// Present the Webpack template as a root entry without writing into the app.
function legacyHtmlPlugin(rootHtml, paths) {
  const { normalizePath } = require('vite')
  const id = normalizePath(rootHtml)
  const src = normalizePath(path.relative(paths.appPath, paths.appIndexJs))
  return {
    name: 'rels-legacy-html',
    enforce: 'pre',
    resolveId(source) {
      if (normalizePath(source) === id) return id
    },
    load(source) {
      if (source !== id) return null
      const html = fs.readFileSync(paths.appHtml, 'utf8')
      const script = `<script type="module" src="/${src}"></script>`
      return /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${script}</body>`) : html + script
    },
  }
}

module.exports = {
  legacyHtmlPlugin,
  relsAssetsPlugin,
  htmlInterpolationPlugin,
}
