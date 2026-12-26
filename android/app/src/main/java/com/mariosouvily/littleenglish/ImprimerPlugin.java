package com.mariosouvily.littleenglish;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * ImprimerPlugin — Imprime la page affichée (fiches à imprimer de l'espace parent, ADR-035).
 *
 * POURQUOI un plugin : dans l'appli Android, window.print() ne fait rien (la WebView n'a pas de boîte d'impression).
 * La seule voie est le service d'impression d'Android (PrintManager), qui propose les imprimantes et « Enregistrer
 * en PDF ». La page est rendue avec ses règles CSS « @media print » (voir src/app/imprimer et globals.css).
 * Côté JavaScript : src/metier/imprimer.ts. Sur PC (navigateur), on utilise window.print() et ce plugin ne sert pas.
 * Enregistré dans MainActivity (registerPlugin) : sans cette ligne, l'appel JavaScript échoue en silence.
 */
@CapacitorPlugin(name = "Imprimer")
public class ImprimerPlugin extends Plugin {

    @PluginMethod
    public void imprimer(PluginCall call) {
        final String nom = call.getString("nom", "My Little English World");
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager service = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                PrintDocumentAdapter adaptateur = getBridge().getWebView().createPrintDocumentAdapter(nom);
                service.print(nom, adaptateur, new PrintAttributes.Builder().build());
                call.resolve();
            } catch (Exception e) {
                call.reject("Impression impossible", e);
            }
        });
    }
}
