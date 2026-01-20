export const generateImage = async (prompt: string): Promise<string> => {
  try {
    // Instead of using OpenAI, return a placeholder image URL
    const placeholderImages = [
      "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=1024",
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1024",
      "https://images.unsplash.com/photo-1530973428-5bf2db2e4d71?q=80&w=1024",
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?q=80&w=1024",
      "https://images.unsplash.com/photo-1545987796-200677ee1011?q=80&w=1024",
      "https://images.unsplash.com/photo-1581822261290-991b38693d1b?q=80&w=1024"
    ];
    
    // Return a random image from the collection
    return placeholderImages[Math.floor(Math.random() * placeholderImages.length)];
  } catch (error: any) {
    console.error('Error generating image:', error);
    throw new Error('Neural synthesis pathway interrupted. Please try again with different parameters.');
  }
};