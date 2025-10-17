
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Spinner } from './components/Spinner';
import { generateFusedImage } from './services/geminiService';
import type { ImageFile } from './types';

const App: React.FC = () => {
  const [youngerImage, setYoungerImage] = useState<ImageFile | null>(null);
  const [olderImage, setOlderImage] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (
    file: File,
    setter: React.Dispatch<React.SetStateAction<ImageFile | null>>
  ) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      setter({
        base64: base64String,
        mimeType: file.type,
      });
    };
    reader.onerror = () => {
        setError('Failed to read the image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = useCallback(async () => {
    if (!youngerImage || !olderImage || !prompt) {
      setError('Please upload both images and provide instructions.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateFusedImage(youngerImage, olderImage, prompt);
      if(result) {
        setGeneratedImage(`data:image/png;base64,${result}`);
      } else {
        setError('Failed to generate image. The model did not return an image.');
      }
    } catch (e: any) {
      console.error(e);
      setError(`An error occurred: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  }, [youngerImage, olderImage, prompt]);

  const isButtonDisabled = !youngerImage || !olderImage || !prompt || isLoading;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-slate-800 text-white font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <main className="container mx-auto max-w-5xl w-full">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Photo Fusion AI
          </h1>
          <p className="text-lg text-gray-400 mt-2">
            Merge your past and present into a single masterpiece.
          </p>
        </header>

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-black/20 p-6 sm:p-8 border border-gray-700">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <ImageUploader
              id="younger-self"
              label="Younger Self"
              onFileSelect={(file) => handleFileChange(file, setYoungerImage)}
            />
            <ImageUploader
              id="older-self"
              label="Older Self"
              onFileSelect={(file) => handleFileChange(file, setOlderImage)}
            />
          </div>

          <div className="mb-8">
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
              Creative Instructions
            </label>
            <textarea
              id="prompt"
              rows={3}
              className="w-full bg-gray-900/50 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300"
              placeholder="e.g., My younger and older self standing together in a futuristic city at night..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </div>

          <div className="flex justify-center">
            <button
              onClick={handleGenerate}
              disabled={isButtonDisabled}
              className="w-full sm:w-auto px-12 py-3 font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-full hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-300 shadow-lg disabled:shadow-none"
            >
              {isLoading ? 'Generating...' : 'Fuse Images'}
            </button>
          </div>

          {error && <p className="text-center text-red-400 mt-6">{error}</p>}
        </div>

        {(isLoading || generatedImage) && (
            <div className="mt-10 bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-black/20 p-6 sm:p-8 border border-gray-700">
                <h2 className="text-2xl font-bold text-center mb-6 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">Your Fused Photo</h2>
                <div className="flex justify-center items-center aspect-square bg-gray-900/50 rounded-lg overflow-hidden">
                    {isLoading && <Spinner />}
                    {generatedImage && !isLoading && (
                        <div className="relative group">
                            <img src={generatedImage} alt="Generated" className="object-contain max-h-full max-w-full" />
                            <a 
                                href={generatedImage} 
                                download="photo-fusion.png"
                                className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                            >
                                <span className="text-white text-lg font-semibold bg-gray-900/80 px-4 py-2 rounded-full">Download</span>
                            </a>
                        </div>
                    )}
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;
