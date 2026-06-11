const path = require('path')
const JsdomEnvironment = require(path.resolve(
  __dirname,
  '../node_modules/.pnpm/jest-environment-jsdom@27.5.1_bufferutil@4.0.9_utf-8-validate@5.0.10/node_modules/jest-environment-jsdom'
))
module.exports = JsdomEnvironment
