import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

interface VisionWorkerProps {
  onHandFactorChange: (factor: number, detected: boolean) => void;
}

const VisionWorker: React.FC<VisionWorkerProps> = ({ onHandFactorChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const [loading, setLoading] = useState(true);
  const requestRef = useRef<number>(0);

  useEffect(() => {
    const init = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 2
        });

        // Start Camera
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: 640,
              height: 480,
              facingMode: "user"
            }
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = () => {
              videoRef.current?.play();
              setLoading(false);
              predictWebcam();
            };
          }
        }
      } catch (err) {
        console.error("Error initializing vision:", err);
      }
    };

    init();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
      cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const predictWebcam = () => {
    if (!handLandmarkerRef.current || !videoRef.current) return;

    const startTimeMs = performance.now();
    if (lastVideoTimeRef.current !== videoRef.current.currentTime) {
      lastVideoTimeRef.current = videoRef.current.currentTime;
      const detections = handLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

      if (detections.landmarks && detections.landmarks.length > 0) {
        // Logic: Calculate distance between thumb tip (4) and index tip (8)
        // Normalized by wrist (0) to index_mcp (5) distance for scale invariance, 
        // or just use raw relative coordinates if simplified.
        
        // Let's take the first hand found.
        const hand = detections.landmarks[0];
        const thumbTip = hand[4];
        const indexTip = hand[8];
        const pinkyTip = hand[20];
        const wrist = hand[0];

        // Euclidean distance between thumb and index
        const pinchDist = Math.sqrt(
          Math.pow(thumbTip.x - indexTip.x, 2) + 
          Math.pow(thumbTip.y - indexTip.y, 2)
        );

        // Reference distance (wrist to middle finger mcp) to normalize scale
        const refDist = Math.sqrt(
            Math.pow(wrist.x - hand[9].x, 2) +
            Math.pow(wrist.y - hand[9].y, 2)
        );

        // Normalize
        const openness = Math.min(Math.max((pinchDist / refDist) * 1.5, 0), 2);
        
        // Calculate "Spread" (Palm open vs Fist)
        // Distance between thumb tip and pinky tip is a good proxy for total hand spread
        const spreadDist = Math.sqrt(
            Math.pow(thumbTip.x - pinkyTip.x, 2) +
            Math.pow(thumbTip.y - pinkyTip.y, 2)
        );
        const spreadFactor = Math.min(Math.max((spreadDist / refDist), 0), 2.5);

        // Combined factor: map 0 (closed) to 1+ (wide open)
        // Thresholds tuned experimentally
        onHandFactorChange(spreadFactor, true);
      } else {
        onHandFactorChange(0, false);
      }
    }
    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="absolute top-4 right-4 z-50 pointer-events-none opacity-80">
      <video
        ref={videoRef}
        className="w-32 h-24 bg-gray-900 rounded-lg transform scale-x-[-1] border border-gray-700 object-cover"
        playsInline
        muted
      />
      {loading && <div className="text-white text-xs mt-1 text-center">Start Camera...</div>}
    </div>
  );
};

export default VisionWorker;
