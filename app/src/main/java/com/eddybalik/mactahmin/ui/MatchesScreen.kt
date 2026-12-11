package com.eddybalik.mactahmin.ui

import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eddybalik.mactahmin.AppData
import com.eddybalik.mactahmin.Match

@Composable
fun MatchesScreen(data: AppData, onOpen: (Match) -> Unit) {
    var filter by rememberSaveable { mutableStateOf("ALL") }
    val matches = data.matches.filter { filter == "ALL" || it.league == filter }
    val grouped = matches.groupBy { it.date }

    Column(Modifier.fillMaxSize()) {
        Row(
            Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 12.dp, vertical = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            FilterChip(selected = filter == "ALL", onClick = { filter = "ALL" }, label = { Text("Tümü") })
            data.leagues.forEach { l ->
                FilterChip(selected = filter == l.code, onClick = { filter = l.code },
                    label = { Text("${l.flag} ${l.name}") })
            }
        }
        if (matches.isEmpty()) {
            Text(
                "Bu lig için yaklaşan maç yok. Lig arasında olabilir; yeni fikstür açıklanınca tahminler burada görünecek.",
                Modifier.padding(24.dp),
                color = MaterialTheme.colorScheme.onSurfaceVariant,
            )
            return@Column
        }
        LazyColumn(contentPadding = PaddingValues(bottom = 16.dp)) {
            grouped.forEach { (date, list) ->
                item(key = "h-$date") {
                    Text(dayLabel(date), Modifier.padding(start = 16.dp, top = 12.dp, bottom = 4.dp),
                        fontWeight = FontWeight.Bold, fontSize = 15.sp)
                }
                items(list, key = { it.id }) { m -> MatchCard(m, data, onOpen) }
            }
        }
    }
}

@Composable
private fun MatchCard(m: Match, data: AppData, onOpen: (Match) -> Unit) {
    val league = data.league(m.league)
    Card(
        modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 5.dp).clickable { onOpen(m) },
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainerHigh),
        shape = RoundedCornerShape(16.dp),
    ) {
        Column(Modifier.padding(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("${league?.flag ?: ""} ${league?.name ?: m.league}", fontSize = 12.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.weight(1f))
                Text(kickoffTime(m.kickoff), fontSize = 13.sp, fontWeight = FontWeight.Bold)
            }
            Spacer(Modifier.height(8.dp))
            TeamLine(m.home, m.homePos, m.xgHome)
            TeamLine(m.away, m.awayPos, m.xgAway)
            Spacer(Modifier.height(10.dp))
            ProbBar(m.pHome, m.pDraw, m.pAway)
            Spacer(Modifier.height(10.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Tahmin: ", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Text(pickLabel(m.pick, m.home, m.away), fontSize = 13.sp, fontWeight = FontWeight.Bold,
                    maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f))
                ConfidenceBadge(m.confidence)
            }
            Spacer(Modifier.height(4.dp))
            Text("2.5 Üst ${pct(m.over25)} · KG Var ${pct(m.btts)} · Skor ${m.topScores.firstOrNull()?.score ?: "-"}",
                fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}

@Composable
private fun TeamLine(name: String, pos: Int?, xg: Double) {
    Row(Modifier.fillMaxWidth().padding(vertical = 2.dp), verticalAlignment = Alignment.CenterVertically) {
        Text(pos?.let { "$it." } ?: "", Modifier.width(28.dp), fontSize = 12.sp,
            color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(name, Modifier.weight(1f), fontSize = 16.sp, fontWeight = FontWeight.SemiBold,
            maxLines = 1, overflow = TextOverflow.Ellipsis)
        Text("xG %.2f".format(TR, xg), fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
}
