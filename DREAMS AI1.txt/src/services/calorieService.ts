import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: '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',
  dangerouslyAllowBrowser: true
});

// Function to analyze food image and estimate calories
export const analyzeFoodImage = async (imageBase64: string): Promise<string> => {
  try {
    // Make sure the image is properly formatted for the API
    const base64Image = imageBase64.split(',')[1];
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a nutritional expert that analyzes food images and provides calorie estimates. Be specific about the food items you see and provide a reasonable calorie range based on portion size and ingredients visible. Always structure your response with a description of what you see first, followed by the calorie estimate. Respond in English."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this food image and tell me approximately how many calories it contains. Be specific about what you see and give a reasonable estimate based on visible portion sizes."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      temperature: 0.2,
      max_tokens: 500
    });

    return response.choices[0].message.content || "I couldn't analyze this image properly. Please try again with a clearer food image.";
  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    
    // Provide a helpful error message based on the error type
    if (error.status === 429) {
      return "Rate limit exceeded. Please try again later.";
    } else if (error.status === 400) {
      return "The image could not be processed. Please try uploading a different food image.";
    }
    
    return "There was an error analyzing your food image. Please try again.";
  }
};