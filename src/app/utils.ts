export function getOptimizedImageUrl(url: string | undefined): string {
  if (!url) return '';
  
  // If it's already an Unsplash image, just apply quality and width params instead of proxying
  if (url.includes('unsplash.com')) {
    if (url.includes('?')) {
        return url.replace(/w=\d+/, 'w=1200').replace(/q=\d+/, 'q=75');
    }
    return url + '?auto=format&fit=crop&w=1200&q=75';
  }
  
  // Use allorigins to bypass Pinterest hotlink blocking, as they actively block wsrv.nl and native hotlinking
  if (url.includes('pinimg.com')) {
      return `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`;
  }
  
  return url;
}
