package com.eddybalik.mactahmin

import org.json.JSONArray
import org.json.JSONObject

data class AppData(
    val updatedAt: String,
    val leagues: List<League>,
    val matches: List<Match>,
    val accuracy: Accuracy,
) {
    fun league(code: String): League? = leagues.firstOrNull { it.code == code }
}

data class League(
    val code: String,
    val name: String,
    val country: String,
    val flag: String,
    val standings: List<StandingRow>,
)

data class StandingRow(
    val pos: Int, val team: String, val p: Int, val w: Int, val d: Int, val l: Int,
    val gf: Int, val ga: Int, val gd: Int, val pts: Int,
)

data class ScoreProb(val score: String, val p: Double)

data class LastMatch(val date: String, val opp: String, val venue: String, val score: String)

data class TeamStats(
    val form: List<String>,
    val lastMatches: List<LastMatch>,
    val played: Int,
    val goalsForAvg: Double,
    val goalsAgainstAvg: Double,
    val homeGoalsAvg: Double,
    val awayGoalsAvg: Double,
    val cleanSheetPct: Int,
    val over25Pct: Int,
    val bttsPct: Int,
)

data class H2H(val date: String, val home: String, val away: String, val score: String)

data class Match(
    val id: String,
    val league: String,
    val date: String,
    val kickoff: String,
    val home: String,
    val away: String,
    val homePos: Int?,
    val awayPos: Int?,
    val xgHome: Double,
    val xgAway: Double,
    val pick: String,
    val confidence: Int,
    val pHome: Double,
    val pDraw: Double,
    val pAway: Double,
    val over15: Double,
    val over25: Double,
    val over35: Double,
    val btts: Double,
    val topScores: List<ScoreProb>,
    val homeStats: TeamStats,
    val awayStats: TeamStats,
    val h2h: List<H2H>,
    val analysis: List<String>,
    val newTeam: List<String>,
)

data class RecentResult(
    val league: String, val date: String, val home: String, val away: String,
    val pick: String, val result: String, val hit1x2: Boolean, val hitOU: Boolean,
    val over25: Double, val confidence: Int,
)

data class Accuracy(
    val total: Int,
    val pct1x2: Int?,
    val pctOU: Int?,
    val pctBTTS: Int?,
    val last30N: Int,
    val last30Pct: Int?,
    val highConfN: Int,
    val highConfPct: Int?,
    val byLeague: Map<String, Pair<Int, Int?>>,
    val recent: List<RecentResult>,
)

// ---- JSON okuma ----

private fun JSONObject.intOrNull(k: String): Int? = if (isNull(k) || !has(k)) null else optInt(k)
private inline fun <T> JSONArray?.map(f: (JSONObject) -> T): List<T> =
    if (this == null) emptyList() else (0 until length()).map { f(getJSONObject(it)) }
private fun JSONArray?.strings(): List<String> =
    if (this == null) emptyList() else (0 until length()).map { getString(it) }

fun parseAppData(text: String): AppData {
    val o = JSONObject(text)
    val leaguesObj = o.getJSONObject("leagues")
    val leagues = leaguesObj.keys().asSequence().map { code ->
        val l = leaguesObj.getJSONObject(code)
        League(
            code = code,
            name = l.getString("name"),
            country = l.optString("country"),
            flag = l.optString("flag"),
            standings = l.optJSONArray("standings").map {
                StandingRow(
                    it.getInt("pos"), it.getString("team"), it.getInt("p"), it.getInt("w"),
                    it.getInt("d"), it.getInt("l"), it.getInt("gf"), it.getInt("ga"),
                    it.getInt("gd"), it.getInt("pts"),
                )
            },
        )
    }.toList()
    val matches = o.getJSONArray("matches").map { parseMatch(it) }
    return AppData(o.optString("updatedAt"), leagues, matches, parseAccuracy(o.getJSONObject("accuracy")))
}

private fun parseStats(s: JSONObject) = TeamStats(
    form = s.optJSONArray("form").strings(),
    lastMatches = s.optJSONArray("lastMatches").map {
        LastMatch(it.getString("date"), it.getString("opp"), it.getString("venue"), it.getString("score"))
    },
    played = s.optInt("played"),
    goalsForAvg = s.optDouble("goalsForAvg", 0.0),
    goalsAgainstAvg = s.optDouble("goalsAgainstAvg", 0.0),
    homeGoalsAvg = s.optDouble("homeGoalsAvg", 0.0),
    awayGoalsAvg = s.optDouble("awayGoalsAvg", 0.0),
    cleanSheetPct = s.optInt("cleanSheetPct"),
    over25Pct = s.optInt("over25Pct"),
    bttsPct = s.optInt("bttsPct"),
)

private fun parseMatch(m: JSONObject) = Match(
    id = m.getString("id"),
    league = m.getString("league"),
    date = m.getString("date"),
    kickoff = m.getString("kickoff"),
    home = m.getString("home"),
    away = m.getString("away"),
    homePos = m.intOrNull("homePos"),
    awayPos = m.intOrNull("awayPos"),
    xgHome = m.optDouble("xgHome", 0.0),
    xgAway = m.optDouble("xgAway", 0.0),
    pick = m.getString("pick"),
    confidence = m.optInt("confidence"),
    pHome = m.getDouble("pHome"),
    pDraw = m.getDouble("pDraw"),
    pAway = m.getDouble("pAway"),
    over15 = m.optDouble("over15", 0.0),
    over25 = m.optDouble("over25", 0.0),
    over35 = m.optDouble("over35", 0.0),
    btts = m.optDouble("btts", 0.0),
    topScores = m.optJSONArray("topScores").map { ScoreProb(it.getString("score"), it.getDouble("p")) },
    homeStats = parseStats(m.getJSONObject("homeStats")),
    awayStats = parseStats(m.getJSONObject("awayStats")),
    h2h = m.optJSONArray("h2h").map {
        H2H(it.getString("date"), it.getString("home"), it.getString("away"), it.getString("score"))
    },
    analysis = m.optJSONArray("analysis").strings(),
    newTeam = m.optJSONArray("newTeam").strings(),
)

private fun parseAccuracy(a: JSONObject): Accuracy {
    val bl = a.optJSONObject("byLeague")
    val byLeague = bl?.keys()?.asSequence()?.associate { k ->
        val x = bl.getJSONObject(k)
        k to (x.optInt("n") to x.intOrNull("pct1x2"))
    } ?: emptyMap()
    val last30 = a.optJSONObject("last30") ?: JSONObject()
    val hi = a.optJSONObject("highConfidence") ?: JSONObject()
    return Accuracy(
        total = a.optInt("total"),
        pct1x2 = a.intOrNull("pct1x2"),
        pctOU = a.intOrNull("pctOU"),
        pctBTTS = a.intOrNull("pctBTTS"),
        last30N = last30.optInt("n"),
        last30Pct = last30.intOrNull("pct1x2"),
        highConfN = hi.optInt("n"),
        highConfPct = hi.intOrNull("pct1x2"),
        byLeague = byLeague,
        recent = a.optJSONArray("recent").map {
            RecentResult(
                it.getString("league"), it.getString("date"), it.getString("home"), it.getString("away"),
                it.getString("pick"), it.getString("result"), it.optBoolean("hit1x2"), it.optBoolean("hitOU"),
                it.optDouble("over25", 0.0), it.optInt("confidence"),
            )
        },
    )
}
