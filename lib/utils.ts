import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const playSound = (type: 'success' | 'error' | 'notification' | 'purchase' | 'click') => {
  const sounds = {
    success: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3',
    error: 'https://assets.mixkit.co/active_storage/sfx/2954/2954-preview.mp3',
    notification: 'https://assets.mixkit.co/active_storage/sfx/2867/2867-preview.mp3',
    purchase: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
    click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  };
  
  try {
    const audio = new Audio(sounds[type]);
    audio.volume = 0.5;
    audio.play().catch(() => {
      // Ignore autoplay errors
    });
  } catch (e) {
    // Ignore errors
  }
};
