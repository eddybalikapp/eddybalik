package com.eddybalik.mactahmin.ui

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eddybalik.mactahmin.AppData
import com.eddybalik.mactahmin.BuildConfig

// ---------------- Puan Durumu ----------------

@Composable
fun StandingsScreen(data: AppData) {
    var code by rememberSaveable { mutableStateOf(data.leagues.firstOrNull()?.code ?: "") }
    val league = data.league(code)
    Column(Modifier.fillMaxSize()) {
        Row(
            Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            data.leagues.forEach { l ->
                FilterChip(selected = code == l.code, onClick = { code = l.code }, label = { Text("${l.flag} ${l.name}") })
            }
        }
        if (league == null) return@Column
        val muted = MaterialTheme.colorScheme.onSurfaceVariant
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 6.dp)) {
            Text("#", Modifier.width(26.dp), fontSize = 12.sp, color = muted)
            Text("Takım", Modifier.weight(1f), fontSize = 12.sp, color = muted)
            listOf("O", "G", "B", "M", "AV", "P").forEach {
                Text(it, Modifier.width(if (it == "AV") 34.dp else 26.dp), fontSize = 12.sp, color = muted, textAlign = TextAlign.End)
            }
        }
        LazyColumn(contentPadding = PaddingValues(bottom = 16.dp)) {
            items(league.standings, key = { it.team }) { r ->
                val bg = if (r.pos % 2 == 0) MaterialTheme.colorScheme.surfaceContainer else Color.Transparent
                Row(Modifier.fillMaxWidth().background(bg).padding(horizontal = 16.dp, vertical = 9.dp),
                    verticalAlignment = Alignment.CenterVertically) {
                    Text("${r.pos}", Modifier.width(26.dp), fontSize = 13.sp, color = muted)
                    Text(r.team, Modifier.weight(1f), fontSize = 14.sp, fontWeight = FontWeight.SemiBold,
                        maxLines = 1, overflow = TextOverflow.Ellipsis)
                    listOf(r.p, r.w, r.d, r.l).forEach {
                        Text("$it", Modifier.width(26.dp), fontSize = 13.sp, textAlign = TextAlign.End)
                    }
                    Text(if (r.gd > 0) "+${r.gd}" else "${r.gd}", Modifier.width(34.dp), fontSize = 13.sp, textAlign = TextAlign.End)
                    Text("${r.pts}", Modifier.width(26.dp), fontSize = 14.sp, fontWeight = FontWeight.Bold,
                        color = Green, textAlign = TextAlign.End)
                }
            }
        }
    }
}

// ---------------- Başarı ----------------

@Composable
fun AccuracyScreen(data: AppData) {
    val a = data.accuracy
    LazyColumn(contentPadding = PaddingValues(vertical = 8.dp)) {
        item {
            SectionCard("Modelin Geçmiş Başarısı") {
                if (a.total == 0) {
                    Text("Henüz sonuçlanmış tahmin yok. Maçlar oynandıkça başarı oranı burada otomatik hesaplanır.",
                        color = MaterialTheme.colorScheme.onSurfaceVariant)
                } else {
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceAround) {
                        BigStat(a.pct1x2, "Maç sonucu")
                        BigStat(a.pctOU, "2.5 Alt/Üst")
                        BigStat(a.pctBTTS, "Karşılıklı gol")
                    }
                    Spacer(Modifier.height(10.dp))
                    Text("${a.total} maç üzerinden hesaplandı.", fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
        if (a.total > 0) {
            item {
                SectionCard("Detay") {
                    CompareRow(a.last30Pct?.let { "%$it" } ?: "-", "Son 30 gün maç sonucu (${a.last30N} maç)", "")
                    CompareRow(a.highConfPct?.let { "%$it" } ?: "-", "Orta/yüksek güvenli tahminler (${a.highConfN} maç)", "")
                    a.byLeague.forEach { (code, v) ->
                        val l = data.league(code)
                        CompareRow(v.second?.let { "%$it" } ?: "-", "${l?.flag ?: ""} ${l?.name ?: code} (${v.first} maç)", "")
                    }
                }
            }
            item {
                Text("Son Sonuçlanan Tahminler", Modifier.padding(start = 16.dp, top = 12.dp, bottom = 4.dp),
                    fontWeight = FontWeight.Bold)
            }
            items(a.recent) { r ->
                Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically) {
                    Text(if (r.hit1x2) "✓" else "✗", Modifier.width(24.dp), color = if (r.hit1x2) Green else Red,
                        fontWeight = FontWeight.Black, fontSize = 16.sp)
                    Column(Modifier.weight(1f)) {
                        Text("${r.home} ${r.result} ${r.away}", fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text("${shortDate(r.date)} · Tahmin: ${r.pick}", fontSize = 12.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
            }
        }
        item { Disclaimer() }
    }
}

@Composable
private fun BigStat(value: Int?, label: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(value?.let { "%$it" } ?: "-", fontSize = 28.sp, fontWeight = FontWeight.Black, color = Green)
        Text(label, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}

// ---------------- Hakkında ----------------

const val PRIVACY_URL = "https://github.com/eddybalikapp/eddybalik/blob/mac-tahmin/PRIVACY.md"

@Composable
fun AboutScreen(data: AppData?) {
    val ctx = LocalContext.current
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(vertical = 8.dp)) {
        SectionCard("Nasıl çalışır?") {
            Text(
                "Uygulama her gün Süper Lig ve Avrupa'nın 5 büyük liginin maç sonuçlarını toplar. " +
                    "Bu veriden her takımın hücum ve savunma gücünü, ev sahibi avantajını ve güncel formunu öğrenen " +
                    "bir istatistik modeli (Dixon-Coles) eğitilir. Model, yaklaşan her maç için olası tüm skorların " +
                    "ihtimalini hesaplar; maç sonucu, alt/üst ve karşılıklı gol oranları buradan çıkar. " +
                    "Yakın tarihli maçlar eski maçlardan daha çok önemsenir.",
                fontSize = 14.sp, lineHeight = 20.sp,
            )
        }
        SectionCard("Önemli") {
            Text(
                "Tahminler kesinlik taşımaz ve bahis tavsiyesi değildir. Futbolda sakatlık, kadro değişikliği, " +
                    "hava durumu gibi modelin bilmediği etkenler sonucu değiştirebilir. Modelin gerçek başarısını " +
                    "\"Başarı\" sekmesinden şeffaf şekilde takip edebilirsiniz.",
                fontSize = 14.sp, lineHeight = 20.sp,
            )
        }
        SectionCard("Bilgi") {
            Text("Veri kaynağı: football-data.co.uk", fontSize = 13.sp)
            data?.let { Text("Son güncelleme: ${it.updatedAt.replace('T', ' ').take(16)}", fontSize = 13.sp) }
            Text("Sürüm: ${BuildConfig.VERSION_NAME}", fontSize = 13.sp)
            TextButton(onClick = {
                ctx.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(PRIVACY_URL)))
            }) { Text("Gizlilik Politikası") }
        }
    }
}
