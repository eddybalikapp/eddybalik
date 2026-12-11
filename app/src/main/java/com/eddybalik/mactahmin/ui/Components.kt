package com.eddybalik.mactahmin.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import java.time.LocalDate
import java.time.OffsetDateTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.roundToInt

val TR: Locale = Locale.forLanguageTag("tr-TR")

fun pct(p: Double): String = "%" + (p * 100).roundToInt()

fun kickoffTime(iso: String): String =
    runCatching { OffsetDateTime.parse(iso).format(DateTimeFormatter.ofPattern("HH:mm")) }.getOrDefault("")

fun dayLabel(date: String): String {
    val d = runCatching { LocalDate.parse(date) }.getOrNull() ?: return date
    val today = LocalDate.now()
    return when (d) {
        today -> "Bugün"
        today.plusDays(1) -> "Yarın"
        today.minusDays(1) -> "Dün"
        else -> d.format(DateTimeFormatter.ofPattern("d MMMM EEEE", TR))
    }
}

fun shortDate(date: String): String =
    runCatching { LocalDate.parse(date).format(DateTimeFormatter.ofPattern("d MMM yy", TR)) }.getOrDefault(date)

fun pickLabel(pick: String, home: String, away: String): String = when (pick) {
    "1" -> "$home kazanır"
    "2" -> "$away kazanır"
    else -> "Beraberlik"
}

@Composable
fun SectionCard(title: String? = null, content: @Composable () -> Unit) {
    Card(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 6.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHigh),
        shape = RoundedCornerShape(16.dp),
    ) {
        Column(Modifier.padding(14.dp)) {
            if (title != null) {
                Text(title, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary)
                Spacer(Modifier.height(10.dp))
            }
            content()
        }
    }
}

/** 1 / X / 2 olasılıklarını tek çubukta gösterir. */
@Composable
fun ProbBar(pHome: Double, pDraw: Double, pAway: Double, showLabels: Boolean = true) {
    Column {
        Row(Modifier.fillMaxWidth().height(8.dp).clip(RoundedCornerShape(4.dp))) {
            Box(Modifier.weight(pHome.toFloat().coerceAtLeast(0.01f)).height(8.dp).background(HomeColor))
            Box(Modifier.weight(pDraw.toFloat().coerceAtLeast(0.01f)).height(8.dp).background(DrawColor))
            Box(Modifier.weight(pAway.toFloat().coerceAtLeast(0.01f)).height(8.dp).background(AwayColor))
        }
        if (showLabels) {
            Spacer(Modifier.height(4.dp))
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Text("1  ${pct(pHome)}", color = HomeColor, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                Text("X  ${pct(pDraw)}", color = DrawColor, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                Text("2  ${pct(pAway)}", color = AwayColor, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

/** Tek bir olasılık için etiketli yatay çubuk. */
@Composable
fun MarketRow(label: String, p: Double, color: Color = Green) {
    Column(Modifier.padding(vertical = 4.dp)) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(label, fontSize = 14.sp)
            Text(pct(p), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = color)
        }
        Spacer(Modifier.height(4.dp))
        Box(Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp))
            .background(MaterialTheme.colorScheme.outline)) {
            Box(Modifier.fillMaxWidth(p.toFloat().coerceIn(0f, 1f)).height(6.dp).background(color))
        }
    }
}

@Composable
fun FormChips(form: List<String>) {
    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        form.forEach { r ->
            val c = when (r) { "G" -> Green; "M" -> Red; else -> Gray }
            Box(Modifier.size(22.dp).clip(CircleShape).background(c), contentAlignment = Alignment.Center) {
                Text(r, color = Color.Black, fontSize = 11.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun ConfidenceBadge(confidence: Int) {
    val (label, color) = when {
        confidence >= 60 -> "Yüksek güven" to Green
        confidence >= 30 -> "Orta güven" to Gold
        else -> "Düşük güven" to Gray
    }
    Text(
        label,
        color = color,
        fontSize = 11.sp,
        fontWeight = FontWeight.SemiBold,
        modifier = Modifier.clip(RoundedCornerShape(6.dp)).background(color.copy(alpha = 0.15f))
            .padding(horizontal = 8.dp, vertical = 3.dp),
    )
}

@Composable
fun CompareRow(left: String, label: String, right: String) {
    Row(Modifier.fillMaxWidth().padding(vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(left, Modifier.width(64.dp), fontWeight = FontWeight.Bold, color = HomeColor)
        Text(label, Modifier.weight(1f), textAlign = TextAlign.Center, fontSize = 13.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(right, Modifier.width(64.dp), fontWeight = FontWeight.Bold, color = AwayColor, textAlign = TextAlign.End)
    }
}

@Composable
fun Disclaimer() {
    Text(
        "Tahminler geçmiş maç verilerine dayalı istatistiksel bir modelle hesaplanır ve kesinlik taşımaz. " +
            "Bahis tavsiyesi değildir.",
        fontSize = 11.sp,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        textAlign = TextAlign.Center,
        modifier = Modifier.fillMaxWidth().padding(16.dp),
    )
}
