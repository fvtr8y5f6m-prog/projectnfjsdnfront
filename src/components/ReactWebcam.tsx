import React, { useState } from "react";
import { ReactMic } from "react-mic";
import Webcam from "react-webcam";
import useApi from "../hook/useApi";

const FACING_MODE_ENVIRONMENT_ = "environment";

const videoConstraints = {
  facingMode: FACING_MODE_ENVIRONMENT_,
  advanced: [
    { width: { exact: 2560 }, height: { exact: 1440 } }, // QHD
    { width: { exact: 1920 }, height: { exact: 1080 } }, // Full HD
    { width: { exact: 1280 }, height: { exact: 720 } }, // HD
    { width: { exact: 1024 }, height: { exact: 576 } }, // 1024x576
    { width: { exact: 900 }, height: { exact: 506 } }, // 900x506
    { width: { exact: 800 }, height: { exact: 450 } }, // 800x450
    { width: { exact: 640 }, height: { exact: 360 } }, // nHD
    { width: { exact: 320 }, height: { exact: 180 } }, // QVGA
  ],
};

const ReactWebcam = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null); // 👈 추가
  const { api } = useApi();
  console.log("🎬 ReactWebcam 렌더됨");

  const handleStart = () => {
    console.log("▶️ 녹음 시작 클릭");
    setIsRecording(true);
  };

  const handleStop = async (recordedData: any) => {
    console.log("🟢 handleStop 진입:", recordedData);

    setIsRecording(false);

    const blob: Blob = recordedData.blob;
    setAudioBlob(blob); // 👈 다운로드용으로 저장

    const url = URL.createObjectURL(blob);
    setAudioUrl(url); // 재생용 URL

    const formData = new FormData();
    formData.append("file", blob, "audio.wav");

    for (const [key, value] of formData.entries()) {
      console.log("📦 FormData field:", key, value);
    }

    try {
      const res = await api.post("/api/analyze", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("🟢 서버 응답:", res.data);
    } catch (err) {
      console.error("❌ 업로드 실패:", err);
    }
  };

  // 👇 다운로드 버튼에서 호출할 함수
  const handleDownload = () => {
    if (!audioBlob) return;

    const url = URL.createObjectURL(audioBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "audio.wav"; // 저장될 파일 이름
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url); // 메모리 정리
  };

  return (
    <div>
      {/* 웹캠 영상 */}
      <Webcam
        id="main-webcam"
        style={{ width: "100%", height: "100%", objectFit: "cover" }}
        className="fixed left-0 top-0 z-[-1]"
        audio={false}
        screenshotFormat="image/jpeg"
        videoConstraints={videoConstraints}
      />

      {/* 마이크 녹음 (WAV) */}
      <ReactMic
        record={isRecording}
        mimeType="audio/wav"
        strokeColor="#000000"
        backgroundColor="#f5f5f5"
        onStop={(data) => {
          console.log("🟡 ReactMic onStop 호출됨:", data);
          void handleStop(data);
        }}
      />

      <div style={{ marginTop: 16 }}>
        <button onClick={handleStart} disabled={isRecording}>
          녹음 시작
        </button>
        <button
          onClick={() => {
            console.log("⏹ 녹음 종료 클릭");
            setIsRecording(false);
          }}
          disabled={!isRecording}
        >
          녹음 종료
        </button>

        {/* 👇 다운로드 버튼 */}
        <button
          onClick={handleDownload}
          disabled={!audioBlob}
          style={{ marginLeft: 8 }}
        >
          녹음 파일 다운로드
        </button>
      </div>

      {/* 녹음 결과 재생 */}
      {audioUrl && (
        <div style={{ marginTop: 16 }}>
          <p>녹음된 오디오</p>
          <audio controls src={audioUrl} />
        </div>
      )}
    </div>
  );
};

export default ReactWebcam;
