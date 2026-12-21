package com.oltaustasi.app;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // oyun ekranın tamamını kaplar: üstte beyaz şerit kalmasın
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().getDecorView().setBackgroundColor(Color.rgb(4, 23, 33));
        if (Build.VERSION.SDK_INT >= 28) getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        tamEkran();
        try {
            int koyu = Color.rgb(4, 23, 33);
            bridge.getWebView().setBackgroundColor(koyu);
            ((android.view.View) bridge.getWebView().getParent()).setBackgroundColor(koyu);
        } catch (Exception e) { }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) tamEkran();
    }

    // Oyun tam ekran: üst ve alt çubuklar gizlenir, kaydırınca kısa süre görünür.
    private void tamEkran() {
        WindowInsetsControllerCompat k = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        k.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        k.hide(WindowInsetsCompat.Type.systemBars());
    }
}
