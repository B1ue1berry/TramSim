// Правит созданный Capacitor-проект Android: альбомная ориентация, полный экран, русское название.
const fs = require('fs');
const path = require('path');

const main = path.join(__dirname, '..', 'android', 'app', 'src', 'main');

// 1. Альбомная ориентация
const manifestPath = path.join(main, 'AndroidManifest.xml');
let manifest = fs.readFileSync(manifestPath, 'utf8');
if (!manifest.includes('screenOrientation')) {
  manifest = manifest.replace('<activity', '<activity\n            android:screenOrientation="sensorLandscape"');
  fs.writeFileSync(manifestPath, manifest);
  console.log('Ориентация: sensorLandscape');
}

// 2. Полный экран без панелей и без засыпания экрана
function findFile(dir, name) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const r = findFile(p, name);
      if (r) return r;
    } else if (e.name === name) {
      return p;
    }
  }
  return null;
}
const activity = findFile(path.join(main, 'java'), 'MainActivity.java');
if (activity) {
  const pkg = /package\s+([\w.]+);/.exec(fs.readFileSync(activity, 'utf8'))[1];
  fs.writeFileSync(activity, `package ${pkg};

import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    hideSystemUi();
  }

  @Override
  public void onWindowFocusChanged(boolean hasFocus) {
    super.onWindowFocusChanged(hasFocus);
    if (hasFocus) hideSystemUi();
  }

  private void hideSystemUi() {
    getWindow().getDecorView().setSystemUiVisibility(
        View.SYSTEM_UI_FLAG_LAYOUT_STABLE
        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_FULLSCREEN
        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }
}
`);
  console.log('Полноэкранный режим: MainActivity перезаписан');
}

// 3. Название приложения на телефоне
const stringsPath = path.join(main, 'res', 'values', 'strings.xml');
if (fs.existsSync(stringsPath)) {
  const s = fs.readFileSync(stringsPath, 'utf8').replace(/>TramSim</g, '>Трамвайный симулятор<');
  fs.writeFileSync(stringsPath, s);
  console.log('Название приложения обновлено');
}
