#!/usr/bin/env node
/**
 * Reset Data Script
 * 
 * Clears all local data to start fresh:
 * - localStorage items
 * - Documents/Continha/planners/ directory
 * - App data directory files
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

console.log('🧹 Resetting Continha data...\n');

// 1. Clear localStorage (browser)
console.log('📋 To clear browser data manually:');
console.log('   1. Open DevTools (F12)');
console.log('   2. Go to Application > Local Storage');
console.log('   3. Right-click > Clear');
console.log('   Or run in console: localStorage.clear()\n');

// 2. Clear Documents/Continha/planners/
const documentsDir = path.join(os.homedir(), 'Documents', 'Continha');
if (fs.existsSync(documentsDir)) {
  console.log(`📁 Found: ${documentsDir}`);
  try {
    const files = fs.readdirSync(documentsDir);
    console.log(`   Contains ${files.length} items`);
    
    // Backup before delete
    const backupDir = path.join(os.homedir(), 'Documents', `Continha-backup-${Date.now()}`);
    fs.renameSync(documentsDir, backupDir);
    console.log(`   💾 Backed up to: ${backupDir}`);
    
    console.log('   ✅ Documents/Continha/ cleared\n');
  } catch (err) {
    console.error(`   ❌ Error: ${err.message}\n`);
  }
} else {
  console.log('   ℹ️  Documents/Continha/ not found (already clean)\n');
}

// 3. Clear app data directory (macOS)
const appDataDir = path.join(os.homedir(), 'Library', 'Application Support', 'com.continha.dev');
if (fs.existsSync(appDataDir)) {
  console.log(`📁 Found app data: ${appDataDir}`);
  try {
    const files = fs.readdirSync(appDataDir);
    console.log(`   Contains ${files.length} items`);
    
    // Backup before delete
    const backupDir = path.join(os.homedir(), 'Library', 'Application Support', `continha-backup-${Date.now()}`);
    fs.renameSync(appDataDir, backupDir);
    console.log(`   💾 Backed up to: ${backupDir}`);
    
    console.log('   ✅ App data cleared\n');
  } catch (err) {
    console.error(`   ❌ Error: ${err.message}\n`);
  }
} else {
  console.log('   ℹ️  App data directory not found (already clean)\n');
}

console.log('✨ Reset complete!');
console.log('\n📝 Next steps:');
console.log('   1. Clear browser localStorage manually');
console.log('   2. Refresh the app (F5 or Cmd+R)');
console.log('   3. Start fresh! 🚀');
console.log('\n⚠️  Old data backed up with timestamps if needed.');
