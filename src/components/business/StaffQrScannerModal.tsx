import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Camera,
  CameraOff,
  Keyboard,
  RefreshCw,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  FlipHorizontal,
  Zap,
  ZapOff,
} from 'lucide-react';
import jsQR from 'jsqr';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { parsePassFromUrlOrPayload } from '../../utils/qrPassParser';

export interface StaffQrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (payload: string) => Promise<void> | void;
  currentBusinessName?: string;
}

type ScannerMode = 'camera' | 'manual';
type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'scanning'
  | 'permission-denied'
  | 'unsupported'
  | 'error'
  | 'success';

export const StaffQrScannerModal: React.FC<StaffQrScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
  currentBusinessName,
}) => {
  const [mode, setMode] = useState<ScannerMode>('camera');
  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [isSubmittingManual, setIsSubmittingManual] = useState(false);

  // Camera capabilities
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isLockedRef = useRef(false);
  const lastScanAttemptRef = useRef(0);

  // Stop camera tracks cleanly
  const stopCamera = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        try {
          track.stop();
        } catch {}
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsTorchOn(false);
    setTorchSupported(false);
  }, []);

  // Safe camera startup with browser capability checks
  const startCamera = useCallback(async (desiredFacing: 'environment' | 'user' = facingMode) => {
    stopCamera();
    isLockedRef.current = false;
    setErrorMessage(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraStatus('unsupported');
      setErrorMessage(
        'Camera scanning is not supported by your browser or environment. Please use manual entry.'
      );
      return;
    }

    try {
      setCameraStatus('requesting');

      // Check available video input devices
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        setHasMultipleCameras(videoDevices.length > 1);
      } catch {}

      // Prefer rear camera (environment) on mobile
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: desiredFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch (err: any) {
        // Fallback constraint if overconstrained
        if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw err;
        }
      }

      streamRef.current = stream;

      // Check torch capability
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
        const caps: any = videoTrack.getCapabilities();
        if (caps && 'torch' in caps) {
          setTorchSupported(true);
        }
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setCameraStatus('scanning');
    } catch (err: any) {
      stopCamera();
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setCameraStatus('permission-denied');
        setErrorMessage(
          'Camera access was denied. Please allow camera permissions in your browser address bar or settings.'
        );
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setCameraStatus('unsupported');
        setErrorMessage('No camera device was detected on your system. Please use manual entry.');
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        setCameraStatus('error');
        setErrorMessage('Camera is currently in use by another app or browser tab. Please close other camera apps and retry.');
      } else {
        setCameraStatus('error');
        setErrorMessage(err.message || 'Unable to start camera.');
      }
    }
  }, [facingMode, stopCamera]);

  // Toggle torch / flashlight
  const toggleTorch = async () => {
    const videoTrack = streamRef.current?.getVideoTracks()[0];
    if (videoTrack && torchSupported) {
      try {
        const next = !isTorchOn;
        await (videoTrack as any).applyConstraints({
          advanced: [{ torch: next }],
        });
        setIsTorchOn(next);
      } catch {}
    }
  };

  // Flip front/rear camera
  const flipCamera = () => {
    const nextFacing = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextFacing);
    startCamera(nextFacing);
  };

  // Continuous frame analysis loop
  useEffect(() => {
    if (!isOpen || mode !== 'camera' || cameraStatus !== 'scanning') {
      return;
    }

    let isSubscribed = true;

    const scanFrame = async () => {
      if (!isSubscribed || isLockedRef.current) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState >= video.HAVE_ENOUGH_DATA) {
        const now = Date.now();
        // Throttle frame processing to every 100ms (~10 FPS) to optimize battery and CPU
        if (now - lastScanAttemptRef.current >= 100) {
          lastScanAttemptRef.current = now;

          const width = video.videoWidth;
          const height = video.videoHeight;

          if (width > 0 && height > 0) {
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });

            if (ctx) {
              ctx.drawImage(video, 0, 0, width, height);

              let decodedText: string | null = null;

              // 1. Try native BarcodeDetector API if available (hardware accelerated)
              if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
                try {
                  const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
                  const barcodes = await detector.detect(canvas);
                  if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
                    decodedText = barcodes[0].rawValue;
                  }
                } catch {
                  // Fall back to jsQR
                }
              }

              // 2. Pure JavaScript jsQR decoder fallback
              if (!decodedText) {
                try {
                  const imageData = ctx.getImageData(0, 0, width, height);
                  const qrResult = jsQR(imageData.data, imageData.width, imageData.height, {
                    inversionAttempts: 'dontInvert',
                  });
                  if (qrResult && qrResult.data) {
                    decodedText = qrResult.data;
                  }
                } catch {}
              }

              // Found valid QR code payload!
              if (decodedText && !isLockedRef.current) {
                isLockedRef.current = true;
                setCameraStatus('success');

                // Gentle haptic feedback on mobile devices
                if (typeof navigator !== 'undefined' && navigator.vibrate) {
                  try {
                    navigator.vibrate(50);
                  } catch {}
                }

                // Stop camera stream immediately
                stopCamera();

                // Trigger scan handler
                try {
                  await onScan(decodedText);
                  handleClose();
                } catch {
                  // If onScan throws, release lock so user can retry
                  isLockedRef.current = false;
                  setCameraStatus('scanning');
                }
                return;
              }
            }
          }
        }
      }

      if (isSubscribed && !isLockedRef.current) {
        animationFrameRef.current = requestAnimationFrame(scanFrame);
      }
    };

    animationFrameRef.current = requestAnimationFrame(scanFrame);

    return () => {
      isSubscribed = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };
  }, [isOpen, mode, cameraStatus, onScan, stopCamera]);

  // Manage camera lifecycle based on modal visibility
  useEffect(() => {
    if (isOpen) {
      if (mode === 'camera') {
        startCamera();
      }
    } else {
      stopCamera();
      setCameraStatus('idle');
      setErrorMessage(null);
      setManualInput('');
      setManualError(null);
    }
  }, [isOpen, mode, startCamera, stopCamera]);

  // Cleanup on unmount or tab switch
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        stopCamera();
      } else if (isOpen && mode === 'camera' && cameraStatus !== 'scanning') {
        startCamera();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopCamera();
    };
  }, [isOpen, mode, cameraStatus, startCamera, stopCamera]);

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  // Manual fallback submission
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanInput = manualInput.trim();
    if (!cleanInput) {
      setManualError('Please enter a Member Pass URL, token, or customer phone number.');
      return;
    }

    try {
      setIsSubmittingManual(true);
      setManualError(null);

      // Validate that input looks like a plausible pass, phone, or UUID
      const parsed = parsePassFromUrlOrPayload(cleanInput);
      const isPhone = /^\+?[0-9\s\-()]{7,20}$/.test(cleanInput);
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(cleanInput);

      if (!parsed.isValidPass && !parsed.passToken && !isPhone && !isUuid) {
        setManualError(
          'Unrecognized pass format. Please enter a valid URL, REP:PASS:... token, or phone number.'
        );
        setIsSubmittingManual(false);
        return;
      }

      await onScan(cleanInput);
      handleClose();
    } catch (err: any) {
      setManualError(err.message || 'Error resolving customer pass.');
    } finally {
      setIsSubmittingManual(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Scan Customer QR Pass"
      maxWidth="480px"
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)' }}>
            {currentBusinessName ? `Active business: ${currentBusinessName}` : 'Authorized Terminal'}
          </div>
          <Button variant="outline" size="sm" onClick={handleClose}>
            Close
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Mode Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Scanner Input Mode"
          style={{
            display: 'flex',
            backgroundColor: 'var(--color-surface-muted)',
            borderRadius: 'var(--radius-md)',
            padding: '3px',
            gap: '4px',
          }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'camera'}
            onClick={() => {
              setMode('camera');
              setManualError(null);
            }}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: mode === 'camera' ? 'var(--color-surface)' : 'transparent',
              color: mode === 'camera' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              fontWeight: mode === 'camera' ? 600 : 500,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: mode === 'camera' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
              minHeight: '38px',
            }}
          >
            <Camera size={16} /> Live Camera
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === 'manual'}
            onClick={() => {
              setMode('manual');
              stopCamera();
            }}
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: mode === 'manual' ? 'var(--color-surface)' : 'transparent',
              color: mode === 'manual' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              fontWeight: mode === 'manual' ? 600 : 500,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: mode === 'manual' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.15s ease',
              minHeight: '38px',
            }}
          >
            <Keyboard size={16} /> Manual Entry
          </button>
        </div>

        {/* 1. Camera Scanning View */}
        {mode === 'camera' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="qr-scanner-container" aria-label="Camera Live Viewfinder">
              {/* Hidden Canvas for Frame Processing */}
              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {/* Video Element */}
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="qr-scanner-video"
                style={{
                  display: cameraStatus === 'scanning' || cameraStatus === 'success' ? 'block' : 'none',
                }}
              />

              {/* Viewfinder Target Frame & Corners (when active scanning) */}
              {(cameraStatus === 'scanning' || cameraStatus === 'success') && (
                <div className="qr-scanner-viewfinder">
                  <div className="qr-scanner-corner qr-scanner-corner-tl" />
                  <div className="qr-scanner-corner qr-scanner-corner-tr" />
                  <div className="qr-scanner-corner qr-scanner-corner-bl" />
                  <div className="qr-scanner-corner qr-scanner-corner-br" />
                  {cameraStatus === 'scanning' && <div className="qr-scanner-laser" />}
                </div>
              )}

              {/* Floating Camera Controls (Torch & Camera Flip) */}
              {(cameraStatus === 'scanning' || cameraStatus === 'success') && (
                <div className="qr-scanner-overlay-controls">
                  {torchSupported && (
                    <button
                      type="button"
                      className="qr-scanner-icon-btn"
                      onClick={toggleTorch}
                      aria-label={isTorchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
                      title={isTorchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
                    >
                      {isTorchOn ? <Zap size={18} color="#FBBF24" /> : <ZapOff size={18} />}
                    </button>
                  )}
                  {hasMultipleCameras && (
                    <button
                      type="button"
                      className="qr-scanner-icon-btn"
                      onClick={flipCamera}
                      aria-label="Switch camera"
                      title="Switch camera"
                    >
                      <FlipHorizontal size={18} />
                    </button>
                  )}
                </div>
              )}

              {/* State: Requesting Camera */}
              {cameraStatus === 'requesting' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                    color: '#F8FAFC',
                    textAlign: 'center',
                    padding: '20px',
                  }}
                >
                  <RefreshCw size={28} className="animate-spin" color="var(--color-primary)" />
                  <div style={{ fontSize: '14px', fontWeight: 600 }}>Accessing Camera...</div>
                  <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                    Please grant browser permission to scan Member Pass QR codes
                  </div>
                </div>
              )}

              {/* State: Permission Denied */}
              {cameraStatus === 'permission-denied' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px',
                    color: '#F8FAFC',
                    textAlign: 'center',
                    padding: '24px 20px',
                  }}
                >
                  <AlertTriangle size={36} color="var(--color-danger)" />
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#FCA5A5' }}>
                    Camera Permission Denied
                  </div>
                  <div style={{ fontSize: '12px', color: '#94A3B8', maxWidth: '300px', lineHeight: 1.4 }}>
                    {errorMessage || 'Camera access was blocked. Check browser permissions or use manual entry below.'}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <Button variant="outline" size="sm" onClick={() => startCamera()}>
                      <RefreshCw size={14} /> Retry Camera
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => setMode('manual')}>
                      Use Manual Entry
                    </Button>
                  </div>
                </div>
              )}

              {/* State: Unsupported or No Camera Device */}
              {cameraStatus === 'unsupported' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px',
                    color: '#F8FAFC',
                    textAlign: 'center',
                    padding: '24px 20px',
                  }}
                >
                  <CameraOff size={36} color="#94A3B8" />
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#E2E8F0' }}>
                    No Camera Detected
                  </div>
                  <div style={{ fontSize: '12px', color: '#94A3B8', maxWidth: '300px', lineHeight: 1.4 }}>
                    {errorMessage || 'No camera hardware found on this device.'}
                  </div>
                  <Button variant="primary" size="sm" onClick={() => setMode('manual')} style={{ marginTop: '6px' }}>
                    Switch to Manual Entry
                  </Button>
                </div>
              )}

              {/* State: Generic Scanning Error */}
              {cameraStatus === 'error' && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '10px',
                    color: '#F8FAFC',
                    textAlign: 'center',
                    padding: '24px 20px',
                  }}
                >
                  <AlertCircle size={36} color="var(--color-danger)" />
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#FCA5A5' }}>
                    Camera Unavailable
                  </div>
                  <div style={{ fontSize: '12px', color: '#94A3B8', maxWidth: '300px', lineHeight: 1.4 }}>
                    {errorMessage || 'Error accessing video stream.'}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                    <Button variant="outline" size="sm" onClick={() => startCamera()}>
                      <RefreshCw size={14} /> Retry
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => setMode('manual')}>
                      Manual Entry
                    </Button>
                  </div>
                </div>
              )}

              {/* State: Success Detected */}
              {cameraStatus === 'success' && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.85)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    color: '#FFFFFF',
                  }}
                >
                  <CheckCircle2 size={44} color="var(--color-success)" />
                  <div style={{ fontSize: '16px', fontWeight: 700 }}>Pass Detected!</div>
                  <div style={{ fontSize: '12px', color: '#94A3B8' }}>Resolving customer loyalty status...</div>
                </div>
              )}
            </div>

            {/* Instruction Footer & Quick Manual Fallback Link */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                Point your camera at the customer&apos;s Member Identification Pass QR code.
              </div>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setMode('manual');
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-primary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '4px',
                  textDecoration: 'underline',
                }}
              >
                Having camera issues? Type or paste token manually
              </button>
            </div>
          </div>
        )}

        {/* 2. Manual Fallback Input View */}
        {mode === 'manual' && (
          <form onSubmit={handleManualSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Card style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Input
                label="Member Pass URL or Token"
                placeholder="REP:PASS:... or full pass URL or phone"
                value={manualInput}
                onChange={e => {
                  setManualInput(e.target.value);
                  setManualError(null);
                }}
                autoFocus
              />

              <div style={{ fontSize: '12px', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>
                <strong>Supported formats:</strong>
                <ul style={{ margin: '4px 0 0 16px', padding: 0 }}>
                  <li>Full Pass URL (e.g. <code>https://...#terminal?pass=REP:PASS:...</code>)</li>
                  <li>Token: <code>REP:PASS:&lt;businessId&gt;:&lt;customerId&gt;</code></li>
                  <li>Customer phone number (e.g. <code>+917861033061</code>)</li>
                </ul>
              </div>

              {manualError && (
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--color-danger-subtle)',
                    border: '1px solid var(--color-danger-border)',
                    color: 'var(--color-danger-text)',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <AlertCircle size={15} />
                  <span>{manualError}</span>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                disabled={isSubmittingManual || !manualInput.trim()}
                style={{ width: '100%', minHeight: '44px', justifyContent: 'center', fontWeight: 600 }}
              >
                {isSubmittingManual ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" /> Resolving Pass...
                  </>
                ) : (
                  'Resolve Customer Pass'
                )}
              </Button>
            </Card>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setMode('camera');
                setManualError(null);
              }}
              style={{ width: '100%', minHeight: '38px', justifyContent: 'center' }}
            >
              <Camera size={15} /> Back to Live Camera Scanner
            </Button>
          </form>
        )}
      </div>
    </Modal>
  );
};
