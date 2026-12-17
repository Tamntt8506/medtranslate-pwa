import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const androidMain = path.join(root, 'android', 'app', 'src', 'main');
const manifestPath = path.join(androidMain, 'AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  throw new Error(`AndroidManifest.xml not found at ${manifestPath}`);
}

// 1. Patch AndroidManifest.xml with audio permissions, Android 11+ Speech/TTS queries, and portrait lock
let manifest = fs.readFileSync(manifestPath, 'utf8');

const permissions = [
  '<uses-permission android:name="android.permission.INTERNET" />',
  '<uses-permission android:name="android.permission.RECORD_AUDIO" />',
  '<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />'
];

for (const perm of permissions) {
  const nameMatch = perm.match(/android:name="([^"]+)"/);
  if (nameMatch && !manifest.includes(nameMatch[1])) {
    manifest = manifest.replace('</manifest>', `    ${perm}\n</manifest>`);
  }
}

if (!manifest.includes('android.speech.RecognitionService')) {
  const queriesBlock = `
    <queries>
        <intent>
            <action android:name="android.speech.RecognitionService" />
        </intent>
        <intent>
            <action android:name="android.intent.action.TTS_SERVICE" />
        </intent>
    </queries>
`;
  manifest = manifest.replace('</manifest>', `${queriesBlock}</manifest>`);
}

if (!manifest.includes('android:screenOrientation=')) {
  manifest = manifest.replace(
    'android:name=".MainActivity"',
    'android:name=".MainActivity"\n            android:screenOrientation="portrait"'
  );
}

fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('Patched AndroidManifest.xml successfully.');

// 2. Apply MedTranslate app icon across Android mipmap densities
const resDir = path.join(androidMain, 'res');
const icon512 = path.join(root, 'icons', 'icon-512.png');
const icon192 = path.join(root, 'icons', 'icon-192.png');

if (fs.existsSync(icon512) && fs.existsSync(resDir)) {
  const anydpiDir = path.join(resDir, 'mipmap-anydpi-v26');
  if (fs.existsSync(anydpiDir)) {
    fs.rmSync(anydpiDir, { recursive: true, force: true });
  }

  const mipmapDirs = fs
    .readdirSync(resDir)
    .filter((d) => d.startsWith('mipmap-'));

  for (const dir of mipmapDirs) {
    const fullDir = path.join(resDir, dir);
    const srcIcon = dir.includes('mdpi') || dir.includes('hdpi') ? icon192 : icon512;
    for (const targetName of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
      const targetPath = path.join(fullDir, targetName);
      if (fs.existsSync(targetPath)) {
        fs.copyFileSync(srcIcon, targetPath);
      }
    }
  }
  console.log('Applied MedTranslate launcher icons across Android mipmap folders.');
}
