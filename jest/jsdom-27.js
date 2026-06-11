// Workaround: pnpm hoists jest-environment-jsdom@30 (from a sibling workspace)
// which is incompatible with Jest 27. Point directly at the v27 copy.
const path = require('path')
module.exports = require(path.join(
  __dirname,
  '..',
  'node_modules',
  '.pnpm',
  'jest-environment-jsdom@27.5.1_bufferutil@4.0.9_utf-8-validate@5.0.10',
  'node_modules',
  'jest-environment-jsdom',
))
