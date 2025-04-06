// This is a simple mock QR scanner worker
// In a real application, this would use a proper QR code library like jsQR

self.onmessage = function(e) {
  const imageData = e.data;
  
  // In a real application, this would process the imageData to find QR codes
  // For now, we'll just return a mock result after a short delay
  setTimeout(() => {
    self.postMessage({
      found: true,
      data: "TGRTC-MOCK-12345"
    });
  }, 500);
};