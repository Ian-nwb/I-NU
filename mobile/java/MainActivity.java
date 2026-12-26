package com.centaim.university;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle state) {
        registerPlugin(PicturePlugin.class);
        super.onCreate(state);
    }
}
