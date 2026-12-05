package app.plannd.mobile;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(PlanCalendarPlugin.class);
        super.onCreate(savedInstanceState);
    }

    @Override
    protected void load() {
        super.load();
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request.isForMainFrame()) {
                    return super.shouldOverrideUrlLoading(view, request);
                }
                // Keep the hosted Maps frame and Google's nested map frames in the WebView.
                // Other frame navigations may not launch external apps.
                Uri uri = request.getUrl();
                String host = uri.getHost();
                if ("about:blank".equals(uri.toString())) return false;
                if (!"https".equals(uri.getScheme()) || host == null) return true;
                return !("mediumvioletred-stork-498786.hostingersite.com".equals(host)
                    || "google.com".equals(host) || host.endsWith(".google.com")
                    || host.endsWith(".googleapis.com") || host.endsWith(".gstatic.com"));
            }
        });
    }
}
