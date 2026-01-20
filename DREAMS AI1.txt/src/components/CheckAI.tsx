import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Camera, ImageIcon, Info, Loader2, X, AlertCircle } from 'lucide-react';
import { TypeAnimation } from 'react-type-animation';
import { analyzeFoodImage } from '../services/calorieService';

export const CheckAI: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (!file.type.startsWith('image/')) {
        setError('Please upload an image file');
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        setError('The image size exceeds 4MB. Please upload a smaller image.');
        return;
      }
      setImage(file);
      setError(null);
      setResult(null);
      const fileReader = new FileReader();
      fileReader.onload = () => {
        setPreviewUrl(fileReader.result as string);
      };
      fileReader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1,
    maxSize: 4 * 1024 * 1024,
  });

  const handleAnalyze = async () => {
    if (!image || !previewUrl) {
      setError('Please upload an image first');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const analysisResult = await analyzeFoodImage(previewUrl);
      setResult(analysisResult);
    } catch (err: any) {
      console.error('Error analyzing image:', err);
      setError(err?.message || 'Error analyzing the image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearImage = () => {
    setImage(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="pt-24 pb-12 px-4 md:px-8 lg:px-12">
      <div className="bg-brand-dark rounded-xl border border-brand-light/30 shadow-xl overflow-hidden">
        <div className="flex px-6 py-4 bg-brand-dark border-b border-brand-light/30 justify-center shadow-md">
          <h2 className="text-2xl font-bold text-brand-light text-center flex items-center gap-2">
            <Camera className="w-6 h-6 text-brand-light" />
            Food Calories Analyzer
          </h2>
        </div>

        <div className="flex-1 p-8 overflow-y-auto bg-brand-dark">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center">
              <p className="text-brand-light/80">
                Upload a photo of your food and our AI system will analyze the image to estimate how many calories it contains.
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 p-4 rounded-lg border border-red-500/30 flex items-center gap-3 text-red-300">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {!previewUrl ? (
              <div
                {...getRootProps()}
                className={`p-12 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                  isDragActive ? 'border-brand-light bg-brand-light/10' : 'border-brand-light/50 hover:border-brand-light hover:bg-brand-light/5'
                }`}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-4 text-center">
                  <div className="p-4 bg-brand-light/10 rounded-full">
                    <Camera className="w-12 h-12 text-brand-light" />
                  </div>
                  <div>
                    <p className="text-lg font-medium text-brand-light mb-1">
                      {isDragActive ? "Drop your image here..." : "Drag and drop a food image here, or click to select"}
                    </p>
                    <p className="text-sm text-brand-light/60">
                      Formats: JPG, PNG, WebP (Maximum size: 4MB)
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-brand-dark p-6 rounded-lg border border-brand-light/30 shadow-md">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-brand-light flex items-center gap-2">
                      <ImageIcon className="w-5 h-5 text-brand-light" />
                      Food Image
                    </h3>
                    <button onClick={clearImage} className="text-brand-light/60 hover:text-brand-light p-1 rounded-full transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="flex justify-center p-2 bg-brand-dark rounded-lg border border-brand-light/30">
                    <img src={previewUrl} alt="Food preview" className="max-h-96 rounded object-contain" />
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleAnalyze}
                    disabled={isLoading}
                    className="bg-brand-light/90 hover:bg-brand-light text-brand-dark px-8 py-3 rounded-lg flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed border border-brand-light/50 shadow-lg"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <span>Analyze Calories</span>
                    )}
                  </button>
                </div>

                {result && (
                  <div className="bg-brand-light/10 p-6 rounded-lg border border-brand-light/30 shadow-md">
                    <h3 className="text-lg font-bold text-brand-light mb-4 flex items-center gap-2">
                      <span className="text-brand-light">🔍</span> Analysis Results:
                    </h3>
                    <div>
                      <TypeAnimation
                        sequence={[result]}
                        speed={50}
                        cursor={false}
                        style={{ whiteSpace: 'pre-wrap', display: 'block' }}
                        className="leading-relaxed text-brand-light/95"
                        wrapper="div"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="bg-brand-dark p-6 rounded-lg border border-brand-light/20 shadow-lg mt-8">
              <div className="flex items-start gap-4">
                <Info className="w-5 h-5 text-brand-light flex-shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-bold text-brand-light mb-3">How it works:</h3>
                  <ul className="space-y-3 text-brand-light/80">
                    <li className="flex items-start gap-3">
                      <div className="w-1 h-1 rounded-full bg-brand-light mt-2.5 flex-shrink-0"></div>
                      <span>Upload a clear photo of your food.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-1 h-1 rounded-full bg-brand-light mt-2.5 flex-shrink-0"></div>
                      <span>The AI analyzes the image to identify the food.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="w-1 h-1 rounded-full bg-brand-light mt-2.5 flex-shrink-0"></div>
                      <span>AI estimates portion sizes and provides a calorie count.</span>
                    </li>
                  </ul>
                  <div className="mt-4 text-sm text-brand-light/60 bg-brand-dark/50 p-3 rounded-lg">
                    <p>
                      <strong>Note:</strong> Results are estimates. Consult a professional for precise nutritional information.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};