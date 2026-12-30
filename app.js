
const API_URL = "https://ai-voiceguard.onrender.com";

const audioFile = document.getElementById("audioFile");
const audioInfo = document.getElementById("audioInfo");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const audioPlayer = document.getElementById("audioPlayer");
const analyseBtn = document.getElementById("analyseBtn");
const analysisMessage = document.getElementById("analysisMessage");

let selectedAudioUrl = null;
let mediaRecorder = null;
let recordedChunks = [];

audioFile.addEventListener("change", () => {
  const file = audioFile.files[0];

  if (!file) return;

  if (!file.type.startsWith("audio/")) {
    analysisMessage.textContent = "Please select a valid audio file.";
    audioFile.value = "";
    return;
  }

  if (file.size > 15 * 1024 * 1024) {
    analysisMessage.textContent = "File is too large. Maximum size is 15 MB.";
    audioFile.value = "";
    return;
  }

  if (selectedAudioUrl) {
    URL.revokeObjectURL(selectedAudioUrl);
  }

  selectedAudioUrl = URL.createObjectURL(file);

  fileName.textContent = file.name;
  fileSize.textContent =
    (file.size / (1024 * 1024)).toFixed(2) + " MB";

  audioPlayer.src = selectedAudioUrl;
  audioInfo.hidden = false;
  analyseBtn.disabled = false;

  analysisMessage.textContent =
    "Audio selected. Ready to upload to VoiceGuard.";
});

// CONNECT TO BACKEND
analyseBtn.addEventListener("click", async () => {
  const file = audioFile.files[0];

  if (!file) {
    analysisMessage.textContent = "Please select an audio file first.";
    return;
  }

  const formData = new FormData();
  formData.append("audio", file);

  analyseBtn.disabled = true;
  analysisMessage.textContent = "Uploading audio to VoiceGuard...";

  try {
    const response = await fetch(`${API_URL}/detect`, {
      method: "POST",
      body: formData
    });

    const result = await response.json();

    console.log("VoiceGuard API response:", result);

    if (response.ok) {
      analysisMessage.textContent =
        result.message || "Audio received by the backend.";
    } else if (
      response.status === 503 &&
      result.status === "model_not_connected"
    ) {
      analysisMessage.textContent =
        "Upload reached the backend successfully! AI detection model is not connected yet.";
    } else {
      analysisMessage.textContent =
        result.message || result.error || "Backend returned an error.";
    }

  } catch (error) {
    console.error("VoiceGuard error:", error);

    analysisMessage.textContent =
      "Connection failed. Check your internet and try again.";
  } finally {
    analyseBtn.disabled = false;
  }
});

// MICROPHONE RECORDING
const recordBtn = document.getElementById("recordBtn");
const recordStatus = document.getElementById("recordStatus");
const recordedPlayer = document.getElementById("recordedPlayer");

recordBtn.addEventListener("click", async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    recordStatus.textContent =
      "Microphone recording requires a secure HTTPS connection.";
    return;
  }

  if (mediaRecorder && mediaRecorder.state === "recording") {
    mediaRecorder.stop();
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true
    });

    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const recording = new Blob(recordedChunks, {
        type: mediaRecorder.mimeType || "audio/webm"
      });

      recordedPlayer.src = URL.createObjectURL(recording);
      recordedPlayer.hidden = false;
      recordStatus.textContent = "Recording ready";

      stream.getTracks().forEach(track => track.stop());
      recordBtn.textContent = "Record again";
    };

    mediaRecorder.start();
    recordStatus.textContent = "Recording...";
    recordBtn.textContent = "Stop recording";

  } catch (error) {
    console.error(error);
    recordStatus.textContent =
      "Microphone permission denied or unavailable.";
  }
});

// SERVICE WORKER
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("Service worker:", error));
  });
}
