# English

**A YouTube Downloader.**

Pifo YouTube Downloader is a powerful, locally hosted desktop application designed to download videos from YouTube in high quality. It is secure, private, and does not open any external ports.

## Features
* **Private & Secure:** Runs completely offline (except for fetching YouTube data). No ports opened.
* **High Performance:** Uses `yt-dlp` and `aria2c` for maximum download speed.
* **Original Filenames:** Saves files with their original YouTube titles.
* **Format Selection:** Supports H.264, VP9, AV1 video codecs and MP3, AAC, Opus audio codecs.
* **Persistent Settings:** Remembers your preferred folder, quality, and codec settings.

## Installation & Build

To build this project into an EXE file, follow these steps:

### 1. Prerequisites
* Node.js (LTS Version)
* A `bin` folder in the project root containing:
    * `yt-dlp.exe` ```https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe```
    * `ffmpeg.exe` ```https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip```
    * `aria2c.exe` ```https://github.com/aria2/aria2/releases/download/release-1.37.0/aria2-1.37.0-win-64bit-build1.zip```

### 2. Install Dependencies
```bash
npm install


# Türkçe

**Bir YouTube İndiricisi.**

Pifo YouTube Downloader, YouTube'dan yüksek kalitede video indirmek için tasarlanmış, yerel olarak barındırılan güçlü bir masaüstü uygulamasıdır. Güvenli ve gizlidir ve herhangi bir harici bağlantı noktası açmaz.

## Özellikler
* **Özel ve Güvenli:** Tamamen çevrimdışı çalışır (YouTube verilerini almayı hariç). Açık bağlantı noktası yoktur.
* **Yüksek Performans:** Maksimum indirme hızı için `yt-dlp` ve `aria2c` kullanır.
* **Orijinal Dosya Adları:** Dosyaları orijinal YouTube başlıklarıyla kaydeder.
* **Format Seçimi:** H.264, VP9, AV1 video kodeklerini ve MP3, AAC, Opus ses kodeklerini destekler.
* **Kalıcı Ayarlar:** Tercih ettiğiniz klasör, kalite ve kodek ayarlarını hatırlar.

## Kurulum ve Derleme

Bu projeyi bir EXE dosyasına derlemek için şu adımları izleyin:

### 1. Ön Koşullar
* Node.js (LTS Sürümü)
* Proje kökünde aşağıdakileri içeren bir `bin` klasörü:
    * `yt-dlp.exe` ```https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe```
    * `ffmpeg.exe` ```https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip```
    * `aria2c.exe` ```https://github.com/aria2/aria2/releases/download/release-1.37.0/aria2-1.37.0-win-64bit-build1.zip```

### 2. Bağımlılıkları Yükleyin
```bash
npm install