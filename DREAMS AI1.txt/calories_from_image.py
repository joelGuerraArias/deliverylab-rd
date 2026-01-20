import openai
import base64
import os
import sys

# Get the API key from environment variable
openai.api_key = os.getenv("OPENAI_API_KEY")

def encode_image(image_path):
    try:
        with open(image_path, "rb") as image_file:
            return base64.b64encode(image_file.read()).decode("utf-8")
    except FileNotFoundError:
        print(f"❌ Image not found: {image_path}")
        sys.exit(1)

def estimate_calories(image_path):
    base64_image = encode_image(image_path)

    response = openai.chat.completions.create(
        model="gpt-4o",  # or gpt-4-vision-preview
        messages=[
            {
                "role": "system",
                "content": "You are a nutrition expert who estimates calories in foods based on images."
            },
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": "How many calories are in this food? Also briefly describe what you see."
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{base64_image}"
                        }
                    }
                ]
            }
        ],
        max_tokens=500
    )

    return response.choices[0].message.content

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python calories_from_image.py path_to_image.jpg")
        sys.exit(1)

    image_path = sys.argv[1]
    result = estimate_calories(image_path)
    print("\n🔍 Result:\n")
    print(result)