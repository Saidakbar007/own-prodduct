package io.github.saidakbar007.newlife;

import android.content.Context;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Передаёт виджету следующее дело и говорит приложению, что открыть после нажатия на виджет. */
@CapacitorPlugin(name = "NextDeed")
public class NextDeedPlugin extends Plugin {

    static final String STORE = "next_deed";
    static final String ROUTE = "newlife_route";
    private static String route = null;

    /** Экран берём только из своих: чужое приложение тоже может прислать такое намерение. */
    static void remember(Intent intent) {
        String r = intent == null ? null : intent.getStringExtra(ROUTE);
        if (r != null && r.matches("[a-z]{1,10}(/[a-z0-9-]{1,40})?")) route = r;
    }

    @PluginMethod
    public void set(PluginCall call) {
        Context c = getContext();
        c.getSharedPreferences(STORE, Context.MODE_PRIVATE).edit()
            .putString("day", call.getString("day", ""))
            .putString("title", call.getString("title", ""))
            .putString("sub", call.getString("sub", ""))
            .putString("route", call.getString("route", ""))
            .apply();
        NextDeedWidget.refresh(c);
        call.resolve();
    }

    /** Отдаём один раз, чтобы возврат в приложение не открывал старый экран снова. */
    @PluginMethod
    public void take(PluginCall call) {
        JSObject out = new JSObject();
        out.put("route", route);
        route = null;
        call.resolve(out);
    }
}
