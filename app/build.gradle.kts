plugins { id("com.android.application") }

fun env(n: String, d: String = "") = System.getenv(n)?.takeIf { it.isNotBlank() } ?: d
val surum = env("VERSION_CODE", "1").toInt()

android {
    namespace = "com.balikciyolu.app"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.balikciyolu.app"
        minSdk = 26
        targetSdk = 36
        versionCode = surum
        versionName = "3.1.$surum"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }
    signingConfigs {
        // Yalnızca deneme sürümü için, gizli değildir. Play sürümü başka ve gizli bir anahtarla imzalanır.
        getByName("debug") {
            storeFile = rootProject.file("test/deneme.keystore")
            storePassword = "android"
            keyAlias = "deneme"
            keyPassword = "android"
        }
    }
    buildTypes {
        // Küçültme kapalı: denenen kod ile yayımlanan kod aynı olsun.
        release { isMinifyEnabled = false }
        debug {
            applicationIdSuffix = ".deneme"
            ndk { abiFilters += listOf("arm64-v8a", "x86_64") }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.22"))
    implementation("androidx.core:core:1.16.0")
    implementation("com.android.billingclient:billing:8.0.0")
    implementation("com.google.mlkit:text-recognition:16.0.1")
    implementation("com.google.mlkit:translate:17.0.3")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
}
