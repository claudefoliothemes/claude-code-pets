export type Mood = 'idle' | 'think' | 'type' | 'read'
export type Burst = 'happy' | 'big' | 'oops' | 'sad' | 'sleep' | 'trick'
export type Feeling = 'happy' | 'proud' | 'calm' | 'bored' | 'down' | 'sleepy' | 'grumpy'
export type Now = { mood: Mood; burst: Burst | null; burstId: number; count: number }

declare module 'claude-code' {
  interface PluginState {
    '__NAME__': { now: Shaped<Now>; isHidden: boolean; isQuiet: boolean; feels: Feeling }
  }
}
