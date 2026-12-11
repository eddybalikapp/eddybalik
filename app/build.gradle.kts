import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

fun env(name: String, default: String = ""): String =
    System.getenv(name)?.takeIf { it.isNotBlank() } ?: default

// Google'ın resmi TEST reklam kimlikleri. Gerçek kimlikler GitHub Secrets'tan gelir.
val admobAppId = env("ADMOB_APP_ID", "ca-app-pub-3940256099942544~3347511713")
val admobBanner = env("ADMOB_BANNER_ID", "ca-app-pub-3940256099942544/9214589741")
val admobInterstitial = env("ADMOB_INTERSTITIAL_ID", "ca-app-pub-3940256099942544/1033173712")
val dataUrl = env("DATA_URL", "https://raw.githubusercontent.com/eddybalikapp/eddybalik/mac-tahmin/data/app.json")
val versionCodeEnv = env("VERSION_CODE", "1").toInt()

android {
    namespace = "com.eddybalik.mactahmin"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.eddybalik.mactahmin"
        minSdk = 26
        targetSdk = 36
        versionCode = versionCodeEnv
        versionName = "1.0.$versionCodeEnv"
        manifestPlaceholders["admobAppId"] = admobAppId
        buildConfigField("String", "BANNER_ID", "\"$admobBanner\"")
        buildConfigField("String", "INTERSTITIAL_ID", "\"$admobInterstitial\"")
        buildConfigField("String", "DATA_URL", "\"$dataUrl\"")
    }

    val ksFile = env("KEYSTORE_FILE")
    signingConfigs {
        if (ksFile.isNotEmpty()) {
            create("release") {
                storeFile = file(ksFile)
                storePassword = env("KEYSTORE_PASSWORD")
                keyAlias = env("KEY_ALIAS")
                keyPassword = env("KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            if (ksFile.isNotEmpty()) signingConfig = signingConfigs.getByName("release")
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

kotlin {
    compilerOptions { jvmTarget.set(JvmTarget.JVM_17) }
}

dependencies {
    val bom = platform("androidx.compose:compose-bom:2025.06.01")
    implementation(bom)
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.activity:activity-compose:1.10.1")
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.9.1")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.9.1")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.10.2")
    implementation("com.google.android.gms:play-services-ads:24.4.0")
    implementation("com.google.android.ump:user-messaging-platform:3.2.0")
}
