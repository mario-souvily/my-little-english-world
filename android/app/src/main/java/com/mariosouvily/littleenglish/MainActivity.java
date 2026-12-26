package com.mariosouvily.littleenglish;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Plugin maison (fiches à imprimer) : à enregistrer AVANT super.onCreate, sinon Capacitor ne le voit pas.
        registerPlugin(ImprimerPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
