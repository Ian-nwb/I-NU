package com.centaim.university;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Certificates leave the app in two ways: into the gallery, or through the list of apps that take pictures. */
@CapacitorPlugin(name = "Picture")
public class PicturePlugin extends Plugin {

    /** Needs no permission: since Android 10 an app may add pictures of its own to the gallery. */
    @PluginMethod
    public void save(PluginCall call) {
        try {
            ContentValues about = new ContentValues();
            about.put(MediaStore.MediaColumns.DISPLAY_NAME, call.getString("name"));
            about.put(MediaStore.MediaColumns.MIME_TYPE, "image/png");
            if (Build.VERSION.SDK_INT >= 29) about.put("relative_path", "Pictures/Ian-nwb University");
            ContentResolver gallery = getContext().getContentResolver();
            Uri place = gallery.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, about);
            OutputStream out = gallery.openOutputStream(place);
            out.write(Base64.decode(call.getString("data"), Base64.DEFAULT));
            out.close();
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void share(PluginCall call) {
        try {
            File file = new File(getContext().getCacheDir(), call.getString("name"));
            FileOutputStream out = new FileOutputStream(file);
            out.write(Base64.decode(call.getString("data"), Base64.DEFAULT));
            out.close();
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND);
            send.setType("image/png");
            send.putExtra(Intent.EXTRA_STREAM, uri);
            send.setClipData(ClipData.newRawUri("", uri));
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(send, call.getString("title")));
            call.resolve();
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }
}
