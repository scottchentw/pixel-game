const DICEBEAR_BASE_URL = 'https://api.dicebear.com/7.x/pixel-art/svg?seed=';

export const getAvatarUrl = (seed: string): string => {
  return `${DICEBEAR_BASE_URL}${seed}`;
};

export const preloadAvatars = (count: number): Promise<void> => {
  return new Promise((resolve) => {
    let loaded = 0;
    for (let i = 0; i < count; i++) {
      const img = new Image();
      img.src = getAvatarUrl(`boss_${i}`);
      img.onload = () => {
        loaded++;
        if (loaded === count) resolve();
      };
      img.onerror = () => {
        loaded++;
        if (loaded === count) resolve();
      };
    }
  });
};
