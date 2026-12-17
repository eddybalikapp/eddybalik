package com.balikciyolu.app;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import com.google.android.gms.tasks.Task;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.common.model.RemoteModelManager;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.TranslateRemoteModel;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;

/** Fotoğraftaki yazıyı telefonun içinde okur ve Türkçeye çevirir. Arka planda çağrılır. */
final class Cevirici {
    static final class Sonuc {
        final String tr, asil, aciklama;
        final int seviye;
        Sonuc(String tr, String asil, String aciklama, int seviye) {
            this.tr = tr; this.asil = asil; this.aciklama = aciklama; this.seviye = seviye;
        }
    }

    private Cevirici() {}

    static String kod(boolean almanca) { return almanca ? TranslateLanguage.GERMAN : TranslateLanguage.ENGLISH; }

    static boolean hazir(boolean almanca) throws Exception {
        RemoteModelManager m = RemoteModelManager.getInstance();
        return inmis(m, TranslateLanguage.TURKISH) && (!almanca || inmis(m, TranslateLanguage.GERMAN));
    }

    private static boolean inmis(RemoteModelManager m, String dil) throws Exception {
        return Tasks.await(m.isModelDownloaded(new TranslateRemoteModel.Builder(dil).build()), 20, TimeUnit.SECONDS);
    }

    private static Translator ac(boolean almanca) {
        return Translation.getClient(new TranslatorOptions.Builder()
            .setSourceLanguage(kod(almanca)).setTargetLanguage(TranslateLanguage.TURKISH).build());
    }

    static void indir(boolean almanca) throws Exception {
        // İniş bazen yarıda kalır; kullanıcıya hata göstermeden önce üç kez dene.
        for (int deneme = 1; ; deneme++) {
            try (Translator t = ac(almanca)) {
                Task<Void> is = t.downloadModelIfNeeded(new DownloadConditions.Builder().build());
                Tasks.await(is, 5, TimeUnit.MINUTES);
                return;
            } catch (ExecutionException e) {
                if (deneme == 3) throw e;
                Thread.sleep(3000L * deneme);
            }
        }
    }

    /** Fotoğraftaki yazıları parçalara ayırır: menü satırları tek tek, cümleler bütün. */
    static List<String> oku(Bitmap b, List<Veri.Terim> sozluk) throws Exception {
        Set<String> l = new LinkedHashSet<>();
        try (TextRecognizer r = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)) {
            Text t = Tasks.await(r.process(InputImage.fromBitmap(b, 0)), 60, TimeUnit.SECONDS);
            for (Text.TextBlock blok : t.getTextBlocks()) {
                String butun = blok.getText().replace('\n', ' ').trim();
                List<String> satir = new ArrayList<>();
                boolean menu = false;
                for (Text.Line s : blok.getLines()) {
                    satir.add(s.getText().trim());
                    menu |= Veri.bul(sozluk, s.getText()) != null;
                }
                if (menu && Veri.bul(sozluk, butun) == null) l.addAll(satir); else l.add(butun);
            }
        }
        l.removeIf(s -> s.replaceAll("[^\\p{L}]", "").length() < 2);
        return new ArrayList<>(l);
    }

    /** Elle hazırlanmış sözlük önce gelir; orada yoksa çeviri yapılır. */
    static List<Sonuc> cevir(List<String> yazilar, boolean almanca, List<Veri.Terim> sozluk) throws Exception {
        List<Sonuc> uyari = new ArrayList<>(), diger = new ArrayList<>();
        try (Translator c = ac(almanca)) {
            for (String s : yazilar) {
                Veri.Terim t = Veri.bul(sozluk, s);
                if (t != null) (t.seviye >= Veri.SERVIS ? uyari : diger).add(new Sonuc(t.tr, s, t.aciklama, t.seviye));
                else diger.add(new Sonuc(Tasks.await(c.translate(s), 60, TimeUnit.SECONDS), s, "", 0));
            }
        }
        uyari.sort((x, y) -> y.seviye - x.seviye);
        uyari.addAll(diger);
        return uyari;
    }

    /** Fotoğrafı doğru yönde ve bellek için küçültülmüş açar. */
    static Bitmap resim(Context c, Uri u) throws IOException {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        try (InputStream in = c.getContentResolver().openInputStream(u)) { BitmapFactory.decodeStream(in, null, o); }
        int boy = Math.max(o.outWidth, o.outHeight), bol = 1;
        while (boy / (bol * 2) >= 2000) bol *= 2;
        o = new BitmapFactory.Options();
        o.inSampleSize = bol;
        Bitmap b;
        try (InputStream in = c.getContentResolver().openInputStream(u)) { b = BitmapFactory.decodeStream(in, null, o); }
        if (b == null) throw new IOException("resim açılamadı");
        int yon = 0;
        try (InputStream in = c.getContentResolver().openInputStream(u)) {
            int e = new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1);
            yon = e == 6 ? 90 : e == 3 ? 180 : e == 8 ? 270 : 0;
        } catch (IOException e) {
            // yön bilgisi yok
        }
        if (yon == 0) return b;
        Matrix m = new Matrix();
        m.postRotate(yon);
        return Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
    }
}
