package adventure.meridian;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;

public final class Adventure extends Activity {
    private WebView game;
    private static final String HOME = "https://offline.invalid/Undertow.html";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
        game = new WebView(this);
        WebSettings opts = game.getSettings();
        opts.setJavaScriptEnabled(true);
        opts.setDomStorageEnabled(true);
        opts.setAllowFileAccess(false);
        opts.setAllowContentAccess(false);
        opts.setBlockNetworkLoads(true);
        game.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                if ("meridian:exit".equals(req.getUrl().toString())) finish();
                return true;
            }
        });
        setContentView(game);
        try (InputStream in = getAssets().open("Undertow.html")) {
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int n;
            while ((n = in.read(buffer)) != -1) bytes.write(buffer,0,n);
            game.loadDataWithBaseURL(HOME,bytes.toString("UTF-8"),"text/html","UTF-8",null);
        } catch (IOException error) {throw new IllegalStateException(error);}
    }
    @Override protected void onPause(){
        game.evaluateJavascript("if(typeof pauseGame==='function')pauseGame()",null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume(){super.onResume();game.onResume();}
    @Override public void onBackPressed(){
        game.evaluateJavascript("document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape'}))",null);
    }
    @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
