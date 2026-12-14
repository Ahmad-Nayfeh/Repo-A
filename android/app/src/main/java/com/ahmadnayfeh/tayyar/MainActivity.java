package com.ahmadnayfeh.tayyar;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.webkit.WebView;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;
import java.util.Locale;

/**
 * Edge to edge (D-098): the web view draws under the status bar and the gesture bar, both transparent, and the page pads
 * itself by their insets. Android WebView does not report env(safe-area-inset-*) on every version, so the insets are
 * passed in as CSS variables (--nat-t, --nat-r, --nat-b, --nat-l, in CSS px) whenever they change and on every page load;
 * src/phone.css takes the larger of env() and these.
 * The keyboard (D-098 review I-1): with the window drawn edge to edge it no longer resizes for the keyboard, so the web
 * view's bottom margin follows the keyboard's inset (the page then scrolls the field into view) and the page gets
 * data-kb while it is open (the navigation bar hides, the step footer stops sticking).
 */
public class MainActivity extends BridgeActivity {
    private String insetsJs = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            getWindow().setNavigationBarContrastEnforced(false);
            getWindow().setStatusBarContrastEnforced(false);
        }
        final WebView webView = getBridge().getWebView();
        ViewCompat.setOnApplyWindowInsetsListener(webView, (v, insets) -> {
            Insets i = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            int kb = insets.isVisible(WindowInsetsCompat.Type.ime()) ? insets.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
            ViewGroup.LayoutParams p = v.getLayoutParams();
            if (p instanceof ViewGroup.MarginLayoutParams && ((ViewGroup.MarginLayoutParams) p).bottomMargin != kb) {
                ((ViewGroup.MarginLayoutParams) p).bottomMargin = kb;
                v.setLayoutParams(p);
            }
            float d = getResources().getDisplayMetrics().density;
            float bottom = kb > 0 ? 0 : i.bottom / d; // above the keyboard the gesture bar is not under the page
            insetsJs = String.format(Locale.ROOT,
                "(function(e){var s=e.style;s.setProperty('--nat-t','%.1fpx');s.setProperty('--nat-r','%.1fpx');s.setProperty('--nat-b','%.1fpx');s.setProperty('--nat-l','%.1fpx');e.toggleAttribute('data-kb',%b);})(document.documentElement)",
                i.top / d, i.right / d, bottom, i.left / d, kb > 0);
            webView.evaluateJavascript(insetsJs, null);
            return insets;
        });
        getBridge().addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView view) {
                if (insetsJs != null) view.evaluateJavascript(insetsJs, null);
                else ViewCompat.requestApplyInsets(view);
            }
        });
        ViewCompat.requestApplyInsets(webView);
    }
}
