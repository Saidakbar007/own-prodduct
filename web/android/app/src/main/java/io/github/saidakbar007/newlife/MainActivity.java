package io.github.saidakbar007.newlife;

import android.content.Intent;
import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(NextDeedPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        NextDeedPlugin.remember(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        NextDeedPlugin.remember(intent);
    }
}
