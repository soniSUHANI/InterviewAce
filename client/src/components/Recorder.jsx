import React, { useRef, useState } from "react";
import API from "../services/api";

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

function Recorder({ questionId }) {

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const recognitionRef = useRef(null);

  const transcriptRef = useRef("");     // Final transcript for backend
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState(""); // UI transcript

  // 🎤 START RECORDING
  const startRecording = async () => {
    try {

      chunksRef.current = [];
      transcriptRef.current = "";
      setTranscript("");

      // 🎤 AUDIO RECORD
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = uploadRecording;
      mediaRecorder.start();

      // 🧠 SPEECH RECOGNITION
      if (SpeechRecognition) {

        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onresult = (event) => {
          let interimTranscript = "";
          let finalTranscriptChunk = "";

          for (let i = event.resultIndex; i < event.results.length; i++) {

            const text = event.results[i][0].transcript;

            if (event.results[i].isFinal) {
              finalTranscriptChunk += text;
            } else {
              interimTranscript += text;
            }
          }

          // ⭐ APPEND FINAL TRANSCRIPT
          if (finalTranscriptChunk.trim() !== "") {
            transcriptRef.current =
              transcriptRef.current + " " + finalTranscriptChunk;
          }

          // ⭐ UI SHOW = Final + Interim
          setTranscript(
            (transcriptRef.current + " " + interimTranscript).trim()
          );
        };

        recognition.start();
        recognitionRef.current = recognition;
      }

      setRecording(true);

    } catch (err) {
      console.log(err);
      alert("Microphone permission required");
    }
  };

  // ⏹ STOP RECORDING
  const stopRecording = () => {

    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();

      mediaRecorderRef.current.stream
        .getTracks()
        .forEach(track => track.stop());
    }

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setRecording(false);
  };

  // 📤 UPLOAD
  const uploadRecording = async () => {
    try {

      if (!chunksRef.current.length) {
        alert("No recording found");
        return;
      }

      const blob = new Blob(chunksRef.current, { type: "audio/webm" });

      const file = new File(
        [blob],
        `recording-${Date.now()}.webm`,
        { type: "audio/webm" }
      );

      const formData = new FormData();
      formData.append("file", file);
      formData.append("questionId", questionId);

      // ⭐ SEND FULL FINAL TRANSCRIPT
      formData.append("transcript", transcriptRef.current.trim());

      const token = localStorage.getItem("token");

      await API.post("/responses/upload", formData, {
        headers: {
          Authorization: `${token}`
        }
      });

      alert("Uploaded Successfully");

      chunksRef.current = [];
      transcriptRef.current = "";
      setTranscript("");

    } catch (err) {
      console.log("Upload Error:", err.response?.data || err);
      alert("Upload failed");
    }
  };

  return (
    <div style={{ marginTop: "15px" }}>

      {!recording ? (
        <button
          onClick={startRecording}
          style={{
            padding: "10px 20px",
            background: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          🎤 Start Recording
        </button>
      ) : (
        <button
          onClick={stopRecording}
          style={{
            padding: "10px 20px",
            background: "#f44336",
            color: "white",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer"
          }}
        >
          ⏹ Stop & Upload
        </button>
      )}

      {/* ⭐ LIVE TRANSCRIPT */}
      {transcript && (
        <div style={{
          marginTop: "10px",
          padding: "10px",
          background: "#f5f5f5",
          borderRadius: "8px",
          fontSize: "14px"
        }}>
          <b>Live Transcript:</b>
          <p>{transcript}</p>
        </div>
      )}

    </div>
  );
}

export default Recorder;

