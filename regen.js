// Rebuilds the android/ folder from scratch (use after changing appId in capacitor.config.json or admob.json)
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const run = c => { console.log('> ' + c); execSync(c, { stdio: 'inherit' }); };
fs.rmSync('android', { recursive: true, force: true });
run('npx cap add android');
// inject AdMob App ID into AndroidManifest
const appId = JSON.parse(fs.readFileSync('admob.json', 'utf8')).appId;
const mf = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
let x = fs.readFileSync(mf, 'utf8');
if (!x.includes('com.google.android.gms.ads.APPLICATION_ID')) {
  x = x.replace('</application>',
    '    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="' + appId + '"/>\n    </application>');
  fs.writeFileSync(mf, x);
}
if (!x.includes('screenOrientation')) { x = fs.readFileSync(mf,'utf8').replace('android:launchMode="singleTask"','android:screenOrientation="portrait"\n            android:launchMode="singleTask"'); fs.writeFileSync(mf, x); }
run('npx cap sync android');
if (fs.existsSync('assets/icon-only.png')) {
  try { run('npm run icons'); } catch (e) { console.log('Icon generation skipped:', e.message); }
}
console.log('\nDONE. Now run: npx cap open android');
