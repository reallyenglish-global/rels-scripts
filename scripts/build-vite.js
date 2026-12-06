'use strict'

const versioning = require('../config/versioning')

process.env.BABEL_ENV = 'production'
process.env.NODE_ENV = 'production'

process.on('unhandledRejection', (err) => {
  throw err
})

require('../config/env')

const path = require('path')
const chalk = require('react-dev-utils/chalk')
const fs = require('fs-extra')
const { build } = require('vite')
const configFactory = require('../config/vite.config')
const paths = require('../config/paths')
const checkRequiredFiles = require('react-dev-utils/checkRequiredFiles')
const printHostingInstructions = require('react-dev-utils/printHostingInstructions')

const hasYarnLock = fs.existsSync(paths.yarnLockFile)

const isInteractive = process.stdout.isTTY

// Check required files
if (!checkRequiredFiles([paths.appHtml, paths.appIndexJs])) {
  process.exit(1)
}

// Note: --stats flag is handled by the vite.config.js visualizer plugin
let config

const { checkBrowsers } = require('react-dev-utils/browsersHelper')

versioning()
  // versioning() is defensive internally; this keeps a surprise rejection from
  // reaching the unhandledRejection handler above and failing the build.
  .catch((error) => {
    console.log(chalk.yellow(`rels-scripts: version stamping skipped (${error.message})`))
  })
  .then(() => {
    config = configFactory('production')
    return checkBrowsers(paths.appPath, isInteractive)
      .then(() => {
        fs.emptyDirSync(paths.appBuild)
        copyPublicFolder()
        console.log('Creating an optimized production build with Vite...')
        return build(config)
      })
      .then(() => {
        console.log(chalk.green('Compiled successfully.\n'))

        const appPackage = require(paths.appPackageJson)
        const publicUrl = paths.publicUrlOrPath
        const buildFolder = path.relative(process.cwd(), paths.appBuild)
        printHostingInstructions(appPackage, publicUrl, config.base, buildFolder, hasYarnLock)
      })
      .catch((err) => {
        console.log(chalk.red('Failed to compile.\n'))
        console.log((err && err.message) || err)
        console.log()
        process.exit(1)
      })
  })
  .catch((err) => {
    if (err && err.message) {
      console.log(err.message)
    }
    process.exit(1)
  })

function copyPublicFolder() {
  fs.copySync(paths.appPublic, paths.appBuild, {
    dereference: true,
    filter: (file) => file !== paths.appHtml,
  })
}
