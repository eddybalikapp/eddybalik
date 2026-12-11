package com.eddybalik.mactahmin.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.eddybalik.mactahmin.AppData
import com.eddybalik.mactahmin.Match
import com.eddybalik.mactahmin.TeamStats

@Composable
fun DetailScreen(m: Match, data: AppData) {
    val league = data.league(m.league)
    LazyColumn(contentPadding = PaddingValues(bottom = 16.dp)) {
        item {
            Column(Modifier.fillMaxWidth().padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("${league?.flag ?: ""} ${league?.name ?: ""} · ${dayLabel(m.date)} ${kickoffTime(m.kickoff)}",
                    fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(Modifier.height(12.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(m.home, Modifier.weight(1f), textAlign = TextAlign.Center, fontSize = 18.sp,
                        fontWeight = FontWeight.Bold, color = HomeColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                    Text("%.1f – %.1f".format(TR, m.xgHome, m.xgAway), Modifier.padding(horizontal = 8.dp),
                        fontSize = 20.sp, fontWeight = FontWeight.Black)
                    Text(m.away, Modifier.weight(1f), textAlign = TextAlign.Center, fontSize = 18.sp,
                        fontWeight = FontWeight.Bold, color = AwayColor, maxLines = 2, overflow = TextOverflow.Ellipsis)
                }
                Text("Beklenen gol (xG)", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                Spacer(Modifier.height(10.dp))
                ConfidenceBadge(m.confidence)
            }
        }
        item {
            SectionCard("Maç Sonucu") {
                ProbBar(m.pHome, m.pDraw, m.pAway)
                Spacer(Modifier.height(10.dp))
                Text("Tahmin: ${pickLabel(m.pick, m.home, m.away)}", fontWeight = FontWeight.Bold)
                Text("Çifte şans: 1X ${pct(m.pHome + m.pDraw)} · 12 ${pct(m.pHome + m.pAway)} · X2 ${pct(m.pDraw + m.pAway)}",
                    fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }
        item {
            SectionCard("Akıllı Analiz") {
                m.analysis.forEach { line ->
                    Row(Modifier.padding(vertical = 3.dp)) {
                        Text("•  ", color = Green, fontWeight = FontWeight.Bold)
                        Text(line, fontSize = 14.sp, lineHeight = 20.sp)
                    }
                }
                if (m.newTeam.isNotEmpty()) {
                    Text("Not: ${m.newTeam.joinToString()} hakkında veri az olduğu için tahmin daha belirsiz.",
                        fontSize = 12.sp, color = Gold, modifier = Modifier.padding(top = 6.dp))
                }
            }
        }
        item {
            SectionCard("Gol Tahminleri") {
                MarketRow("1.5 Üst", m.over15)
                MarketRow("2.5 Üst", m.over25)
                MarketRow("3.5 Üst", m.over35)
                MarketRow("Karşılıklı Gol Var", m.btts, Gold)
            }
        }
        item {
            SectionCard("En Olası Skorlar") {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    m.topScores.forEach { s ->
                        Column(
                            Modifier.clip(RoundedCornerShape(10.dp)).background(MaterialTheme.colorScheme.surfaceVariant)
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Text(s.score, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            Text(pct(s.p), fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                }
            }
        }
        item {
            SectionCard("Takım Karşılaştırması (bu sezon)") {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    FormChips(m.homeStats.form)
                    Text("Son 5", Modifier.weight(1f), textAlign = TextAlign.Center, fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurfaceVariant)
                    FormChips(m.awayStats.form)
                }
                Spacer(Modifier.height(6.dp))
                CompareRow(m.homePos?.let { "$it." } ?: "-", "Sıralama", m.awayPos?.let { "$it." } ?: "-")
                StatsCompare(m.homeStats, m.awayStats)
            }
        }
        if (m.h2h.isNotEmpty()) {
            item {
                SectionCard("Aralarındaki Son Maçlar") {
                    m.h2h.forEachIndexed { i, h ->
                        if (i > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outline)
                        Row(Modifier.fillMaxWidth().padding(vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(shortDate(h.date), Modifier.width(72.dp), fontSize = 12.sp,
                                color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Text("${h.home}  ${h.score}  ${h.away}", fontSize = 13.sp, maxLines = 1,
                                overflow = TextOverflow.Ellipsis)
                        }
                    }
                }
            }
        }
        item {
            SectionCard("Son Maçlar") {
                LastMatches(m.home, m.homeStats)
                Spacer(Modifier.height(10.dp))
                LastMatches(m.away, m.awayStats)
            }
        }
        item { Disclaimer() }
    }
}

@Composable
private fun StatsCompare(h: TeamStats, a: TeamStats) {
    fun d(x: Double) = "%.2f".format(TR, x)
    CompareRow(d(h.goalsForAvg), "Maç başı attığı gol", d(a.goalsForAvg))
    CompareRow(d(h.goalsAgainstAvg), "Maç başı yediği gol", d(a.goalsAgainstAvg))
    CompareRow(d(h.homeGoalsAvg), "İç saha / deplasman golü", d(a.awayGoalsAvg))
    CompareRow("%${h.cleanSheetPct}", "Gol yemediği maç", "%${a.cleanSheetPct}")
    CompareRow("%${h.over25Pct}", "2.5 üst biten maç", "%${a.over25Pct}")
    CompareRow("%${h.bttsPct}", "Karşılıklı gol olan maç", "%${a.bttsPct}")
}

@Composable
private fun LastMatches(team: String, s: TeamStats) {
    Text(team, fontWeight = FontWeight.Bold, fontSize = 14.sp)
    s.lastMatches.forEach { lm ->
        Row(Modifier.fillMaxWidth().padding(vertical = 3.dp)) {
            Text(shortDate(lm.date), Modifier.width(72.dp), fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(if (lm.venue == "E") "İç saha" else "Deplasman", Modifier.width(72.dp), fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(lm.opp, Modifier.weight(1f), fontSize = 13.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(lm.score, fontSize = 13.sp, fontWeight = FontWeight.Bold)
        }
    }
}
