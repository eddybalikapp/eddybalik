package com.eddybalik.songun;

import android.content.res.Configuration;
import android.os.Bundle;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        bridgeBuilder.addWebViewListener(
            new WebViewListener() {
                @Override
                public void onPageCommitVisible(WebView view, String url) {
                    temaBildir(view, getResources().getConfiguration());
                }

                @Override
                public void onPageLoaded(WebView view) {
                    temaBildir(view, getResources().getConfiguration());
                }
            }
        );
        super.onCreate(savedInstanceState);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        if (getBridge() != null) {
            getWindow().setBackgroundDrawableResource(R.color.zemin);
            temaBildir(getBridge().getWebView(), newConfig);
        }
    }

    // WebView tema değişimini her zaman fark etmiyor; sayfaya biz söylüyoruz.
    private static void temaBildir(WebView view, Configuration c) {
        boolean koyu = (c.uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        view.evaluateJavascript("document.documentElement.dataset.tema='" + (koyu ? "koyu" : "acik") + "'", null);
    }
}
