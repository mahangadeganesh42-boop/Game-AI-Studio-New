
package com.gameaistudio.app;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.JavascriptInterface;

import com.google.firebase.FirebaseApp;
import com.google.firebase.appcheck.FirebaseAppCheck;
import com.google.firebase.appcheck.debug.DebugAppCheckProviderFactory;

import com.google.firebase.ai.FirebaseAI;
import com.google.firebase.ai.GenerativeModel;
import com.google.firebase.ai.java.GenerativeModelFutures;
import com.google.firebase.ai.type.GenerativeBackend;
import com.google.firebase.ai.type.Content;
import com.google.firebase.ai.type.GenerateContentResponse;

import com.google.common.util.concurrent.FutureCallback;
import com.google.common.util.concurrent.Futures;
import com.google.common.util.concurrent.ListenableFuture;
import com.google.common.util.concurrent.MoreExecutors;

import org.json.JSONObject;

public class MainActivity extends Activity {

    private WebView webView;
    private GenerativeModelFutures geminiModel;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FirebaseApp.initializeApp(this);

        if (BuildConfig.DEBUG) {
            FirebaseAppCheck appCheck =
                    FirebaseAppCheck.getInstance();

            appCheck.installAppCheckProviderFactory(
                    DebugAppCheckProviderFactory.getInstance());
        }

        GenerativeModel firebaseModel =
                FirebaseAI.getInstance(
                        GenerativeBackend.googleAI())
                        .generativeModel("gemini-4-hydrogen");

        geminiModel = GenerativeModelFutures.from(firebaseModel);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);

        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());

        webView.addJavascriptInterface(
                new GeminiBridge(), "AndroidGemini");

        webView.loadUrl("file:///android_asset/index.html");
    }

    private class GeminiBridge {

        @JavascriptInterface
        public void generate(String prompt) {

            if (prompt == null || prompt.trim().isEmpty()) {
                sendError("Please enter a prompt.");
                return;
            }

            Content content = new Content.Builder()
                    .addText(prompt)
                    .build();

            ListenableFuture<GenerateContentResponse> response =
                    geminiModel.generateContent(content);

            Futures.addCallback(
                    response,
                    new FutureCallback<GenerateContentResponse>() {

                @Override
                public void onSuccess(GenerateContentResponse result) {

                    final String answer =
                            result.getText() == null
                                    ? ""
                                    : result.getText();

                    runOnUiThread(() -> {
                        webView.evaluateJavascript(
                                "window.onGeminiResponse(" +
                                JSONObject.quote(answer) + ");",
                                null);
                    });
                }

                @Override
                public void onFailure(Throwable error) {
                    sendError(error.getMessage());
                }

            }, MoreExecutors.directExecutor());
        }
    }

    private void sendError(String error) {

        runOnUiThread(() -> {
            webView.evaluateJavascript(
                    "window.onGeminiError(" +
                    JSONObject.quote(
                            error == null
                                    ? "Unknown error"
                                    : error
                    ) + ");",
                    null);
        });
    }

    @Override
    public void onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }
}
