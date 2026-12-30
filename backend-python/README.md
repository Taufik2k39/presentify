# Backend AI Presentify

## Persiapan Windows

Gunakan interpreter CPython yang didukung dan memiliki wheel untuk seluruh
dependensi AI. Setup berikut telah diverifikasi pada CPython 3.14:

```bat
cd backend-python
py -3.14 -m venv .venv
.venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
copy .env.example .env
```

## Bobot model

Letakkan bobot pada folder yang sesuai:

```text
models/yolov26n/best.pt
models/yolov26s/best.pt
models/yolov26m/best.pt
models/yolov26l/best.pt
models/light_yolo26/best.pt
```

Registry juga mendukung `best.onnx` dan direktori
`best_openvino_model` di tiap folder. Jika hasil evaluasi training tersedia,
simpan sebagai `metrics.json` dengan kunci `accuracy`, `precision`, `recall`,
`f1_score`, dan `map05`.

## Training

Dataset harus menggunakan format YOLO dan memiliki bagian `train`, `val`,
serta `names: [topi, dasi, badge_logo]`.

```bat
python -m scripts.train_models --data path\to\dataset.yaml --epochs 100 --device cpu
```

Opsi `--model` dapat diulang untuk melatih subset. Hasil terbaik otomatis
disalin ke `models\<varian>\best.pt`.

## Ekspor dan kuantisasi

Ekspor semua varian ke ONNX dan OpenVINO:

```bat
python -m scripts.export_models --data path\to\dataset.yaml
```

Varian standar menggunakan OpenVINO FP16. Light-YOLOv26 menggunakan static
INT8 dengan dataset kalibrasi dari `--data`; persiapkan sedikitnya 300 gambar
representatif agar statistik kalibrasi stabil. Ekspor memakai `nms=False`
agar cabang one-to-one NMS-free dipertahankan. Untuk memeriksa ketersediaan
bobot sebelum mengekspor tanpa gagal:

```bat
python -m scripts.export_models --allow-missing --data path\to\dataset.yaml
```

## Menjalankan

```bat
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Dokumentasi API tersedia di `http://localhost:8000/docs`. Kunci `AI_API_KEY`
bersifat opsional; bila diisi, request ke endpoint deteksi harus mengirim
header `X-API-Key`.
