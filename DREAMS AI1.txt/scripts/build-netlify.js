#!/usr/bin/env node

/**
 * Build script for Netlify deployment
 * Sets API_BASE_URL in config.js before building
 * 
 * Usage:
 *   API_BASE_URL="https://api.example.com" node scripts/build-netlify.js
 *   node scripts/build-netlify.js  # Uses VITE_API_BASE_URL env var
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const configPath = path.join(__dirname, '..', 'public', 'config.js')
const apiUrl = process.env.API_BASE_URL || process.env.VITE_API_BASE_URL || ''

console.log('🔨 Building for Netlify deployment...\n')

// Write config.js with API URL
const configContent = `// Runtime configuration for API base URL
// This file can be edited after build without rebuilding
window.__APP_CONFIG__ = {
  API_BASE_URL: "${apiUrl}"
};
`

try {
  fs.writeFileSync(configPath, configContent, 'utf8')
  if (apiUrl) {
    console.log(`✓ Updated public/config.js with API_BASE_URL: ${apiUrl}`)
  } else {
    console.log(`⚠️  No API_BASE_URL provided. Using empty string (will need manual edit in dist/config.js)`)
  }
} catch (error) {
  console.error('❌ Error writing config.js:', error)
  process.exit(1)
}

// Run vite build
console.log('\n📦 Running vite build...\n')
try {
  execSync('npm run build', { stdio: 'inherit', cwd: path.join(__dirname, '..') })
  console.log('\n✅ Build complete!')
  console.log('\n📁 Output: dist/')
  if (apiUrl) {
    console.log(`✓ API_BASE_URL configured: ${apiUrl}`)
  } else {
    console.log('\n⚠️  Remember to edit dist/config.js before uploading to Netlify:')
    console.log('   window.__APP_CONFIG__ = { API_BASE_URL: "https://your-backend.onrender.com" }')
  }
  console.log('\n🚀 Ready to upload dist/ to Netlify!')
} catch (error) {
  console.error('\n❌ Build failed:', error.message)
  process.exit(1)
}
