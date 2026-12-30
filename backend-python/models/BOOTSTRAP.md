# Status artefak model

Artefak saat ini dibuat dari dataset contoh berisi 5 gambar milik pengguna:

- training: 4 gambar;
- validation/kalibrasi INT8: 1 gambar;
- training: 1 epoch pada ukuran 320;
- ekspor: ONNX dan OpenVINO pada ukuran 640.

File ini membuktikan bahwa pipeline training, export, dan kuantisasi berjalan
end-to-end. Artefak **bukan model final tesis** dan tidak boleh dipakai untuk
klaim akurasi, precision, recall, mAP, generalisasi, atau perbandingan performa.

OpenVINO merekomendasikan lebih dari 300 gambar representatif untuk kalibrasi
INT8. Training final perlu mengganti dataset bootstrap dan melatih ulang semua
varian dengan pembagian train/validation/test yang memadai.
