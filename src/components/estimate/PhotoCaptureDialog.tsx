'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Loader2, Camera, RefreshCw, Save, VideoOff } from 'lucide-react';
import Image from 'next/image';

interface PhotoCaptureDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (imageDataUrl: string) => void;
}

export default function PhotoCaptureDialog({ open, onOpenChange, onSave }: PhotoCaptureDialogProps) {
  const { toast } = useToast();
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!open) {
      // Cleanup when dialog is closed
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
      setCapturedImage(null);
      setHasCameraPermission(null);
      return;
    }

    const getCameraPermission = async () => {
      setIsProcessing(true);
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Camera API is not supported in this browser.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      } finally {
        setIsProcessing(false);
      }
    };

    getCameraPermission();
  }, [open, toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      setIsProcessing(true);
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
      }
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };

  const handleSave = () => {
    if (capturedImage) {
      onSave(capturedImage);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Photo</DialogTitle>
          <DialogDescription>Capture an image for this line item.</DialogDescription>
        </DialogHeader>

        <div className="relative aspect-video w-full overflow-hidden rounded-md border bg-muted">
          {isProcessing && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
          )}
          
          {capturedImage ? (
            <Image src={capturedImage} alt="Captured photo" layout="fill" objectFit="contain" />
          ) : (
            <>
              <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
              {hasCameraPermission === false && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-4 text-center">
                    <VideoOff className="h-12 w-12 text-destructive" />
                    <Alert variant="destructive">
                        <AlertTitle>Camera Access Required</AlertTitle>
                        <AlertDescription>
                            Please allow camera access in your browser settings to use this feature.
                        </AlertDescription>
                    </Alert>
                 </div>
              )}
            </>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />

        <DialogFooter className="gap-2 sm:justify-between">
          <div>
            {capturedImage && (
                <Button variant="outline" onClick={handleRetake} disabled={isProcessing}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Retake Photo
                </Button>
            )}
          </div>
          <div>
            {capturedImage ? (
                <Button onClick={handleSave} disabled={isProcessing}>
                    <Save className="mr-2 h-4 w-4" />
                    Save Photo
                </Button>
            ) : (
                <Button onClick={handleCapture} disabled={isProcessing || !hasCameraPermission}>
                    <Camera className="mr-2 h-4 w-4" />
                    Capture Photo
                </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
