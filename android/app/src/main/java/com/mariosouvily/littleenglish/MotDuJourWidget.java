package com.mariosouvily.littleenglish;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.widget.RemoteViews;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * MotDuJourWidget — le « mot du jour » sur l'écran d'accueil du téléphone (ADR-030, idée 2).
 *
 * Affiche l'image, le mot anglais et sa traduction. Toucher le widget ouvre l'appli.
 * LE MOT DOIT ÊTRE LE MÊME QUE DANS L'APPLI (écran « Today », src/metier/motDuJour.ts) :
 *   numéro du jour local (LocalDate.now().toEpochDay()) modulo le nombre de mots de la liste.
 * LA LISTE est le fichier public/mot-du-jour.json de l'appli web, copié dans l'APK par Capacitor
 * (assets/public/mot-du-jour.json) ; les images sont à côté (assets/public/images/…).
 * Aucune donnée personnelle, aucun accès réseau : tout vient de l'APK.
 * Android relance onUpdate toutes les 6 heures (res/xml/widget_mot_du_jour_info.xml) : le mot change donc dans
 * les heures qui suivent minuit, pas à minuit pile (voulu : pas d'alarme, pas de batterie consommée).
 * En cas d'erreur (fichier absent), le widget garde son texte par défaut et ouvre quand même l'appli.
 */
public class MotDuJourWidget extends AppWidgetProvider {

    private static final int COTE_IMAGE = 256; // assez net pour un widget, loin de la limite de taille des RemoteViews

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            RemoteViews vues = new RemoteViews(context.getPackageName(), R.layout.widget_mot_du_jour);
            try {
                JSONArray liste = new JSONArray(lire(context, "public/mot-du-jour.json"));
                if (liste.length() > 0) {
                    JSONObject mot = liste.getJSONObject((int) Math.floorMod(LocalDate.now().toEpochDay(), (long) liste.length()));
                    vues.setTextViewText(R.id.widget_mot, mot.getString("en"));
                    vues.setTextViewText(R.id.widget_traduction, mot.getString("fr"));
                    try (InputStream flux = context.getAssets().open("public/" + mot.getString("image"))) {
                        Bitmap image = BitmapFactory.decodeStream(flux);
                        if (image != null) vues.setImageViewBitmap(R.id.widget_image, Bitmap.createScaledBitmap(image, COTE_IMAGE, COTE_IMAGE, true));
                    }
                }
            } catch (Exception e) {
                // Liste ou image illisible : on laisse le texte par défaut du gabarit.
            }
            Intent ouvrir = new Intent(context, MainActivity.class);
            ouvrir.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            vues.setOnClickPendingIntent(R.id.widget_racine, PendingIntent.getActivity(context, 0, ouvrir, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
            manager.updateAppWidget(id, vues);
        }
    }

    private static String lire(Context context, String chemin) throws Exception {
        try (InputStream flux = context.getAssets().open(chemin); ByteArrayOutputStream sortie = new ByteArrayOutputStream()) {
            byte[] tampon = new byte[8192];
            int n;
            while ((n = flux.read(tampon)) > 0) sortie.write(tampon, 0, n);
            return new String(sortie.toByteArray(), StandardCharsets.UTF_8);
        }
    }
}
