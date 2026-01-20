#!/usr/bin/env node

/**
 * Script to set API base URL in public/config.js
 * Usage:
 *   node scripts/set-config.js https://api.example.com
 *   node scripts/set-config.js  # Uses VITE_API_BASE_URL env var
 */

const fs = require('fs')
const path = require('path')

const configPath = path.join(__dirname, '..', 'public', 'config.js')
const apiUrl = process.argv[2] || process.env.VITE_API_BASE_URL || ''

const configContent = `// Runtime configuration for API base URL
// This file can be edited after build without rebuilding
window.__APP_CONFIG__ = {
  API_BASE_URL: "${apiUrl}"
};
`

try {
  fs.writeFileSync(configPath, configContent, 'utf8')
  console.log(`✓ Updated ${configPath}`)
  console.log(`  API_BASE_URL: ${apiUrl || '(empty - will use default)'}`)
} catch (error) {
  console.error('Error writing config.js:', error)
  process.exit(1)
}
