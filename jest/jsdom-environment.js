// Proxy to jest-environment-jsdom that matches this project's Jest 27.
// In workspaces where a parent node_modules contains jest-environment-jsdom@30,
// Node's default resolution picks up the incompatible version. This file
// locates the correct @27 build from pnpm's virtual store.
const path = require('path')
const fs = require('fs')

function findJsdomEnv() {
  const pnpmDir = path.resolve(__dirname, '..', 'node_modules', '.pnpm')
  try {
    const match = fs
      .readdirSync(pnpmDir)
      .find((d) => d.startsWith('jest-environment-jsdom@27'))
    if (match) {
      return require(
        path.join(pnpmDir, match, 'node_modules', 'jest-environment-jsdom'),
      )
    }
  } catch {
    // pnpm store not available — fall through
  }
  return require('jest-environment-jsdom')
}

module.exports = findJsdomEnv()
