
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
    "Audio selected. Detection backend is not connected yet.";
});

analyseBtn.addEventListener("click", () => {
  analysisMessage.textContent =
    "Detection is not available yet. We will connect the trained AI model in a later stage.";
});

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
    recordStatus.textContent =
      "Microphone permission denied or unavailable.";
  }
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .catch(error => console.log("Service worker:", error));
  });
}
