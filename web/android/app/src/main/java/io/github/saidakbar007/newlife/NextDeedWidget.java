package io.github.saidakbar007.newlife;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** Следующее дело на главном экране. Тексты нейтральные: их видит любой, кто взял телефон. */
public class NextDeedWidget extends AppWidgetProvider {

    /** Шире этого в виджет помещается кнопка сбоку: размер 4 на 2. */
    private static final int WIDE_DP = 220;

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        for (int id : m.getAppWidgetIds(new ComponentName(c, NextDeedWidget.class))) draw(c, m, id);
    }

    @Override
    public void onUpdate(Context c, AppWidgetManager m, int[] ids) {
        for (int id : ids) draw(c, m, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager m, int id, Bundle options) {
        draw(c, m, id);
    }

    private static void draw(Context c, AppWidgetManager m, int id) {
        SharedPreferences s = c.getSharedPreferences(NextDeedPlugin.STORE, Context.MODE_PRIVATE);
        // Вчерашнее дело не показываем: план на сегодня собирает само приложение.
        String today = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        boolean fresh = today.equals(s.getString("day", ""));
        String title = fresh ? s.getString("title", "") : "";
        String sub = fresh ? s.getString("sub", "") : "";
        if (title.isEmpty()) {
            title = c.getString(R.string.widget_open);
            sub = c.getString(R.string.widget_plan);
        }
        boolean wide = m.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0) >= WIDE_DP;
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_next);
        v.setTextViewText(R.id.widget_title, title);
        v.setTextViewText(R.id.widget_sub, sub);
        v.setViewVisibility(R.id.widget_go, wide ? View.VISIBLE : View.GONE);
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if (fresh) open.putExtra(NextDeedPlugin.ROUTE, s.getString("route", ""));
        v.setOnClickPendingIntent(R.id.widget_root, PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        m.updateAppWidget(id, v);
    }
}
