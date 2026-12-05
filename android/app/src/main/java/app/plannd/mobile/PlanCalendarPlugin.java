package app.plannd.mobile;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.provider.CalendarContract;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "PlanCalendar")
public class PlanCalendarPlugin extends Plugin {
    @PluginMethod
    public void openEditor(PluginCall call) {
        String title = call.getString("title");
        long start = call.getData().optLong("start", -1);
        long end = call.getData().optLong("end", -1);
        if (title == null || title.trim().isEmpty() || start < 0 || end <= start) {
            call.reject("This plan has an invalid title or time.");
            return;
        }

        Intent edit = new Intent(Intent.ACTION_INSERT, CalendarContract.Events.CONTENT_URI);
        edit.putExtra(CalendarContract.Events.TITLE, title);
        edit.putExtra(CalendarContract.Events.EVENT_LOCATION, call.getString("venue", ""));
        edit.putExtra(CalendarContract.Events.DESCRIPTION, call.getString("description", ""));
        edit.putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, start);
        edit.putExtra(CalendarContract.EXTRA_EVENT_END_TIME, end);
        edit.putExtra(CalendarContract.Events.EVENT_TIMEZONE, "Asia/Kolkata");
        try {
            getActivity().startActivity(edit);
            call.resolve();
        } catch (ActivityNotFoundException unavailable) {
            call.reject("No calendar app is available on this device.");
        } catch (SecurityException blocked) {
            call.reject("Your device could not open its calendar.");
        }
    }
}
