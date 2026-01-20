import OpenAI from 'openai';
import { getMockResponse } from './mockResponses';

// Initialize OpenAI client with the new API key
const openai = new OpenAI({
  apiKey: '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',
  dangerouslyAllowBrowser: true
});

// Use mock responses instead of OpenAI API
export const generateResponse = async (prompt: string, mode: 'standard' | 'enhanced' | 'expert' = 'standard'): Promise<string> => {
  try {
    // Return a mocked response based on the query
    return getMockResponse(prompt);
  } catch (error: any) {
    console.error('API error:', error);
    return "Neural connection error. The quantum data channel is experiencing interference. Please try again later.";
  }
};

export const generateCode = async (prompt: string): Promise<string> => {
  try {
    // Get language from prompt - improved regex to better extract language
    const languageMatches = prompt.match(/\b(javascript|typescript|python|java|c#|csharp|rust|swift|html|css|sql|nosql)\b/i);
    let language = languageMatches ? languageMatches[0].toLowerCase() : 'javascript';
    
    // Normalize language names
    if (language === 'c#') language = 'csharp';
    
    console.log('Generating code for:', prompt, 'in language:', language);

    // Use OpenAI to generate code with explicit language instruction
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { 
          role: "system", 
          content: `You are a senior software engineer specializing in ${language}. Generate ONLY ${language} code with minimal comments. 
                    Do not include explanations before or after the code, just the working code itself wrapped in triple backticks with the language name.
                    The code MUST be in ${language}, not any other language.
                    If the request is for a complete program like a game, include all necessary imports and functions.` 
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.2,
      max_tokens: 2000
    });

    // Ensure the response has code blocks
    let content = response.choices[0].message.content || "";
    if (!content.includes("```")) {
      content = "```" + language + "\n" + content + "\n```";
    }
    
    return content;
  } catch (error: any) {
    console.error('OpenAI API error:', error);
    // If API fails, use fallback code generation
    const languageMatches = prompt.match(/\b(javascript|typescript|python|java|c#|csharp|rust|swift|html|css|sql|nosql)\b/i);
    const language = languageMatches ? languageMatches[0].toLowerCase() : 'javascript';
    
    return getFallbackCode(language, prompt);
  }
};

// Function for fallback code generation when API fails
function getFallbackCode(language: string, prompt: string): string {
  // Check if it's a snake game request
  if (prompt.toLowerCase().includes('snake') && prompt.toLowerCase().includes('game')) {
    if (language === 'python') {
      return `\`\`\`python
import pygame
import random
import sys

# Initialize pygame
pygame.init()

# Colors
WHITE = (255, 255, 255)
GREEN = (0, 255, 0)
RED = (255, 0, 0)
BLACK = (0, 0, 0)

# Screen settings
WIDTH, HEIGHT = 640, 480
GRID_SIZE = 20
GRID_WIDTH = WIDTH // GRID_SIZE
GRID_HEIGHT = HEIGHT // GRID_SIZE
SCREEN = pygame.display.set_mode((WIDTH, HEIGHT))
pygame.display.set_caption('Snake Game')
CLOCK = pygame.time.Clock()
FONT = pygame.font.Font(None, 36)

class Snake:
    def __init__(self):
        self.positions = [(GRID_WIDTH // 2, GRID_HEIGHT // 2)]
        self.direction = (1, 0)  # Initial direction: right
        self.grow = False
        self.score = 0

    def get_head_position(self):
        return self.positions[0]

    def update(self):
        head_x, head_y = self.get_head_position()
        direction_x, direction_y = self.direction
        new_position = ((head_x + direction_x) % GRID_WIDTH, (head_y + direction_y) % GRID_HEIGHT)
        
        if new_position in self.positions[1:]:
            return False  # Game over
        
        self.positions.insert(0, new_position)
        if not self.grow:
            self.positions.pop()
        else:
            self.grow = False
            self.score += 1
        return True

    def change_direction(self, direction):
        # Prevent reversing direction
        if (direction[0] * -1, direction[1] * -1) != self.direction:
            self.direction = direction

    def grow_snake(self):
        self.grow = True

class Food:
    def __init__(self, snake_positions):
        self.position = self.randomize_position(snake_positions)
        
    def randomize_position(self, snake_positions):
        position = (random.randint(0, GRID_WIDTH - 1), random.randint(0, GRID_HEIGHT - 1))
        while position in snake_positions:
            position = (random.randint(0, GRID_WIDTH - 1), random.randint(0, GRID_HEIGHT - 1))
        return position

def draw_objects(snake, food):
    SCREEN.fill(BLACK)
    
    # Draw snake
    for position in snake.positions:
        pygame.draw.rect(SCREEN, GREEN, pygame.Rect(
            position[0] * GRID_SIZE, position[1] * GRID_SIZE, GRID_SIZE, GRID_SIZE))
    
    # Draw food
    pygame.draw.rect(SCREEN, RED, pygame.Rect(
        food.position[0] * GRID_SIZE, food.position[1] * GRID_SIZE, GRID_SIZE, GRID_SIZE))
    
    # Display score
    score_text = FONT.render(f"Score: {snake.score}", True, WHITE)
    SCREEN.blit(score_text, (10, 10))
    
    pygame.display.update()

def show_game_over(score):
    SCREEN.fill(BLACK)
    game_over_text = FONT.render("GAME OVER", True, RED)
    score_text = FONT.render(f"Final Score: {score}", True, WHITE)
    restart_text = FONT.render("Press SPACE to restart or ESC to quit", True, WHITE)
    
    SCREEN.blit(game_over_text, (WIDTH//2 - game_over_text.get_width()//2, HEIGHT//2 - 50))
    SCREEN.blit(score_text, (WIDTH//2 - score_text.get_width()//2, HEIGHT//2))
    SCREEN.blit(restart_text, (WIDTH//2 - restart_text.get_width()//2, HEIGHT//2 + 50))
    
    pygame.display.update()

def main():
    running = True
    game_over = False
    
    snake = Snake()
    food = Food(snake.positions)
    
    while running:
        if game_over:
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                if event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_SPACE:
                        snake = Snake()
                        food = Food(snake.positions)
                        game_over = False
                    elif event.key == pygame.K_ESCAPE:
                        running = False
            show_game_over(snake.score)
            
        else:
            for event in pygame.event.get():
                if event.type == pygame.QUIT:
                    running = False
                if event.type == pygame.KEYDOWN:
                    if event.key == pygame.K_UP:
                        snake.change_direction((0, -1))
                    elif event.key == pygame.K_DOWN:
                        snake.change_direction((0, 1))
                    elif event.key == pygame.K_LEFT:
                        snake.change_direction((-1, 0))
                    elif event.key == pygame.K_RIGHT:
                        snake.change_direction((1, 0))
            
            # Update snake position
            if not snake.update():
                game_over = True
                continue
            
            # Check if snake ate food
            if snake.get_head_position() == food.position:
                snake.grow_snake()
                food = Food(snake.positions)
            
            # Draw everything
            draw_objects(snake, food)
            
        CLOCK.tick(10)  # Speed of the game
    
    pygame.quit()
    sys.exit()

if __name__ == "__main__":
    main()
\`\`\``;
    } else if (language === 'javascript') {
      return `\`\`\`javascript
// Snake Game in JavaScript
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
document.body.appendChild(canvas);

// Game settings
const gridSize = 20;
const tileCount = 20;
canvas.width = tileCount * gridSize;
canvas.height = tileCount * gridSize;
let speed = 7;

// Snake initial position and velocity
let snake = [{x: 10, y: 10}]; // Snake body, starting with head
let velocityX = 0;
let velocityY = 0;

// Food position
let foodX = Math.floor(Math.random() * tileCount);
let foodY = Math.floor(Math.random() * tileCount);

// Score
let score = 0;

// Game state
let gameOver = false;

// Main game loop
function gameLoop() {
  if (gameOver) {
    showGameOverScreen();
    return;
  }
  
  changeSnakePosition();
  checkGameOver();
  if (gameOver) {
    showGameOverScreen();
    return;
  }
  
  clearScreen();
  checkFoodCollision();
  drawFood();
  drawSnake();
  drawScore();
  
  setTimeout(gameLoop, 1000/speed);
}

// Control functions
document.body.addEventListener('keydown', keyDown);

function keyDown(event) {
  // Up
  if (event.keyCode === 38 || event.keyCode === 87) {
    if (velocityY !== 1) { // Prevent moving directly opposite current direction
      velocityX = 0;
      velocityY = -1;
    }
  }
  
  // Down
  if (event.keyCode === 40 || event.keyCode === 83) {
    if (velocityY !== -1) {
      velocityX = 0;
      velocityY = 1;
    }
  }
  
  // Left
  if (event.keyCode === 37 || event.keyCode === 65) {
    if (velocityX !== 1) {
      velocityX = -1;
      velocityY = 0;
    }
  }
  
  // Right
  if (event.keyCode === 39 || event.keyCode === 68) {
    if (velocityX !== -1) {
      velocityX = 1;
      velocityY = 0;
    }
  }
  
  // Restart on Space when game is over
  if (event.keyCode === 32 && gameOver) {
    restartGame();
  }
}

// Game functions
function clearScreen() {
  ctx.fillStyle = 'black';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
  ctx.fillStyle = 'green';
  for (let i = 0; i < snake.length; i++) {
    ctx.fillRect(snake[i].x * gridSize, snake[i].y * gridSize, gridSize - 2, gridSize - 2);
  }
}

function changeSnakePosition() {
  // Move snake body
  for (let i = snake.length - 1; i > 0; i--) {
    snake[i] = {...snake[i-1]};
  }
  
  // Move head
  if (snake.length > 0) {
    snake[0].x += velocityX;
    snake[0].y += velocityY;
  }
}

function drawFood() {
  ctx.fillStyle = 'red';
  ctx.fillRect(foodX * gridSize, foodY * gridSize, gridSize - 2, gridSize - 2);
}

function checkFoodCollision() {
  if (snake[0].x === foodX && snake[0].y === foodY) {
    // Grow snake
    snake.push({x: snake[snake.length - 1].x, y: snake[snake.length - 1].y});
    
    // Move food to new position
    foodX = Math.floor(Math.random() * tileCount);
    foodY = Math.floor(Math.random() * tileCount);
    
    // Prevent food from spawning on snake
    while (snake.some(part => part.x === foodX && part.y === foodY)) {
      foodX = Math.floor(Math.random() * tileCount);
      foodY = Math.floor(Math.random() * tileCount);
    }
    
    // Increase score
    score++;
    
    // Increase speed every 5 points
    if (score % 5 === 0) {
      speed++;
    }
  }
}

function checkGameOver() {
  // Wall collision
  if (snake[0].x < 0 || snake[0].x >= tileCount || snake[0].y < 0 || snake[0].y >= tileCount) {
    gameOver = true;
    return;
  }
  
  // Self collision (start from index 1 to avoid checking head against itself)
  for (let i = 1; i < snake.length; i++) {
    if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) {
      gameOver = true;
      return;
    }
  }
  
  // Not moving
  if (snake.length > 1 && velocityX === 0 && velocityY === 0) {
    return; // Don't declare game over, just wait for player input
  }
}

function drawScore() {
  ctx.fillStyle = 'white';
  ctx.font = '10px Arial';
  ctx.fillText('Score: ' + score, 10, 20);
}

function showGameOverScreen() {
  ctx.fillStyle = 'rgba(0,0,0,0.75)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  ctx.fillStyle = 'red';
  ctx.font = '20px Arial';
  ctx.fillText('Game Over!', canvas.width / 2 - 50, canvas.height / 2 - 25);
  
  ctx.fillStyle = 'white';
  ctx.font = '16px Arial';
  ctx.fillText('Score: ' + score, canvas.width / 2 - 30, canvas.height / 2);
  ctx.fillText('Press Space to Restart', canvas.width / 2 - 80, canvas.height / 2 + 25);
}

function restartGame() {
  snake = [{x: 10, y: 10}];
  velocityX = 0;
  velocityY = 0;
  foodX = Math.floor(Math.random() * tileCount);
  foodY = Math.floor(Math.random() * tileCount);
  score = 0;
  speed = 7;
  gameOver = false;
  gameLoop();
}

// Start the game loop
gameLoop();
\`\`\``;
    }
  }

  // Default fallback code by language
  switch(language) {
    case 'javascript':
      return `\`\`\`javascript
// ${prompt}
function main() {
  console.log("Processing request...");
  
  // Main implementation
  const data = [1, 2, 3, 4, 5];
  const result = data.map(x => x * 2);
  
  console.log("Result:", result);
  return result;
}

main();
\`\`\``;
    
    case 'python':
      return `\`\`\`python
# ${prompt}
def main():
    print("Processing request...")
    
    # Main implementation
    data = [1, 2, 3, 4, 5]
    result = [x * 2 for x in data]
    
    print("Result:", result)
    return result

if __name__ == "__main__":
    main()
\`\`\``;

    case 'typescript':
      return `\`\`\`typescript
// ${prompt}
function main(): number[] {
  console.log("Processing request...");
  
  // Main implementation
  const data: number[] = [1, 2, 3, 4, 5];
  const result = data.map(x => x * 2);
  
  console.log("Result:", result);
  return result;
}

main();
\`\`\``;

    default:
      return `\`\`\`${language}
// ${prompt}
// Implementation for requested functionality
// (Fallback code generated due to API limits)
\`\`\``;
  }
}