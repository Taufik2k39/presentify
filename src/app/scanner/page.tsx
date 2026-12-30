"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, CheckCircle2, RefreshCw, RotateCcw, ScanLine } from "lucide-react";

type ModelOption = {
  name: string;
  label: string;
  available: boolean;
  metrics: Record<string, number>;
};

type Detection = {
  class_name: string;
  confidence: number;
  box_xyxy: number[];
};

type DetectionResult = {
  model_name: string;
  detections: Detection[];
  detected_attributes: Record<string, boolean>;
  supported_attributes: string[];
  missing_attributes: string[];
  compliance_status: string;
  annotated_image_url: string;
  metrics: Record<string, number>;
};

type AttributeState = Record<"peci" | "hijab" | "topi" | "dasi" | "badge_logo", boolean>;

const emptyAttributes: AttributeState = {
  peci: false,
  hijab: false,
  topi: false,
  dasi: false,
  badge_logo: false,
};

export default function ScannerPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const outputVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [cameraDevices, setCameraDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedCamera, setSelectedCamera] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [models, setModels] = useState<ModelOption[]>([]);
  const [selectedModel, setSelectedModel] = useState("");
  const [studentName, setStudentName] = useState("");
  const [className, setClassName] = useState("");
  const [attributes, setAttributes] = useState(emptyAttributes);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [isOutputReset, setIsOutputReset] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [apiStatus, setApiStatus] = useState("Memeriksa backend AI...");

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (outputVideoRef.current) {
      outputVideoRef.current.srcObject = null;
    }
    setIsCameraOn(false);
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  useEffect(() => {
    const stream = streamRef.current;
    if (!isCameraOn || !stream) {
      return;
    }
    [videoRef.current, outputVideoRef.current].forEach((video) => {
      if (video && video.srcObject !== stream) {
        video.srcObject = stream;
        void video.play().catch(() => undefined);
      }
    });
  }, [isCameraOn]);

  const loadModels = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/ai/models", { cache: "no-store" });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.message || body?.detail || "Backend AI tidak tersedia");
      }
      const available = (body.models as ModelOption[]).filter((model) => model.available);
      setModels(body.models);
      setIsOutputReset(false);
      setSelectedModel((current) =>
        available.some((model) => model.name === current)
          ? current
          : available[0]?.name ?? "",
      );
      setApiStatus(`200 OK - ${available.length} model siap`);
      if (!available.length) {
        setMessage("Backend AI aktif, tetapi bobot model tidak ditemukan.");
      }
    } catch (error) {
      setApiStatus(error instanceof Error ? error.message : "Backend AI tidak terhubung");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadModels(), 0);
    return () => window.clearTimeout(timer);
  }, [loadModels]);

  useEffect(() => {
    if (!selectedModel) {
      return;
    }
    const controller = new AbortController();
    const loadSelectedModel = async () => {
      try {
        const response = await fetch("/api/v1/ai/models/load", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ modelName: selectedModel }),
          signal: controller.signal,
        });
        const body = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(body?.message || body?.detail || "Model gagal dimuat");
        }
        setModels((current) =>
          current.map((model) =>
            model.name === selectedModel ? { ...model, metrics: body.metrics } : model,
          ),
        );
      } catch (error) {
        if (!controller.signal.aborted) {
          setMessage(error instanceof Error ? error.message : "Benchmark model gagal");
        }
      }
    };
    void loadSelectedModel();
    return () => controller.abort();
  }, [selectedModel]);

  const startCamera = async () => {
    setMessage("");
    setResult(null);
    setIsOutputReset(true);
    setAttributes({ ...emptyAttributes });
    setConfirmed(false);
    setIsStartingCamera(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Browser tidak mendukung webcam. Buka aplikasi melalui localhost atau HTTPS.",
        );
      }
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: selectedCamera
          ? {
              deviceId: { exact: selectedCamera },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            }
          : {
              facingMode: "user",
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
        audio: false,
      });
      streamRef.current = stream;
      const track = stream.getVideoTracks()[0];
      track?.addEventListener("ended", () => {
        streamRef.current = null;
        setIsCameraOn(false);
        setMessage("Kamera berhenti atau terputus.");
      }, { once: true });
      setIsCameraOn(true);
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
          await new Promise<void>((resolve) => {
            video.addEventListener("loadeddata", () => resolve(), { once: true });
          });
        }
        await video.play();
      }
      const devices = (await navigator.mediaDevices.enumerateDevices())
        .filter((device) => device.kind === "videoinput");
      setCameraDevices(devices);
      if (!selectedCamera && track) {
        setSelectedCamera(track.getSettings().deviceId ?? devices[0]?.deviceId ?? "");
      }
      setMessage("Kamera aktif dan stream video sedang berjalan.");
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      const explanation =
        name === "NotAllowedError"
          ? "Izin kamera ditolak. Klik ikon kamera di address bar lalu pilih Allow."
          : name === "NotFoundError"
            ? "Perangkat kamera tidak ditemukan di komputer ini."
            : name === "NotReadableError"
              ? "Kamera sedang dipakai aplikasi lain. Tutup Camera/Zoom/Teams lalu coba lagi."
              : name === "OverconstrainedError"
                ? "Perangkat kamera terpilih tidak lagi tersedia. Pilih kamera lain."
                : error instanceof Error
                  ? error.message
                  : "Kamera tidak dapat diakses.";
      setMessage(explanation);
      stopCamera();
    } finally {
      setIsStartingCamera(false);
    }
  };

  const scanFrame = async () => {
    if (!videoRef.current || !selectedModel || !isCameraOn) {
      setMessage("Nyalakan kamera dan pilih model yang tersedia terlebih dahulu.");
      return;
    }
    setIsScanning(true);
    setMessage("");
    try {
      const video = videoRef.current;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Canvas kamera tidak tersedia");
      }
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9),
      );
      if (!blob) {
        throw new Error("Frame kamera tidak dapat dibuat");
      }

      const formData = new FormData();
      formData.append("model_name", selectedModel);
      formData.append("confidence", "0.15");
      formData.append("iou", "0.7");
      formData.append("image", blob, "camera-frame.jpg");
      const response = await fetch("/api/v1/ai/detect", { method: "POST", body: formData });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.message || body?.detail || "Inferensi gagal");
      }

      const detections = Array.isArray(body.detections) ? body.detections as Detection[] : [];
      const detected = attributesFromDetections(detections, body.detected_attributes);
      setResult(normalizeResultMetrics(body));
      setIsOutputReset(false);
      setAttributes(detected);
      setApiStatus("200 OK - Inferensi berhasil");
      setMessage(`Inferensi selesai: ${detections.length} objek terdeteksi.`);
    } catch (error) {
      setApiStatus("500/503 - Inferensi gagal");
      setMessage(error instanceof Error ? error.message : "Inferensi gagal");
    } finally {
      setIsScanning(false);
    }
  };

  const saveAttendance = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!result) {
      setMessage("Lakukan scan inferensi sebelum menyimpan presensi.");
      return;
    }
    setIsSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/v1/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          className,
          status: "HADIR",
          lateMinutes: 0,
          isManuallyChecked: confirmed,
          attributes: {
            hasPeci: attributes.peci,
            hasHijab: attributes.hijab,
            hasTopi: attributes.topi,
            hasDasi: attributes.dasi,
            hasBadgeLogo: attributes.badge_logo,
          },
          metrics: {
            modelName: result.model_name,
            accuracy: result.metrics.accuracy ?? 0,
            precision: result.metrics.precision ?? 0,
            recall: result.metrics.recall ?? 0,
            f1Score: result.metrics.f1_score ?? 0,
            map05: result.metrics.map05 ?? 0,
            fps: result.metrics.fps ?? 0,
            parametersM: result.metrics.parameters_m ?? 0,
            inferenceTimeMs: result.metrics.inference_time_ms ?? 0,
            memoryUsageMb: `${result.metrics.memory_usage_mb ?? 0} MB`,
          },
          detections: result.detections,
          evidencePhotoUrl: result.annotated_image_url,
        }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(body?.message || "Data presensi gagal disimpan");
      }
      setMessage("201 Created - hasil inferensi tersimpan ke PostgreSQL");
      setStudentName("");
      setConfirmed(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal menyimpan ke SQL");
    } finally {
      setIsSaving(false);
    }
  };

  const resetOutputData = () => {
    setResult(null);
    setIsOutputReset(true);
    setAttributes({ ...emptyAttributes });
    setStudentName("");
    setClassName("");
    setConfirmed(false);
    setMessage("Data hasil scan telah direset. Lakukan scan ulang untuk data baru.");
  };

  const selectedOption = models.find((model) => model.name === selectedModel);
  const displayedMetrics =
    (result?.model_name === selectedModel ? result.metrics : undefined) ??
    (isOutputReset ? undefined : selectedOption?.metrics);

  return (
    <div className="min-h-screen p-4 text-slate-900 dark:text-white md:p-8">
      <header className="mb-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Live Scanner Kedisiplinan</h1>
          <p className="text-sm text-slate-500">{apiStatus}</p>
        </div>
        <Button variant="outline" onClick={() => void loadModels()}><RefreshCw className="mr-2 size-4" />Cek API</Button>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <Card className="rounded-3xl">
            <CardHeader className="text-center"><CardTitle>Input: OpenCV (Webcam)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-2xl border bg-slate-900">
                <video ref={videoRef} autoPlay muted playsInline
                  className="h-full w-full -scale-x-100 object-cover" />
                {!isCameraOn && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400">
                    <Camera className="mb-2 size-12 opacity-50" />
                    <span>Kamera nonaktif</span>
                  </div>
                )}
                {isStartingCamera && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70 text-sm text-white">
                    Menghubungkan perangkat kamera...
                  </div>
                )}
                {isCameraOn && (
                  <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                    <span className="size-2 rounded-full bg-red-500 animate-pulse" />
                    LIVE
                  </div>
                )}
              </div>
              {cameraDevices.length > 1 && (
                <Select value={selectedCamera} onValueChange={setSelectedCamera} disabled={isCameraOn}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih perangkat kamera" />
                  </SelectTrigger>
                  <SelectContent>
                    {cameraDevices.map((device, index) => (
                      <SelectItem key={device.deviceId || index} value={device.deviceId}>
                        {device.label || `Kamera ${index + 1}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => void startCamera()} disabled={isCameraOn || isStartingCamera}>
                  {isStartingCamera ? "Menghubungkan..." : "Nyalakan Kamera"}
                </Button>
                <Button variant="destructive" onClick={stopCamera} disabled={!isCameraOn}>Matikan</Button>
              </div>
              <Button className="w-full" onClick={() => void scanFrame()}
                disabled={!isCameraOn || !selectedModel || isScanning}>
                <ScanLine className="mr-2 size-4" />
                {isScanning ? "Memproses YOLO..." : "Scan Atribut Otomatis"}
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader><CardTitle className="text-sm">Status Deteksi Atribut</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              {Object.entries(attributes).map(([name, detected]) => {
                const supported = result
                  ? result.supported_attributes?.includes(name) ?? false
                  : false;
                return (
                <div key={name} className={`rounded-xl border p-3 text-center ${
                  detected ? "bg-emerald-50" : supported ? "bg-red-50" : "bg-slate-100"
                }`}>
                  <p className="text-xs text-slate-500">{formatAttribute(name)}</p>
                  <p className="text-xs font-bold">
                    {detected ? "Terdeteksi" : supported ? "Tidak Ada" : "Belum Didukung"}
                  </p>
                </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Log Output Deteksi</CardTitle></CardHeader>
            <CardContent>
              <div className="h-44 space-y-1 overflow-y-auto rounded-xl bg-slate-950 p-3 font-mono text-xs text-slate-300">
                <p className="text-emerald-400">[API] {apiStatus}</p>
                <p className="text-sky-400">
                  [MODEL] {selectedModel || "-"} | hasil: {result?.detections.length ?? 0} box
                </p>
                {result?.detections.map((item, index) => (
                  <p key={`${item.class_name}-${index}`}>
                    [DETECT] {item.class_name} | conf: {(item.confidence * 100).toFixed(1)}% |
                    box: [{item.box_xyxy.map((value) => value.toFixed(1)).join(", ")}]
                  </p>
                ))}
                {result && !result.detections.length && <p className="text-amber-400">Tidak ada objek terdeteksi.</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 lg:col-span-7">
          <Card className="rounded-3xl">
            <CardHeader className="text-center"><CardTitle>Output: YOLO + ONNX + OpenVINO</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-2xl border bg-slate-950">
                {result ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={result.annotated_image_url} alt="Hasil inferensi YOLO" className="h-full w-full object-contain" />
                ) : isCameraOn ? (
                  <video ref={outputVideoRef} autoPlay muted playsInline
                    className="h-full w-full -scale-x-100 object-cover" />
                ) : (
                  <span className="px-6 text-center text-sm text-slate-400">
                    Nyalakan kamera untuk melihat live preview. Tekan Scan untuk menampilkan hasil YOLO.
                  </span>
                )}
                {isCameraOn && !result && (
                  <div className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                    LIVE PREVIEW
                  </div>
                )}
              </div>
              <Select
                value={selectedModel}
                onValueChange={(model) => {
                  setSelectedModel(model);
                  setResult(null);
                  setIsOutputReset(false);
                  setAttributes({ ...emptyAttributes });
                  setConfirmed(false);
                  setMessage("Model berubah. Lakukan scan ulang sebelum menyimpan.");
                }}
              >
                <SelectTrigger><SelectValue placeholder="Pilih model" /></SelectTrigger>
                <SelectContent>
                  {models.map((model) => (
                    <SelectItem key={model.name} value={model.name} disabled={!model.available}>
                      {model.label}{model.available ? "" : " (bobot tidak tersedia)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card className="rounded-3xl">
            <CardHeader className="text-center"><CardTitle>Unit Hasil Output Data</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={saveAttendance} className="space-y-5">
                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                  <MetricField label="Model" value={isOutputReset ? "-" : selectedModel || "-"} />
                  <MetricField label="Akurasi*" value={formatPercent(displayedMetrics?.accuracy)} />
                  <MetricField label="Presisi" value={formatPercent(displayedMetrics?.precision)} />
                  <MetricField label="Recall" value={formatPercent(displayedMetrics?.recall)} />
                  <MetricField label="F1" value={formatPercent(displayedMetrics?.f1_score)} />
                  <MetricField label="mAP@0.5" value={formatPercent(displayedMetrics?.map05)} />
                  <MetricField label="FPS" value={formatNumber(displayedMetrics?.fps)} />
                  <MetricField label="Parameter (juta)" value={formatNumber(displayedMetrics?.parameters_m, 6)} />
                  <MetricField label="Inferensi (ms)" value={formatNumber(displayedMetrics?.inference_time_ms)} />
                </div>
                <p className="text-xs text-slate-500">
                  *YOLO tidak menghasilkan akurasi klasifikasi umum. Kolom Akurasi memakai
                  F1-score sebagai skor keseimbangan precision dan recall.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input value={studentName} onChange={(event) => setStudentName(event.target.value)}
                    placeholder="Nama siswa" required />
                  <Input value={className} onChange={(event) => setClassName(event.target.value)}
                    placeholder="Kelas (opsional)" />
                </div>
                <div className="rounded-lg border p-3">
                  <p className="mb-3 text-xs font-semibold">Verifikasi atribut manual</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {Object.entries(attributes).map(([name, value]) => (
                      <label key={name} className="flex items-center gap-2 text-xs">
                        <Checkbox checked={value}
                              disabled={Boolean(result && !result.supported_attributes?.includes(name))}
                          onCheckedChange={(checked) => setAttributes((current) => ({
                            ...current,
                            [name]: Boolean(checked),
                          }))} />
                        {formatAttribute(name)}
                      </label>
                    ))}
                  </div>
                  <label className="mt-4 flex items-start gap-2 text-xs">
                    <Checkbox checked={confirmed} onCheckedChange={(checked) => setConfirmed(Boolean(checked))} />
                    Saya telah memeriksa identitas siswa dan hasil deteksi secara langsung.
                  </label>
                </div>
                <Button type="submit" className="w-full" disabled={isSaving || !result || !studentName.trim() || !confirmed}>
                  <CheckCircle2 className="mr-2 size-4" />
                  {isSaving ? "Menyimpan..." : "Konfirmasi dan simpan ke PostgreSQL"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={resetOutputData}
                  disabled={isScanning || isSaving}
                >
                  <RotateCcw className="mr-2 size-4" />
                  Reset Data
                </Button>
                {message && <p className="text-center text-sm font-medium">{message}</p>}
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function formatPercent(value: number | undefined) {
  return `${formatNumber(normalizePercent(value), 3)}%`;
}

function normalizePercent(value: number | undefined) {
  if (value === undefined || !Number.isFinite(value)) {
    return 0;
  }
  return Math.abs(value) <= 1 ? value * 100 : value;
}

function normalizeResultMetrics(result: DetectionResult) {
  const percentageKeys = ["accuracy", "precision", "recall", "f1_score", "map05"] as const;
  const metrics = { ...result.metrics };
  percentageKeys.forEach((key) => {
    metrics[key] = normalizePercent(metrics[key]);
  });
  return { ...result, metrics };
}

function formatNumber(value: number | undefined, digits = 2) {
  return (value ?? 0).toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  });
}

function MetricField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-slate-50 p-3 dark:bg-slate-900">
      <Label className="text-[11px] text-slate-500">{label}</Label>
      <p className="truncate font-semibold">{value}</p>
    </div>
  );
}

function normalizeClassName(value: string) {
  return value.trim().toLowerCase().replaceAll("-", "_").replaceAll(" ", "_");
}

function attributesFromDetections(
  detections: Detection[],
  fallback: Record<string, boolean> = {},
): AttributeState {
  const classes = new Set(detections.map((item) => normalizeClassName(item.class_name)));
  return {
    peci: classes.has("peci") || fallback.peci === true,
    hijab: classes.has("hijab") || fallback.hijab === true,
    topi: classes.has("topi") || fallback.topi === true,
    dasi: classes.has("dasi") || fallback.dasi === true,
    badge_logo:
      classes.has("badge_logo") ||
      classes.has("badgelogo") ||
      fallback.badge_logo === true,
  };
}

function formatAttribute(value: string) {
  return value === "badge_logo" ? "badge logo" : value;
}
