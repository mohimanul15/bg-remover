import React, { useState, useRef, useCallback } from 'react';
import { removeBackground } from '@imgly/background-removal';
import { 
  CloudArrowUpIcon, 
  ArrowPathIcon, 
  ArrowDownTrayIcon,
  PhotoIcon,
  XMarkIcon,
  SparklesIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const App = () => {
  const [originalImage, setOriginalImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = useCallback((event) => {
    if (event.target.files && event.target.files[0]) {
      handleFile(event.target.files[0]);
    }
  }, []);

  const handleFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target.result);
        setProcessedImage(null);
        setError(null);
        setSuccess(false);
      };
      reader.readAsDataURL(file);
    } else {
      setError('Please upload a valid image file');
    }
  };

  const removeImageBackground = async () => {
    if (!originalImage) {
      setError('Please upload an image first');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const base64Response = await fetch(originalImage);
      const blob = await base64Response.blob();

      const resultBlob = await removeBackground(blob, {
        model: 'small',
        output: {
          format: 'image/png',
          quality: 0.9,
        },
        debug: false,
        publicPath: undefined, // Use default CDN
      });

      const url = URL.createObjectURL(resultBlob);
      setProcessedImage(url);
      setSuccess(true);
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError('Failed to remove background: ' + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (processedImage) {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = `background-removed-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetUpload = () => {
    setOriginalImage(null);
    setProcessedImage(null);
    setError(null);
    setSuccess(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg">
                <SparklesIcon className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                AI Background Remover
              </h1>
            </div>
            <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
              Free • No Sign-up
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        {/* Upload Area */}
        {!originalImage ? (
          <div
            className={`relative border-2 border-dashed rounded-2xl p-12 transition-all duration-300 ease-in-out
              ${dragActive 
                ? 'border-purple-500 bg-purple-50 scale-[1.02]' 
                : 'border-gray-300 bg-white hover:border-purple-400 hover:bg-purple-50/30'
              }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="image-upload"
            />
            <label
              htmlFor="image-upload"
              className="cursor-pointer flex flex-col items-center space-y-6"
            >
              <div className="p-6 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full">
                <CloudArrowUpIcon className="h-16 w-16 text-purple-600" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-2xl font-semibold text-gray-700">
                  Drop your image here
                </p>
                <p className="text-gray-500">
                  or <span className="text-purple-600 font-medium">browse files</span>
                </p>
                <p className="text-sm text-gray-400">
                  Supports JPG, PNG, WebP • Max 10MB
                </p>
              </div>
            </label>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Success Message */}
            {success && (
              <div className="fixed top-24 right-4 z-50 animate-slide-down">
                <div className="bg-green-50 border border-green-200 rounded-lg px-6 py-4 shadow-lg flex items-center space-x-3">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                  <p className="text-green-800 font-medium">Background removed successfully!</p>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <XMarkIcon className="h-5 w-5 text-red-600" />
                  <p className="text-red-800">{error}</p>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-600 hover:text-red-800"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            )}

            {/* Image Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Original Image */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-gradient-to-r from-gray-100 to-gray-50 px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <PhotoIcon className="h-5 w-5 text-gray-600" />
                      <h3 className="font-semibold text-gray-700">Original</h3>
                    </div>
                    <span className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full">
                      Input
                    </span>
                  </div>
                </div>
                <div className="p-6 flex flex-col items-center">
                  <div className="relative w-full h-96 rounded-lg overflow-hidden bg-gray-50">
                    <img
                      src={originalImage}
                      alt="Original"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <button
                    onClick={resetUpload}
                    className="mt-6 px-6 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200 flex items-center space-x-2"
                  >
                    <ArrowPathIcon className="h-4 w-4" />
                    <span>Choose another</span>
                  </button>
                </div>
              </div>

              {/* Processed Image */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="bg-gradient-to-r from-purple-100 to-blue-100 px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <SparklesIcon className="h-5 w-5 text-purple-600" />
                      <h3 className="font-semibold text-gray-700">Processed</h3>
                    </div>
                    <span className="text-xs text-purple-600 bg-white px-3 py-1 rounded-full">
                      Transparent BG
                    </span>
                  </div>
                </div>
                <div className="p-6 flex flex-col items-center">
                  <div className="relative w-full h-96 rounded-lg overflow-hidden bg-[repeating-conic-gradient(#f0f0f0_0%_25%,#ffffff_0%_50%)] bg-[size:20px_20px]">
                    {processedImage ? (
                      <img
                        src={processedImage}
                        alt="Processed"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <p className="text-gray-400">Click process to remove background</p>
                      </div>
                    )}
                  </div>
                  
                  {!processedImage ? (
                    <button
                      onClick={removeImageBackground}
                      disabled={loading}
                      className="mt-6 px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-medium rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center space-x-2 shadow-lg"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <SparklesIcon className="h-5 w-5" />
                          <span>Remove Background</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={handleDownload}
                      className="mt-6 px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-medium rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all duration-200 transform hover:scale-105 flex items-center space-x-2 shadow-lg"
                    >
                      <ArrowDownTrayIcon className="h-5 w-5" />
                      <span>Download PNG</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 text-center">
            <div className="inline-flex p-3 bg-purple-100 rounded-full mb-4">
              <SparklesIcon className="h-6 w-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">AI Powered</h3>
            <p className="text-gray-600">Advanced AI algorithm for precise background removal</p>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 text-center">
            <div className="inline-flex p-3 bg-blue-100 rounded-full mb-4">
              <ArrowDownTrayIcon className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Instant Download</h3>
            <p className="text-gray-600">Get your transparent PNG instantly</p>
          </div>
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-6 text-center">
            <div className="inline-flex p-3 bg-green-100 rounded-full mb-4">
              <CheckCircleIcon className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">100% Free</h3>
            <p className="text-gray-600">No credit card required, unlimited usage</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-center text-gray-500 text-sm">
            Built with React, Tailwind CSS, and @imgly/background-removal
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;